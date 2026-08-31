export default function LoadingSpinner({ label = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-navy-600">
      <div
        className="h-8 w-8 animate-spin rounded-full border-4 border-navy-200 border-t-navy-600"
        role="status"
        aria-label={label}
      />
      <p className="text-sm">{label}</p>
    </div>
  )
}
