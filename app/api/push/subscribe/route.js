import { NextResponse } from 'next/server'
import { requireAdmin, handleUnexpectedError } from '@/lib/apiGuard'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const subscription = await request.json()
  const { endpoint, keys } = subscription ?? {}

  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    return NextResponse.json({ error: 'Suscripción inválida.' }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    const { error } = await supabaseAdmin.from('push_subscriptions').upsert(
      {
        profile_id: guard.admin.profile.id,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
      },
      { onConflict: 'endpoint' }
    )

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo guardar la suscripción.')
  }
}

export async function DELETE(request) {
  const guard = await requireAdmin()
  if (guard.error) return guard.error

  const { endpoint } = await request.json()
  if (!endpoint) return NextResponse.json({ error: 'Falta el endpoint.' }, { status: 400 })

  const supabaseAdmin = createAdminClient()

  try {
    const { error } = await supabaseAdmin.from('push_subscriptions').delete().eq('endpoint', endpoint)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    return handleUnexpectedError(error, 'No se pudo eliminar la suscripción.')
  }
}
