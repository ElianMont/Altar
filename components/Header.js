'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function Header({ churchName, monthLabel, logoUrl }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header suppressHydrationWarning className="sticky top-0 z-20 bg-gradient-to-r from-navy-950 to-navy-800 pt-safe-top text-white shadow-lg">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={churchName} className="h-9 w-9 rounded-full object-cover ring-2 ring-white/20" />
          ) : (
            <div suppressHydrationWarning className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl ring-1 ring-white/20">
              <span>🙏</span>
            </div>
          )}
          <div>
            <h1 className="text-sm font-extrabold leading-tight tracking-tight">Altar de Oración</h1>
            {!monthLabel && churchName ? (
              <p className="text-[0.65rem] font-medium text-navy-300">{churchName}</p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {monthLabel ? (
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-2.5 py-1.5 backdrop-blur-sm">
              <span className="text-base">📅</span>
              <div className="leading-tight">
                <p className="text-[0.55rem] font-semibold uppercase tracking-wider text-navy-300">Mes activo</p>
                <p className="text-xs font-bold text-white">{monthLabel}</p>
              </div>
            </div>
          ) : null}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Menú"
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-base transition hover:bg-white/20 active:scale-95"
            >
              <span suppressHydrationWarning>☰</span>
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-11 z-30 w-56 overflow-hidden rounded-xl border border-navy-100/50 bg-white text-navy-800 shadow-2xl">
                <a
                  href="#consultar-reserva"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-3 text-sm font-semibold transition hover:bg-navy-50"
                >
                  <span>🔎</span> Consultar mi reserva
                </a>
                <Link
                  href="/admin/login"
                  onClick={(e) => {
                    e.preventDefault()
                    setMenuOpen(false)
                    router.push('/admin/login')
                  }}
                  className="flex items-center gap-2.5 border-t border-navy-100 px-4 py-3 text-sm font-semibold transition hover:bg-navy-50"
                >
                  <span>🔐</span> Administración
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
