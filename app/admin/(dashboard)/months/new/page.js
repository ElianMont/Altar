import MonthForm from '@/components/MonthForm'

export default function NewMonthPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold text-navy-900">🗓️ Crear mes</h1>
      <MonthForm initialMonth={null} />
    </div>
  )
}
