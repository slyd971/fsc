import type {StructureResolver} from 'sanity/structure'
import {
  AddCircleIcon,
  CogIcon,
  CommentIcon,
  EarthGlobeIcon,
  FolderIcon,
  HomeIcon,
  ImagesIcon,
  WrenchIcon,
} from '@sanity/icons'
import {isAdminUser, singletonDocumentIds} from './lib/editorial'
import StudioHome from './components/StudioHome'

const singletonItem = (
  S: Parameters<StructureResolver>[0],
  title: string,
  schemaType: string,
  documentId: string,
  icon?: React.ComponentType,
) =>
  S.listItem()
    .title(title)
    .id(documentId)
    .icon(icon)
    .child(S.document().schemaType(schemaType).documentId(documentId).title(title))

/**
 * Client-facing menu: one entry per thing visible on the site, in the order
 * of the homepage. Technical / unused types live under "Admin" only.
 */
export const structure: StructureResolver = (S, context) => {
  const admin = isAdminUser(context.currentUser)

  // A folder holds its photos: open it, drop the photos, publish.
  const gallerySection = S.listItem()
    .title('Galerie photos')
    .icon(ImagesIcon)
    .child(S.documentTypeList('galleryTag').title('Dossiers de la galerie'))

  const items = [
    // Every "add" action in one place, with where the edit / delete buttons are.
    S.listItem()
      .title('Ajouter du contenu')
      .id('ajouter')
      .icon(AddCircleIcon)
      .child(S.component(StudioHome).id('ajouter').title('Ajouter du contenu')),
    S.divider(),
    singletonItem(S, "Page d'accueil", 'page', singletonDocumentIds.homePage, HomeIcon),
    S.listItem()
      .title('Trips')
      .icon(EarthGlobeIcon)
      .child(
        S.documentTypeList('trip')
          .title('Trips')
          .defaultOrdering([{field: 'orderRank', direction: 'asc'}]),
      ),
    gallerySection,
    S.listItem()
      .title('Témoignages')
      .icon(CommentIcon)
      .child(S.documentTypeList('testimonial').title('Témoignages')),
    S.divider(),
    singletonItem(S, 'Réglages du site (contacts, menu)', 'siteSettings', singletonDocumentIds.siteSettings, CogIcon),
  ]

  if (admin) {
    items.push(
      S.divider(),
      S.listItem()
        .title('Admin')
        .icon(WrenchIcon)
        .child(
          S.list()
            .title('Admin')
            .items([
              S.listItem().title('Toutes les pages').child(S.documentTypeList('page')),
              S.listItem().title('Tous les réglages site').child(S.documentTypeList('siteSettings')),
              S.listItem()
                .title('Anciennes fiches photo (remplacées par les dossiers)')
                .icon(FolderIcon)
                .child(
                  S.documentTypeList('galleryItem')
                    .title('Anciennes fiches photo')
                    .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
                ),
              S.listItem()
                .title('Destinations (non affichées sur le site)')
                .child(S.documentTypeList('destination')),
              S.listItem()
                .title('Événements (non affichés sur le site)')
                .child(S.documentTypeList('event')),
            ]),
        ),
    )
  }

  return S.list().title('French Soca Crew').items(items)
}
