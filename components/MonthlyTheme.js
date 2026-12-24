export default function MonthlyTheme({ theme, verse, description }) {
  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border-2 border-gold-200 bg-white p-6 shadow-[0_12px_35px_rgba(13,28,49,0.08)]">
      <div className="relative">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-gold-200 bg-gold-50 text-gold-600" suppressHydrationWarning>
            ✝
          </span>
          <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.2em] text-gold-600">
            Tema del mes
          </p>
        </div>
        <h2 className="mt-4 text-2xl font-black leading-tight tracking-tight text-navy-950 sm:text-[1.7rem]">{theme}</h2>
        {verse ? (
          <p className="mt-3 flex items-start gap-2 text-sm font-bold text-navy-600">
            <span className="mt-px text-gold-500">“</span>
            <span>{verse}</span>
          </p>
        ) : null}
        {description ? (
          <p className="mt-3 text-sm leading-relaxed text-navy-600">{description}</p>
        ) : null}
      </div>
    </section>
  )
}
