'use client'

import { createBrowserClient } from '@supabase/ssr'

let browserClient

/**
 * Cliente Supabase para el navegador (frontend publico y panel admin).
 * Usa unicamente la anon key: solo puede leer datos no sensibles y
 * ejecutar las funciones RPC expuestas en sql/schema.sql.
 */
export function createClient() {
  if (browserClient) return browserClient

  browserClient = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )

  return browserClient
}
