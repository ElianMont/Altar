'use client'

import { useState } from 'react'
import ErrorBanner from '@/components/ui/ErrorBanner'

export default function WorshipSettingsForm({ settings }) {
  const [enabled, setEnabled] = useState(settings.worship_audio_enabled ?? true)
  const [volume, setVolume] = useState(settings.worship_audio_volume ?? 35)
  const [audioFile, setAudioFile] = useState(null)
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [customAudioUrl, setCustomAudioUrl] = useState(settings.worship_audio_url ?? null)
  const [removed, setRemoved] = useState(false)
  const [migrationRequired, setMigrationRequired] = useState(false)
  const [optimizing, setOptimizing] = useState(false)
  const [optimizationNote, setOptimizationNote] = useState('')

  async function optimizeWorshipAudio(file) {
    setOptimizing(true)
    setOptimizationNote('Optimizing MP3...')
    
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      const maxDuration = 20 * 60
      let tagEnd = 0

      if (bytes.length >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
        const tagSize = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f)
        tagEnd = 10 + tagSize
      }

      const bitrateTable = [
        [],
        [0,32,40,48,56,64,80,96,112,128,160,192,224,256,320,0],
        [0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0],
      ]
      const sampleRates = [[44100,48000,32000,0],[22050,24000,16000,0],[11025,12000,8000,0]]
      const copiedChunks = [bytes.slice(0, tagEnd)]
      let position = tagEnd
      let durationSeconds = 0
      let frameCount = 0

      while (position + 4 < bytes.length && durationSeconds < maxDuration) {
        if (bytes[position] !== 0xff || (bytes[position + 1] & 0xe0) !== 0xe0) {
          position += 1
          continue
        }

        const versionBits = (bytes[position + 1] >> 3) & 3
        const layerBits = (bytes[position + 1] >> 1) & 3
        const bitrateIndex = (bytes[position + 2] >> 4) & 0xf
        const sampleIndex = (bytes[position + 2] >> 2) & 3

        if (versionBits === 1 || layerBits !== 1 || bitrateIndex === 0 || bitrateIndex === 15 || sampleIndex === 3) {
          position += 1
          continue
        }

        // MPEG 2 y 2.5 comparten la misma tabla de bitrates en Layer III
        const versionRow = versionBits === 3 ? 1 : 2
        const bitrate = bitrateTable[versionRow]?.[bitrateIndex] || 0
        const sampleRate = sampleRates[versionBits === 3 ? 0 : versionBits === 2 ? 1 : 2]?.[sampleIndex] || 0
        if (!bitrate || !sampleRate) {
          position += 1
          continue
        }

        const frameLength = versionBits === 3
          ? Math.floor((144 * bitrate * 1000) / sampleRate) + ((bytes[position + 2] & 2) ? 1 : 0)
          : Math.floor((72 * bitrate * 1000) / sampleRate) + ((bytes[position + 2] & 2) ? 1 : 0)
        if (frameLength <= 0 || position + frameLength > bytes.length) break

        copiedChunks.push(bytes.slice(position, position + frameLength))
        frameCount += 1
        durationSeconds += versionBits === 3 ? 1152 / sampleRate : 576 / sampleRate
        position += frameLength
      }

      if (frameCount === 0) return file

      const optimizedFile = new File(
        copiedChunks,
        `worship-optimized-${Date.now()}.mp3`,
        { type: 'audio/mpeg' }
      )
      setOptimizationNote(`Optimizado: ${Math.ceil(durationSeconds)} segundos`)
      return optimizedFile
    } finally {
      setOptimizing(false)
    }
  }

  async function handleRemove() {
    const confirmed = window.confirm(
      '¿Eliminar la música de fondo? Se desactivará el audio y se liberará el archivo personalizado si existe.'
    )
    if (!confirmed) return

    setRemoving(true)
    setServerError('')
    try {
      const response = await fetch('/api/admin/settings/worship', {
        method: 'DELETE',
      })
      const result = await response.json()
      if (!response.ok) {
        if (result.migrationRequired) {
          setMigrationRequired(true)
        }
        setServerError(result.error || 'No se pudo completar la eliminación.')
        return
      }
      setEnabled(false)
      setSaved(false)
      setCustomAudioUrl(null)
      setAudioFile(null)
      setServerError('')
      setRemoved(true)
      setSaved(true)
      window.localStorage.setItem('altar-worship-enabled', 'false')
      window.sessionStorage.removeItem('altar-worship-playing')
      window.dispatchEvent(new CustomEvent('altar-worship-settings-updated', {
        detail: { enabled: false, volume, audioUrl: null },
      }))
    } catch {
      setServerError('Ocurrió un error de conexión.')
    } finally {
      setRemoving(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    setSaved(false)
    setSaving(true)

    try {
      let response
      let result

      if (audioFile) {
        const optimizedFile = await optimizeWorshipAudio(audioFile)
        if (optimizedFile.size > 60 * 1024 * 1024) {
          setServerError('No se pudo ajustar el audio a menos de 60MB.')
          return
        }
        const prepareResponse = await fetch('/api/admin/settings/worship/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: optimizedFile.name,
            contentType: optimizedFile.type,
            fileSize: optimizedFile.size,
          }),
        })
        const prepared = await prepareResponse.json()
        if (!prepareResponse.ok) {
          if (prepared.migrationRequired) {
            setMigrationRequired(true)
          }
          setServerError(prepared.error || 'No se pudo preparar el audio.')
          return
        }

        const uploadResponse = await fetch(prepared.signedUrl, {
          method: 'PUT',
          headers: { 'Content-Type': prepared.contentType },
          body: optimizedFile,
        })
        if (!uploadResponse.ok) {
          setServerError('No se pudo subir el MP3 a Supabase Storage.')
          return
        }

        response = await fetch('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            worship_audio_enabled: enabled,
            worship_audio_volume: volume,
            worship_audio_url: prepared.publicUrl,
          }),
        })
      } else {
        response = await fetch('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            worship_audio_enabled: enabled,
            worship_audio_volume: volume,
          }),
        })
      }

      result = await response.json()
      if (!response.ok) {
        if (result.migrationRequired) {
          setMigrationRequired(true)
        }
        setServerError(result.error || 'No se pudo guardar el audio.')
        return
      }

      window.localStorage.setItem('altar-worship-volume', String(volume / 100))
      setSaved(true)
      setAudioFile(null)
    } catch {
      setServerError('Ocurrió un error de conexión.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-navy-100 bg-white p-5 shadow-sm">
      <div>
        <p className="font-black text-navy-950">Música de fondo</p>
        <p className="mt-1 text-sm text-navy-500">
          Activa el ambiente musical y cambia el archivo que escuchan los hermanos.
        </p>
      </div>

      <ErrorBanner message={serverError} />
      {migrationRequired ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Ejecuta <code>sql/add_worship_audio_settings.sql</code> en Supabase SQL Editor y vuelve a intentarlo.
        </div>
      ) : null}

      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-navy-100 bg-navy-50 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-navy-900">Reproducir música</p>
          <p className="mt-0.5 text-xs text-navy-500">El audio inicia al entrar al Altar.</p>
        </div>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="h-5 w-5 accent-navy-800"
        />
      </label>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-extrabold uppercase tracking-wider text-navy-700">Volumen</label>
          <span className="rounded-lg bg-navy-50 px-2 py-1 text-xs font-bold text-navy-700">{volume}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="w-full accent-navy-800"
        />
      </div>

      <div>
        <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-navy-700">
          Archivo MP3
        </label>
        <input
          type="file"
          accept=".mp3,audio/mpeg"
          onChange={(event) => setAudioFile(event.target.files?.[0] ?? null)}
          className="w-full rounded-xl border-2 border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-700"
        />
        {optimizing ? (
          <p className="mt-2 text-xs font-bold text-navy-600">Optimizando MP3 para móvil...</p>
        ) : optimizationNote ? (
          <p className="mt-2 text-xs font-bold text-emerald-700">{optimizationNote}</p>
        ) : null}
        {customAudioUrl ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2">
            <p className="text-xs font-bold text-emerald-700">Audio personalizado activo.</p>
            <button
              type="button"
              onClick={handleRemove}
              disabled={removing}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-extrabold text-red-600 disabled:opacity-60"
            >
              {removing ? 'Eliminando...' : 'Eliminar audio'}
            </button>
          </div>
        ) : (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-navy-100 bg-navy-50 px-3 py-2">
            <p className="text-xs font-bold text-navy-600">
              {removed ? 'Música eliminada y desactivada.' : 'Usando el audio base configurado.'}
            </p>
            <button
              type="button"
              onClick={handleRemove}
              disabled={removing}
              className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-extrabold text-red-600 disabled:opacity-60"
            >
              {removing ? 'Eliminando...' : 'Eliminar música'}
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full rounded-xl bg-navy-950 px-4 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-60 md:w-auto"
      >
        {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar música'}
      </button>
    </form>
  )
}
