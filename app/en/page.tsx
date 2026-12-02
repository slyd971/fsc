import type { Metadata } from "next";
import { siteDataEnSeed } from "@/data/site-en-seed";
import { AboutSection } from "@/components/site/AboutSection";
import { ContactSection } from "@/components/site/ContactSection";
import { DestinationPreviewSection } from "@/components/site/DestinationPreviewSection";
import { GalleryPreviewSection } from "@/components/site/GalleryPreviewSection";
import { HeroSection } from "@/components/site/HeroSection";
import { TestimonialsSection } from "@/components/site/TestimonialsSection";
import { VideoSection } from "@/components/site/VideoSection";
import { getHomePageContent } from "@/lib/site-content";

export const metadata: Metadata = {
  description: siteDataEnSeed.metadata.description,
  openGraph: { locale: "en_GB", description: siteDataEnSeed.metadata.description },
};

export default async function HomePageEn() {
  const homeContent = await getHomePageContent("en");

  return (
    <main className="page-main">
      <HeroSection locale="en" content={homeContent.hero} />
      <AboutSection locale="en" content={homeContent.about} />
      <VideoSection locale="en" content={homeContent.video} />
      <DestinationPreviewSection locale="en" destinations={homeContent.destinations.items ?? []} content={homeContent.destinations} />
      <GalleryPreviewSection locale="en" items={homeContent.gallery.items ?? []} content={homeContent.gallery} />
      <TestimonialsSection
        items={homeContent.testimonials.items ?? []}
        locale="en"
        backgroundWord={homeContent.testimonials.backgroundWord}
        content={homeContent.testimonials}
      />
      <ContactSection locale="en" content={homeContent.contact} />
    </main>
  );
}
