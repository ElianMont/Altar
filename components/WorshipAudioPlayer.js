'use client'

import { useEffect, useRef } from 'react'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getSettings } from '@/services/settings.service'

export default function WorshipAudioPlayer() {
  const pathname = usePathname()
  const audioRef = useRef(null)
  const [audioUrl, setAudioUrl] = useState('/worship-background.mp3')
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(35)

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return

    let isMounted = true
    async function loadWorshipSettings() {
      try {
        const settings = await getSettings(createClient())
        if (!isMounted) return
        setEnabled(settings.worship_audio_enabled ?? true)
        setVolume(settings.worship_audio_volume ?? 35)
        setAudioUrl(settings.worship_audio_url || '/worship-background.mp3')
      } catch {
        if (isMounted) {
          setEnabled(true)
          setVolume(35)
          setAudioUrl('/worship-background.mp3')
        }
      }
    }

    loadWorshipSettings()
    return () => {
      isMounted = false
    }
  }, [pathname])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const storedVolume = window.localStorage.getItem('altar-worship-volume')
    const parsedVolume = storedVolume === null ? 0.35 : Number(storedVolume)
    const initialVolume = Number.isFinite(parsedVolume) && parsedVolume > 0 && parsedVolume <= 1
      ? parsedVolume
      : 0.35
    audio.volume = initialVolume
    audio.loop = true

    const startPlayback = () => {
      audio.muted = false
      audio.volume = initialVolume
      const playPromise = audio.play()
      if (playPromise) {
        playPromise
          .then(() => window.sessionStorage.setItem('altar-worship-playing', 'true'))
          .catch(() => {})
      }
    }

    // Algunos navegadores permiten reproducir al cargar; si no lo permiten,
    // el primer toque o tecla inicia el audio con sonido sin esperar un botón.
    startPlayback()

    window.addEventListener('pointerdown', startPlayback, { once: true })
    window.addEventListener('keydown', startPlayback, { once: true })
    window.addEventListener('touchstart', startPlayback, { once: true })

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && audio.paused) startPlayback()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('pointerdown', startPlayback)
      window.removeEventListener('keydown', startPlayback)
      window.removeEventListener('touchstart', startPlayback)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    audio.volume = volume / 100
    window.localStorage.setItem('altar-worship-volume', String(volume / 100))

    if (audioUrl && audio.getAttribute('src') !== audioUrl) {
      audio.src = audioUrl
    }

    if (!enabled) {
      audio.pause()
    }
  }, [audioUrl, enabled, volume])

  if (pathname?.startsWith('/admin')) return null

  return (
    <audio
      ref={audioRef}
      data-worship-audio
      src="/worship-background.mp3"
      loop
      autoPlay
      preload="auto"
      style={{ display: 'none' }}
    />
  )
}
