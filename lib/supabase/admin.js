import 'server-only'
import { createClient } from '@supabase/supabase-js'

let adminClient

/**
 * Cliente Supabase con la Service Role Key. SOLO debe importarse desde
 * codigo de servidor (Route Handlers en app/api/**). Ignora RLS por completo,
 * por lo que cada Route Handler es responsable de validar permisos antes
 * de usarlo (ver lib/supabase/server.js -> getAuthenticatedAdmin).
 */
export function createAdminClient() {
  if (adminClient) return adminClient

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error(
      'Faltan variables de entorno de Supabase (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)'
    )
  }

  adminClient = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  return adminClient
}
