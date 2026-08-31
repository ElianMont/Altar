import Link from 'next/link'
import EmptyState from '@/components/ui/EmptyState'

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
        <span className={c.text}>{icon}</span>
      </div>
      <div>
        <p className="text-2xl font-extrabold tracking-tight text-navy-900">{value ?? '—'}</p>
        <p className="mt-0.5 text-xs font-semibold text-navy-400">{label}</p>
      </div>
    </div>
  )
}

export default function AdminDashboard({ activeMonth, availableCount, reservedCount, pendingReminders }) {
  if (!activeMonth) {
    return (
      <EmptyState
        icon="🗓️"
        title="No hay un mes activo"
        description="Crea y activa un mes desde la sección Meses para comenzar a recibir reservas."
      />
    )
  }

  const occupancy = reservedCount + availableCount > 0
    ? Math.round((reservedCount / (reservedCount + availableCount)) * 100)
    : 0

  return (
    <div className="space-y-6">

      {/* Página title */}
      <div>
        <h1 className="text-xl font-extrabold text-navy-900">Dashboard</h1>
        <p className="mt-0.5 text-sm text-navy-400">Resumen del mes activo de oración</p>
      </div>

      {/* Hero: mes activo */}
      <div className="overflow-hidden rounded-2xl border border-gold-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-200" />
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1 min-w-0">
            <span className="inline-block rounded-full bg-gold-50 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-widest text-gold-600 ring-1 ring-gold-100">
              Mes activo
            </span>
            <h2 className="mt-2 truncate text-lg font-extrabold text-navy-900">
              {activeMonth.monthly_theme}
            </h2>
            {activeMonth.monthly_verse ? (
              <p className="mt-1 text-sm text-navy-400">📖 {activeMonth.monthly_verse}</p>
            ) : null}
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
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard icon="✓" label="Días disponibles" value={availableCount} colorKey="available" />
        <StatCard icon="🔒" label="Días reservados" value={reservedCount} colorKey="reserved" />
        <StatCard icon="🔔" label="Recordatorios pend." value={pendingReminders} colorKey="reminders" />
        <StatCard icon="📅" label="Mes / Año" value={`${activeMonth.month}/${activeMonth.year}`} colorKey="month" />
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/reservations"
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-950 active:scale-95"
        >
          <span>📋</span> Ver reservas
        </Link>
        <Link
          href={`/admin/months/${activeMonth.id}`}
          className="inline-flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-5 py-2.5 text-sm font-bold text-navy-700 shadow-sm transition hover:border-navy-300 hover:bg-navy-50 active:scale-95"
        >
          <span>✏️</span> Editar mes activo
        </Link>
      </div>
    </div>
  )
}
