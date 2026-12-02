/**
 * Completes the content already in Sanity without touching any text.
 *
 * The first import (March 2026) stored photos as plain links (`imageUrl`,
 * e.g. "/Rotterdam/xxx.jpg"): the site shows them, but the Studio shows an
 * empty photo field, so a contributor cannot see or crop them. This script:
 * - uploads each local photo from /public as a real Sanity image and puts it
 *   in the empty photo field (the old link is removed, it is the same photo);
 * - converts old video entries (`mediaItem`) to the current `videoMediaItem` type;
 * - replaces the placeholder WhatsApp number and the email that receives nothing.
 *
 * Stock photos (Unsplash links) are left as they are and listed at the end.
 * Documents with an unpublished draft are skipped, so no edit in progress is lost.
 * Each write is checked against the document revision: if someone edits the
 * document meanwhile, the write fails instead of overwriting their change.
 *
 * Usage:
 *   npm run repair:sanity              # dry run, writes nothing
 *   npm run repair:sanity -- --write
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { siteData } from "../data/site";

const WRITE = process.argv.includes("--write");
const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const client = getCliClient({ apiVersion: "2026-03-30" });

const WHATSAPP_HREF = siteData.contact.methods.find((method) => method.href.includes("wa.me"))!.href;
const EMAIL_HREF = siteData.contact.methods.find((method) => method.href.startsWith("mailto:"))!.href;
const EMAIL = EMAIL_HREF.replace(/^mailto:/, "");
const PLACEHOLDER_WHATSAPP = /wa\.me\/33612345678\b/;
const DEAD_EMAIL = "hello@frenchsocacrew.com";

type Node = Record<string, unknown>;
type Doc = Node & { _id: string; _type: string; _rev: string };

const isObject = (value: unknown): value is Node => typeof value === "object" && value !== null && !Array.isArray(value);
const isLocal = (src: string) => src.startsWith("/") && !src.startsWith("//");
const hasAsset = (value: unknown) => isObject(value) && isObject(value.asset) && typeof value.asset._ref === "string";

/** Local photos to upload: /public path → file + hash. */
const photos = new Map<string, { file: string; sha1: string }>();
const PENDING = "pending-upload:";

function pendingImage(src: string) {
  if (!photos.has(src)) {
    const file = path.join(PUBLIC_DIR, src);
    photos.set(src, { file, sha1: createHash("sha1").update(readFileSync(file)).digest("hex") });
  }
  return { _type: "image", asset: { _type: "reference", _ref: `${PENDING}${src}` } };
}

type Change = { docId: string; where: string; what: string };

/** Returns a corrected copy of `node`, recording each change. */
function repair(node: unknown, docId: string, where: string, changes: Change[], stock: string[], missing: string[]): unknown {
  if (Array.isArray(node)) {
    return node.map((item, index) =>
      repair(item, docId, `${where}[${isObject(item) && item._key ? item._key : index}]`, changes, stock, missing),
    );
  }
  if (!isObject(node)) {
    return node;
  }

  let next: Node = { ...node };

  // Old video entries: same fields, current type name.
  if (next._type === "videoBlock" && Array.isArray(next.items)) {
    next.items = next.items.map((item) => {
      if (isObject(item) && item._type === "mediaItem") {
        changes.push({ docId, where: `${where}.items[${item._key}]`, what: "type vidéo mis à jour (mediaItem → videoMediaItem)" });
        return { ...item, _type: "videoMediaItem" };
      }
      return item;
    });
  }

  // Photo stored as a link: upload it as a real image.
  if (typeof next.imageUrl === "string" && !hasAsset(next.image)) {
    const src = next.imageUrl;
    if (!isLocal(src)) {
      stock.push(`${docId} ${where}`);
    } else if (!existsSync(path.join(PUBLIC_DIR, src))) {
      missing.push(`${docId} ${where} → public${src}`);
    } else {
      next.image = pendingImage(src);
      delete next.imageUrl;
      changes.push({ docId, where, what: `photo public${src} → image Sanity` });
    }
  }

  // Contacts.
  if (typeof next.href === "string" && PLACEHOLDER_WHATSAPP.test(next.href)) {
    changes.push({ docId, where, what: `WhatsApp ${next.href} → ${WHATSAPP_HREF}` });
    next.href = WHATSAPP_HREF;
  }
  if (next.href === `mailto:${DEAD_EMAIL}`) {
    changes.push({ docId, where, what: `email ${DEAD_EMAIL} → ${EMAIL}` });
    next.href = EMAIL_HREF;
    if (isObject(next.value)) {
      next.value = Object.fromEntries(
        Object.entries(next.value).map(([key, value]) => [key, value === DEAD_EMAIL ? EMAIL : value]),
      );
    }
  }

  next = Object.fromEntries(
    Object.entries(next).map(([key, value]) => [
      key,
      key.startsWith("_") ? value : repair(value, docId, where ? `${where}.${key}` : key, changes, stock, missing),
    ]),
  );
  return next;
}

function resolvePending<T>(value: T, assetIds: Map<string, string>): T {
  return JSON.parse(
    JSON.stringify(value, (_key, node) =>
      typeof node === "string" && node.startsWith(PENDING) ? assetIds.get(node.slice(PENDING.length)) ?? node : node,
    ),
  );
}

async function run() {
  const { projectId, dataset } = client.config();
  console.log(`\nSanity ${projectId}/${dataset} — ${WRITE ? "ÉCRITURE" : "SIMULATION (rien n'est écrit)"}\n`);

  const docs = await client.fetch<Doc[]>(
    `*[_type in ["page", "trip", "galleryItem", "galleryTag", "testimonial", "siteSettings"] && !(_id in path("drafts.**"))]`,
  );
  const draftIds = new Set(
    (await client.fetch<string[]>(`*[_id in path("drafts.**")]._id`)).map((id) => id.replace(/^drafts\./, "")),
  );

  const changes: Change[] = [];
  const stock: string[] = [];
  const missing: string[] = [];
  const skipped: string[] = [];
  const updates: Array<{ doc: Doc; fields: Node }> = [];

  for (const doc of docs) {
    const before = changes.length;
    const fields: Node = {};
    for (const [key, value] of Object.entries(doc)) {
      if (key.startsWith("_")) continue;
      const repaired = repair(value, doc._id, key, changes, stock, missing);
      if (JSON.stringify(repaired) !== JSON.stringify(value)) fields[key] = repaired;
    }
    if (changes.length === before) continue;
    if (draftIds.has(doc._id)) {
      skipped.push(doc._id);
      changes.splice(before);
      continue;
    }
    updates.push({ doc, fields });
  }

  // Photos already in Sanity (same file) are reused, not uploaded twice.
  const usedSrc = new Set<string>();
  JSON.stringify(updates, (_key, node) => {
    if (typeof node === "string" && node.startsWith(PENDING)) usedSrc.add(node.slice(PENDING.length));
    return node;
  });
  const existingAssets = new Map(
    (
      await client.fetch<Array<{ _id: string; sha1hash: string }>>(
        `*[_type == "sanity.imageAsset" && sha1hash in $hashes]{ _id, sha1hash }`,
        { hashes: [...usedSrc].map((src) => photos.get(src)!.sha1) },
      )
    ).map((asset) => [asset.sha1hash, asset._id]),
  );
  const toUpload = [...usedSrc].filter((src) => !existingAssets.has(photos.get(src)!.sha1));

  console.log("Modifications :");
  let lastDoc = "";
  for (const change of changes) {
    if (change.docId !== lastDoc) {
      console.log(`\n  ${change.docId}`);
      lastDoc = change.docId;
    }
    console.log(`    · ${change.where} : ${change.what}`);
  }
  if (!changes.length) console.log("  aucune");

  if (stock.length) {
    console.log(`\nPhotos de banque d'images laissées telles quelles (à remplacer par des photos du crew dans le Studio) :`);
    stock.forEach((where) => console.log(`  - ${where}`));
  }
  if (missing.length) {
    console.log(`\nPhotos introuvables dans /public (laissées telles quelles) :`);
    missing.forEach((where) => console.log(`  - ${where}`));
  }
  if (skipped.length) {
    console.log(`\nDocuments ignorés car un brouillon est en cours : ${skipped.join(", ")}`);
  }

  console.log(
    `\n${updates.length} document(s) à compléter, ${changes.length} modification(s), ${toUpload.length} photo(s) à importer (${usedSrc.size - toUpload.length} déjà dans Sanity).`,
  );
  console.log("Aucun texte n'est modifié.");

  if (!WRITE) {
    console.log("Relance avec --write pour écrire dans Sanity.\n");
    return;
  }
  if (!updates.length) {
    console.log("\nRien à faire.\n");
    return;
  }

  const assetIds = new Map<string, string>();
  for (const src of usedSrc) {
    const { file, sha1 } = photos.get(src)!;
    const existing = existingAssets.get(sha1);
    if (existing) {
      assetIds.set(src, existing);
      continue;
    }
    process.stdout.write(`  import public${src}… `);
    const asset = await client.assets.upload("image", readFileSync(file), { filename: path.basename(src) });
    assetIds.set(src, asset._id);
    existingAssets.set(sha1, asset._id);
    console.log("ok");
  }

  const transaction = client.transaction();
  for (const { doc, fields } of updates) {
    transaction.patch(doc._id, (patch) => patch.ifRevisionId(doc._rev).set(resolvePending(fields, assetIds)));
  }
  await transaction.commit();

  console.log(`\n${updates.length} document(s) complétés et publiés. Vérifie dans le Studio (/studio).\n`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
