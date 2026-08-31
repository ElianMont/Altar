import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { getMonthById } from '@/services/months.service'
import { createReservation, UNIQUE_VIOLATION_CODE } from '@/services/reservations.service'
import { createReminderForReservation } from '@/services/reminders.service'
import { validateReservationInput } from '@/utils/validation'
import { normalizePhone } from '@/utils/phone'
import { handleUnexpectedError } from '@/lib/apiGuard'

export async function POST(request) {
  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Cuerpo de la petición inválido.' }, { status: 400 })
  }

  const { altarMonthId, weeklyThemeId, reservationDate, fullName, phone } = body ?? {}

  if (!altarMonthId || !reservationDate || !fullName || !phone) {
    return NextResponse.json({ error: 'Faltan datos obligatorios.' }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    const [settings, month] = await Promise.all([
      getSettings(supabaseAdmin),
      getMonthById(supabaseAdmin, altarMonthId),
    ])

    if (!month || !month.active) {
      return NextResponse.json({ error: 'El mes seleccionado ya no está activo.' }, { status: 409 })
    }

    const country = toCountryConfig(settings)
    const normalizedPhone = normalizePhone(phone, country)

    const { valid, errors } = validateReservationInput(
      { fullName, phone: normalizedPhone, reservationDate },
      country
    )

    if (!valid) {
      return NextResponse.json({ error: 'Datos inválidos.', fieldErrors: errors }, { status: 400 })
    }

    const reservation = await createReservation(supabaseAdmin, {
      altar_month_id: altarMonthId,
      weekly_theme_id: weeklyThemeId ?? null,
      reservation_date: reservationDate,
      full_name: fullName.trim(),
      country: country.iso,
      country_code: country.code,
      phone: normalizedPhone,
    })

    await createReminderForReservation(supabaseAdmin, reservation, month.reminder_days_before)

    return NextResponse.json({ reservation }, { status: 201 })
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION_CODE) {
      return NextResponse.json(
        { error: 'Lo sentimos, esta fecha acaba de ser reservada. Por favor selecciona otro día disponible.' },
        { status: 409 }
      )
    }
    return handleUnexpectedError(error, 'No se pudo completar la reserva.')
  }
}
