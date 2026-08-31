'use client'

import { useState } from 'react'
import WhatsAppButton from '@/components/WhatsAppButton'
import { formatDateLong, getTodayIsoDate } from '@/utils/date'
import { renderTemplate } from '@/services/settings.service'
import { getInternationalPhone } from '@/utils/phone'

export default function ReminderCard({ reminder, reminderTemplate, country, onMarkSent }) {
  const [saving, setSaving] = useState(false)
  const { reservation } = reminder
  const month = reservation.altar_month
  const weeklyTheme = reservation.weekly_theme

  const when = reservation.reservation_date === getTodayIsoDate() ? 'hoy' : 'mañana'

  const message = renderTemplate(reminderTemplate, {
    nombre: reservation.full_name.split(' ')[0],
    cuando: when,
    fecha: formatDateLong(reservation.reservation_date),
    hora: month.start_time,
    modalidad: month.meeting_type,
    tema_mensual: month.monthly_theme,
    tema_semanal: weeklyTheme?.theme ?? '',
    versiculo_semanal: weeklyTheme?.verse ?? '',
  })

  async function handleMarkSent() {
    setSaving(true)
    try {
      await onMarkSent(reminder.id)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-navy-100 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase text-alert">🔔 Recordatorio pendiente</p>
      <p className="mt-1 font-bold text-navy-900">{reservation.full_name}</p>
      <p className="text-sm text-navy-500">
        📱 {country.flag} {getInternationalPhone(reservation.phone, country)}
      </p>
      <p className="mt-1 text-sm capitalize text-navy-700">📅 {when} · {formatDateLong(reservation.reservation_date)}</p>
      {weeklyTheme ? <p className="text-sm text-navy-700">🙏 {weeklyTheme.theme}</p> : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <WhatsAppButton
          countryCode={reservation.country_code}
          phone={reservation.phone}
          message={message}
          label="💬 Enviar recordatorio"
        />
        <button
          type="button"
          onClick={handleMarkSent}
          disabled={saving}
          className="rounded-xl border border-navy-200 px-4 py-2.5 text-sm font-bold text-navy-700 disabled:opacity-60"
        >
          {saving ? 'Guardando...' : '✓ Marcar como enviado'}
        </button>
      </div>
    </div>
  )
}
