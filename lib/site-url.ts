/** Canonical public address of the site (sitemap, Open Graph, Studio links). */
export const SITE_DOMAIN = "https://frenchsocacrew.com";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || SITE_DOMAIN).replace(/\/+$/, "");
