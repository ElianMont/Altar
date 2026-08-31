import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { releaseReservation } from '@/services/reservations.service'

export async function POST(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const reservation = await releaseReservation(supabaseAdmin, params.id)
    return NextResponse.json({ reservation })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo liberar la reserva.')
  }
}
