/**
 * Utilidades de telefono GENERICAS, multi-pais.
 * Nunca hardcodear un pais especifico aqui: toda la configuracion
 * (codigo internacional, longitud, ISO) llega como parametro `country`
 * proveniente de la tabla `settings` (ver services/settings.service.js).
 *
 * country = {
 *   iso: 'PA',
 *   code: '507',       // sin '+'
 *   length: 8,
 *   flag: '🇵🇦',
 * }
 */

/**
 * Elimina cualquier caracter que no sea un digito.
 */
function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '')
}

/**
 * Normaliza un numero ingresado libremente por el usuario a su forma
 * canonica local (solo digitos, sin el codigo de pais), sin importar si
 * el usuario escribio guiones, espacios, parentesis, '+', o incluso el
 * codigo de pais repetido.
 *
 * Ejemplos con country.code = '507', country.length = 8:
 *   "61234567"        -> "61234567"
 *   "6123-4567"        -> "61234567"
 *   "6123 4567"        -> "61234567"
 *   "+507 61234567"    -> "61234567"
 *   "+507 6123-4567"   -> "61234567"
 *   "50761234567"      -> "61234567"
 */
export function normalizePhone(rawValue, country) {
  let digits = onlyDigits(rawValue)

  if (!digits) return ''

  const { code, length } = country

  // Si el usuario incluyo el codigo de pais al inicio y el resultado sin el
  // codigo tiene la longitud esperada, lo removemos (evita "50750761234567").
  if (code && digits.startsWith(code) && digits.length === code.length + length) {
    digits = digits.slice(code.length)
  }

  // Si aun asi sobran digitos al inicio (longitud mayor a la esperada),
  // recortamos por la derecha para quedarnos con el numero local.
  if (digits.length > length) {
    digits = digits.slice(digits.length - length)
  }

  return digits
}

/**
 * true si el numero local normalizado cumple la longitud configurada.
 */
export function isValidLocalPhone(rawValue, country) {
  const normalized = normalizePhone(rawValue, country)
  return normalized.length === country.length
}

/**
 * Formatea el numero local para mostrarlo en pantalla, ej: "61234567" -> "6123-4567"
 * Usa un separador en la mitad del numero; funciona para cualquier longitud par.
 * Para longitudes impares, el guion se ubica despues de la primera mitad redondeada hacia abajo.
 */
export function formatPhone(rawValue, country) {
  const digits = normalizePhone(rawValue, country)
  if (!digits) return ''

  const half = Math.floor(digits.length / 2) || digits.length
  if (digits.length <= half) return digits

  return `${digits.slice(0, half)}-${digits.slice(half)}`
}

/**
 * Devuelve el numero completo en formato internacional legible, ej:
 * "+507 6123-4567"
 */
export function getInternationalPhone(rawValue, country) {
  const formatted = formatPhone(rawValue, country)
  return `+${country.code} ${formatted}`
}

/**
 * Numero completo sin separadores, listo para wa.me, ej: "50761234567"
 */
export function getDialablePhone(countryCode, localPhone) {
  return `${onlyDigits(countryCode)}${onlyDigits(localPhone)}`
}

/**
 * Construye la URL de wa.me con el mensaje codificado.
 */
export function buildWhatsAppUrl(countryCode, localPhone, message) {
  const number = getDialablePhone(countryCode, localPhone)
  return `https://wa.me/${number}?text=${encodeURIComponent(message ?? '')}`
}
