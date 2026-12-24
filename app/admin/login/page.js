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
    <main className="min-h-screen bg-navy-50 px-4 py-6 sm:flex sm:items-center sm:justify-center sm:px-6">
      <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-navy-200 bg-white shadow-[0_24px_70px_rgba(13,28,49,0.18)] sm:grid sm:min-h-[620px] sm:grid-cols-[1.05fr_0.95fr]">
        <aside
          className="relative hidden min-h-[620px] bg-cover bg-center sm:block"
          style={{ backgroundImage: "url('/church-temple.png')" }}
        >
          <div className="absolute inset-0 bg-navy-950/65" />
          <div className="relative flex h-full flex-col justify-between p-10 text-white">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold-300">Altar de Oración</p>
              <h2 className="mt-3 max-w-sm text-3xl font-black leading-tight">
                Administración eclesiástica
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-navy-100">
                Gestiona meses, reservas y recordatorios desde un panel claro y seguro.
              </p>
            </div>
          </div>
        </aside>

        <section className="flex min-h-[580px] flex-col justify-center px-5 py-8 sm:min-h-0 sm:px-10">
          <div className="mb-8 text-center sm:text-left">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-950 text-xl text-gold-300 shadow-md sm:mx-0" suppressHydrationWarning>
              ✝
            </div>
            <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-gold-600">Acceso administrativo</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-navy-950">Iniciar sesión</h1>
            <p className="mt-2 text-sm text-navy-500">Iglesia Internacional del Evangelio Cuadrangular de Tocumen</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <ErrorBanner message={error} />

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-navy-700">Correo electrónico</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@iglesia.com"
                    className="w-full rounded-xl border-2 border-navy-200 bg-white py-3 pl-10 pr-4 text-sm text-navy-950 outline-none transition placeholder:text-navy-400 focus:border-navy-600 focus:ring-4 focus:ring-navy-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-navy-700">Contraseña</label>
                <div className="group relative">
                  <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                    </svg>
                  </div>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border-2 border-navy-200 bg-white py-3 pl-10 pr-4 text-sm text-navy-950 outline-none transition placeholder:text-navy-400 focus:border-navy-600 focus:ring-4 focus:ring-navy-100"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-navy-950 px-4 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-navy-950/20 transition hover:bg-navy-800 active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Ingresando...
                </span>
              ) : 'Ingresar al panel'}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-navy-600 transition hover:text-navy-950"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Volver al inicio
          </Link>
        </section>
      </div>
    </main>
  )
}
