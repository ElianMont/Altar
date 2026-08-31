'use client'

import { useState } from 'react'
import PhoneInput from '@/components/PhoneInput'
import ErrorBanner from '@/components/ui/ErrorBanner'
import EmptyState from '@/components/ui/EmptyState'
import { formatDateLong } from '@/utils/date'

export default function LookupReservation({ country }) {
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState(null)

  async function handleSearch(event) {
    event.preventDefault()
    setError('')
    setResults(null)

    if (phone.length !== country.length) {
      setError(`Ingresa tu número completo (${country.length} dígitos).`)
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/reservations/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'No se pudo realizar la búsqueda.')
        return
      }

      setResults(result.reservations)
    } catch {
      setError('Ocurrió un error de conexión. Intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="consultar-reserva" className="scroll-mt-20 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-navy-800/10 text-xl" suppressHydrationWarning>
            🔎
          </span>
          <div>
            <p className="font-bold text-navy-900">¿Ya hiciste tu reserva?</p>
            <p className="text-sm text-navy-500">Consulta tu día ingresando tu número de celular.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex-shrink-0 rounded-xl border border-navy-200 px-4 py-2.5 text-sm font-bold text-navy-800"
        >
          {open ? 'Cerrar' : 'Consultar mi reserva'}
        </button>
      </div>

      {open ? (
        <div className="mt-4 space-y-4">
          <form onSubmit={handleSearch} className="space-y-3">
            <PhoneInput country={country} value={phone} onChange={setPhone} id="lookup-phone" />
            <ErrorBanner message={error} />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-navy-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading ? 'Buscando...' : 'Buscar mi reserva'}
            </button>
          </form>

          {results ? (
            results.length === 0 ? (
              <EmptyState icon="📭" title="No encontramos reservas" description="Verifica tu número de celular." />
            ) : (
              <div className="space-y-3">
                {results.map((reservation) => (
                  <div key={reservation.reservation_date} className="rounded-xl bg-navy-50 p-4">
                    <p className="capitalize font-semibold text-navy-900">
                      📅 {formatDateLong(reservation.reservation_date)}
                    </p>
                    <p className="text-sm text-navy-700">⏰ {reservation.start_time}</p>
                    <p className="text-sm text-navy-700">💻 Vía {reservation.meeting_type}</p>
                    <p className="mt-2 text-sm font-semibold text-navy-800">{reservation.monthly_theme}</p>
                    {reservation.weekly_theme ? (
                      <p className="text-sm text-navy-600">
                        {reservation.weekly_theme} — 📖 {reservation.weekly_verse}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
