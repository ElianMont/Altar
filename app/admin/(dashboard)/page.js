import AdminDashboard from '@/components/AdminDashboard'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getActiveMonth } from '@/services/months.service'
import { getBusinessDaysInMonth, getTodayIsoDate } from '@/utils/date'
import { createAdminClient } from '@/lib/supabase/admin'
import { getReservedDates } from '@/services/reservations.service'
import { listPendingReminders } from '@/services/reminders.service'

export default async function AdminHomePage() {
  const supabase = createServerSupabaseClient()
  const activeMonth = await getActiveMonth(supabase)

  if (!activeMonth) {
    return <AdminDashboard activeMonth={null} />
  }

  const supabaseAdmin = createAdminClient()
  const businessDays = getBusinessDaysInMonth(activeMonth.month, activeMonth.year)
  const reservedDates = await getReservedDates(supabaseAdmin, activeMonth.id)
  const pendingReminders = await listPendingReminders(supabaseAdmin, getTodayIsoDate())

  return (
    <AdminDashboard
      activeMonth={activeMonth}
      availableCount={businessDays.length - reservedDates.size}
      reservedCount={reservedDates.size}
      pendingReminders={pendingReminders.length}
    />
  )
}
