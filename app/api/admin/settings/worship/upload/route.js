import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { BUCKETS, deleteImageByUrl } from '@/services/storage.service'
import { getSettings } from '@/services/settings.service'

export async function POST(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const body = await request.json()
    const fileName = body?.fileName?.toString().trim()
    const contentType = body?.contentType?.toString().trim()
    const fileSize = Number(body?.fileSize)

    if (!fileName || !fileName.toLowerCase().endsWith('.mp3')) {
      return NextResponse.json({ error: 'Selecciona un archivo MP3.' }, { status: 400 })
    }
    if (contentType !== 'audio/mpeg' && contentType !== 'audio/mp3') {
      return NextResponse.json({ error: 'El archivo debe tener formato MP3.' }, { status: 400 })
    }
    if (!Number.isFinite(fileSize) || fileSize <= 0) {
      return NextResponse.json({ error: 'No se pudo validar el tamaño del archivo.' }, { status: 400 })
    }
    if (fileSize > 150 * 1024 * 1024) {
      return NextResponse.json({ error: 'El audio no debe superar 150MB.' }, { status: 400 })
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '-')
    const storagePath = `worship-${Date.now()}-${safeName}`

    const currentSettings = await getSettings(supabaseAdmin)
    if (currentSettings.worship_audio_url) {
      try {
        await deleteImageByUrl(supabaseAdmin, BUCKETS.worshipAudio, currentSettings.worship_audio_url)
      } catch (storageError) {
        console.warn('No se pudo eliminar el MP3 anterior:', storageError)
      }
    }

    const { data, error } = await supabaseAdmin.storage
      .from(BUCKETS.worshipAudio)
      .createSignedUploadUrl(storagePath)

    if (error) {
      if (error.statusCode === '404' || error.code === 'InvalidRequest') {
        return NextResponse.json(
          {
            error: 'El bucket worship-audio no existe. Ejecuta sql/add_worship_audio_settings.sql en Supabase.',
            migrationRequired: true,
          },
          { status: 409 }
        )
      }
      throw error
    }

    const { data: publicData } = supabaseAdmin.storage
      .from(BUCKETS.worshipAudio)
      .getPublicUrl(storagePath)

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
      publicUrl: publicData.publicUrl,
      contentType,
    })
  } catch (error) {
    console.error('Worship upload prepare failed:', error)
    return NextResponse.json(
      {
        error: 'No se pudo preparar la subida del audio.',
        supabaseCode: error?.code ?? null,
        supabaseMessage: error?.message ?? null,
        supabaseDetails: error?.details ?? null,
      },
      { status: 500 }
    )
  }
}
