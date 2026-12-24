import Link from 'next/link'
import EmptyState from '@/components/ui/EmptyState'
import { getMonthLabel } from '@/utils/date'

const STAT_CONFIGS = {
  available: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
  reserved: { bg: 'bg-navy-50', text: 'text-navy-600', ring: 'ring-navy-100' },
  reminders: { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-100' },
  month: { bg: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-100' },
}

function StatIcon({ colorKey }) {
  if (colorKey === 'available') {
    return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" /></svg>
  }
  if (colorKey === 'reserved') {
    return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V7.75a4.5 4.5 0 1 0-9 0v2.75m-1.25 9h11.5a1.25 1.25 0 0 0 1.25-1.25v-6.5A1.25 1.25 0 0 0 18.75 10H5.25A1.25 1.25 0 0 0 4 11.25v6.5A1.25 1.25 0 0 0 5.25 19.25Z" /></svg>
  }
  if (colorKey === 'reminders') {
    return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082A23.848 23.848 0 0 0 18 10.5V9a6 6 0 0 0-12 0v1.5a23.848 23.848 0 0 0 3.143 6.582M8.25 21h7.5" /></svg>
  }
  return <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3.75 9h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5.25 5.25Z" /></svg>
}

function StatCard({ label, value, colorKey }) {
  const c = STAT_CONFIGS[colorKey] || STAT_CONFIGS.month
  return (
    <div className="flex min-h-40 flex-col justify-between rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_8px_24px_rgba(13,28,49,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-[0_12px_30px_rgba(13,28,49,0.08)]">
      <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${c.bg} ${c.ring} ${c.text}`}>
        <StatIcon colorKey={colorKey} />
      </div>
      <div>
        <p className="text-[2rem] font-black leading-none tracking-tight text-navy-950">{value ?? '—'}</p>
        <p className="mt-2 text-xs font-bold text-navy-500">{label}</p>
      </div>
    </div>
  )
}

function MonthCard({ month }) {
  const occupancy =
    month.reservedCount + month.availableCount > 0
      ? Math.round((month.reservedCount / (month.reservedCount + month.availableCount)) * 100)
      : 0

  return (
    <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-[0_10px_30px_rgba(13,28,49,0.06)]">
      <div className="h-1.5 bg-gold-400" />
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-[0.14em] text-gold-600">
            {getMonthLabel(month.month)} {month.year} · activo
          </span>
          <h2 className="mt-2 truncate text-lg font-extrabold text-navy-900">{month.monthly_theme}</h2>
          {month.monthly_verse ? (
            <p className="mt-1 text-sm text-navy-400" suppressHydrationWarning>
              <span>📖</span> {month.monthly_verse}
            </p>
          ) : null}
          <p className="mt-2 text-xs font-medium text-navy-400">
            {month.reservedCount} de {month.totalDays} días reservados
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <p className="text-2xl font-extrabold text-navy-900">{occupancy}%</p>
          <p className="text-xs font-semibold text-navy-400">ocupación</p>
          <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-navy-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${occupancy}%` }}
            />
          </div>
          <Link
            href={`/admin/months/${month.id}`}
            className="mt-2 text-xs font-bold text-navy-600 hover:text-navy-900 hover:underline"
          >
            Editar mes →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard({ months, pendingReminders }) {
  if (!months?.length) {
    return (
      <EmptyState
        icon="🗓️"
        title="No hay un mes activo"
        description="Crea y activa un mes desde la sección Meses para comenzar a recibir reservas."
      />
    )
  }

  const totalAvailable = months.reduce((sum, month) => sum + month.availableCount, 0)
  const totalReserved = months.reduce((sum, month) => sum + month.reservedCount, 0)

  return (
    <div className="space-y-6">
      {/* Página title */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-gold-600">Centro de control</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-navy-950">Dashboard</h1>
          <p className="mt-1 text-sm font-medium text-navy-500">
            {months.length === 1
              ? 'Resumen del mes activo de oración'
              : `Resumen de los ${months.length} meses activos de oración`}
          </p>
        </div>
        {months.length === 1 ? (
          <div className="hidden items-center gap-2 rounded-xl border border-navy-100 bg-white px-3 py-2 text-xs font-bold text-navy-700 shadow-sm sm:flex">
            <svg className="h-4 w-4 text-navy-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3.75 9h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5.25 5.25Z" />
            </svg>
            {getMonthLabel(months[0].month)} {months[0].year}
          </div>
        ) : null}
      </div>

      {/* Un card por cada mes activo */}
      <div className="space-y-3">
        {months.map((month) => (
          <MonthCard key={month.id} month={month} />
        ))}
      </div>

      {/* Stat cards (totales de todos los meses activos) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon="✓" label="Días disponibles" value={totalAvailable} colorKey="available" />
        <StatCard icon="🔒" label="Días reservados" value={totalReserved} colorKey="reserved" />
        <StatCard icon="🔔" label="Recordatorios pend." value={pendingReminders} colorKey="reminders" />
        <StatCard icon="📅" label="Meses activos" value={months.length} colorKey="month" />
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/reservations"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-950 active:scale-95"
        >
          <span suppressHydrationWarning>📋</span> Ver reservas
        </Link>
        <Link
          href="/admin/months"
          className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-5 py-2.5 text-sm font-bold text-navy-700 shadow-sm transition hover:border-navy-300 hover:bg-navy-50 active:scale-95"
        >
          <span suppressHydrationWarning>🗓️</span> Administrar meses
        </Link>
      </div>
    </div>
  )
}
