import { getBusinessDaysInMonth, groupBusinessDaysIntoWeeks } from '@/utils/date'

export async function getActiveMonth(supabase) {
  const { data, error } = await supabase
    .from('altar_months')
    .select('*')
    .eq('active', true)
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(1)

  if (error) throw error
  return data?.[0] ?? null
}

export async function getActiveMonths(supabase) {
  const { data, error } = await supabase
    .from('altar_months')
    .select('*')
    .eq('active', true)
    .order('year', { ascending: false })
    .order('month', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getMonthById(supabase, id) {
  const { data, error } = await supabase.from('altar_months').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function listMonths(supabase) {
  const { data, error } = await supabase
    .from('altar_months')
    .select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false })

  if (error) throw error
  return data
}

export async function createMonth(supabaseAdmin, payload) {
  const { data, error } = await supabaseAdmin.from('altar_months').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateMonth(supabaseAdmin, id, payload) {
  const { data, error } = await supabaseAdmin
    .from('altar_months')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function setMonthActive(supabaseAdmin, id, active) {
  const { data, error } = await supabaseAdmin
    .from('altar_months')
    .update({ active })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteMonth(supabaseAdmin, id) {
  const { data, error } = await supabaseAdmin
    .from('altar_months')
    .delete()
    .eq('id', id)
    .eq('active', false)
    .select('id')

  if (error) throw error
  if (!data?.length) {
    const inactiveDeleteError = new Error('Solo se pueden eliminar meses desactivados.')
    inactiveDeleteError.code = 'MONTH_ACTIVE'
    throw inactiveDeleteError
  }
}

/**
 * Sugerencia automatica de semanas laborales (lunes-viernes) para que
 * Administracion pre-llene el formulario de temas semanales (seccion 9).
 */
export function suggestWeeksForMonth(month, year) {
  const businessDays = getBusinessDaysInMonth(month, year)
  return groupBusinessDaysIntoWeeks(businessDays)
}
