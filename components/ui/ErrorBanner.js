export default function ErrorBanner({ message }) {
  if (!message) return null

  return (
    <div
      role="alert"
      className="rounded-xl border border-alert/30 bg-red-50 px-4 py-3 text-sm font-medium text-alert"
    >
      ⚠️ {message}
    </div>
  )
}
