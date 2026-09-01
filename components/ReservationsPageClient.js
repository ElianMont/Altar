'use client'

import { useState } from 'react'
import ReservationsTable from '@/components/ReservationsTable'

export default function ReservationsPageClient({ initialReservations, country, months, confirmationTemplate }) {
  const [reservations, setReservations] = useState(initialReservations)

  async function handleRelease(reservationId) {
    const response = await fetch(`/api/admin/reservations/${reservationId}/release`, { method: 'POST' })
    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'No se pudo liberar la reserva.')
    }

    setReservations((prev) =>
      prev.map((reservation) => (reservation.id === reservationId ? { ...reservation, status: 'cancelled' } : reservation))
    )
  }

  return (
    <ReservationsTable
      reservations={reservations}
      country={country}
      months={months}
      confirmationTemplate={confirmationTemplate}
      onRelease={handleRelease}
    />
  )
}
