import { parseISODate } from '@/utils/date'

export default function CalendarDay({ isoDate, status, isSelected, isPast, onSelect }) {
  const dayNumber = parseISODate(isoDate).getUTCDate()
  const isReserved = status === 'reserved'
  const isDisabled = isReserved || isPast

  let containerClasses = 'flex flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-3 text-center transition-all duration-150 active:scale-95 select-none'

  if (isSelected) {
    containerClasses += ' bg-navy-800 shadow-md'
  } else if (isDisabled) {
    containerClasses += ' bg-navy-50 cursor-not-allowed opacity-60'
  } else {
    containerClasses += ' bg-emerald-50 hover:bg-emerald-100 cursor-pointer'
  }

  const numberClasses = isSelected
    ? 'text-base font-extrabold text-white'
    : isDisabled
    ? 'text-base font-bold text-navy-300'
    : 'text-base font-extrabold text-navy-900'

  const dotClasses = isSelected
    ? 'h-1.5 w-1.5 rounded-full bg-white/70'
    : isDisabled
    ? 'h-1.5 w-1.5 rounded-full bg-navy-300'
    : 'h-1.5 w-1.5 rounded-full bg-emerald-500'

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => !isDisabled && onSelect(isoDate)}
      aria-pressed={isSelected}
      aria-label={`${dayNumber} - ${isReserved ? 'Reservado' : isPast ? 'No disponible' : 'Disponible'}`}
      className={containerClasses}
    >
      <span className={numberClasses}>{dayNumber}</span>
      <span className={dotClasses} />
    </button>
  )
}
