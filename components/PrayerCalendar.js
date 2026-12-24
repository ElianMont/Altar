'use client'

import { useMemo } from 'react'
import CalendarDay from '@/components/CalendarDay'
import { WEEKDAY_FULL_LABELS } from '@/lib/constants'
import { getCalendarWeeks, getMonthLabel, getTodayIsoDate, isPastIsoDate } from '@/utils/date'

export default function PrayerCalendar({ month, year, reservedDates, selectedDate, onSelectDate }) {
  const today = getTodayIsoDate()
  const weeks = useMemo(() => getCalendarWeeks(month, year), [month, year])

  return (
    <section className="space-y-4">
      <div>
        <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.18em] text-gold-600">Reserva tu día</p>
        <h2 className="mt-1 text-xl font-black tracking-tight text-navy-950">
          Selecciona el día para participar
        </h2>
        <p className="mt-1 text-sm text-navy-500">
          Lunes a viernes · Fechas disponibles en verde
        </p>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-navy-100/80 bg-white shadow-[0_14px_40px_rgba(13,28,49,0.07)]">
        <div className="flex items-center justify-between border-b border-navy-100/70 bg-navy-50/70 px-5 py-4">
          <p className="text-sm font-black tracking-wide text-navy-800">
            {getMonthLabel(month)} {year}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Disponible
          </div>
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
