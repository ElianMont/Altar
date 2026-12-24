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

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'Faltan las variables NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    )
  }

  browserClient = createBrowserClient(
    url,
    anonKey
  )

  return browserClient
}
