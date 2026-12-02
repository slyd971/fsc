import type {StructureResolver} from 'sanity/structure'
import {
  CogIcon,
  CommentIcon,
  DocumentsIcon,
  EarthGlobeIcon,
  FolderIcon,
  HomeIcon,
  ImagesIcon,
  WrenchIcon,
} from '@sanity/icons'
import {isAdminUser, singletonDocumentIds} from './lib/editorial'

const API_VERSION = '2026-03-30'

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

  const gallerySection = S.listItem()
    .title('Galerie photos')
    .icon(ImagesIcon)
    .child(
      S.list()
        .title('Galerie photos')
        .items([
          S.listItem()
            .title('Toutes les photos')
            .icon(ImagesIcon)
            .child(
              S.documentTypeList('galleryItem')
                .title('Toutes les photos')
                .defaultOrdering([{field: '_createdAt', direction: 'desc'}]),
            ),
          S.listItem()
            .title('Photos par dossier')
            .icon(FolderIcon)
            .child(
              S.documentTypeList('galleryTag')
                .title('Dossiers')
                .child((tagId) =>
                  S.documentList()
                    .title('Photos du dossier')
                    .apiVersion(API_VERSION)
                    .filter('_type == "galleryItem" && references($tagId)')
                    .params({tagId})
                    .initialValueTemplates([
                      S.initialValueTemplateItem('galleryItem-in-tag', {tagId}),
                    ]),
                ),
            ),
          S.divider(),
          S.listItem()
            .title('Gérer les dossiers')
            .icon(FolderIcon)
            .child(S.documentTypeList('galleryTag').title('Dossiers de la galerie')),
        ]),
    )

  const pagesSection = S.listItem()
    .title('Textes des pages')
    .icon(DocumentsIcon)
    .child(
      S.list()
        .title('Textes des pages')
        .items([
          singletonItem(S, 'Intro de la page Trips', 'page', singletonDocumentIds.tripsPage, DocumentsIcon),
          singletonItem(S, 'Intro de la page Galerie', 'page', singletonDocumentIds.galleryPage, DocumentsIcon),
        ]),
    )

  const items = [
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
    pagesSection,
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
