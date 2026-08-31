import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { createMonth } from '@/services/months.service'
import { uploadFlyer } from '@/services/storage.service'
import { validateImageFile, validateMonthForm } from '@/utils/validation'

export async function POST(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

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

  if (flyer && flyer.size > 0) {
    const { valid: validImage, error: imageError } = validateImageFile(flyer)
    if (!validImage) {
      return NextResponse.json({ error: imageError }, { status: 400 })
    }
  }

  const supabaseAdmin = createAdminClient()

  try {
    const createdMonth = await createMonth(supabaseAdmin, {
      month,
      year,
      monthly_theme: monthlyTheme,
      monthly_verse: monthlyVerse,
      monthly_description: monthlyDescription || null,
      start_time: startTime,
      meeting_type: meetingType,
      meeting_url: meetingUrl || null,
      reminder_days_before: reminderDaysBefore,
    })

    if (flyer && flyer.size > 0) {
      const flyerUrl = await uploadFlyer(supabaseAdmin, flyer, createdMonth.id)
      const { data: updated, error: updateError } = await supabaseAdmin
        .from('altar_months')
        .update({ flyer_url: flyerUrl })
        .eq('id', createdMonth.id)
        .select()
        .single()

      if (updateError) throw updateError
      return NextResponse.json({ month: updated }, { status: 201 })
    }

    return NextResponse.json({ month: createdMonth }, { status: 201 })
  } catch (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ya existe un mes creado para ese mes y año.' }, { status: 409 })
    }
    return handleUnexpectedError(error, 'No se pudo crear el mes.')
  }
}
