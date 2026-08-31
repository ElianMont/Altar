export async function listWeeklyThemesByMonth(supabase, altarMonthId) {
  const { data, error } = await supabase
    .from('weekly_themes')
    .select('*')
    .eq('altar_month_id', altarMonthId)
    .order('week_number', { ascending: true })

  if (error) throw error
  return data
}

export async function createWeeklyTheme(supabaseAdmin, payload) {
  const { data, error } = await supabaseAdmin.from('weekly_themes').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateWeeklyTheme(supabaseAdmin, id, payload) {
  const { data, error } = await supabaseAdmin
    .from('weekly_themes')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteWeeklyTheme(supabaseAdmin, id) {
  const { error } = await supabaseAdmin.from('weekly_themes').delete().eq('id', id)
  if (error) throw error
}
