import {LaunchIcon} from '@sanity/icons'
import type {DocumentActionComponent, SanityDocument} from 'sanity'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://frenchsocacrew.com').replace(/\/+$/, '')

type SlugValue = {fr?: {current?: string}; en?: {current?: string}}

/** Public path of a document on the FR site, or null when it has no page. */
export function resolveDocumentPath(doc: SanityDocument | null | undefined): string | null {
  if (!doc) {
    return null
  }

  const id = doc._id.replace(/^drafts\./, '')
  const slug = (doc.slug as SlugValue | undefined)?.fr?.current

  switch (doc._type) {
    case 'page':
      if (id === 'page.home') return '/'
      if (id === 'page.trips') return '/trips'
      if (id === 'page.gallery') return '/gallery'
      return null
    case 'trip':
      return slug ? `/trips/${slug}` : '/trips'
    case 'galleryItem':
    case 'galleryTag':
      return '/gallery'
    case 'testimonial':
      return '/#contact'
    case 'siteSettings':
      return '/'
    default:
      return null
  }
}

export const viewOnSiteAction: DocumentActionComponent = (props) => {
  const path = resolveDocumentPath((props.published ?? props.draft) as SanityDocument | null)

  if (!path) {
    return null
  }

  return {
    label: 'Voir sur le site',
    icon: LaunchIcon,
    title: props.published
      ? 'Ouvre la page publique dans un nouvel onglet'
      : "Publie d'abord ce contenu pour le voir sur le site",
    disabled: !props.published,
    onHandle: () => {
      window.open(`${SITE_URL}${path}`, '_blank', 'noopener,noreferrer')
      props.onComplete()
    },
  }
}
