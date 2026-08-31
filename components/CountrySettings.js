'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { validateCountrySettings } from '@/utils/validation'

const COMMON_COUNTRIES = [
  { name: 'Panamá', iso: 'PA', code: '507', length: 8, flag: '🇵🇦' },
  { name: 'Costa Rica', iso: 'CR', code: '506', length: 8, flag: '🇨🇷' },
  { name: 'Colombia', iso: 'CO', code: '57', length: 10, flag: '🇨🇴' },
  { name: 'Estados Unidos', iso: 'US', code: '1', length: 10, flag: '🇺🇸' },
]

export default function CountrySettings({ settings }) {
  const [form, setForm] = useState({
    name: settings.default_country,
    iso: settings.default_country_iso,
    code: settings.default_country_code,
    length: settings.default_phone_length,
    flag: settings.default_country_flag,
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function applyPreset(preset) {
    setForm(preset)
    setErrors({})
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    setSaved(false)

    const { valid, errors: validationErrors } = validateCountrySettings(form)
    setErrors(validationErrors)
    if (!valid) return

    setSaving(true)
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          default_country: form.name,
          default_country_iso: form.iso.toUpperCase(),
          default_country_code: form.code,
          default_phone_length: Number(form.length),
          default_country_flag: form.flag,
        }),
      })
      const result = await response.json()
      if (!response.ok) {
        setServerError(result.error || 'No se pudo guardar la configuración de país.')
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
      <p className="font-bold text-navy-900">🌎 País predeterminado</p>
      <ErrorBanner message={serverError} />

      <div className="flex flex-wrap gap-2">
        {COMMON_COUNTRIES.map((preset) => (
          <button
            type="button"
            key={preset.iso}
            onClick={() => applyPreset(preset)}
            className="rounded-full border border-navy-200 px-3 py-1.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
          >
            {preset.flag} {preset.name} +{preset.code}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-700">País</label>
          <input
            type="text"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-navy-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-700">Bandera (emoji)</label>
          <input
            type="text"
            value={form.flag}
            onChange={(event) => setForm((prev) => ({ ...prev, flag: event.target.value }))}
            className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-navy-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-700">Código ISO</label>
          <input
            type="text"
            maxLength={2}
            value={form.iso}
            onChange={(event) => setForm((prev) => ({ ...prev, iso: event.target.value }))}
            className={`w-full rounded-lg border px-3 py-2.5 uppercase text-navy-900 ${errors.iso ? 'border-alert' : 'border-navy-200'}`}
          />
          {errors.iso ? <p className="mt-1 text-xs text-alert">{errors.iso}</p> : null}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-navy-700">Código internacional</label>
          <input
            type="text"
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.replace(/\D/g, '') }))}
            className={`w-full rounded-lg border px-3 py-2.5 text-navy-900 ${errors.code ? 'border-alert' : 'border-navy-200'}`}
          />
          {errors.code ? <p className="mt-1 text-xs text-alert">{errors.code}</p> : null}
        </div>
        <div className="col-span-2">
          <label className="mb-1 block text-xs font-semibold text-navy-700">Longitud del número local</label>
          <input
            type="number"
            value={form.length}
            onChange={(event) => setForm((prev) => ({ ...prev, length: event.target.value }))}
            className={`w-full rounded-lg border px-3 py-2.5 text-navy-900 ${errors.length ? 'border-alert' : 'border-navy-200'}`}
          />
          {errors.length ? <p className="mt-1 text-xs text-alert">{errors.length}</p> : null}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 md:w-auto"
      >
        {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar país'}
      </button>
    </form>
  )
}
