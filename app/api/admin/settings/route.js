import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { updateSettings, getSettings } from '@/services/settings.service'
import {
  BUCKETS,
  deleteImageByUrl,
  uploadLogo,
} from '@/services/storage.service'
import { validateImageFile } from '@/utils/validation'

const ALLOWED_FIELDS = [
  'church_name',
  'default_country',
  'default_country_iso',
  'default_country_code',
  'default_phone_length',
  'default_country_flag',
  'whatsapp_confirmation_template',
  'whatsapp_reminder_template',
  'notifications_enabled',
  'worship_audio_enabled',
  'worship_audio_volume',
  'worship_audio_url',
]

export async function PATCH(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()
  const contentType = request.headers.get('content-type') || ''

  try {
    let patch = {}

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      if (formData.has('churchName')) patch.church_name = formData.get('churchName').toString()

      const logo = formData.get('logo')
      if (logo && logo.size > 0) {
        const { valid, error } = validateImageFile(logo)
        if (!valid) return NextResponse.json({ error }, { status: 400 })

        const currentSettings = await getSettings(supabaseAdmin)
        if (currentSettings.logo_url) await deleteImageByUrl(supabaseAdmin, BUCKETS.branding, currentSettings.logo_url)

        patch.logo_url = await uploadLogo(supabaseAdmin, logo)
      }
    } else {
      const body = await request.json()
      if (body?.worship_audio_remove === true) {
        const currentSettings = await getSettings(supabaseAdmin)
        if (currentSettings.worship_audio_url) {
          await deleteImageByUrl(supabaseAdmin, BUCKETS.worshipAudio, currentSettings.worship_audio_url)
        }
        patch.worship_audio_url = null
        patch.worship_audio_enabled = false
      } else {
        patch = Object.fromEntries(
          Object.entries(body ?? {}).filter(([key]) => ALLOWED_FIELDS.includes(key))
        )
      }
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'No hay cambios para guardar.' }, { status: 400 })
    }

    try {
      const settings = await updateSettings(supabaseAdmin, patch)
      return NextResponse.json({ settings })
    } catch (updateError) {
      if (
        updateError.code === 'PGRST204'
        || updateError.code === '42703'
        || String(updateError.message || '').includes('worship_audio')
      ) {
        return NextResponse.json(
          {
            error: 'La base de datos necesita la migración de audio. Ejecuta sql/add_worship_audio_settings.sql en Supabase.',
            migrationRequired: true,
          },
          { status: 409 }
        )
      }
      throw updateError
    }
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo actualizar la configuración.')
  }
}
