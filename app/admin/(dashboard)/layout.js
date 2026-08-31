import AdminSidebar from '@/components/AdminSidebar'
import AdminNotifications from '@/components/AdminNotifications'

export const metadata = {
  title: 'Administración · Altar de Oración',
}

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col-reverse bg-navy-50 md:flex-row">
      <AdminSidebar />

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-navy-100 bg-white/95 px-6 py-3.5 pt-safe-top shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-950 text-sm">
              🙏
            </div>
            <span className="text-navy-300">/</span>
            <p className="text-sm font-semibold text-navy-700">Administración</p>
          </div>
          <AdminNotifications />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  )
}
