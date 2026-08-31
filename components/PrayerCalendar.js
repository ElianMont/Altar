'use client'

import { useMemo } from 'react'
import CalendarDay from '@/components/CalendarDay'
import { WEEKDAY_FULL_LABELS } from '@/lib/constants'
import { getCalendarWeeks, getMonthLabel, getTodayIsoDate, isPastIsoDate } from '@/utils/date'

export default function PrayerCalendar({ month, year, reservedDates, selectedDate, onSelectDate }) {
  const today = getTodayIsoDate()
  const weeks = useMemo(() => getCalendarWeeks(month, year), [month, year])

  return (
    <section>
      <h2 className="text-base font-extrabold text-navy-900">
        Selecciona el día en que deseas participar
      </h2>
      <p className="mt-0.5 text-sm text-navy-400">
        Días en verde están disponibles · Lunes a viernes
      </p>

      <div className="mt-3 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm">
        <div className="border-b border-navy-50 bg-navy-50/60 px-4 py-3">
          <p className="text-center text-sm font-bold tracking-wide text-navy-700">
            {getMonthLabel(month)} {year}
          </p>
        </div>

        <div className="p-4">
        <div className="grid grid-cols-5 gap-1 text-center text-[0.6rem] font-bold uppercase tracking-wide text-navy-400 sm:text-xs">
          {WEEKDAY_FULL_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="mt-2 flex flex-col gap-1.5">
          {weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-5 gap-1.5">
              {week.map((isoDate, dayIndex) =>
                isoDate ? (
                  <CalendarDay
                    key={isoDate}
                    isoDate={isoDate}
                    status={reservedDates.has(isoDate) ? 'reserved' : 'available'}
                    isPast={isPastIsoDate(isoDate) && isoDate !== today}
                    isSelected={selectedDate === isoDate}
                    onSelect={onSelectDate}
                  />
                ) : (
                  <span key={`empty-${weekIndex}-${dayIndex}`} />
                )
              )}
            </div>
          ))}
        </div>
        </div>
      </div>
    </section>
  )
}
