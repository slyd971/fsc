import type {CustomValidator} from 'sanity'

/**
 * Format rules shown to contributors directly in the Studio.
 * Errors block publishing; warnings only advise.
 */

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'
export const VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm'

export const IMAGE_GUIDE =
  'JPG, PNG ou WebP · 2000 px de large idéalement (1200 px minimum) · pas besoin de compresser, le site optimise tout seul. ' +
  "Sur iPhone, les photos HEIC sont refusées : partage-les en JPG ou règle Appareil photo › Formats › « Le plus compatible »."

export const VIDEO_GUIDE =
  'MP4 de préférence (MOV ou WebM acceptés) · 50 Mo max conseillé, 100 Mo maximum · 1080p maximum · 15 à 60 secondes idéalement.'

type ImageValue = {asset?: {_ref?: string}} | undefined

/** Sanity image asset ids encode their size: image-<hash>-<width>x<height>-<ext>. */
function imageSize(value: ImageValue) {
  const match = value?.asset?._ref?.match(/-(\d+)x(\d+)-\w+$/)
  return match ? {width: Number(match[1]), height: Number(match[2])} : null
}

/** Photos too small to look sharp on large screens (use with `.warning()`). */
export function imageQuality(minWidth = 1200): CustomValidator<ImageValue> {
  return (value) => {
    const size = imageSize(value)
    return size && size.width < minWidth
      ? `Photo petite (${size.width} px de large) : elle risque d'être floue. Idéalement 2000 px, minimum ${minWidth} px.`
      : true
  }
}

const MB = 1024 * 1024

async function videoSize(value: {asset?: {_ref?: string}} | undefined, context: Parameters<CustomValidator>[1]) {
  const id = value?.asset?._ref
  if (!id) return 0
  const asset = await context
    .getClient({apiVersion: '2026-03-30'})
    .fetch<{size?: number} | null>('*[_id == $id][0]{size}', {id})
  return asset?.size ?? 0
}

/** Blocks videos above 100 MB. */
export const videoTooLarge: CustomValidator<{asset?: {_ref?: string}} | undefined> = async (value, context) => {
  const size = await videoSize(value, context)
  return size > 100 * MB
    ? `Vidéo trop lourde (${Math.round(size / MB)} Mo, maximum 100 Mo). Raccourcis-la ou exporte-la en 1080p.`
    : true
}

/** Videos above 50 MB slow the site down on mobile (use with `.warning()`). */
export const videoHeavy: CustomValidator<{asset?: {_ref?: string}} | undefined> = async (value, context) => {
  const size = await videoSize(value, context)
  return size > 50 * MB && size <= 100 * MB
    ? `Vidéo lourde (${Math.round(size / MB)} Mo) : au-delà de 50 Mo, le site ralentit sur mobile.`
    : true
}

/** A video link must point to the file itself, not to a social media page. */
export const directVideoUrl: CustomValidator<string | undefined> = (value) => {
  if (!value) return true
  if (/instagram\.com|tiktok\.com|youtube\.com|youtu\.be|facebook\.com|vimeo\.com/i.test(value)) {
    return "Lien de réseau social non lisible par le site : importe plutôt le fichier vidéo (bouton « Fichier vidéo »)."
  }
  if (!/\.(mp4|mov|webm)(\?.*)?$/i.test(value)) {
    return 'Le lien doit finir par .mp4, .mov ou .webm (lien direct vers le fichier).'
  }
  return true
}

type Localized = {fr?: string; en?: string} | undefined

/** Length guidance on FR/EN fields so texts fit the layout (use with `.warning()`). */
export function maxChars(limit: number): CustomValidator<Localized> {
  return (value) => {
    const tooLong = (['fr', 'en'] as const).filter((lang) => (value?.[lang]?.length ?? 0) > limit)
    return tooLong.length
      ? `Texte long (${tooLong.map((lang) => lang.toUpperCase()).join(' et ')}) : ${limit} caractères maximum conseillés pour garder une mise en page propre.`
      : true
  }
}

/** French text required (main language of the site). */
export const frenchRequired: CustomValidator<Localized> = (value) =>
  value?.fr?.trim() ? true : 'Le texte en français est obligatoire.'
