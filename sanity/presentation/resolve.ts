import {defineLocations, type PresentationPluginOptions} from 'sanity/presentation'

/**
 * Tells the Presentation tool which pages of the site show a given document,
 * so contributors can jump from a document to its live preview and back.
 */
export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: [
    {route: '/', filter: `_type == "page" && _id == "page.home"`},
    {route: '/trips', filter: `_type == "page" && _id == "page.trips"`},
    {route: '/gallery', filter: `_type == "page" && _id == "page.gallery"`},
    {route: '/trips/:slug', filter: `_type == "trip" && slug.fr.current == $slug`},
  ],
  locations: {
    page: defineLocations({
      select: {id: '_id', title: 'title.fr'},
      resolve: (doc) => {
        const id = String(doc?.id ?? '').replace(/^drafts\./, '')
        const href = {'page.home': '/', 'page.trips': '/trips', 'page.gallery': '/gallery'}[id]
        return href ? {locations: [{title: doc?.title || 'Page', href}]} : null
      },
    }),
    trip: defineLocations({
      select: {title: 'title.fr', slug: 'slug.fr.current'},
      resolve: (doc) => ({
        locations: [
          ...(doc?.slug ? [{title: doc.title || 'Trip', href: `/trips/${doc.slug}`}] : []),
          {title: 'Liste des trips', href: '/trips'},
          {title: 'Accueil', href: '/'},
        ],
      }),
    }),
    galleryItem: defineLocations({
      message: 'Cette photo apparaît dans la galerie',
      locations: [
        {title: 'Galerie', href: '/gallery'},
        {title: 'Accueil', href: '/'},
      ],
    }),
    testimonial: defineLocations({
      locations: [{title: 'Accueil', href: '/'}],
    }),
    siteSettings: defineLocations({
      message: 'Ces réglages sont utilisés sur toutes les pages',
      locations: [{title: 'Accueil', href: '/'}],
    }),
  },
}
