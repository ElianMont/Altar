import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { setMonthActive } from '@/services/months.service'

export async function POST(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const month = await setMonthActive(supabaseAdmin, params.id, true)
    return NextResponse.json({ month })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo activar el mes.')
  }
}

export async function DELETE(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const month = await setMonthActive(supabaseAdmin, params.id, false)
    return NextResponse.json({ month })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo desactivar el mes.')
  }
}
