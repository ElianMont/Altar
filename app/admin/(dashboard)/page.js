import AdminDashboard from '@/components/AdminDashboard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getActiveMonths } from '@/services/months.service'
import { getBusinessDaysInMonth, getTodayIsoDate } from '@/utils/date'
import { createAdminClient } from '@/lib/supabase/admin'
import { getReservedDates } from '@/services/reservations.service'
import { listPendingReminders } from '@/services/reminders.service'

export default async function AdminHomePage() {
  const supabase = createServerSupabaseClient()
  const activeMonths = await getActiveMonths(supabase)

  if (!activeMonths.length) {
    return <AdminDashboard months={[]} />
  }

  const supabaseAdmin = createAdminClient()

  // Estadisticas por cada mes activo (pueden ser varios a la vez).
  const months = await Promise.all(
    activeMonths.map(async (activeMonth) => {
      const businessDays = getBusinessDaysInMonth(activeMonth.month, activeMonth.year)
      const reservedDates = await getReservedDates(supabaseAdmin, activeMonth.id)

      return {
        ...activeMonth,
        availableCount: businessDays.length - reservedDates.size,
        reservedCount: reservedDates.size,
        totalDays: businessDays.length,
      }
    })
  )

  const pendingReminders = await listPendingReminders(supabaseAdmin, getTodayIsoDate())

  return <AdminDashboard months={months} pendingReminders={pendingReminders.length} />
}
