import { RESERVATION_STATUS } from '@/lib/constants'

export const UNIQUE_VIOLATION_CODE = '23505'

/**
 * Fechas ya reservadas de un mes, SIN datos personales (RPC security definer).
 * Seguro de llamar desde el cliente anonimo.
 */
export async function getReservedDates(supabase, altarMonthId) {
  const { data, error } = await supabase.rpc('get_reserved_dates', {
    p_altar_month_id: altarMonthId,
  })

  if (error) throw error
  return new Set((data ?? []).map((row) => row.reservation_date))
}

/**
 * Consulta publica de "mi reserva" por celular exacto (RPC security definer).
 */
export async function getMyReservations(supabase, countryCode, phone) {
  const { data, error } = await supabase.rpc('get_my_reservation', {
    p_country_code: countryCode,
    p_phone: phone,
  })

  if (error) throw error
  return data ?? []
}

/**
 * Crea una reserva desde el servidor (service role). Se apoya en el indice
 * unico parcial de la base de datos para garantizar exclusividad real ante
 * condiciones de carrera; captura el codigo 23505 (unique_violation).
 */
export async function createReservation(supabaseAdmin, payload) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .insert({ ...payload, status: RESERVATION_STATUS.CONFIRMED })
    .select('*')
    .single()

  if (error) {
    if (error.code === UNIQUE_VIOLATION_CODE) {
      const conflictError = new Error('DATE_ALREADY_RESERVED')
      conflictError.code = UNIQUE_VIOLATION_CODE
      throw conflictError
    }
    throw error
  }

  return data
}

/**
 * Lista completa de reservas para Administracion (incluye nombre/celular).
 * Solo debe llamarse con el cliente admin (service role), nunca desde el navegador.
 */
export async function listReservationsForAdmin(supabaseAdmin, altarMonthId) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select(
      `id, reservation_date, full_name, country, country_code, phone, status, created_at,
       weekly_theme:weekly_themes ( theme, verse, week_number ),
       reminder:reminders ( id, status, sent_at )`
    )
    .eq('altar_month_id', altarMonthId)
    .order('reservation_date', { ascending: true })

  if (error) throw error
  return data
}

/**
 * Lista las reservas de VARIOS meses a la vez (por ejemplo, todos los meses
 * activos). Cada reserva trae su propio mes anidado, porque el horario,
 * la modalidad y el tema mensual cambian de un mes a otro y se necesitan
 * para armar el mensaje de WhatsApp correcto.
 */
export async function listReservationsForMonths(supabaseAdmin, altarMonthIds) {
  if (!altarMonthIds?.length) return []

  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select(
      `id, altar_month_id, reservation_date, full_name, country, country_code, phone, status, created_at,
       altar_month:altar_months ( id, month, year, monthly_theme, monthly_verse, start_time, meeting_type ),
       weekly_theme:weekly_themes ( theme, verse, week_number ),
       reminder:reminders ( id, status, sent_at )`
    )
    .in('altar_month_id', altarMonthIds)
    .order('reservation_date', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function releaseReservation(supabaseAdmin, reservationId) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .update({ status: RESERVATION_STATUS.CANCELLED })
    .eq('id', reservationId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getReservationById(supabaseAdmin, reservationId) {
  const { data, error } = await supabaseAdmin
    .from('reservations')
    .select('*, altar_month:altar_months(*), weekly_theme:weekly_themes(*)')
    .eq('id', reservationId)
    .single()

  if (error) throw error
  return data
}
