'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

const welcomeVerses = [
  {
    text: 'Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.',
    reference: 'Mateo 11:28',
  },
  {
    text: 'El Señor es mi pastor; nada me faltará.',
    reference: 'Salmo 23:1',
  },
  {
    text: 'No temas, porque yo estoy contigo; no desmayes, porque yo soy tu Dios.',
    reference: 'Isaías 41:10',
  },
  {
    text: 'En todo tiempo ama el amigo, y es como un hermano en tiempo de angustia.',
    reference: 'Proverbios 17:17',
  },
  {
    text: 'La paz os dejo, mi paz os doy; yo no os doy como el mundo da.',
    reference: 'Juan 14:27',
  },
  {
    text: 'Porque donde esté vuestro tesoro, allí también estará vuestro corazón.',
    reference: 'Mateo 6:21',
  },
  {
    text: 'Jehová hará que se levante sobre ti su luz; y te dará paz.',
    reference: 'Números 6:26',
  },
  {
    text: 'Todo lo puedo en Cristo que me fortalece.',
    reference: 'Filipenses 4:13',
  },
  {
    text: 'Clama a mí, y yo te responderé, y te enseñaré cosas grandes y ocultas.',
    reference: 'Jeremías 33:3',
  },
  {
    text: 'El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente.',
    reference: 'Salmo 91:1',
  },
  {
    text: 'Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas.',
    reference: 'Isaías 40:31',
  },
  {
    text: 'Confía en Jehová con todo tu corazón, y no te apoyes en tu propia prudencia.',
    reference: 'Proverbios 3:5',
  },
  {
    text: 'El Señor es mi luz y mi salvación; ¿de quién temeré?',
    reference: 'Salmo 27:1',
  },
  {
    text: 'En el mundo tendréis aflicción; pero confiad, yo he vencido al mundo.',
    reference: 'Juan 16:33',
  },
  {
    text: 'El amor es sufrido, es benigno; el amor no tiene envidia.',
    reference: '1 Corintios 13:4',
  },
  {
    text: 'Dad gracias en todo, porque esta es la voluntad de Dios para con vosotros.',
    reference: '1 Tesalonicenses 5:18',
  },
]

function getRandomVerse(seenReferences) {
  const available = welcomeVerses.filter((verse) => !seenReferences.includes(verse.reference))
  const choices = available
  const randomIndex = Math.floor(Math.random() * choices.length)
  return choices[randomIndex]
}

export default function WelcomeScreen() {
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)
  const [verse, setVerse] = useState(welcomeVerses[0])
  const hasShownWelcome = useRef(false)

  useEffect(() => {
    if (pathname?.startsWith('/admin')) {
      setVisible(false)
      return
    }
    if (hasShownWelcome.current) return
    hasShownWelcome.current = true

    try {
      const stored = JSON.parse(window.localStorage.getItem('altar-welcome-seen') || '[]')
      let seenReferences = Array.isArray(stored) ? stored : []
      let selectedVerse = getRandomVerse(seenReferences)

      if (!selectedVerse) {
        seenReferences = []
        selectedVerse = getRandomVerse(seenReferences)
      }

      setVerse(selectedVerse)
      setVisible(true)

      const remaining = seenReferences.includes(selectedVerse.reference)
        ? seenReferences
        : [...seenReferences, selectedVerse.reference]
      window.localStorage.setItem('altar-welcome-seen', JSON.stringify(remaining))
    } catch {
      setVerse(getRandomVerse([]))
      setVisible(true)
    }
  }, [pathname])

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida al Altar de Oración"
      onTouchStart={(event) => {
        event.stopPropagation()
        const audio = document.querySelector('[data-worship-audio]')
        if (audio) {
          audio.muted = false
          audio.volume = 0.35
          const playPromise = audio.play()
          if (playPromise) playPromise.catch(() => {})
        }
      }}
      onClick={() => {
        const audio = document.querySelector('[data-worship-audio]')
        if (audio && audio.paused) {
          audio.muted = false
          audio.volume = 0.35
          const playPromise = audio.play()
          if (playPromise) playPromise.catch(() => {})
        }
      }}
      onPointerDown={() => {
        const audio = document.querySelector('[data-worship-audio]')
        if (audio) {
          audio.muted = false
          audio.volume = 0.35
          audio.play().catch(() => {})
        }
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-navy-950 px-5 py-safe-top text-white"
    >
      <div className="absolute inset-x-0 top-0 h-2 bg-gold-400" aria-hidden="true" />

      <section className="relative w-full max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.75rem] border-2 border-gold-300 bg-navy-900 shadow-2xl shadow-black/30">
          <span className="text-4xl" aria-hidden="true">✝</span>
        </div>

        <p className="mx-auto mt-7 max-w-md text-xs font-extrabold uppercase leading-5 tracking-[0.20em] text-gold-300 sm:text-sm sm:tracking-[0.24em]">
          Iglesia Internacional del Evangelio Cuadrangular
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-4xl">
          Bienvenido al Altar de Oración
        </h1>
        <p className="mt-2 text-sm font-medium text-navy-200">Sede de Tocumen</p>

        <blockquote className="mt-8 rounded-3xl border-2 border-navy-700 bg-navy-900 px-6 py-8 shadow-2xl shadow-black/20">
          <div className="mx-auto mb-5 h-px w-12 bg-gold-400" />
          <p className="text-lg font-semibold leading-8 text-white">
            “{verse.text}”
          </p>
          <footer className="mt-5 text-sm font-extrabold text-gold-300">
            {verse.reference}
          </footer>
        </blockquote>

        <button
          type="button"
          onClick={() => {
            const audio = document.querySelector('[data-worship-audio]')
            if (audio) {
              audio.muted = false
              audio.volume = 0.35
              const playPromise = audio.play()
              if (playPromise) playPromise.catch(() => {})
            }
            setVisible(false)
          }}
          className="mt-8 w-full rounded-2xl bg-gold-400 px-5 py-4 text-base font-extrabold text-navy-950 shadow-lg shadow-black/20 transition hover:bg-gold-300 active:scale-[0.98]"
        >
          Entrar al Altar de Oración
        </button>

        <p className="mt-5 pb-safe-bottom text-xs text-navy-300">
          Un momento para acercarnos a Dios
        </p>
      </section>
    </div>
  )
}
