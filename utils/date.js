import { MONTH_LABELS_ES, WEEKDAY_LABELS } from '@/lib/constants'

/**
 * Todas las fechas se manejan como strings 'YYYY-MM-DD' y se parsean en UTC
 * para evitar corrimientos de un dia por zona horaria del navegador/servidor.
 */
export function toISODate(year, month, day) {
  const mm = String(month).padStart(2, '0')
  const dd = String(day).padStart(2, '0')
  return `${year}-${mm}-${dd}`
}

export function parseISODate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

/**
 * ISO day of week: 1 = lunes ... 7 = domingo
 */
export function getIsoWeekday(isoDate) {
  const date = parseISODate(isoDate)
  const jsDay = date.getUTCDay() // 0 = domingo
  return jsDay === 0 ? 7 : jsDay
}

export function isBusinessDay(isoDate) {
  const weekday = getIsoWeekday(isoDate)
  return weekday >= 1 && weekday <= 5
}

/**
 * Genera todas las fechas Lunes-Viernes de un mes/anio dado.
 */
export function getBusinessDaysInMonth(month, year) {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const businessDays = []

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isoDate = toISODate(year, month, day)
    if (isBusinessDay(isoDate)) {
      businessDays.push(isoDate)
    }
  }

  return businessDays
}

/**
 * Arma la grilla de semanas (filas de 5 columnas lunes-viernes, con `null`
 * en los huecos) que usan tanto el calendario publico como el de Administracion.
 */
export function getCalendarWeeks(month, year) {
  const businessDays = getBusinessDaysInMonth(month, year)
  const rows = []
  let currentRow = new Array(5).fill(null)

  businessDays.forEach((isoDate) => {
    const columnIndex = getIsoWeekday(isoDate) - 1 // 0=lunes ... 4=viernes
    currentRow[columnIndex] = isoDate

    if (columnIndex === 4) {
      rows.push(currentRow)
      currentRow = new Array(5).fill(null)
    }
  })

  if (currentRow.some(Boolean)) rows.push(currentRow)
  return rows
}

/**
 * Agrupa los dias habiles en bloques semanales consecutivos (lunes a viernes).
 * Devuelve [{ weekNumber, startDate, endDate, dates: [...] }]
 * Util para que Administracion detecte automaticamente las semanas del mes.
 */
export function groupBusinessDaysIntoWeeks(businessDays) {
  const weeks = []
  let currentWeek = []

  businessDays.forEach((isoDate, index) => {
    const weekday = getIsoWeekday(isoDate)

    if (currentWeek.length > 0) {
      const previousIso = currentWeek[currentWeek.length - 1]
      const previousDate = parseISODate(previousIso)
      const currentDate = parseISODate(isoDate)
      const dayGap = (currentDate - previousDate) / (1000 * 60 * 60 * 24)

      // Nueva semana si retrocedemos a lunes o si hay un salto (fin de semana/mes)
      if (weekday === 1 && previousIso !== isoDate) {
        weeks.push(currentWeek)
        currentWeek = []
      } else if (dayGap > 4) {
        weeks.push(currentWeek)
        currentWeek = []
      }
    }

    currentWeek.push(isoDate)

    if (index === businessDays.length - 1) {
      weeks.push(currentWeek)
    }
  })

  return weeks
    .filter((week) => week.length > 0)
    .map((week, index) => ({
      weekNumber: index + 1,
      startDate: week[0],
      endDate: week[week.length - 1],
      dates: week,
    }))
}

/**
 * Determina automaticamente el tema semanal correspondiente a una fecha,
 * comparando contra el rango [start_date, end_date] de cada weekly_theme.
 * El hermano NUNCA selecciona el tema manualmente.
 */
export function resolveWeekForDate(isoDate, weeklyThemes) {
  if (!weeklyThemes?.length) return null

  return (
    weeklyThemes.find((week) => isoDate >= week.start_date && isoDate <= week.end_date) ?? null
  )
}

export function getWeekdayLabel(isoDate) {
  const weekday = getIsoWeekday(isoDate)
  return WEEKDAY_LABELS[weekday - 1] ?? ''
}

export function getMonthLabel(month) {
  return MONTH_LABELS_ES[month - 1] ?? ''
}

/**
 * "martes 13 de octubre de 2026"
 */
export function formatDateLong(isoDate) {
  const date = parseISODate(isoDate)
  const formatted = new Intl.DateTimeFormat('es-PA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

/**
 * "13/10/2026"
 */
export function formatDateShort(isoDate) {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}

/**
 * "12–16 octubre"
 */
export function formatDateRangeShort(startIso, endIso) {
  const start = parseISODate(startIso)
  const end = parseISODate(endIso)
  const startDay = start.getUTCDate()
  const endDay = end.getUTCDate()
  const monthLabel = getMonthLabel(end.getUTCMonth() + 1).toLowerCase()

  return `${startDay}–${endDay} ${monthLabel}`
}

export function getTodayIsoDate() {
  const now = new Date()
  return toISODate(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate())
}

export function addDaysToIsoDate(isoDate, days) {
  const date = parseISODate(isoDate)
  date.setUTCDate(date.getUTCDate() + days)
  return toISODate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
}

export function isPastIsoDate(isoDate) {
  return isoDate < getTodayIsoDate()
}
