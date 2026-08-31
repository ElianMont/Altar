import { isBusinessDay, isPastIsoDate } from '@/utils/date'
import { isValidLocalPhone } from '@/utils/phone'
import { ALLOWED_IMAGE_MIME_TYPES, ALLOWED_IMAGE_EXTENSIONS, MAX_FLYER_SIZE_BYTES } from '@/lib/constants'

export function validateReservationInput({ fullName, phone, reservationDate }, country) {
  const errors = {}

  if (!fullName || fullName.trim().length < 3) {
    errors.fullName = 'Ingresa tu nombre completo.'
  }

  if (!phone || !isValidLocalPhone(phone, country)) {
    errors.phone = `El numero debe tener ${country.length} digitos.`
  }

  if (!reservationDate) {
    errors.reservationDate = 'Selecciona una fecha.'
  } else if (!isBusinessDay(reservationDate)) {
    errors.reservationDate = 'Solo se permiten reservas de lunes a viernes.'
  } else if (isPastIsoDate(reservationDate)) {
    errors.reservationDate = 'No se puede reservar una fecha pasada.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateImageFile(file) {
  if (!file) return { valid: false, error: 'Selecciona un archivo.' }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Formato no permitido. Usa JPG, PNG o WEBP.' }
  }

  const extension = file.name.split('.').pop()?.toLowerCase()
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension)) {
    return { valid: false, error: 'Extension de archivo no permitida.' }
  }

  if (file.size > MAX_FLYER_SIZE_BYTES) {
    return { valid: false, error: 'La imagen no debe superar 5MB.' }
  }

  return { valid: true, error: null }
}

export function validateMonthForm({ month, year, monthlyTheme, monthlyVerse }) {
  const errors = {}

  if (!month || month < 1 || month > 12) errors.month = 'Selecciona un mes valido.'
  if (!year || year < 2000) errors.year = 'Ingresa un anio valido.'
  if (!monthlyTheme?.trim()) errors.monthlyTheme = 'El tema del mes es obligatorio.'
  if (!monthlyVerse?.trim()) errors.monthlyVerse = 'El versiculo del mes es obligatorio.'

  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateWeeklyThemeForm({ startDate, endDate, theme, verse }) {
  const errors = {}

  if (!startDate) errors.startDate = 'La fecha inicial es obligatoria.'
  if (!endDate) errors.endDate = 'La fecha final es obligatoria.'
  if (startDate && endDate && endDate < startDate) {
    errors.endDate = 'La fecha final no puede ser anterior a la inicial.'
  }
  if (!theme?.trim()) errors.theme = 'El tema semanal es obligatorio.'
  if (!verse?.trim()) errors.verse = 'El versiculo semanal es obligatorio.'

  return { valid: Object.keys(errors).length === 0, errors }
}

export function validateCountrySettings({ iso, code, length }) {
  const errors = {}

  if (!iso || iso.trim().length !== 2) errors.iso = 'El codigo ISO debe tener 2 letras.'
  if (!code || !/^\d{1,4}$/.test(code)) errors.code = 'El codigo internacional debe ser numerico.'
  if (!length || length < 6 || length > 12) errors.length = 'Longitud invalida (6 a 12 digitos).'

  return { valid: Object.keys(errors).length === 0, errors }
}
