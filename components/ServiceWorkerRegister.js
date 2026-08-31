'use client'

import { useEffect } from 'react'

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // El registro puede fallar en entornos sin HTTPS (ej. HTTP local); se ignora.
      })
    }
  }, [])

  return null
}
