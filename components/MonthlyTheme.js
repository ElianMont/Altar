export default function MonthlyTheme({ theme, verse, description }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gold-200 bg-white shadow-sm">
      <div className="h-1 bg-gradient-to-r from-gold-400 to-gold-300" />
      <div className="p-5">
        <p className="text-[0.65rem] font-bold uppercase tracking-widest text-gold-500" suppressHydrationWarning>
          <span>🙏</span> Tema del mes
        </p>
        <h2 className="mt-1.5 text-xl font-extrabold leading-snug text-navy-900">{theme}</h2>
        {verse ? (
          <p className="mt-1.5 flex items-start gap-1.5 text-sm font-medium text-navy-500">
            <span className="mt-0.5">📖</span>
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
