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
    <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-md">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={flyerUrl}
        alt={`Flyer Altar de Oración ${monthLabel ?? ''}`}
        className="h-auto w-full object-cover"
        loading="eager"
      />
    </div>
  )
}
