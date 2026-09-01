'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'

const PLACEHOLDERS =
  '{{nombre}} {{fecha}} {{hora}} {{modalidad}} {{tema_mensual}} {{tema_semanal}} {{versiculo_semanal}} {{cuando}}'

const PROFESSIONAL_CONFIRMATION_TEMPLATE = `*Altar de Oracion*\n\nHola {{nombre}},\n\nTu participacion ha sido confirmada exitosamente.\n\n*Detalle de tu asignacion*\n- Fecha: {{fecha}}\n- Hora: {{hora}}\n- Modalidad: {{modalidad}}\n\n*Enfoque espiritual*\n- Tema del mes: {{tema_mensual}}\n- Tema semanal: {{tema_semanal}}\n- Versiculo: {{versiculo_semanal}}\n\nGracias por servir con fidelidad.\nDios te bendiga.`

const PROFESSIONAL_REMINDER_TEMPLATE = `*Recordatorio | Altar de Oracion*\n\nHola {{nombre}},\n\nEste es un recordatorio: te corresponde participar {{cuando}} en el Altar de Oracion.\n\n*Detalle de tu participacion*\n- Fecha: {{fecha}}\n- Hora: {{hora}}\n- Modalidad: {{modalidad}}\n\n*Enfoque espiritual*\n- Tema del mes: {{tema_mensual}}\n- Tema semanal: {{tema_semanal}}\n- Versiculo: {{versiculo_semanal}}\n\nTe animamos a prepararte con oracion y anticipacion.\nBendiciones.`

export default function WhatsAppTemplatesForm({ settings }) {
  const [confirmationTemplate, setConfirmationTemplate] = useState(settings.whatsapp_confirmation_template)
  const [reminderTemplate, setReminderTemplate] = useState(settings.whatsapp_reminder_template)
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function applyProfessionalTemplates() {
    setConfirmationTemplate(PROFESSIONAL_CONFIRMATION_TEMPLATE)
    setReminderTemplate(PROFESSIONAL_REMINDER_TEMPLATE)
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    setSaved(false)
    setSaving(true)

    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp_confirmation_template: confirmationTemplate,
          whatsapp_reminder_template: reminderTemplate,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo guardar la plantilla.')
        return
      }
      setSaved(true)
    } catch {
      setServerError('Ocurrió un error de conexión.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-bold text-navy-900">💬 Plantillas de WhatsApp</p>
        <button
          type="button"
          onClick={applyProfessionalTemplates}
          className="rounded-lg border border-gold-300 bg-gold-50 px-3 py-2 text-xs font-bold text-gold-700 transition hover:bg-gold-100"
        >
          Aplicar plantilla profesional
        </button>
      </div>

      <div className="rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2.5">
        <p className="text-[0.7rem] font-bold uppercase tracking-wider text-navy-700">Variables disponibles</p>
        <p className="mt-1 text-xs text-navy-500">{PLACEHOLDERS}</p>
      </div>

      <p className="text-xs text-navy-500">
        Consejo: usa mensajes breves, con bloques claros y tono pastoral-formal para mejorar lectura y respuesta.
      </p>
      <ErrorBanner message={serverError} />

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Plantilla de confirmación</label>
        <textarea
          value={confirmationTemplate}
          onChange={(event) => setConfirmationTemplate(event.target.value)}
          rows={8}
          className="w-full rounded-lg border border-navy-200 px-3 py-2.5 font-mono text-xs text-navy-900"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Plantilla de recordatorio</label>
        <textarea
          value={reminderTemplate}
          onChange={(event) => setReminderTemplate(event.target.value)}
          rows={8}
          className="w-full rounded-lg border border-navy-200 px-3 py-2.5 font-mono text-xs text-navy-900"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 md:w-auto"
      >
        {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar plantillas'}
      </button>
    </form>
  )
}
