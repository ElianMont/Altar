import Link from 'next/link'
import EmptyState from '@/components/ui/EmptyState'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { listMonths } from '@/services/months.service'
import { getMonthLabel } from '@/utils/date'

export default async function AdminMonthsPage() {
  const supabase = createServerSupabaseClient()
  const months = await listMonths(supabase)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-navy-900">Meses</h1>
          <p className="mt-0.5 text-sm text-navy-400">{months.length} mes{months.length !== 1 ? 'es' : ''} registrado{months.length !== 1 ? 's' : ''}</p>
        </div>
        <Link
          href="/admin/months/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-950 active:scale-95"
        >
          <span>+</span> Crear mes
        </Link>
      </div>

      {months.length === 0 ? (
        <EmptyState icon="🗓️" title="Aún no hay meses creados" description="Crea el primer mes para comenzar." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
          {months.map((month, index) => (
            <Link
              key={month.id}
              href={`/admin/months/${month.id}`}
              className={`flex items-center gap-4 px-5 py-4 transition hover:bg-navy-50 ${
                index > 0 ? 'border-t border-navy-50' : ''
              }`}
            >
              {/* Fecha badge */}
              <div className="flex h-11 w-11 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-navy-50 ring-1 ring-navy-100">
                <p className="text-[0.6rem] font-bold uppercase tracking-wide text-navy-400">
                  {month.year}
                </p>
                <p className="text-sm font-extrabold leading-none text-navy-900">
                  {String(month.month).padStart(2, '0')}
                </p>
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="font-bold text-navy-900">
                  {getMonthLabel(month.month)} {month.year}
                </p>
                <p className="mt-0.5 truncate text-sm text-navy-400">{month.monthly_theme}</p>
              </div>

              {/* Badge + arrow */}
              <div className="flex flex-shrink-0 items-center gap-3">
                {month.active ? (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 ring-1 ring-emerald-100">
                    Activo
                  </span>
                ) : (
                  <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-bold text-navy-400 ring-1 ring-navy-100">
                    Inactivo
                  </span>
                )}
                <span className="text-navy-300">›</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
