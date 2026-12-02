/**
* This configuration file lets you run `$ sanity [command]` in this folder
* Go to https://www.sanity.io/docs/cli to learn more.
**/
import { defineCliConfig } from 'sanity/cli'

// Public identifiers (also visible in the site's HTML); env vars take precedence.
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '7g7patcp'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

export default defineCliConfig({ api: { projectId, dataset } })
