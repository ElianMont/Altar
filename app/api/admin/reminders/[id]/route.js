import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { markReminderSent } from '@/services/reminders.service'

export async function PATCH(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const reminder = await markReminderSent(supabaseAdmin, params.id, guard.admin.profile.id)
    return NextResponse.json({ reminder })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo actualizar el recordatorio.')
  }
}
