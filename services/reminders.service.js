import { REMINDER_STATUS } from '@/lib/constants'
import { addDaysToIsoDate } from '@/utils/date'

export async function createReminderForReservation(supabaseAdmin, reservation, reminderDaysBefore) {
  const reminderDate = addDaysToIsoDate(reservation.reservation_date, -reminderDaysBefore)

  const { data, error } = await supabaseAdmin
    .from('reminders')
    .insert({
      reservation_id: reservation.id,
      reminder_date: reminderDate,
      status: REMINDER_STATUS.PENDING,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Recordatorios pendientes cuya fecha ya llego (hoy o antes), para el panel
 * de Administracion (campana 🔔 y tarjetas de recordatorio).
 */
export async function listPendingReminders(supabaseAdmin, todayIso) {
  const { data, error } = await supabaseAdmin
    .from('reminders')
    .select(
      `id, reminder_date, status,
       reservation:reservations ( id, full_name, country_code, phone, reservation_date,
         altar_month:altar_months ( monthly_theme, monthly_verse, start_time, meeting_type ),
         weekly_theme:weekly_themes ( theme, verse ) )`
    )
    .eq('status', REMINDER_STATUS.PENDING)
    .lte('reminder_date', todayIso)
    .order('reminder_date', { ascending: true })

  if (error) throw error
  return data
}

export async function markReminderSent(supabaseAdmin, reminderId, adminProfileId) {
  const { data, error } = await supabaseAdmin
    .from('reminders')
    .update({
      status: REMINDER_STATUS.SENT,
      sent_at: new Date().toISOString(),
      sent_by: adminProfileId,
    })
    .eq('id', reminderId)
    .select()
    .single()

  if (error) throw error
  return data
}
