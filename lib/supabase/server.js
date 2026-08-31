import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

/**
 * Cliente Supabase para Server Components / Route Handlers que necesitan
 * conocer la SESION del usuario autenticado (panel admin). Usa la anon key
 * pero respeta las cookies de auth, por lo que RLS aplica como usuario real.
 */
export function createServerSupabaseClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value
        },
        set(name, value, options) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch {
            // Se puede ignorar cuando se llama desde un Server Component
            // sin posibilidad de escribir cookies (Next.js lo maneja en middleware).
          }
        },
        remove(name, options) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch {
            // ver nota arriba
          }
        },
      },
    }
  )
}

/**
 * Obtiene el usuario autenticado y su perfil (con rol). Devuelve null si
 * no hay sesion o si el perfil no existe.
 */
export async function getAuthenticatedAdmin() {
  const supabase = createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .single()

  if (!profile) return null

  return { user, profile }
}
