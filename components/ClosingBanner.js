export default function ClosingBanner() {
  return (
    <div className="flex items-center gap-4 rounded-[1.75rem] border border-navy-100 bg-navy-950 px-5 py-5 text-sm text-navy-100 shadow-lg" suppressHydrationWarning>
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl border border-gold-300/30 bg-gold-400/10 text-xl text-gold-300" suppressHydrationWarning>✝</span>
      <p className="leading-relaxed">
        Oremos unos por otros y fortalezcamos nuestra fe cada día.{' '}
        <span className="font-bold">¡Dios escucha tu oración!</span>
      </p>
    </div>
  )
}
