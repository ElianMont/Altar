'use client'

import { useEffect, useState } from 'react'

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent)
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export default function InstallPwaHint() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const dismissed = window.localStorage.getItem('altar_install_hint_dismissed')
    if (!dismissed && isIos() && !isStandalone()) {
      setVisible(true)
    }
  }, [])

  function dismiss() {
    window.localStorage.setItem('altar_install_hint_dismissed', '1')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-lg px-4 pb-safe-bottom">
      <div className="mb-4 flex items-start gap-3 rounded-2xl bg-navy-900 p-4 text-white shadow-lg">
        <span className="text-2xl">📲</span>
        <div className="flex-1 text-sm">
          <p className="font-bold">Instala esta app en tu iPhone</p>
          <p className="mt-1 text-navy-200">
            Toca <span className="font-semibold">Compartir</span> en Safari y luego{' '}
            <span className="font-semibold">&quot;Agregar a pantalla de inicio&quot;</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Cerrar"
          className="text-navy-300 hover:text-white"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
