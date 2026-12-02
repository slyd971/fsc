import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationPageTemplate } from "@/components/site/DestinationPageTemplate";
import { getTripPage } from "@/lib/site-content";
import { optimizedImageUrl } from "@/lib/image";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripPage(slug, "en");

  if (!trip) {
    return {};
  }

  return {
    title: trip.title,
    description: trip.heroDescription,
    openGraph: {
      title: trip.title,
      description: trip.heroDescription,
      images: [{ url: optimizedImageUrl(trip.heroImage, 1200) }],
    },
  };
}

export default async function TripPageEn({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trip = await getTripPage(slug, "en");

  if (!trip) {
    notFound();
  }

  return <DestinationPageTemplate page={trip} locale="en" />;
}
