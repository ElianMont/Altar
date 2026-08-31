'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { subscribeToPush, unsubscribeFromPush } from '@/services/push.client'

export default function NotificationsSettingsForm({ settings }) {
  const [enabled, setEnabled] = useState(settings.notifications_enabled)
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleToggle() {
    setServerError('')
    setSaving(true)

    try {
      if (!enabled) {
        await subscribeToPush()
      } else {
        await unsubscribeFromPush()
      }

      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notifications_enabled: !enabled }),
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo actualizar la configuración.')
        return
      }

      setEnabled(!enabled)
    } catch (error) {
      setServerError(error.message || 'No se pudo activar las notificaciones en este dispositivo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <p className="font-bold text-navy-900">🔔 Notificaciones</p>
      <ErrorBanner message={serverError} />
      <p className="text-sm text-navy-600">
        Los recordatorios internos (campana y badge) funcionan siempre. Activa esto para además
        recibir una notificación push en este dispositivo.
      </p>
      <button
        type="button"
        onClick={handleToggle}
        disabled={saving}
        className={`rounded-lg px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${
          enabled ? 'bg-reserved' : 'bg-navy-700'
        }`}
      >
        {saving ? 'Procesando...' : enabled ? 'Desactivar notificaciones' : '🔔 Activar notificaciones'}
      </button>
    </div>
  )
}
