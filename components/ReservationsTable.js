'use client'

import { useMemo, useState } from 'react'
import WhatsAppButton from '@/components/WhatsAppButton'
import EmptyState from '@/components/ui/EmptyState'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { formatDateShort, formatDateLong } from '@/utils/date'
import { getInternationalPhone } from '@/utils/phone'
import { renderTemplate } from '@/services/settings.service'

const STATUS_LABELS = {
  confirmed: 'Confirmado',
  cancelled: 'Liberado',
}

export default function ReservationsTable({ reservations, country, month, confirmationTemplate, onRelease }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('confirmed')
  const [releasingId, setReleasingId] = useState(null)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesStatus = statusFilter === 'all' || reservation.status === statusFilter
      const matchesSearch =
        !search ||
        reservation.full_name.toLowerCase().includes(search.toLowerCase()) ||
        reservation.phone.includes(search)
      return matchesStatus && matchesSearch
    })
  }, [reservations, search, statusFilter])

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

  function buildConfirmationMessage(reservation) {
    return renderTemplate(confirmationTemplate, {
      nombre: reservation.full_name.split(' ')[0],
      fecha: formatDateLong(reservation.reservation_date),
      hora: month.start_time,
      modalidad: month.meeting_type,
      tema_mensual: month.monthly_theme,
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
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-navy-100 bg-navy-50/80">
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Fecha</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Nombre</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Celular</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Tema</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Estado</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Recordatorio</th>
                <th className="px-5 py-3.5 text-[0.65rem] font-bold uppercase tracking-wider text-navy-500">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {filtered.map((reservation) => (
                <tr key={reservation.id} className="transition hover:bg-navy-50/50">
                  <td className="px-5 py-3.5 font-semibold text-navy-800">
                    {formatDateShort(reservation.reservation_date)}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-navy-800">{reservation.full_name}</td>
                  <td className="px-5 py-3.5 text-navy-500">
                    {country.flag} {getInternationalPhone(reservation.phone, country)}
                  </td>
                  <td className="max-w-[160px] px-5 py-3.5">
                    <span className="block truncate text-navy-500">{reservation.weekly_theme?.theme ?? '—'}</span>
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
      )}
    </div>
  )
}
