'use client'

import { useState } from 'react'
import PhoneInput from '@/components/PhoneInput'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { validateReservationInput } from '@/utils/validation'

export default function ReservationForm({ altarMonthId, weeklyThemeId, reservationDate, country, onSuccess, onDateConflict }) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const { valid, errors: validationErrors } = validateReservationInput(
      { fullName, phone, reservationDate },
      country
    )
    setErrors(validationErrors)
    if (!valid) return

    setSubmitting(true)
    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          altarMonthId,
          weeklyThemeId,
          reservationDate,
          fullName: fullName.trim(),
          phone,
        }),
      })

      const result = await response.json()

      if (response.status === 409) {
        onDateConflict?.()
        setServerError(
          'Lo sentimos, esta fecha acaba de ser reservada. Por favor selecciona otro día disponible.'
        )
        return
      }

      if (!response.ok) {
        setServerError(result.error || 'No se pudo completar la reserva. Intenta nuevamente.')
        return
      }

      onSuccess(result.reservation)
    } catch {
      setServerError('Ocurrió un error de conexión. Intenta nuevamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <ErrorBanner message={serverError} />

      <div>
        <label htmlFor="fullName" className="mb-1 block text-sm font-semibold text-navy-800">
          Nombre completo
        </label>
        <div
          className={`flex items-center gap-2 rounded-xl border bg-white px-3 py-3 focus-within:ring-2 focus-within:ring-navy-400 ${
            errors.fullName ? 'border-alert' : 'border-navy-200'
          }`}
        >
          <span className="text-navy-400">👤</span>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Escribe tu nombre completo"
            className="w-full bg-transparent text-base text-navy-900 outline-none"
          />
        </div>
        {errors.fullName ? <p className="mt-1 text-xs font-medium text-alert">{errors.fullName}</p> : null}
      </div>

      <PhoneInput country={country} value={phone} onChange={setPhone} error={errors.phone} />

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-gradient-to-r from-navy-800 to-navy-700 px-4 py-3.5 text-base font-bold text-white shadow-md transition hover:from-navy-900 hover:to-navy-800 active:scale-95 disabled:opacity-60"
      >
        {submitting ? 'Guardando...' : 'Confirmar reserva'}
      </button>
      <p className="flex items-center justify-center gap-1 text-center text-xs text-navy-400">
        <span>🔒</span> Tu información está segura y solo se usa para esta reserva.
      </p>
    </form>
  )
}
