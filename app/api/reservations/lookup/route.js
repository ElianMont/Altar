import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { getMyReservations } from '@/services/reservations.service'
import { normalizePhone } from '@/utils/phone'
import { handleUnexpectedError } from '@/lib/apiGuard'

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo de la petición inválido.' }, { status: 400 })
  }

  const { phone } = body ?? {}
  if (!phone) {
    return NextResponse.json({ error: 'Ingresa tu número de celular.' }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    const settings = await getSettings(supabaseAdmin)
    const country = toCountryConfig(settings)
    const normalizedPhone = normalizePhone(phone, country)

    if (normalizedPhone.length !== country.length) {
      return NextResponse.json({ error: 'Número de celular inválido.' }, { status: 400 })
    }

    const reservations = await getMyReservations(supabaseAdmin, country.code, normalizedPhone)
    return NextResponse.json({ reservations })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo consultar la reserva.')
  }
}
