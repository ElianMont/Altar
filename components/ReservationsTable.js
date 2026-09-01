'use client'

import { useMemo, useState } from 'react'
import WhatsAppButton from '@/components/WhatsAppButton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { formatDateShort, formatDateLong, getMonthLabel } from '@/utils/date'
import { getInternationalPhone } from '@/utils/phone'
import { renderTemplate } from '@/services/settings.service'

const STATUS_LABELS = {
  confirmed: 'Confirmado',
  cancelled: 'Liberado',
}

export default function ReservationsTable({ reservations, country, months, confirmationTemplate, onRelease }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('confirmed')
  const [monthFilter, setMonthFilter] = useState('all')
  const [releasingId, setReleasingId] = useState(null)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter
      const matchesMonth = monthFilter === 'all' || reservation.altar_month_id === monthFilter
      const matchesSearch =
        !search ||
        reservation.full_name.toLowerCase().includes(search.toLowerCase()) ||
        reservation.phone.includes(search)
      return matchesStatus && matchesMonth && matchesSearch
    })
  }, [reservations, search, statusFilter, monthFilter])

  // Se agrupa por mes y luego por semana: con varios meses activos a la vez,
  // dos meses distintos pueden tener una "Semana 1" y no deben mezclarse.
  const groupedReservations = useMemo(() => {
    const groups = new Map()

    filtered.forEach((reservation) => {
      const weekNumber = Number(reservation.weekly_theme?.week_number ?? 0) || 0
      const monthData = reservation.altar_month
      const groupKey = `${reservation.altar_month_id}::${weekNumber || 'sin-semana'}`

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          key: groupKey,
          weekNumber: weekNumber || 'sin-semana',
          monthData,
          sortValue: (monthData?.year ?? 0) * 10000 + (monthData?.month ?? 0) * 100 + weekNumber,
          reservations: [],
        })
      }

      groups.get(groupKey).reservations.push(reservation)
    })

    return Array.from(groups.values()).sort((left, right) => left.sortValue - right.sortValue)
  }, [filtered])

  async function handleRelease(reservation) {
    const confirmed = window.confirm(
      `¿Liberar la fecha ${formatDateShort(reservation.reservation_date)} de ${reservation.full_name}? Esta acción no se puede deshacer.`
    )
    if (!confirmed) return

    setError('')
    setReleasingId(reservation.id)
    try {
      await onRelease(reservation.id)
    } catch (releaseError) {
      setError(releaseError.message || 'No se pudo liberar la reserva.')
    } finally {
      setReleasingId(null)
    }
  }

  // El horario, la modalidad y el tema mensual se toman del mes de LA RESERVA,
  // no de un mes global: con varios meses activos cada reserva tiene los suyos.
  function buildConfirmationMessage(reservation) {
    const reservationMonth = reservation.altar_month ?? {}

    return renderTemplate(confirmationTemplate, {
      nombre: reservation.full_name.split(' ')[0],
      fecha: formatDateLong(reservation.reservation_date),
      hora: reservationMonth.start_time ?? '',
      modalidad: reservationMonth.meeting_type ?? '',
      tema_mensual: reservationMonth.monthly_theme ?? '',
      tema_semanal: reservation.weekly_theme?.theme ?? '',
      versiculo_semanal: reservation.weekly_theme?.verse ?? '',
    })
  }

  return (
    <div className="space-y-3">
      <ErrorBanner message={error} />

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400">🔍</span>
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre o celular..."
            className="w-full rounded-xl border border-navy-200 bg-white py-2.5 pl-9 pr-4 text-sm text-navy-900 transition focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-200"
          />
        </div>
        {months?.length > 1 ? (
          <select
            value={monthFilter}
            onChange={(event) => setMonthFilter(event.target.value)}
            className="rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm text-navy-700 transition focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-200"
          >
            <option value="all">Todos los meses</option>
            {months.map((activeMonth) => (
              <option key={activeMonth.id} value={activeMonth.id}>
                {getMonthLabel(activeMonth.month)} {activeMonth.year}
              </option>
            ))}
          </select>
        ) : null}
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-navy-200 bg-white px-4 py-2.5 text-sm text-navy-700 transition focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-200"
        >
          <option value="confirmed">Confirmados</option>
          <option value="cancelled">Liberados</option>
          <option value="all">Todos</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📭" title="Sin reservas" description="No hay reservas que coincidan con el filtro." />
      ) : (
        <div className="space-y-4">
          {groupedReservations.map((group) => (
            <div key={group.key} className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
              <div className="flex flex-col gap-1 border-b border-navy-100 bg-navy-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {group.monthData ? (
                    <span className="rounded-full bg-gold-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-gold-700">
                      {getMonthLabel(group.monthData.month)} {group.monthData.year}
                    </span>
                  ) : null}
                  <span className="rounded-full bg-navy-900 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">
                    Semana {group.weekNumber === 'sin-semana' ? 'sin asignar' : group.weekNumber}
                  </span>
                  <span className="text-xs font-medium text-navy-500">
                    {group.reservations.length} participante(s)
                  </span>
                </div>
                <span className="text-xs text-navy-500">
                  Tema general: {group.monthData?.monthly_theme || '—'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-navy-100 bg-navy-50/80">
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Fecha</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Nombre</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Celular</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Temas</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Estado</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Recordatorio</th>
                      <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-50">
                    {group.reservations.map((reservation) => (
                      <tr key={reservation.id} className="transition hover:bg-navy-50/50">
                        <td className="px-5 py-3.5 font-semibold text-navy-800">
                          {formatDateShort(reservation.reservation_date)}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-navy-800">{reservation.full_name}</td>
                        <td className="px-5 py-3.5 text-navy-500">
                          {country.flag} {getInternationalPhone(reservation.phone, country)}
                        </td>
                        <td className="min-w-[220px] px-5 py-3.5">
                          <div className="space-y-2 text-navy-600">
                            <div>
                              <p className="text-[0.62rem] font-bold uppercase tracking-wider text-navy-400">General</p>
                              <p className="text-sm font-medium leading-snug text-navy-700">
                                {reservation.altar_month?.monthly_theme || '—'}
                              </p>
                            </div>
                            <div>
                              <p className="text-[0.62rem] font-bold uppercase tracking-wider text-navy-400">Semanal</p>
                              <p className="text-sm leading-snug text-navy-600">{reservation.weekly_theme?.theme || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
                              reservation.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-100'
                                : 'bg-navy-50 text-navy-500 ring-navy-100'
                            }`}
                          >
                            {STATUS_LABELS[reservation.status]}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {reservation.reminder ? (
                            reservation.reminder.status === 'sent' ? (
                              <span className="text-xs font-semibold text-emerald-600">✓ Enviado</span>
                            ) : (
                              <span className="text-xs font-semibold text-amber-600">⏳ Pendiente</span>
                            )
                          ) : (
                            <span className="text-xs text-navy-300">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            {reservation.status === 'confirmed' ? (
                              <>
                                <WhatsAppButton
                                  countryCode={reservation.country_code}
                                  phone={reservation.phone}
                                  message={buildConfirmationMessage(reservation)}
                                  label="💬"
                                  className="!px-3 !py-1.5"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleRelease(reservation)}
                                  disabled={releasingId === reservation.id}
                                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                                >
                                  {releasingId === reservation.id ? '...' : 'Liberar'}
                                </button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
