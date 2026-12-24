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
    if (file.size <= 60 * 1024 * 1024) {
      const probeContext = new (window.AudioContext || window.webkitAudioContext)()
      try {
        const probeBuffer = await probeContext.decodeAudioData(await file.arrayBuffer())
        if (probeBuffer.duration <= 20 * 60) {
          await probeContext.close()
          return file
        }
      } catch {
        await probeContext.close()
        throw new Error('No se pudo leer el archivo MP3.')
      }
      await probeContext.close()
    }

    setOptimizing(true)
    setOptimizationNote('Optimizing MP3...')

    let context
    try {
      context = new (window.AudioContext || window.webkitAudioContext)()
      const decoded = await context.decodeAudioData(await file.arrayBuffer())
      const maxDuration = 20 * 60
      const targetSampleRate = 24000
      const sourceSampleCount = Math.ceil(Math.min(decoded.duration, maxDuration) * decoded.sampleRate)
      const channelCount = decoded.numberOfChannels
      const mono = new Float32Array(sourceSampleCount)

      for (let index = 0; index < sourceSampleCount; index += 1) {
        let sample = 0
        for (let channel = 0; channel < channelCount; channel += 1) {
          sample += decoded.getChannelData(channel)[index] || 0
        }
        mono[index] = sample / channelCount
      }

      const resampledLength = Math.ceil((sourceSampleCount / decoded.sampleRate) * targetSampleRate)
      const resampled = new Float32Array(resampledLength)
      for (let index = 0; index < resampledLength; index += 1) {
        const sourceIndex = Math.min(sourceSampleCount - 1, Math.round(index * decoded.sampleRate / targetSampleRate))
        resampled[index] = mono[sourceIndex]
      }

      const lamejsModule = await import('lamejs')
      const Mp3Encoder = lamejsModule.Mp3Encoder || lamejsModule.default?.Mp3Encoder
      if (!Mp3Encoder) throw new Error('No se pudo cargar el optimizador MP3.')

      const encoder = new Mp3Encoder(1, targetSampleRate, 64)
      const encodedChunks = []
      const chunkSize = 1152

      for (let index = 0; index < resampled.length; index += chunkSize) {
        const chunk = resampled.subarray(index, index + chunkSize)
        const pcm = new Int16Array(chunk.length)
        for (let sampleIndex = 0; sampleIndex < chunk.length; sampleIndex += 1) {
          const value = Math.max(-1, Math.min(1, chunk[sampleIndex]))
          pcm[sampleIndex] = value < 0 ? value * 32768 : value * 32767
        }
        const encoded = encoder.encodeBuffer(pcm)
        if (encoded.length > 0) encodedChunks.push(encoded)
      }

      const endChunk = encoder.flush()
      if (endChunk.length > 0) encodedChunks.push(endChunk)

      const optimizedFile = new File(
        encodedChunks,
        `worship-optimized-${Date.now()}.mp3`,
        { type: 'audio/mpeg' }
      )
      setOptimizationNote(
        `Optimizado: ${Math.ceil(decoded.duration <= maxDuration ? decoded.duration : maxDuration)} segundos`
      )
      return optimizedFile
    } finally {
      if (context) await context.close()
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
