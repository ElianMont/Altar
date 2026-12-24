import { formatDateLong } from '@/utils/date'

export default function ReservationConfirmation({ reservation, month, weeklyTheme }) {
  return (
    <section className="space-y-4 rounded-[1.75rem] border-2 border-emerald-200 bg-white p-6 text-center shadow-[0_16px_40px_rgba(13,28,49,0.08)]">
      <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white">✓</p>
      <h2 className="text-xl font-extrabold text-navy-900">¡Participación confirmada!</h2>
      <p className="text-navy-700">
        Gracias, <span className="font-bold">{reservation.full_name}</span>.
        <br />
        Tu participación ha sido registrada.
      </p>

      <div className="space-y-1 rounded-xl bg-white p-4 text-left shadow-sm">
        <p className="capitalize text-navy-800">📅 {formatDateLong(reservation.reservation_date)}</p>
        <p className="text-navy-800">⏰ {month.start_time}</p>
        <p className="text-navy-800">💻 Vía {month.meeting_type}</p>
      </div>

      <div className="space-y-3 rounded-xl bg-white p-4 text-left shadow-sm">
        <div>
          <p className="text-xs font-semibold text-navy-500">Tema del mes</p>
          <p className="font-bold text-navy-900">{month.monthly_theme}</p>
        </div>
        {weeklyTheme ? (
          <div>
            <p className="text-xs font-semibold text-navy-500">Tema semanal</p>
            <p className="font-bold text-navy-900">{weeklyTheme.theme}</p>
            {weeklyTheme.verse ? <p className="text-sm text-navy-500">📖 {weeklyTheme.verse}</p> : null}
            {weeklyTheme.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={weeklyTheme.image_url}
                alt={weeklyTheme.theme}
                className="mt-2 w-full rounded-xl object-cover"
              />
            ) : null}
          </div>
        ) : null}
      </div>

      <p className="font-semibold text-navy-700">
        ¡Gracias por ser parte de este tiempo de oración! ✨
      </p>
    </section>
  )
}
