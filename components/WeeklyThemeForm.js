'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { formatDateRangeShort } from '@/utils/date'
import { validateImageFile, validateWeeklyThemeForm } from '@/utils/validation'

export default function WeeklyThemeForm({ altarMonthId, weekNumber, startDate, endDate, initialTheme, onSaved }) {
  const [theme, setTheme] = useState(initialTheme?.theme ?? '')
  const [verse, setVerse] = useState(initialTheme?.verse ?? '')
  const [description, setDescription] = useState(initialTheme?.description ?? '')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(initialTheme?.image_url ?? null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleImageChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const { valid, error } = validateImageFile(file)
    if (!valid) {
      setErrors((prev) => ({ ...prev, image: error }))
      return
    }

    setErrors((prev) => ({ ...prev, image: undefined }))
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    setSaved(false)

    const { valid, errors: validationErrors } = validateWeeklyThemeForm({ startDate, endDate, theme, verse })
    setErrors((prev) => ({ ...prev, ...validationErrors }))
    if (!valid) return

    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('altarMonthId', altarMonthId)
      formData.append('weekNumber', weekNumber)
      formData.append('startDate', startDate)
      formData.append('endDate', endDate)
      formData.append('theme', theme)
      formData.append('verse', verse)
      formData.append('description', description ?? '')
      if (imageFile) formData.append('image', imageFile)

      const url = initialTheme?.id
        ? `/api/admin/weekly-themes/${initialTheme.id}`
        : '/api/admin/weekly-themes'

      const response = await fetch(url, { method: initialTheme?.id ? 'PUT' : 'POST', body: formData })
      const result = await response.json()

      if (!response.ok) {
        setServerError(result.error || 'No se pudo guardar el tema semanal.')
        return
      }

      setSaved(true)
      onSaved?.(result.weeklyTheme)
    } catch {
      setServerError('Ocurrió un error de conexión.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
      <p className="font-bold text-navy-900">
        Semana {weekNumber} · {formatDateRangeShort(startDate, endDate)}
      </p>

      <ErrorBanner message={serverError} />

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Tema</label>
        <input
          type="text"
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
          placeholder="Ej. Fortaleza del temor"
          className={`w-full rounded-lg border px-3 py-2.5 text-navy-900 ${errors.theme ? 'border-alert' : 'border-navy-200'}`}
        />
        {errors.theme ? <p className="mt-1 text-xs text-alert">{errors.theme}</p> : null}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Versículo</label>
        <input
          type="text"
          value={verse}
          onChange={(event) => setVerse(event.target.value)}
          placeholder="Ej. Isaías 41:10"
          className={`w-full rounded-lg border px-3 py-2.5 text-navy-900 ${errors.verse ? 'border-alert' : 'border-navy-200'}`}
        />
        {errors.verse ? <p className="mt-1 text-xs text-alert">{errors.verse}</p> : null}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Descripción</label>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={2}
          className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-navy-900"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Imagen (opcional)</label>
        {imagePreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imagePreview} alt="" className="mb-2 max-h-40 w-full rounded-lg object-cover" />
        ) : null}
        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleImageChange} />
        {errors.image ? <p className="mt-1 text-xs text-alert">{errors.image}</p> : null}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
      >
        {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar'}
      </button>
    </form>
  )
}
