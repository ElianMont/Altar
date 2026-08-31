import MonthForm from '@/components/MonthForm'
import WeeklyThemeForm from '@/components/WeeklyThemeForm'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getMonthById, suggestWeeksForMonth } from '@/services/months.service'
import { listWeeklyThemesByMonth } from '@/services/weeklyThemes.service'
import { getMonthLabel } from '@/utils/date'

export default async function EditMonthPage({ params }) {
  const supabase = createServerSupabaseClient()
  const month = await getMonthById(supabase, params.id)
  const existingThemes = await listWeeklyThemesByMonth(supabase, params.id)

  const suggestedWeeks = suggestWeeksForMonth(month.month, month.year)
  const themesByWeek = new Map(existingThemes.map((theme) => [theme.week_number, theme]))

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold text-navy-900">
        🗓️ {getMonthLabel(month.month)} {month.year}
      </h1>

      <MonthForm initialMonth={month} />

      <div>
        <h2 className="mb-3 text-lg font-extrabold text-navy-900">📖 Temas semanales</h2>
        <p className="mb-3 text-sm text-navy-500">
          Las semanas laborales (lunes a viernes) se detectan automáticamente según el mes y año.
        </p>
        <div className="space-y-3">
          {suggestedWeeks.map((week) => (
            <WeeklyThemeForm
              key={week.weekNumber}
              altarMonthId={month.id}
              weekNumber={week.weekNumber}
              startDate={week.startDate}
              endDate={week.endDate}
              initialTheme={themesByWeek.get(week.weekNumber)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
