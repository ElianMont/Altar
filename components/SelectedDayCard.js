import { formatDateLong } from '@/utils/date'

export default function SelectedDayCard({ isoDate, monthlyTheme, weeklyTheme }) {
  return (
    <section className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-available/15 text-xl" suppressHydrationWarning>
          📅
        </span>
        <div>
          <p className="text-xs font-semibold text-navy-500">Día seleccionado</p>
          <p className="text-lg font-extrabold capitalize text-available">{formatDateLong(isoDate)}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-navy-100 pt-4">
        <div>
          <p className="text-xs font-semibold text-navy-500" suppressHydrationWarning><span>🙏</span> Tema del mes</p>
          <p className="font-bold text-navy-900">{monthlyTheme?.monthly_theme}</p>
          {monthlyTheme?.monthly_verse ? (
            <p className="text-sm text-navy-500" suppressHydrationWarning><span>📖</span> {monthlyTheme.monthly_verse}</p>
          ) : null}
        </div>

        {weeklyTheme ? (
          <div>
            <p className="text-xs font-semibold text-navy-500" suppressHydrationWarning><span>📖</span> Tema de tu semana</p>
            <p className="font-bold text-navy-900">{weeklyTheme.theme}</p>
            {weeklyTheme.verse ? <p className="text-sm text-navy-500" suppressHydrationWarning><span>📖</span> {weeklyTheme.verse}</p> : null}
            {weeklyTheme.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={weeklyTheme.image_url}
                alt={weeklyTheme.theme}
                className="mt-2 w-full rounded-xl object-cover"
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}
