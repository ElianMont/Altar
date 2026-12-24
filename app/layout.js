import './globals.css'
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister'
import WelcomeScreen from '@/components/WelcomeScreen'
import WorshipAudioPlayer from '@/components/WorshipAudioPlayer'
import { Manrope } from 'next/font/google'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata = {
  title: 'Altar de Oración',
  description: 'Organiza mensualmente a los hermanos que participan en el Altar de Oración.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Altar de Oración',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
  themeColor: '#152a47',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={manrope.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-navy-50 font-sans text-navy-900 antialiased" suppressHydrationWarning>
        <WelcomeScreen />
        <WorshipAudioPlayer />
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
