import EmptyState from '@/components/ui/EmptyState'

export default function FlyerCard({ flyerUrl, monthLabel }) {
  if (!flyerUrl) {
    return (
      <EmptyState
        icon="🖼️"
        title="Flyer no disponible"
        description="Administración aún no ha subido el flyer de este mes."
      />
    )
  }

  return (
    <div className="group overflow-hidden rounded-[1.75rem] border border-white bg-white p-1.5 shadow-[0_18px_50px_rgba(13,28,49,0.10)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={flyerUrl}
        alt={`Flyer Altar de Oración ${monthLabel ?? ''}`}
        className="h-auto w-full rounded-[1.35rem] object-cover transition duration-500 group-hover:scale-[1.01]"
        loading="eager"
      />
    </div>
  )
}
