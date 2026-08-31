import EmptyState from '@/components/ui/EmptyState'
import ReservationsPageClient from '@/components/ReservationsPageClient'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveMonth } from '@/services/months.service'
import { listReservationsForAdmin } from '@/services/reservations.service'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { getMonthLabel } from '@/utils/date'

export default async function AdminReservationsPage() {
  const supabase = createServerSupabaseClient()
  const activeMonth = await getActiveMonth(supabase)

  if (!activeMonth) {
    return (
      <EmptyState
        icon="🗓️"
        title="No hay un mes activo"
        description="Activa un mes desde la sección Meses para ver sus reservas."
      />
    )
  }

  const supabaseAdmin = createAdminClient()
  const [reservations, settings] = await Promise.all([
    listReservationsForAdmin(supabaseAdmin, activeMonth.id),
    getSettings(supabaseAdmin),
  ])

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-navy-900">Reservas</h1>
        <p className="mt-0.5 text-sm text-navy-400">
          {getMonthLabel(activeMonth.month)} {activeMonth.year} · {activeMonth.monthly_theme}
        </p>
      </div>

      <ReservationsPageClient
        initialReservations={reservations}
        country={toCountryConfig(settings)}
        month={activeMonth}
        confirmationTemplate={settings.whatsapp_confirmation_template}
      />
    </div>
  )
}
