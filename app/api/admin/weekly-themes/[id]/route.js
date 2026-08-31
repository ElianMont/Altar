import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { deleteWeeklyTheme, updateWeeklyTheme } from '@/services/weeklyThemes.service'
import { uploadWeeklyImage } from '@/services/storage.service'
import { validateImageFile, validateWeeklyThemeForm } from '@/utils/validation'

export async function PUT(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const formData = await request.formData()
  const weekNumber = Number(formData.get('weekNumber'))
  const startDate = formData.get('startDate')?.toString()
  const endDate = formData.get('endDate')?.toString()
  const theme = formData.get('theme')?.toString() ?? ''
  const verse = formData.get('verse')?.toString() ?? ''
  const description = formData.get('description')?.toString() ?? ''
  const image = formData.get('image')

  const { valid, errors } = validateWeeklyThemeForm({ startDate, endDate, theme, verse })
  if (!valid) {
    return NextResponse.json({ error: 'Datos inválidos.', fieldErrors: errors }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    let imageUrl
    if (image && image.size > 0) {
      const { valid: validImage, error: imageError } = validateImageFile(image)
      if (!validImage) return NextResponse.json({ error: imageError }, { status: 400 })
      imageUrl = await uploadWeeklyImage(supabaseAdmin, image, params.id)
    }

    const payload = {
      week_number: weekNumber,
      start_date: startDate,
      end_date: endDate,
      theme,
      verse,
      description: description || null,
    }
    if (imageUrl) payload.image_url = imageUrl

    const weeklyTheme = await updateWeeklyTheme(supabaseAdmin, params.id, payload)
    return NextResponse.json({ weeklyTheme })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo actualizar el tema semanal.')
  }
}

export async function DELETE(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    await deleteWeeklyTheme(supabaseAdmin, params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo eliminar el tema semanal.')
  }
}
