/**
 * Acceso a la tabla `settings` (fila unica de configuracion general).
 * Recibe el cliente de supabase por parametro para funcionar tanto desde
 * componentes cliente (anon) como desde Route Handlers (service role).
 */
export async function getSettings(supabase) {
  const { data, error } = await supabase.from('settings').select('*').single()
  if (error) throw error
  return data
}

export async function updateSettings(supabaseAdmin, patch) {
  const { data, error } = await supabaseAdmin
    .from('settings')
    .update(patch)
    .eq('id', true)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Extrae la configuracion de pais en el formato que consumen utils/phone.js
 * y los componentes de telefono.
 */
export function toCountryConfig(settings) {
  return {
    iso: settings.default_country_iso,
    code: settings.default_country_code,
    length: settings.default_phone_length,
    flag: settings.default_country_flag,
    name: settings.default_country,
  }
}

/**
 * Reemplaza los placeholders {{campo}} de una plantilla de WhatsApp.
 */
export function renderTemplate(template, fields) {
  return Object.entries(fields).reduce(
    (message, [key, value]) => message.replaceAll(`{{${key}}}`, value ?? ''),
    template
  )
}
