import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { createWeeklyTheme } from '@/services/weeklyThemes.service'
import { uploadWeeklyImage } from '@/services/storage.service'
import { validateImageFile, validateWeeklyThemeForm } from '@/utils/validation'

export async function POST(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const formData = await request.formData()
  const altarMonthId = formData.get('altarMonthId')?.toString()
  const weekNumber = Number(formData.get('weekNumber'))
  const startDate = formData.get('startDate')?.toString()
  const endDate = formData.get('endDate')?.toString()
  const theme = formData.get('theme')?.toString() ?? ''
  const verse = formData.get('verse')?.toString() ?? ''
  const description = formData.get('description')?.toString() ?? ''
  const image = formData.get('image')

  if (!altarMonthId) {
    return NextResponse.json({ error: 'Falta el mes asociado.' }, { status: 400 })
  }

  const { valid, errors } = validateWeeklyThemeForm({ startDate, endDate, theme, verse })
  if (!valid) {
    return NextResponse.json({ error: 'Datos inválidos.', fieldErrors: errors }, { status: 400 })
  }

  if (image && image.size > 0) {
    const { valid: validImage, error: imageError } = validateImageFile(image)
    if (!validImage) return NextResponse.json({ error: imageError }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    const weeklyTheme = await createWeeklyTheme(supabaseAdmin, {
      altar_month_id: altarMonthId,
      week_number: weekNumber,
      start_date: startDate,
      end_date: endDate,
      theme,
      verse,
      description: description || null,
    })

    if (image && image.size > 0) {
      const imageUrl = await uploadWeeklyImage(supabaseAdmin, image, weeklyTheme.id)
      const { data: updated, error: updateError } = await supabaseAdmin
        .from('weekly_themes')
        .update({ image_url: imageUrl })
        .eq('id', weeklyTheme.id)
        .select()
        .single()

      if (updateError) throw updateError
      return NextResponse.json({ weeklyTheme: updated }, { status: 201 })
    }

    return NextResponse.json({ weeklyTheme }, { status: 201 })
  } catch (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ya existe un tema para esa semana.' }, { status: 409 })
    }
    return handleUnexpectedError(error, 'No se pudo crear el tema semanal.')
  }
}
