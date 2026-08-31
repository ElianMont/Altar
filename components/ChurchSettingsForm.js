'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'

export default function ChurchSettingsForm({ settings }) {
  const [churchName, setChurchName] = useState(settings.church_name)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(settings.logo_url)
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleLogoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    setSaved(false)
    setSaving(true)

    try {
      const formData = new FormData()
      formData.append('churchName', churchName)
      if (logoFile) formData.append('logo', logoFile)

      const response = await fetch('/api/admin/settings', { method: 'PATCH', body: formData })
      const result = await response.json()

      if (!response.ok) {
        setServerError(result.error || 'No se pudo guardar la configuración.')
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
      <p className="font-bold text-navy-900">⛪ Iglesia</p>
      <ErrorBanner message={serverError} />

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Nombre</label>
        <input
          type="text"
          value={churchName}
          onChange={(event) => setChurchName(event.target.value)}
          className="w-full rounded-lg border border-navy-200 px-3 py-2.5 text-navy-900"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-navy-700">Logo</label>
        {logoPreview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoPreview} alt="Logo" className="mb-2 h-16 w-16 rounded-full object-cover" />
        ) : null}
        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleLogoChange} />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-lg bg-navy-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 md:w-auto"
      >
        {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar'}
      </button>
    </form>
  )
}
