'use client'

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...tool]]/page.tsx` route
 */

import {frFRLocale} from '@sanity/locale-fr-fr'
import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {presentationTool} from 'sanity/presentation'
import {structureTool} from 'sanity/structure'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {apiVersion, dataset, projectId} from './sanity/env'
import {viewOnSiteAction} from './sanity/actions/viewOnSite'
import {isAdminUser, isSingletonDocumentId} from './sanity/lib/editorial'
import {schema} from './sanity/schemaTypes'
import {structure} from './sanity/deskStructure'
import {resolve} from './sanity/presentation/resolve'

// Types the client should never create from the global "+" button:
// singletons, and legacy types the site does not display.
const HIDDEN_CREATE_TYPES = ['siteSettings', 'page', 'destination', 'event']

export default defineConfig({
  basePath: '/studio',
  title: 'French Soca Crew',
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schemaTypes' folder
  schema: {
    ...schema,
    templates: (prev) => [
      ...prev,
      {
        id: 'galleryItem-in-tag',
        title: 'Photo dans ce dossier',
        schemaType: 'galleryItem',
        parameters: [{name: 'tagId', type: 'string'}],
        value: ({tagId}: {tagId: string}) => ({
          tag: {_type: 'reference', _ref: tagId},
        }),
      },
    ],
  },
  document: {
    actions: (prev, context) => {
      const actions = isSingletonDocumentId(context.documentId)
        ? prev.filter(({action}) => action && !['duplicate', 'delete', 'unpublish'].includes(action))
        : prev

      return [...actions, viewOnSiteAction]
    },
    newDocumentOptions: (prev, context) =>
      context.creationContext.type === 'global'
        ? prev.filter(
            (item) =>
              !HIDDEN_CREATE_TYPES.includes(item.templateId) && item.templateId !== 'galleryItem-in-tag',
          )
        : prev,
  },
  // Vision (raw GROQ queries) is a developer tool: only admins see it.
  tools: (prev, {currentUser}) =>
    isAdminUser(currentUser) ? prev : prev.filter((tool) => tool.name !== 'vision'),
  plugins: [
    // Studio interface in French (buttons, menus, messages).
    frFRLocale(),
    structureTool({structure, title: 'Contenu'}),
    // Live preview of the site inside the Studio, with click-to-edit.
    presentationTool({
      title: 'Aperçu en direct',
      resolve,
      previewUrl: {previewMode: {enable: '/api/draft-mode/enable'}},
    }),
    // Vision is for querying with GROQ from inside the Studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({defaultApiVersion: apiVersion}),
  ],
})
