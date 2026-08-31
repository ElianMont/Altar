'use client'

import { useCallback, useEffect, useState } from 'react'
import NotificationBell from '@/components/NotificationBell'
import { createClient } from '@/lib/supabase/client'
import { getSettings, toCountryConfig } from '@/services/settings.service'

const POLL_INTERVAL_MS = 60_000

export default function AdminNotifications() {
  const [reminders, setReminders] = useState([])
  const [reminderTemplate, setReminderTemplate] = useState('')
  const [country, setCountry] = useState(null)

  const loadReminders = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/reminders')
      if (!response.ok) return
      const result = await response.json()
      setReminders(result.reminders ?? [])
    } catch {
      // Se ignora: la campana simplemente no se actualizará en este ciclo.
    }
  }, [])

  useEffect(() => {
    async function loadSettings() {
      const supabase = createClient()
      const settings = await getSettings(supabase)
      setCountry(toCountryConfig(settings))
      setReminderTemplate(settings.whatsapp_reminder_template)
    }

    loadSettings()
    loadReminders()

    const interval = setInterval(loadReminders, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [loadReminders])

  async function handleMarkSent(reminderId) {
    await fetch(`/api/admin/reminders/${reminderId}`, { method: 'PATCH' })
    await loadReminders()
  }

  if (!country) return null

  return (
    <NotificationBell
      reminders={reminders}
      reminderTemplate={reminderTemplate}
      country={country}
      onMarkSent={handleMarkSent}
    />
  )
}
