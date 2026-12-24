import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSettings, updateSettings } from '@/services/settings.service'
import { BUCKETS, deleteImageByUrl } from '@/services/storage.service'

export async function DELETE() {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const currentSettings = await getSettings(supabaseAdmin)

    if (currentSettings.worship_audio_url) {
      try {
        await deleteImageByUrl(supabaseAdmin, BUCKETS.worshipAudio, currentSettings.worship_audio_url)
      } catch (storageError) {
        console.warn('No se pudo eliminar el MP3 de Supabase Storage:', storageError)
      }
    }

    const { data: settings, error: updateError } = await supabaseAdmin
      .from('settings')
      .update({
        worship_audio_url: null,
        worship_audio_enabled: false,
      })
      .eq('id', true)
      .select()
      .single()

    if (updateError) {
      if (updateError.code === '42703') {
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

    return NextResponse.json({ settings })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo actualizar la configuración.')
  }
}
