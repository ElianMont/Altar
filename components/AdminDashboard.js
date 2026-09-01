import Link from 'next/link'
import EmptyState from '@/components/ui/EmptyState'
import { getMonthLabel } from '@/utils/date'

const STAT_CONFIGS = {
  available: { bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-100' },
  reserved: { bg: 'bg-navy-50', text: 'text-navy-600', ring: 'ring-navy-100' },
  reminders: { bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-100' },
  month: { bg: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-100' },
}

function StatCard({ icon, label, value, colorKey }) {
  const c = STAT_CONFIGS[colorKey] || STAT_CONFIGS.month
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-xl ring-1 ${c.bg} ${c.ring}`}>
        <span className={c.text} suppressHydrationWarning>{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-navy-900">{value ?? '—'}</p>
        <p className="mt-0.5 text-xs font-semibold text-navy-400">{label}</p>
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
    <div className="overflow-hidden rounded-2xl border border-gold-200 bg-white shadow-sm">
      <div className="h-1 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-200" />
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-gold-50 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-widest text-gold-600 ring-1 ring-gold-100">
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
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all"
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
      <div>
        <h1 className="text-xl font-extrabold text-navy-900">Dashboard</h1>
        <p className="mt-0.5 text-sm text-navy-400">
          {months.length === 1
            ? 'Resumen del mes activo de oración'
            : `Resumen de los ${months.length} meses activos de oración`}
        </p>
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
