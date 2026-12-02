/**
 * Copies the site's current built-in content into Sanity so the Studio
 * becomes the single place where content is edited.
 *
 * Safe by design:
 * - DRY RUN by default: prints what would happen and writes nothing.
 * - Never overwrites: documents that already exist (published or draft) are kept as is.
 * - Photos are uploaded as real Sanity images (thumbnails, crop, CDN), reusing
 *   any identical photo already in Sanity; gallery photos already present are not duplicated.
 * - Stock photos (external URLs) are not imported.
 * - Placeholder contacts are not imported: pass the real ones through env vars,
 *   or fill "Réglages du site" in the Studio later.
 *
 * Usage:
 *   npm run seed:sanity                       # dry run
 *   FSC_WHATSAPP=336XXXXXXXX FSC_EMAIL=contact@domaine.com npm run seed:sanity -- --write
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { siteData, destinationPages } from "../data/site";
import { siteDataEnSeed, destinationPagesEnSeed } from "../data/site-en-seed";

const WRITE = process.argv.includes("--write");
// WhatsApp: env override, otherwise the number already set in data/site.ts.
const WHATSAPP =
  process.env.FSC_WHATSAPP?.replace(/\D/g, "") ||
  siteData.contact.methods.find((method) => method.href.includes("wa.me"))?.href.match(/wa\.me\/(\d+)/)?.[1];
const EMAIL = process.env.FSC_EMAIL?.trim() || undefined;
const PUBLIC_DIR = path.resolve(process.cwd(), "public");

const client = getCliClient({ apiVersion: "2026-03-30" });

type Doc = { _id: string; _type: string; [key: string]: unknown };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ls = (fr: string, en: string) => ({ _type: "localizedString", fr, en });
const lt = (fr: string, en: string) => ({ _type: "localizedText", fr, en });
const lslug = (fr: string, en: string) => ({
  _type: "localizedSlug",
  fr: { _type: "slug", current: fr },
  en: { _type: "slug", current: en },
});
const ref = (_ref: string) => ({ _type: "reference", _ref });

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const isLocalImage = (src: string) => src.startsWith("/") && !src.startsWith("//");

/** Local photos to upload, keyed by their /public path. */
const pendingImages = new Map<string, { file: string; sha1: string }>();
const PENDING_PREFIX = "pending-upload:";

/** Sanity image field pointing at a local photo; the real asset id is filled in after upload. */
function image(src: string) {
  const file = path.join(PUBLIC_DIR, src);
  if (!existsSync(file)) {
    throw new Error(`Photo introuvable : public${src}`);
  }
  if (!pendingImages.has(src)) {
    pendingImages.set(src, { file, sha1: createHash("sha1").update(readFileSync(file)).digest("hex") });
  }
  return { _type: "image", asset: { _type: "reference", _ref: `${PENDING_PREFIX}${src}` } };
}

/** Stock photos left out (where they were used), reported at the end. */
const skippedStockPhotos: string[] = [];

/** mediaItem object (photo + bilingual alt text). Stock photos are left empty. */
function media(src: string, frAlt: string, enAlt: string, where: string) {
  if (!isLocalImage(src)) {
    skippedStockPhotos.push(where);
    return { _type: "mediaItem", alt: ls(frAlt, enAlt) };
  }
  return { _type: "mediaItem", image: image(src), alt: ls(frAlt, enAlt) };
}

// ---------------------------------------------------------------------------
// Documents
// ---------------------------------------------------------------------------

function buildDocuments(existingGalleryHashes: Set<string>) {
  const docs: Doc[] = [];
  const notes: string[] = [];

  // Site settings -----------------------------------------------------------
  const instagram = siteData.contact.methods.find((method) => method.icon === "instagram");
  const instagramEn = siteDataEnSeed.contact.methods.find((method) => method.icon === "instagram");
  const whatsapp = siteData.contact.methods.find((method) => method.icon === "message-circle");
  const whatsappEn = siteDataEnSeed.contact.methods.find((method) => method.icon === "message-circle");
  const contactMethods = [
    WHATSAPP && {
      _key: "contact-whatsapp",
      _type: "object",
      icon: "message-circle",
      label: ls("WhatsApp", "WhatsApp"),
      value: ls(whatsapp?.value ?? "WhatsApp", whatsappEn?.value ?? whatsapp?.value ?? "WhatsApp"),
      detail: ls(whatsapp?.detail ?? "", whatsappEn?.detail ?? whatsapp?.detail ?? ""),
      href: `https://wa.me/${WHATSAPP}`,
    },
    EMAIL && {
      _key: "contact-email",
      _type: "object",
      icon: "mail",
      label: ls("Email", "Email"),
      value: ls(EMAIL, EMAIL),
      detail: ls("Demandes détaillées", "Detailed requests"),
      href: `mailto:${EMAIL}`,
    },
    instagram && {
      _key: "contact-instagram",
      _type: "object",
      icon: "instagram",
      label: ls(instagram.label, instagramEn?.label ?? instagram.label),
      value: ls(instagram.value, instagramEn?.value ?? instagram.value),
      detail: ls(instagram.detail, instagramEn?.detail ?? instagram.detail),
      href: instagram.href,
    },
  ].filter(Boolean);

  if (WHATSAPP) {
    notes.push(`Coordonnées : WhatsApp https://wa.me/${WHATSAPP}.`);
  }
  if (!EMAIL) {
    notes.push(
      "Coordonnées : aucun email importé (hello@frenchsocacrew.com ne reçoit pas de mails). " +
        "Le site n'affichera plus d'email ; à ajouter dans « Réglages du site → Coordonnées » quand une adresse fonctionne.",
    );
  }

  docs.push({
    _id: "siteSettings.main",
    _type: "siteSettings",
    siteTitle: ls(siteData.metadata.title, siteDataEnSeed.metadata.title),
    siteDescription: lt(siteData.metadata.description, siteDataEnSeed.metadata.description),
    brandName: ls(siteData.brand.name, siteDataEnSeed.brand.name),
    brandTagline: lt(siteData.brand.tagline, siteDataEnSeed.brand.tagline),
    brandMark: siteData.brand.mark,
    navigation: siteData.navigation.items.map((item, index) => ({
      _key: `nav-${index}`,
      _type: "object",
      label: ls(item.label, siteDataEnSeed.navigation.items[index]?.label ?? item.label),
      href: item.href,
    })),
    // Only Instagram alone would replace the default contacts with an incomplete
    // list, so contacts are written only when at least one real channel is given.
    ...(WHATSAPP || EMAIL ? { contactMethods } : {}),
  });

  // Testimonials ------------------------------------------------------------
  siteData.testimonials.forEach((item, index) => {
    const en = siteDataEnSeed.testimonials[index];
    docs.push({
      _id: `testimonial.${index + 1}`,
      _type: "testimonial",
      featured: index === 0,
      name: ls(item.name, en.name),
      role: ls(item.role, en.role),
      quote: lt(item.quote, en.quote),
      city: ls(item.city, en.city),
      moment: ls(item.moment, en.moment),
      accent: ls(item.accent, en.accent),
    });
  });

  // Gallery -----------------------------------------------------------------
  const usedTags = new Map<string, { fr: string; en: string }>();

  siteData.gallery.items.forEach((item, index) => {
    const en = siteDataEnSeed.gallery.items[index];

    if (!isLocalImage(item.image)) {
      notes.push(`Galerie : « ${item.title} » ignorée (photo de banque d'images, pas une photo du crew).`);
      return;
    }

    const photo = image(item.image);
    const hash = pendingImages.get(item.image)?.sha1;
    if (hash && existingGalleryHashes.has(hash)) {
      notes.push(`Galerie : « ${item.title} » ignorée (cette photo est déjà dans la galerie Sanity).`);
      return;
    }

    const tagSlug = item.tag?.slug ?? "parties";
    const tagFr = item.tag?.title ?? "Parties";
    usedTags.set(tagSlug, { fr: tagFr, en: en?.tag?.title ?? tagFr });

    docs.push({
      _id: `galleryItem.${item.id}`,
      _type: "galleryItem",
      title: ls(item.title, en.title),
      tag: ref(`galleryTag.${tagSlug}`),
      image: { _type: "mediaItem", image: photo, alt: ls(item.alt, en.alt) },
      size: item.size,
    });
  });

  usedTags.forEach((tag, slug) => {
    docs.push({
      _id: `galleryTag.${slug}`,
      _type: "galleryTag",
      title: ls(tag.fr, tag.en),
      slug: lslug(slugify(tag.fr), slugify(tag.en)),
    });
  });

  // Trips -------------------------------------------------------------------
  siteData.destinations.forEach((item, index) => {
    const en = siteDataEnSeed.destinations[index];
    const frPage = destinationPages[item.slug];
    const enPage = destinationPagesEnSeed[item.slug as keyof typeof destinationPagesEnSeed];

    docs.push({
      _id: `trip.${item.slug}`,
      _type: "trip",
      orderRank: index + 1,
      title: ls(item.title, en.title),
      slug: lslug(item.slug, item.slug),
      city: ls(item.city, en.city),
      eyebrow: ls(item.eyebrow, en.eyebrow),
      description: lt(item.description, en.description),
      heroDescription: lt(frPage.heroDescription, enPage.heroDescription),
      image: media(item.image, item.imageAlt, en.imageAlt, `Trip ${item.title} : image de carte`),
      heroImage: media(frPage.heroImage, frPage.title, enPage.title, `Trip ${item.title} : image hero`),
      badge: ls(item.badge, en.badge),
      introTitle: ls(frPage.introTitle, enPage.introTitle),
      introParagraphs: frPage.introParagraphs.map((paragraph, paragraphIndex) => ({
        _key: `${item.slug}-intro-${paragraphIndex}`,
        ...lt(paragraph, enPage.introParagraphs[paragraphIndex] ?? paragraph),
      })),
      experiences: frPage.experiences.map((experience, experienceIndex) => {
        const enExperience = enPage.experiences[experienceIndex];
        return {
          _key: `${item.slug}-experience-${experienceIndex}`,
          _type: "object",
          title: ls(experience.title, enExperience.title),
          dateLabel: ls(experience.date, enExperience.date),
          description: lt(experience.description, enExperience.description),
          image: media(experience.image, experience.title, enExperience.title, `Trip ${item.title} : moment « ${experience.title} »`),
          includes: experience.includes.map((entry, includeIndex) => ({
            _key: `${item.slug}-experience-${experienceIndex}-include-${includeIndex}`,
            ...ls(entry, enExperience.includes[includeIndex] ?? entry),
          })),
        };
      }),
      pricingOptions: frPage.packs.map((pack, packIndex) => {
        const enPack = enPage.packs[packIndex];
        return {
          _key: `${item.slug}-pack-${packIndex}`,
          _type: "pricingOption",
          name: ls(pack.name, enPack.name),
          priceLabel: ls(pack.price, enPack.price),
          pitch: lt(pack.pitch, enPack.pitch),
          included: pack.included.map((entry, includeIndex) => ({
            _key: `${item.slug}-pack-${packIndex}-in-${includeIndex}`,
            ...ls(entry, enPack.included[includeIndex] ?? entry),
          })),
          excluded: pack.notIncluded.map((entry, excludeIndex) => ({
            _key: `${item.slug}-pack-${packIndex}-out-${excludeIndex}`,
            ...ls(entry, enPack.notIncluded[excludeIndex] ?? entry),
          })),
          featured: pack.featured ?? false,
        };
      }),
    });
  });

  // Homepage ----------------------------------------------------------------
  // Trips / gallery / testimonials sections are left without a hand-picked
  // list so they always show the full collections.
  docs.push({
    _id: "page.home",
    _type: "page",
    title: ls("Accueil", "Home"),
    slug: lslug("home", "home"),
    blocks: [
      {
        _key: "hero",
        _type: "heroBlock",
        microLabel: ls("Association française", "French association"),
        backgroundWord: ls("ROAD", "ROAD"),
        eyebrow: ls(siteData.hero.eyebrow, siteDataEnSeed.hero.eyebrow),
        title: ls(siteData.hero.title, siteDataEnSeed.hero.title),
        body: lt(siteData.hero.subtitle, siteDataEnSeed.hero.subtitle),
        media: media(siteData.hero.image, siteData.hero.imageAlt, siteDataEnSeed.hero.imageAlt, "Accueil : photo du bandeau"),
        primaryCta: {
          _type: "cta",
          label: ls(siteData.hero.primaryCta.label, siteDataEnSeed.hero.primaryCta.label),
          href: siteData.hero.primaryCta.href,
          variant: "primary",
        },
        secondaryCta: {
          _type: "cta",
          label: ls(siteData.hero.secondaryCta.label, siteDataEnSeed.hero.secondaryCta.label),
          href: siteData.hero.secondaryCta.href,
          variant: "secondary",
        },
        stats: siteData.hero.stats.map((stat, index) => ({
          _key: `hero-stat-${index}`,
          _type: "statItem",
          value: stat.value,
          label: ls(stat.label, siteDataEnSeed.hero.stats[index]?.label ?? stat.label),
          icon: stat.icon,
        })),
        chorusItems: [
          ls("Mouvement soca", "Soca movement"),
          ls("Émotion carnaval", "Carnival emotion"),
          ls("Énergie diaspora", "Diaspora energy"),
          ls("Roads premium", "Premium roads"),
        ].map((item, index) => ({ _key: `chorus-${index}`, ...item })),
      },
      {
        _key: "about",
        _type: "introBlock",
        eyebrow: ls(siteData.about.eyebrow, siteDataEnSeed.about.eyebrow),
        title: ls(siteData.about.title, siteDataEnSeed.about.title),
        body: lt(
          [siteData.about.intro, ...siteData.about.paragraphs].join("\n\n"),
          [siteDataEnSeed.about.intro, ...siteDataEnSeed.about.paragraphs].join("\n\n"),
        ),
        mediaNote: lt(
          "Logistique carnaval, chaleur, musique, communauté et énergie de road tenues ensemble dans une seule atmosphère.",
          "Carnival logistics, warmth, music, community and road energy held together as one atmosphere.",
        ),
        sideKicker: ls("Pas juste une réservation", "Not just a booking"),
        sideTitle: ls("Une façon crew-first d'avancer.", "A crew-first way to move."),
        media: media("/London/nhc1.jpg", "Moment de groupe French Soca Crew", "French Soca Crew group moment", "Accueil : photo à propos"),
      },
      {
        _key: "video",
        _type: "videoBlock",
        eyebrow: ls(siteData.video.eyebrow, siteDataEnSeed.video.eyebrow),
        title: ls(siteData.video.title, siteDataEnSeed.video.title),
        body: lt(siteData.video.description, siteDataEnSeed.video.description),
        items: siteData.video.videos.map((video, index) => {
          const enTitle = siteDataEnSeed.video.videos[index]?.title ?? video.title;
          return {
            _key: `video-${index}`,
            _type: "videoMediaItem",
            image: image(video.poster),
            alt: ls(video.title, enTitle),
            caption: ls(video.title, enTitle),
          };
        }),
        cta: {
          _type: "cta",
          label: ls(siteData.video.cta.label, siteDataEnSeed.video.cta.label),
          href: siteData.video.cta.href,
          variant: "primary",
        },
      },
      {
        _key: "destinations",
        _type: "destinationsBlock",
        eyebrow: ls("Trips à la une", "Featured trips"),
        title: ls("Choisis ta road.", "Choose your road."),
        body: lt(
          "Chaque destination doit donner l'impression d'entrer dans une ambiance complète : la ville, le crew, la bande-son, la pression de la parade, l'appel de l'après-nuit et cette sensation que toute la road t'attend.",
          "Each destination should feel like stepping into a full mood: the city, the crew, the soundtrack, the parade pressure, the after-dark pull and the feeling that the whole road is waiting.",
        ),
        cta: { _type: "cta", label: ls("Entrer dans cet univers", "Enter this world"), href: "/trips", variant: "secondary" },
      },
      {
        _key: "gallery",
        _type: "galleryBlock",
        eyebrow: ls("Galerie", "Gallery"),
        title: ls("Mémoire en mouvement.", "Memory in motion."),
        body: lt(siteData.gallery.heroDescription, siteDataEnSeed.gallery.heroDescription),
        cta: {
          _type: "cta",
          label: ls("Explorer la galerie complète", "Explore full gallery"),
          href: "/gallery",
          variant: "secondary",
        },
      },
      {
        _key: "testimonials",
        _type: "testimonialsBlock",
        eyebrow: ls("Voix du crew", "Crew voices"),
        title: ls("Échos de la road.", "Echoes from the road."),
        body: lt(
          "La confiance fonctionne mieux quand elle paraît vécue. Ce ne sont pas des avis trop polis, mais des fragments de ce que l'on ressent vraiment sur la road quand on a bougé avec le crew.",
          "Trust lands best when it feels lived in. These are not polished reviews, but fragments of what the road actually feels like once people have moved with the crew.",
        ),
        backgroundWord: ls("FSC", "FSC"),
      },
      {
        _key: "contact",
        _type: "contactBlock",
        eyebrow: ls("Dernier appel", "Final call"),
        title: ls(siteData.contact.title, siteDataEnSeed.contact.title),
        body: lt(siteData.contact.description, siteDataEnSeed.contact.description),
        backgroundWord: ls("Join", "Join"),
        // No link: the button follows the WhatsApp set in "Réglages du site".
        primaryCta: { _type: "cta", label: ls("Réserver sur WhatsApp", "Book on WhatsApp"), variant: "primary" },
        secondaryCta: { _type: "cta", label: ls("Voir les roads", "See the roads"), href: "/trips", variant: "secondary" },
      },
    ],
  });

  // Listing pages: only their intro text, the lists come from the collections.
  docs.push({
    _id: "page.trips",
    _type: "page",
    title: ls("Trips", "Trips"),
    slug: lslug("trips", "trips"),
    blocks: [
      {
        _key: "trips-intro",
        _type: "introBlock",
        eyebrow: ls("Destinations", "Destinations"),
        title: ls(siteData.tripsPage.title, siteDataEnSeed.tripsPage.title),
        body: lt(siteData.tripsPage.description, siteDataEnSeed.tripsPage.description),
      },
    ],
  });

  docs.push({
    _id: "page.gallery",
    _type: "page",
    title: ls("Galerie", "Gallery"),
    slug: lslug("gallery", "gallery"),
    blocks: [
      {
        _key: "gallery-intro",
        _type: "introBlock",
        eyebrow: ls("Galerie", "Gallery"),
        title: ls(siteData.gallery.heroTitle, siteDataEnSeed.gallery.heroTitle),
        body: lt(siteData.gallery.heroDescription, siteDataEnSeed.gallery.heroDescription),
      },
    ],
  });

  if (skippedStockPhotos.length) {
    notes.push(
      `Photos de banque d'images non importées (le site affiche une photo du crew par défaut, à remplacer dans le Studio) : ${skippedStockPhotos.join(" ; ")}.`,
    );
  }

  return { docs, notes };
}

/** Replaces pending-upload refs with real asset ids. */
function resolveImageRefs<T>(value: T, assetIds: Map<string, string>): T {
  return JSON.parse(
    JSON.stringify(value, (_key, node) =>
      typeof node === "string" && node.startsWith(PENDING_PREFIX)
        ? assetIds.get(node.slice(PENDING_PREFIX.length)) ?? node
        : node,
    ),
  );
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

async function run() {
  const { projectId, dataset } = client.config();
  console.log(`\nSanity ${projectId}/${dataset} — ${WRITE ? "ÉCRITURE" : "SIMULATION (rien n'est écrit)"}\n`);

  const existingGallery = await client.fetch<Array<{ hash?: string }>>(
    `*[_type == "galleryItem"]{ "hash": image.image.asset->sha1hash }`,
  );
  const { docs, notes } = buildDocuments(new Set(existingGallery.map((item) => item.hash).filter(Boolean) as string[]));

  const ids = docs.map((doc) => doc._id);
  const existingIds = new Set(
    (
      await client.fetch<string[]>(`*[_id in $ids || _id in $draftIds]._id`, {
        ids,
        draftIds: ids.map((id) => `drafts.${id}`),
      })
    ).map((id) => id.replace(/^drafts\./, "")),
  );
  const toCreate = docs.filter((doc) => !existingIds.has(doc._id));

  // Only upload photos used by documents that will actually be created.
  const neededImages = new Set<string>();
  JSON.stringify(toCreate, (_key, node) => {
    if (typeof node === "string" && node.startsWith(PENDING_PREFIX)) neededImages.add(node.slice(PENDING_PREFIX.length));
    return node;
  });
  const hashes = [...neededImages].map((src) => pendingImages.get(src)!.sha1);
  const existingAssets = new Map(
    (
      await client.fetch<Array<{ _id: string; sha1hash: string }>>(
        `*[_type == "sanity.imageAsset" && sha1hash in $hashes]{ _id, sha1hash }`,
        { hashes },
      )
    ).map((asset) => [asset.sha1hash, asset._id]),
  );

  console.log("Documents :");
  docs.forEach((doc) => {
    console.log(`  ${existingIds.has(doc._id) ? "= déjà présent, conservé" : "+ à créer          "}  ${doc._type.padEnd(12)} ${doc._id}`);
  });

  console.log("\nPhotos :");
  neededImages.forEach((src) => {
    const reused = existingAssets.has(pendingImages.get(src)!.sha1);
    console.log(`  ${reused ? "= déjà dans Sanity" : "+ à importer      "}  public${src}`);
  });

  if (notes.length) {
    console.log("\nÀ noter :");
    notes.forEach((note) => console.log(`  - ${note}`));
  }

  if (!WRITE) {
    console.log(`\n${toCreate.length} document(s) et ${[...neededImages].filter((src) => !existingAssets.has(pendingImages.get(src)!.sha1)).length} photo(s) seraient ajoutés.`);
    console.log("Relance avec --write pour écrire dans Sanity.\n");
    return;
  }

  if (!toCreate.length) {
    console.log("\nRien à créer : tout le contenu existe déjà.\n");
    return;
  }

  const assetIds = new Map<string, string>();
  for (const src of neededImages) {
    const { file, sha1 } = pendingImages.get(src)!;
    const existing = existingAssets.get(sha1);
    if (existing) {
      assetIds.set(src, existing);
      continue;
    }
    process.stdout.write(`  import public${src}… `);
    const asset = await client.assets.upload("image", readFileSync(file), { filename: path.basename(src) });
    assetIds.set(src, asset._id);
    console.log("ok");
  }

  const transaction = client.transaction();
  toCreate.forEach((doc) => transaction.createIfNotExists(resolveImageRefs(doc, assetIds)));
  await transaction.commit();

  console.log(`\n${toCreate.length} document(s) créés et publiés. Vérifie le résultat dans le Studio (/studio).\n`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
