import ChurchSettingsForm from '@/components/ChurchSettingsForm'
import CountrySettings from '@/components/CountrySettings'
import WhatsAppTemplatesForm from '@/components/WhatsAppTemplatesForm'
import NotificationsSettingsForm from '@/components/NotificationsSettingsForm'
import WorshipSettingsForm from '@/components/WorshipSettingsForm'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getSettings } from '@/services/settings.service'

export default async function AdminSettingsPage() {
  const supabase = createServerSupabaseClient()
  const settings = await getSettings(supabase)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-navy-900">Configuración</h1>
        <p className="mt-0.5 text-sm text-navy-400">Personaliza la iglesia, país y plantillas de WhatsApp</p>
      </div>
      <ChurchSettingsForm settings={settings} />
      <CountrySettings settings={settings} />
      <WhatsAppTemplatesForm settings={settings} />
      <NotificationsSettingsForm settings={settings} />
      <WorshipSettingsForm settings={settings} />
    </div>
  )
}
