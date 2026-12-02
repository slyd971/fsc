import type { MetadataRoute } from "next";
import { getTrips } from "@/lib/site-content";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [tripsFr, tripsEn] = await Promise.all([getTrips("fr"), getTrips("en")]);
  const staticPaths = ["/", "/trips", "/gallery", "/en", "/en/trips", "/en/gallery"];

  return [
    ...staticPaths.map((path) => ({ url: `${siteUrl}${path === "/" ? "" : path}` })),
    ...tripsFr.map((trip) => ({ url: `${siteUrl}/trips/${trip.slug}` })),
    ...tripsEn.map((trip) => ({ url: `${siteUrl}/en/trips/${trip.slug}` })),
  ];
}
