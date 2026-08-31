'use client'

import { useCallback, useEffect, useState } from 'react'
import Header from '@/components/Header'
import FlyerCard from '@/components/FlyerCard'
import MonthlyTheme from '@/components/MonthlyTheme'
import PrayerCalendar from '@/components/PrayerCalendar'
import SelectedDayCard from '@/components/SelectedDayCard'
import ReservationForm from '@/components/ReservationForm'
import ReservationConfirmation from '@/components/ReservationConfirmation'
import LookupReservation from '@/components/LookupReservation'
import ClosingBanner from '@/components/ClosingBanner'
import InstallPwaHint from '@/components/InstallPwaHint'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import ErrorBanner from '@/components/ui/ErrorBanner'
import { createClient } from '@/lib/supabase/client'
import { getActiveMonth } from '@/services/months.service'
import { listWeeklyThemesByMonth } from '@/services/weeklyThemes.service'
import { getReservedDates } from '@/services/reservations.service'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { resolveWeekForDate, getMonthLabel } from '@/utils/date'

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [month, setMonth] = useState(null)
  const [weeklyThemes, setWeeklyThemes] = useState([])
  const [reservedDates, setReservedDates] = useState(new Set())
  const [country, setCountry] = useState(null)
  const [churchSettings, setChurchSettings] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [confirmedReservation, setConfirmedReservation] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    const supabase = createClient()

    try {
      const settings = await getSettings(supabase)
      setCountry(toCountryConfig(settings))
      setChurchSettings(settings)

      const activeMonth = await getActiveMonth(supabase)
      setMonth(activeMonth)

      if (activeMonth) {
        const [themes, reserved] = await Promise.all([
          listWeeklyThemesByMonth(supabase, activeMonth.id),
          getReservedDates(supabase, activeMonth.id),
        ])
        setWeeklyThemes(themes)
        setReservedDates(reserved)
      }
    } catch {
      setError('No se pudo cargar la información. Verifica tu conexión e intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  function handleSelectDate(isoDate) {
    setSelectedDate(isoDate)
    setConfirmedReservation(null)
  }

  function handleDateConflict() {
    setSelectedDate(null)
    loadData()
  }

  const selectedWeeklyTheme = selectedDate ? resolveWeekForDate(selectedDate, weeklyThemes) : null

  if (loading) {
    return (
      <main className="min-h-screen bg-navy-50" suppressHydrationWarning>
        <Header />
        <LoadingSpinner label="Cargando Altar de Oración..." />
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-navy-50" suppressHydrationWarning>
        <Header />
        <div className="px-4 py-10">
          <ErrorBanner message={error} />
        </div>
      </main>
    )
  }

  if (!month) {
    return (
      <main className="min-h-screen bg-navy-50" suppressHydrationWarning>
        <Header churchName={churchSettings?.church_name} logoUrl={churchSettings?.logo_url} />
        <div className="mx-auto max-w-lg space-y-5 px-4 py-5">
          <EmptyState
            icon="🗓️"
            title="No hay un mes activo"
            description="Vuelve pronto, Administración aún no ha activado el mes de oración."
          />
          {country ? <LookupReservation country={country} /> : null}
        </div>
      </main>
    )
  }

  const monthLabel = `${getMonthLabel(month.month)} ${month.year}`

  return (
    <main className="min-h-screen bg-navy-50 pb-24" suppressHydrationWarning>
      <Header monthLabel={monthLabel} logoUrl={churchSettings?.logo_url} />

      <div className="mx-auto max-w-lg space-y-5 px-4 py-5">
        <FlyerCard flyerUrl={month.flyer_url} monthLabel={monthLabel} />
        <MonthlyTheme
          theme={month.monthly_theme}
          verse={month.monthly_verse}
          description={month.monthly_description}
        />

        {confirmedReservation ? (
          <ReservationConfirmation
            reservation={confirmedReservation}
            month={month}
            weeklyTheme={resolveWeekForDate(confirmedReservation.reservation_date, weeklyThemes)}
          />
        ) : (
          <>
            <PrayerCalendar
              month={month.month}
              year={month.year}
              reservedDates={reservedDates}
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
            />

            {selectedDate ? (
              <>
                <SelectedDayCard
                  isoDate={selectedDate}
                  monthlyTheme={month}
                  weeklyTheme={selectedWeeklyTheme}
                />
                <ReservationForm
                  altarMonthId={month.id}
                  weeklyThemeId={selectedWeeklyTheme?.id ?? null}
                  reservationDate={selectedDate}
                  country={country}
                  onSuccess={setConfirmedReservation}
                  onDateConflict={handleDateConflict}
                />
              </>
            ) : null}

            <LookupReservation country={country} />
            <ClosingBanner />
          </>
        )}
      </div>

      <InstallPwaHint />
    </main>
  )
}
