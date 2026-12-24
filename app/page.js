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
import { getActiveMonths } from '@/services/months.service'
import { listWeeklyThemesByMonth } from '@/services/weeklyThemes.service'
import { getReservedDates } from '@/services/reservations.service'
import { getSettings, toCountryConfig } from '@/services/settings.service'
import { resolveWeekForDate, getMonthLabel } from '@/utils/date'

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeMonths, setActiveMonths] = useState([])
  const [month, setMonth] = useState(null)
  const [weeklyThemes, setWeeklyThemes] = useState([])
  const [reservedDates, setReservedDates] = useState(new Set())
  const [country, setCountry] = useState(null)
  const [churchSettings, setChurchSettings] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [confirmedReservation, setConfirmedReservation] = useState(null)
  const [showMonthSelector, setShowMonthSelector] = useState(false)

  const loadMonthData = useCallback(async (selectedMonth) => {
    if (!selectedMonth) return

    setLoading(true)
    setError('')
    const supabase = createClient()

    try {
      const [themes, reserved] = await Promise.all([
        listWeeklyThemesByMonth(supabase, selectedMonth.id),
        getReservedDates(supabase, selectedMonth.id),
      ])

      setMonth(selectedMonth)
      setWeeklyThemes(themes)
      setReservedDates(reserved)
      setSelectedDate(null)
      setConfirmedReservation(null)
    } catch {
      setError('No se pudo cargar la información. Verifica tu conexión e intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function initializePage() {
      setLoading(true)
      setError('')
      const supabase = createClient()

      try {
        const settings = await getSettings(supabase)
        if (!isMounted) return

        setCountry(toCountryConfig(settings))
        setChurchSettings(settings)

        const activeMonthsList = await getActiveMonths(supabase)
        if (!isMounted) return

        setActiveMonths(activeMonthsList)

        if (!activeMonthsList.length) {
          setMonth(null)
          setShowMonthSelector(false)
          setWeeklyThemes([])
          setReservedDates(new Set())
          return
        }

        if (activeMonthsList.length === 1) {
          await loadMonthData(activeMonthsList[0])
          setShowMonthSelector(false)
          return
        }

        setMonth(null)
        setWeeklyThemes([])
        setReservedDates(new Set())
        setShowMonthSelector(true)
      } catch {
        if (isMounted) {
          const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
          const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
          setError(
            !supabaseUrl || !supabaseAnonKey
              ? 'La aplicación necesita la configuración de Supabase. Completa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.'
              : 'No se pudo cargar la información. Verifica tu conexión e intenta nuevamente.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    initializePage()
    return () => {
      isMounted = false
    }
  }, [loadMonthData])

  async function handleSelectMonth(selectedMonth) {
    if (!selectedMonth) return
    setShowMonthSelector(false)
    await loadMonthData(selectedMonth)
  }

  function handleSelectDate(isoDate) {
    setSelectedDate(isoDate)
    setConfirmedReservation(null)
  }

  function handleDateConflict() {
    setSelectedDate(null)
    if (month) {
      loadMonthData(month)
    }
  }

  const selectedWeeklyTheme = selectedDate ? resolveWeekForDate(selectedDate, weeklyThemes) : null

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f4f6fa]" suppressHydrationWarning>
        <Header />
        <div className="flex min-h-[70vh] items-center justify-center">
          <LoadingSpinner label="Preparando el Altar de Oración..." />
        </div>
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

  if (!month && !showMonthSelector) {
    return (
      <main className="min-h-screen bg-navy-50" suppressHydrationWarning>
        <Header churchName={churchSettings?.church_name} logoUrl={churchSettings?.logo_url} />
        <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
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

  const monthLabel = month ? `${getMonthLabel(month.month)} ${month.year}` : ''

  return (
    <main className="min-h-screen bg-[#f4f6fa] pb-28" suppressHydrationWarning>
      {showMonthSelector && activeMonths.length > 1 ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-navy-200 bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-lg">📅</div>
              <div>
                <p className="text-sm font-bold text-navy-900">¿En qué mes deseas realizar la reserva?</p>
                <p className="text-xs text-navy-500">Selecciona el mes para cargar su información.</p>
              </div>
            </div>

            <div className="space-y-3">
              {activeMonths.map((activeMonth) => (
                <button
                  key={activeMonth.id}
                  type="button"
                  onClick={() => handleSelectMonth(activeMonth)}
                  className="w-full rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-left transition hover:border-navy-300 hover:bg-white"
                >
                  <p className="text-sm font-extrabold text-navy-900">{getMonthLabel(activeMonth.month)} {activeMonth.year}</p>
                  <p className="mt-1 text-xs text-navy-500">{activeMonth.monthly_theme || 'Sin tema definido'}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {!month ? null : (
        <>
          <Header monthLabel={monthLabel} logoUrl={churchSettings?.logo_url} />

          <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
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
        </>
      )}
    </main>
  )
}
