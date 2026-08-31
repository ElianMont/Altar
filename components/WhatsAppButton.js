import { buildWhatsAppUrl } from '@/utils/phone'

export default function WhatsAppButton({ countryCode, phone, message, label = '💬 Enviar WhatsApp', className = '' }) {
  const url = buildWhatsAppUrl(countryCode, phone, message)

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:brightness-95 active:scale-95 ${className}`}
    >
      {label}
    </a>
  )
}
