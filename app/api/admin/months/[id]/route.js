import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { deleteMonth, getMonthById, updateMonth } from '@/services/months.service'
import { deleteFlyer, deleteWeeklyImage, uploadFlyer } from '@/services/storage.service'
import { validateImageFile, validateMonthForm } from '@/utils/validation'

export async function PUT(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const { id } = params
  const formData = await request.formData()
  const month = Number(formData.get('month'))
  const year = Number(formData.get('year'))
  const monthlyTheme = formData.get('monthlyTheme')?.toString() ?? ''
  const monthlyVerse = formData.get('monthlyVerse')?.toString() ?? ''
  const monthlyDescription = formData.get('monthlyDescription')?.toString() ?? ''
  const startTime = formData.get('startTime')?.toString() ?? '5:00 a. m.'
  const meetingType = formData.get('meetingType')?.toString() ?? 'Zoom'
  const meetingUrl = formData.get('meetingUrl')?.toString() ?? ''
  const reminderDaysBefore = Number(formData.get('reminderDaysBefore')) || 1
  const flyer = formData.get('flyer')

  const { valid, errors } = validateMonthForm({ month, year, monthlyTheme, monthlyVerse })
  if (!valid) {
    return NextResponse.json({ error: 'Datos inválidos.', fieldErrors: errors }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    const existingMonth = await getMonthById(supabaseAdmin, id)

    let flyerUrl = existingMonth.flyer_url
    if (flyer && flyer.size > 0) {
      const { valid: validImage, error: imageError } = validateImageFile(flyer)
      if (!validImage) {
        return NextResponse.json({ error: imageError }, { status: 400 })
      }

      if (existingMonth.flyer_url) await deleteFlyer(supabaseAdmin, existingMonth.flyer_url)
      flyerUrl = await uploadFlyer(supabaseAdmin, flyer, id)
    }

    const updatedMonth = await updateMonth(supabaseAdmin, id, {
      month,
      year,
      monthly_theme: monthlyTheme,
      monthly_verse: monthlyVerse,
      monthly_description: monthlyDescription || null,
      start_time: startTime,
      meeting_type: meetingType,
      meeting_url: meetingUrl || null,
      reminder_days_before: reminderDaysBefore,
      flyer_url: flyerUrl,
    })

    return NextResponse.json({ month: updatedMonth })
  } catch (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ya existe un mes creado para ese mes y año.' }, { status: 409 })
    }
    return handleUnexpectedError(error, 'No se pudo actualizar el mes.')
  }
}

export async function DELETE(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()
  const { id } = params

  try {
    const month = await getMonthById(supabaseAdmin, id)
    if (month.active) {
      return NextResponse.json(
        { error: 'No puedes eliminar un mes activo. Primero desactívalo.' },
        { status: 409 }
      )
    }

    const { data: weeklyThemes, error: themesError } = await supabaseAdmin
      .from('weekly_themes')
      .select('image_url')
      .eq('altar_month_id', id)

    if (themesError) throw themesError

    await deleteMonth(supabaseAdmin, id)

    if (month.flyer_url) await deleteFlyer(supabaseAdmin, month.flyer_url)
    for (const theme of weeklyThemes ?? []) {
      if (theme.image_url) await deleteWeeklyImage(supabaseAdmin, theme.image_url)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error.code === 'MONTH_ACTIVE') {
      return NextResponse.json(
        { error: 'No puedes eliminar un mes activo. Primero desactívalo.' },
        { status: 409 }
      )
    }
    return handleUnexpectedError(error, 'No se pudo eliminar el mes.')
  }
}
