import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";
import { readToken } from "@/sanity/env";

// Called by the Studio's Presentation tool to turn on the draft preview.
// Needs a Sanity "Viewer" token in SANITY_API_READ_TOKEN.
const enable = client && readToken ? defineEnableDraftMode({ client: client.withConfig({ token: readToken }) }) : null;

export async function GET(request: Request) {
  if (!enable) {
    return new Response(
      "Aperçu indisponible : ajoute SANITY_API_READ_TOKEN (token Sanity « Viewer ») dans les variables d'environnement.",
      { status: 501 },
    );
  }

  return enable.GET(request);
}
