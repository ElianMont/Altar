import EmptyState from '@/components/ui/EmptyState'
import ReservationsPageClient from '@/components/ReservationsPageClient'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveMonths } from '@/services/months.service'
import { listReservationsForMonths } from '@/services/reservations.service'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { getMonthLabel } from '@/utils/date'

export default async function AdminReservationsPage() {
  const supabase = createServerSupabaseClient()
  const activeMonths = await getActiveMonths(supabase)

  if (!activeMonths.length) {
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
    listReservationsForMonths(
      supabaseAdmin,
      activeMonths.map((activeMonth) => activeMonth.id)
    ),
    getSettings(supabaseAdmin),
  ])

  const monthsLabel = activeMonths
    .map((activeMonth) => `${getMonthLabel(activeMonth.month)} ${activeMonth.year}`)
    .join(' · ')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-extrabold text-navy-900">Reservas</h1>
        <p className="mt-0.5 text-sm text-navy-400">
          {activeMonths.length > 1 ? `${activeMonths.length} meses activos: ` : ''}
          {monthsLabel}
        </p>
      </div>

      <ReservationsPageClient
        initialReservations={reservations}
        country={toCountryConfig(settings)}
        months={activeMonths}
        confirmationTemplate={settings.whatsapp_confirmation_template}
      />
    </div>
  )
}
