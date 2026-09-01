'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function Header({ churchName, monthLabel, logoUrl }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header suppressHydrationWarning className="sticky top-0 z-20 border-b border-white/5 bg-navy-950 pt-safe-top text-white">
      <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={churchName} className="h-10 w-10 rounded-xl object-cover ring-1 ring-white/15 shadow-lg" />
          ) : (
            <div suppressHydrationWarning className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-white/15 to-white/5 text-xl shadow-lg ring-1 ring-white/10">
              <span>🙏</span>
            </div>
          )}
          <div>
            <h1 className="text-[0.9rem] font-extrabold leading-tight tracking-tight">Altar de Oración</h1>
            {!monthLabel && churchName ? (
              <p className="text-[0.65rem] font-medium text-navy-400">{churchName}</p>
            ) : null}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2.5">
          {monthLabel ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] px-3 py-2 ring-1 ring-white/10">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400/15 text-sm" suppressHydrationWarning>
                <span>📅</span>
              </div>
              <div className="leading-tight">
                <p className="text-[0.55rem] font-bold uppercase tracking-widest text-gold-400">Mes activo</p>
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
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.07] ring-1 ring-white/10 transition hover:bg-white/15 active:scale-95"
            >
              {menuOpen ? (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>

            {menuOpen ? (
              <div className="absolute right-0 top-12 z-30 w-60 overflow-hidden rounded-xl border border-navy-100 bg-white shadow-2xl shadow-navy-950/20">
                <div className="p-1.5">
                  <a
                    href="#consultar-reserva"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm" suppressHydrationWarning><span>🔎</span></span>
                    Consultar mi reserva
                  </a>
                  <div className="mx-3 my-1 border-t border-navy-100" />
                  <Link
                    href="/admin/login"
                    onClick={(e) => {
                      e.preventDefault()
                      setMenuOpen(false)
                      router.push('/admin/login')
                    }}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm" suppressHydrationWarning><span>🔐</span></span>
                    Administración
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
