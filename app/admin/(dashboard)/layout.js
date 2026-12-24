import AdminSidebar from '@/components/AdminSidebar'
import AdminNotifications from '@/components/AdminNotifications'
import { APP_VERSION } from '@/lib/constants'

export const metadata = {
  title: 'Administración · Altar de Oración',
}

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-navy-50 md:flex md:items-stretch">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-navy-100 bg-white px-4 pt-safe-top shadow-[0_1px_8px_rgba(13,28,49,0.05)] sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-navy-950 text-sm text-gold-300">
              ✝
            </div>
            <div className="hidden h-5 w-px bg-navy-100 sm:block" />
            <p className="hidden text-sm font-bold text-navy-700 sm:block">Administración</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-navy-200 bg-navy-50 px-2 py-1 text-[0.62rem] font-extrabold text-navy-700 md:hidden">
              v{APP_VERSION}
            </span>
            <AdminNotifications />
          </div>
        </header>

        <main className="w-full flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>
      </div>
    </div>
  )
}
