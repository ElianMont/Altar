'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { MONTH_LABELS_ES, REMINDER_DAYS_OPTIONS } from '@/lib/constants'
import { validateImageFile, validateMonthForm } from '@/utils/validation'

const DEFAULT_MEETING_URL = 'https://us02web.zoom.us/j/3614354786?pwd=MmFzbjFSQk9Nb08vSGRSY0k3MzRyQT09'

const emptyMonth = {
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  monthly_theme: '',
  monthly_verse: '',
  monthly_description: '',
  start_time: '5:00 a. m.',
  meeting_type: 'Zoom',
  meeting_url: DEFAULT_MEETING_URL,
  reminder_days_before: 1,
  flyer_url: null,
}

export default function MonthForm({ initialMonth }) {
  const router = useRouter()
  const isEditing = Boolean(initialMonth?.id)
  const [form, setForm] = useState(initialMonth ?? emptyMonth)
  const [flyerFile, setFlyerFile] = useState(null)
  const [flyerPreview, setFlyerPreview] = useState(initialMonth?.flyer_url ?? null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleFlyerChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const { valid, error } = validateImageFile(file)
    if (!valid) {
      setErrors((prev) => ({ ...prev, flyer: error }))
      return
    }

    setErrors((prev) => ({ ...prev, flyer: undefined }))
    setFlyerFile(file)
    setFlyerPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const { valid, errors: validationErrors } = validateMonthForm({
      month: form.month,
      year: form.year,
      monthlyTheme: form.monthly_theme,
      monthlyVerse: form.monthly_verse,
    })
    setErrors(validationErrors)
    if (!valid) return

    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('month', form.month)
      formData.append('year', form.year)
      formData.append('monthlyTheme', form.monthly_theme)
      formData.append('monthlyVerse', form.monthly_verse)
      formData.append('monthlyDescription', form.monthly_description ?? '')
      formData.append('startTime', form.start_time)
      formData.append('meetingType', form.meeting_type)
      formData.append('meetingUrl', form.meeting_url ?? '')
      formData.append('reminderDaysBefore', form.reminder_days_before)
      if (flyerFile) formData.append('flyer', flyerFile)

      const url = isEditing ? `/api/admin/months/${initialMonth.id}` : '/api/admin/months'
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        body: formData,
      })

      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo guardar el mes.')
        return
      }

      router.push(`/admin/months/${result.month.id}`)
      router.refresh()
    } catch {
      setServerError('Ocurrió un error de conexión.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteFlyer() {
    if (!isEditing || !flyerPreview) return
    const confirmed = window.confirm('¿Eliminar el flyer actual?')
    if (!confirmed) return

    setSaving(true)
    setServerError('')
    try {
      const response = await fetch(`/api/admin/months/${initialMonth.id}/flyer`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo eliminar el flyer.')
        return
      }
      setFlyerPreview(null)
      setFlyerFile(null)
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  async function handleActivate() {
    if (!isEditing) return
    setSaving(true)
    setServerError('')
    try {
      const response = await fetch(`/api/admin/months/${initialMonth.id}/activate`, {
        method: 'POST',
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo activar el mes.')
        return
      }
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  async function handleDeactivate() {
    if (!isEditing) return
    const confirmed = window.confirm('¿Desactivar este mes? Los usuarios no podrán ver el calendario ni hacer reservas.')
    if (!confirmed) return
    setSaving(true)
    setServerError('')
    try {
      const response = await fetch(`/api/admin/months/${initialMonth.id}/activate`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo desactivar el mes.')
        return
      }
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteMonth() {
    if (!isEditing || initialMonth.active) return

    const confirmed = window.confirm(
      '¿Eliminar definitivamente este mes desactivado? Se eliminarán sus temas, reservas y recordatorios.'
    )
    if (!confirmed) return

    setSaving(true)
    setServerError('')
    try {
      const response = await fetch(`/api/admin/months/${initialMonth.id}`, {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo eliminar el mes.')
        return
      }
      router.push('/admin/months')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <ErrorBanner message={serverError} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Mes</label>
          <select
            value={form.month}
            onChange={(event) => updateField('month', Number(event.target.value))}
            className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
          >
            {MONTH_LABELS_ES.map((label, index) => (
              <option key={label} value={index + 1}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Año</label>
          <input
            type="number"
            value={form.year}
            onChange={(event) => updateField('year', Number(event.target.value))}
            className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Tema del mes*</label>
        <input
          type="text"
          value={form.monthly_theme}
          onChange={(event) => updateField('monthly_theme', event.target.value)}
          placeholder="Ej. Derribando Fortalezas"
          className={`w-full rounded-xl border px-3 py-3 text-navy-900 ${errors.monthlyTheme ? 'border-alert' : 'border-navy-200'}`}
        />
        {errors.monthlyTheme ? <p className="mt-1 text-xs text-alert">{errors.monthlyTheme}</p> : null}
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Versículo del mes*</label>
        <input
          type="text"
          value={form.monthly_verse}
          onChange={(event) => updateField('monthly_verse', event.target.value)}
          placeholder="Ej. 2 Corintios 10:4-5"
          className={`w-full rounded-xl border px-3 py-3 text-navy-900 ${errors.monthlyVerse ? 'border-alert' : 'border-navy-200'}`}
        />
        {errors.monthlyVerse ? <p className="mt-1 text-xs text-alert">{errors.monthlyVerse}</p> : null}
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Descripción</label>
        <textarea
          value={form.monthly_description ?? ''}
          onChange={(event) => updateField('monthly_description', event.target.value)}
          rows={3}
          className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Horario</label>
          <input
            type="text"
            value={form.start_time}
            onChange={(event) => updateField('start_time', event.target.value)}
            className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-semibold text-navy-800">Modalidad</label>
          <input
            type="text"
            value={form.meeting_type}
            onChange={(event) => updateField('meeting_type', event.target.value)}
            className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Enlace de la reunión</label>
        <input
          type="url"
          value={form.meeting_url ?? ''}
          onChange={(event) => updateField('meeting_url', event.target.value)}
          placeholder="https://zoom.us/..."
          className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Recordatorio</label>
        <select
          value={form.reminder_days_before}
          onChange={(event) => updateField('reminder_days_before', Number(event.target.value))}
          className="w-full rounded-xl border border-navy-200 px-3 py-3 text-navy-900"
        >
          {REMINDER_DAYS_OPTIONS.map((days) => (
            <option key={days} value={days}>
              {days} día{days > 1 ? 's' : ''} antes
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-semibold text-navy-800">Flyer</label>
        {flyerPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={flyerPreview} alt="Vista previa del flyer" className="mb-2 max-h-64 w-full rounded-xl object-cover" />
        ) : null}
        <div className="flex items-center gap-3">
          <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleFlyerChange} />
          {isEditing && flyerPreview ? (
            <button
              type="button"
              onClick={handleDeleteFlyer}
              className="text-xs font-bold text-alert"
            >
              Eliminar flyer
            </button>
          ) : null}
        </div>
        {errors.flyer ? <p className="mt-1 text-xs text-alert">{errors.flyer}</p> : null}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-navy-800 px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear mes'}
        </button>
        {isEditing && !initialMonth.active ? (
          <button
            type="button"
            onClick={handleActivate}
            disabled={saving}
            className="rounded-xl bg-available px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            Activar mes
          </button>
        ) : null}
        {isEditing && initialMonth.active ? (
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={saving}
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 disabled:opacity-60"
          >
            Desactivar mes
          </button>
        ) : null}
        {isEditing && !initialMonth.active ? (
          <button
            type="button"
            onClick={handleDeleteMonth}
            disabled={saving}
            className="rounded-xl border border-red-300 bg-white px-5 py-3 text-sm font-bold text-red-700 disabled:opacity-60"
          >
            Eliminar mes
          </button>
        ) : null}
      </div>
    </form>
  )
}
