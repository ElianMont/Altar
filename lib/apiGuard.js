import { NextResponse } from 'next/server'
import { getAuthenticatedAdmin } from '@/lib/supabase/server'

/**
 * Verifica que la peticion provenga de un administrador autenticado.
 * Uso en un Route Handler:
 *   const guard = await requireAdmin()
 *   if (guard.error) return guard.error
 *   // guard.admin.profile.role, guard.admin.user.id, etc.
 */
export async function requireAdmin() {
  const admin = await getAuthenticatedAdmin()

  if (!admin) {
    return { error: NextResponse.json({ error: 'No autorizado.' }, { status: 401 }) }
  }

  return { admin }
}

export function handleUnexpectedError(error, fallbackMessage) {
  console.error(error)
  return NextResponse.json({ error: fallbackMessage }, { status: 500 })
}
