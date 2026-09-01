'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { createClient } from '@/lib/supabase/client'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const supabase = createClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

      if (signInError) {
        setError('Correo o contraseña incorrectos.')
        return
      }

      router.push('/admin')
      router.refresh()
    } catch {
      setError('Ocurrió un error de conexión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy-900 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-5 rounded-2xl bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <p className="text-4xl">🙏</p>
          <h1 className="mt-2 text-xl font-extrabold text-navy-900">Altar de Oración</h1>
          <p className="text-sm text-navy-500">Acceso de Administración</p>
        </div>

        <ErrorBanner message={error} />

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Correo</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-xl border border-navy-200 px-4 py-3 text-navy-900 outline-none focus:ring-2 focus:ring-navy-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Contraseña</label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-xl border border-navy-200 px-4 py-3 text-navy-900 outline-none focus:ring-2 focus:ring-navy-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-navy-800 px-4 py-3.5 text-base font-bold text-white shadow-md disabled:opacity-60"
        >
          {loading ? 'Ingresando...' : 'Ingresar'}
        </button>

        <Link
          href="/"
          className="block text-center text-sm font-medium text-navy-500 hover:text-navy-700 transition"
        >
          ← Volver al inicio
        </Link>
      </form>
    </main>
  )
}
