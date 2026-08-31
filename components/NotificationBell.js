'use client'

import { useState } from 'react'
import ReminderCard from '@/components/ReminderCard'
import EmptyState from '@/components/ui/EmptyState'

export default function NotificationBell({ reminders, reminderTemplate, country, onMarkSent }) {
  const [open, setOpen] = useState(false)
  const count = reminders?.length ?? 0

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Recordatorios"
        className="relative flex h-11 w-11 items-center justify-center rounded-full bg-navy-800 text-xl text-white"
      >
        🔔
        {count > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-alert px-1 text-xs font-bold text-white">
            {count}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-30 mt-2 w-80 max-w-[90vw] rounded-2xl border border-navy-100 bg-white p-3 shadow-xl">
          <p className="mb-2 px-1 text-sm font-bold text-navy-800">Recordatorios</p>
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {count === 0 ? (
              <EmptyState icon="✅" title="Sin recordatorios pendientes" />
            ) : (
              reminders.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  reminderTemplate={reminderTemplate}
                  country={country}
                  onMarkSent={onMarkSent}
                />
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
