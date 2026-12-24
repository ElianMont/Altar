const BUCKETS = {
  flyers: 'flyers',
  weeklyImages: 'weekly-images',
  branding: 'branding',
  worshipAudio: 'worship-audio',
}

/**
 * Sube un archivo (File/Blob) al bucket indicado y devuelve su URL publica.
 * Usa siempre el cliente admin (service role): las subidas nunca se hacen
 * directamente desde el navegador.
 */
export async function uploadImage(supabaseAdmin, bucket, file, pathPrefix) {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const fileName = `${pathPrefix}-${Date.now()}.${extension}`
  const arrayBuffer = await file.arrayBuffer()

  const { error: uploadError } = await supabaseAdmin.storage
    .from(bucket)
    .upload(fileName, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    })

  if (uploadError) throw uploadError

  const { data } = supabaseAdmin.storage.from(bucket).getPublicUrl(fileName)
  return data.publicUrl
}

export async function deleteImageByUrl(supabaseAdmin, bucket, publicUrl) {
  if (!publicUrl) return

  const marker = `/${bucket}/`
  const index = publicUrl.indexOf(marker)
  if (index === -1) return

  const filePath = publicUrl.slice(index + marker.length)
  const { error } = await supabaseAdmin.storage.from(bucket).remove([filePath])
  if (error) throw error
}

export async function uploadFlyer(supabaseAdmin, file, altarMonthId) {
  return uploadImage(supabaseAdmin, BUCKETS.flyers, file, `flyer-${altarMonthId}`)
}

export async function deleteFlyer(supabaseAdmin, publicUrl) {
  return deleteImageByUrl(supabaseAdmin, BUCKETS.flyers, publicUrl)
}

export async function deleteWeeklyImage(supabaseAdmin, publicUrl) {
  return deleteImageByUrl(supabaseAdmin, BUCKETS.weeklyImages, publicUrl)
}

export async function uploadWeeklyImage(supabaseAdmin, file, weeklyThemeId) {
  return uploadImage(supabaseAdmin, BUCKETS.weeklyImages, file, `week-${weeklyThemeId}`)
}

export async function uploadLogo(supabaseAdmin, file) {
  return uploadImage(supabaseAdmin, BUCKETS.branding, file, 'logo')
}

export async function uploadWorshipAudio(supabaseAdmin, file) {
  return uploadImage(supabaseAdmin, BUCKETS.worshipAudio, file, 'worship')
}

export { BUCKETS }
