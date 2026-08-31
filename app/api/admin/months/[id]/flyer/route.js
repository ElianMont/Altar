import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'
import { getMonthById, updateMonth } from '@/services/months.service'
import { deleteFlyer } from '@/services/storage.service'

export async function DELETE(request, { params }) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const supabaseAdmin = createAdminClient()

  try {
    const month = await getMonthById(supabaseAdmin, params.id)
    if (month.flyer_url) await deleteFlyer(supabaseAdmin, month.flyer_url)

    const updatedMonth = await updateMonth(supabaseAdmin, params.id, { flyer_url: null })
    return NextResponse.json({ month: updatedMonth })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo eliminar el flyer.')
  }
}
