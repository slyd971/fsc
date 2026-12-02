import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";
import { DraftModeBanner } from "@/components/site/DraftModeBanner";
import "./globals.css";
import { LocaleHtmlController } from "@/components/site/LocaleHtmlController";
import { SiteChrome } from "@/components/site/SiteChrome";
import { siteData } from "@/data/site";
import { siteUrl } from "@/lib/site-url";
import { optimizedImageUrl } from "@/lib/image";
import { getSiteShell } from "@/lib/site-content";
import { SanityLive } from "@/sanity/lib/live";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteData.metadata.title,
    template: `%s · ${siteData.metadata.title}`,
  },
  description: siteData.metadata.description,
  alternates: { languages: { fr: "/", en: "/en" } },
  openGraph: {
    type: "website",
    siteName: siteData.metadata.title,
    title: siteData.metadata.title,
    description: siteData.metadata.description,
    locale: "fr_FR",
    images: [{ url: optimizedImageUrl("/fsc-crew-1.jpg", 1200) }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [shellFr, shellEn, draft] = await Promise.all([
    getSiteShell("fr"),
    getSiteShell("en"),
    draftMode(),
  ]);

  return (
    <html lang="fr" data-theme="island-daylight" data-font-preset="default">
      <body>
        <LocaleHtmlController />
        <SiteChrome shellFr={shellFr} shellEn={shellEn}>
          {children}
        </SiteChrome>
        <SanityLive />
        {draft.isEnabled ? (
          <>
            <VisualEditing />
            <DraftModeBanner />
          </>
        ) : null}
      </body>
    </html>
  );
}
