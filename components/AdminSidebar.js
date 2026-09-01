'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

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
    <nav suppressHydrationWarning className="flex w-full flex-row items-center justify-around gap-0.5 border-t border-white/5 bg-navy-950 px-2 py-2 pb-safe-bottom md:min-h-screen md:w-60 md:flex-col md:items-stretch md:justify-start md:self-stretch md:border-r md:border-t-0 md:px-3 md:py-5">

      {/* Branding — solo desktop */}
      <div className="hidden md:flex md:items-center md:gap-3 md:px-2 md:pb-7">
        <div
          suppressHydrationWarning
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-xl ring-1 ring-white/10"
        >
          <span suppressHydrationWarning>🙏</span>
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
            className={`group flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-[0.65rem] font-semibold transition-all md:flex-none md:flex-row md:gap-3 md:px-3 md:py-2.5 md:text-sm ${
              isActive
                ? 'bg-white text-navy-950 shadow-sm'
                : 'text-navy-400 hover:bg-white/8 hover:text-white'
            }`}
          >
            <span
              suppressHydrationWarning
              className={`text-base md:text-sm ${isActive ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}
            >
              {link.icon}
            </span>
            <span className="md:font-medium">{link.label}</span>
          </Link>
        )
      })}

      {/* Logout */}
      <div className="hidden md:mt-auto md:block md:border-t md:border-white/5 md:pt-3">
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
        className="flex flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-[0.65rem] font-semibold text-navy-500 transition hover:bg-white/8 hover:text-white md:hidden"
      >
        <span suppressHydrationWarning className="text-base opacity-70">🚪</span>
        <span>Salir</span>
      </button>
    </nav>
  )
}
