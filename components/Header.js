'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function Header({ churchName, monthLabel, logoUrl }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header suppressHydrationWarning className="sticky top-0 z-30 border-b border-navy-800 bg-navy-950 pt-safe-top text-white shadow-[0_4px_16px_rgba(8,15,28,0.16)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={churchName} className="h-11 w-11 rounded-2xl object-cover ring-1 ring-white/20 shadow-lg" />
          ) : (
            <div suppressHydrationWarning className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-gold-300 bg-navy-800 text-xl shadow-lg shadow-black/20">
              <span aria-hidden="true">✝</span>
            </div>
          )}
          <div>
            <p className="text-[0.64rem] font-bold uppercase tracking-[0.18em] text-gold-300">Altar de Oración</p>
            <h1 className="mt-1 max-w-[210px] text-[0.62rem] font-extrabold leading-[1.15] tracking-tight sm:max-w-[300px] sm:text-[0.72rem] lg:max-w-none lg:text-[0.82rem]">
              Iglesia Internacional del Evangelio Cuadrangular de Tocumen
            </h1>
            {!monthLabel && churchName ? (
              <p className="mt-0.5 text-[0.65rem] font-medium text-navy-300">{churchName}</p>
            ) : null}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2.5">
          {monthLabel ? (
            <div className="hidden items-center gap-2.5 rounded-2xl border border-navy-700 bg-navy-900 px-3 py-2 lg:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-400/15" suppressHydrationWarning>
                <svg className="h-4 w-4 text-gold-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3.75 9h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5.25 5.25Z" />
                </svg>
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
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-navy-700 bg-navy-900 transition hover:bg-navy-800 active:scale-95"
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
