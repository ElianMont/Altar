'use client'

import { normalizePhone, formatPhone } from '@/utils/phone'

export default function PhoneInput({ country, value, onChange, error, id = 'phone' }) {
  function handleChange(event) {
    const normalized = normalizePhone(event.target.value, country)
    onChange(normalized)
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-navy-800">
        Número de celular*
      </label>
      <div
        className={`flex items-center gap-2 rounded-xl border bg-white px-3 py-3 focus-within:ring-2 focus-within:ring-navy-400 ${
          error ? 'border-alert' : 'border-navy-200'
        }`}
      >
        <span className="whitespace-nowrap text-sm font-semibold text-navy-600">
          {country.flag} +{country.code}
        </span>
        <span className="h-6 w-px bg-navy-100" />
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={formatPhone('1'.repeat(country.length), country)}
          value={formatPhone(value, country)}
          onChange={handleChange}
          maxLength={country.length + 1}
          className="w-full bg-transparent text-base text-navy-900 outline-none"
        />
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-alert">{error}</p> : null}
    </div>
  )
}
