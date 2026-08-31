import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { listPendingReminders } from '@/services/reminders.service'
import { getTodayIsoDate } from '@/utils/date'

export async function GET() {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const reminders = await listPendingReminders(supabaseAdmin, getTodayIsoDate())
    return NextResponse.json({ reminders })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudieron cargar los recordatorios.')
  }
}
