'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export default function WorshipAudioPlayer() {
  const pathname = usePathname()
  const audioRef = useRef(null)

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
    audio.load()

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
