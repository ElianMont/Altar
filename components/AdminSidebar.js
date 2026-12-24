'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { APP_VERSION } from '@/lib/constants'

const LINKS = [
  { href: '/admin', label: 'Dashboard', icon: '▦', exact: true },
  { href: '/admin/months', label: 'Meses', icon: '🗓' },
  { href: '/admin/reservations', label: 'Reservas', icon: '📋' },
  { href: '/admin/settings', label: 'Configuración', icon: '⚙' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <nav suppressHydrationWarning className="relative z-40 flex w-full flex-row items-center justify-between gap-1 border-b border-navy-100 bg-white px-2 pb-2 pt-safe-top shadow-[0_4px_14px_rgba(13,28,49,0.08)] md:sticky md:top-0 md:z-auto md:min-h-screen md:w-[250px] md:flex-none md:flex-col md:items-stretch md:justify-start md:border-b-0 md:border-r md:border-navy-800 md:bg-navy-950 md:px-4 md:py-5 md:shadow-none">

      {/* Branding — solo desktop */}
      <div className="hidden md:flex md:items-center md:gap-3 md:px-2 md:pb-8">
        <div
          suppressHydrationWarning
          className="flex h-10 w-10 items-center justify-center rounded-2xl border border-gold-300/30 bg-navy-800 text-xl text-gold-300"
        >
          <span suppressHydrationWarning>✝</span>
        </div>
        <div>
          <p className="text-sm font-extrabold text-white">Altar Admin</p>
          <p className="text-[0.6rem] font-medium text-navy-500">Panel de administración</p>
        </div>
      </div>

      {/* Sección label */}
      <p className="hidden px-2 pb-1.5 text-[0.55rem] font-bold uppercase tracking-widest text-navy-600 md:block">
        Navegación
      </p>

      {/* Links */}
      {LINKS.map((link) => {
        const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`group flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[0.58rem] font-extrabold leading-tight transition-all md:flex-none md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${
              isActive
                ? 'bg-gold-400 text-navy-950 shadow-[0_6px_14px_rgba(214,172,71,0.22)]'
                : 'text-navy-600 hover:bg-navy-50 md:text-navy-400 md:hover:bg-white/8 md:hover:text-white'
            }`}
          >
            <span
              suppressHydrationWarning
              className={`text-[1.05rem] md:text-sm ${isActive ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'}`}
            >
              {link.icon}
            </span>
            <span className="md:font-medium">{link.label}</span>
          </Link>
        )
      })}

      {/* Logout */}
      <div className="hidden md:mt-auto md:block md:border-t md:border-white/5 md:pt-3">
        <div className="mb-2 flex items-center justify-between rounded-xl px-3 py-2">
          <span className="text-[0.6rem] font-bold uppercase tracking-widest text-navy-500">Versión</span>
          <span className="rounded-lg border border-navy-700 bg-navy-900 px-2 py-1 text-xs font-extrabold text-gold-300">
            v{APP_VERSION}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-500 transition hover:bg-white/8 hover:text-white"
        >
          <span suppressHydrationWarning className="text-sm opacity-70">🚪</span>
          <span>Cerrar sesión</span>
        </button>
      </div>

      {/* Logout mobile */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[0.58rem] font-extrabold leading-tight text-navy-600 transition hover:bg-navy-50 md:hidden"
      >
        <span suppressHydrationWarning className="text-base opacity-70">🚪</span>
        <span>Salir</span>
      </button>
    </nav>
  )
}
