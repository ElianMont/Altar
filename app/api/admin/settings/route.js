import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { updateSettings, getSettings } from '@/services/settings.service'
import {
  BUCKETS,
  deleteImageByUrl,
  uploadLogo,
  uploadWorshipAudio,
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

      if (formData.has('worshipAudioEnabled')) {
        patch.worship_audio_enabled = formData.get('worshipAudioEnabled') === 'true'
      }
      if (formData.has('worshipAudioVolume')) {
        patch.worship_audio_volume = Math.min(100, Math.max(0, Number(formData.get('worshipAudioVolume')) || 0))
      }

      const worshipAudio = formData.get('worshipAudio')
      if (worshipAudio && worshipAudio.size > 0) {
        if (worshipAudio.type !== 'audio/mpeg' && !worshipAudio.name.toLowerCase().endsWith('.mp3')) {
          return NextResponse.json({ error: 'Selecciona un archivo MP3.' }, { status: 400 })
        }
        if (worshipAudio.size > 60 * 1024 * 1024) {
          return NextResponse.json({ error: 'El audio no debe superar 60MB.' }, { status: 400 })
        }

        const currentSettings = await getSettings(supabaseAdmin)
        if (currentSettings.worship_audio_url) {
          await deleteImageByUrl(supabaseAdmin, BUCKETS.worshipAudio, currentSettings.worship_audio_url)
        }
        patch.worship_audio_url = await uploadWorshipAudio(supabaseAdmin, worshipAudio)
      }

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

    const settings = await updateSettings(supabaseAdmin, patch)
    return NextResponse.json({ settings })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo actualizar la configuración.')
  }
}
