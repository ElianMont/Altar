export default function EmptyState({ icon = '🙏', title, description }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-10 text-center" suppressHydrationWarning>
      <span className="text-3xl" suppressHydrationWarning>{icon}</span>
      <p className="font-semibold text-navy-800">{title}</p>
      {description ? <p className="text-sm text-navy-500">{description}</p> : null}
    </div>
  )
}
