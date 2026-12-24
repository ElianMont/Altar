import { formatDateLong } from '@/utils/date'

export default function SelectedDayCard({ isoDate, monthlyTheme, weeklyTheme }) {
  return (
    <section className="rounded-[1.75rem] border-2 border-navy-100 bg-white p-5 shadow-[0_12px_35px_rgba(13,28,49,0.07)]">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700" suppressHydrationWarning>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3.75 9h16.5M5.25 5.25h13.5A1.5 1.5 0 0 1 20.25 6.75v12A1.5 1.5 0 0 1 18.75 20.25H5.25a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5.25 5.25Z" />
          </svg>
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
