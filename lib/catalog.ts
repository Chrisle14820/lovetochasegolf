/* ===== SETTINGS: edit these ===== */
export const CONFIG = {
  SHEET_ID: "1jSMLfNRjr2Ud8uuoGy3C8nLgZ7rZparuCObrVaj45PA", // Love To Chase Golf – Public Catalog
  SHEET: "Catalog",
  MESSENGER: "chris.le.9212", // Facebook username (shows a Messenger button); "" to hide
  PHONE: "9728042797", // shows a Text me button; "" to hide
};
/* ================================= */

import PHOTO_FOLDERS from "./photo-folders.json";

// Photos stored in the repo live in public/photos/<club folder>/, named TAG-1.jpg, TAG-2.jpg …
// `npm run photos` builds them from photos-src/ and writes photo-folders.json.
const PHOTO_DIR = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/photos/`;

export const CSV_URL = `https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(CONFIG.SHEET)}`;

export const ORDER: [string, string][] = [
  ["Driver", "Drivers"],
  ["Fairway Wood", "Fairway woods"],
  ["Hybrid", "Hybrids"],
  ["Iron Set", "Iron sets"],
  ["Single Iron", "Single irons"],
  ["Utility Iron", "Utility irons"],
  ["Putter", "Putters"],
  ["Wedge", "Wedges"],
  ["Vintage", "Vintage"], // any club whose name starts with "Vintage", whatever its type
];

/** One row of the Catalog sheet, as the CSV headers name it. */
export type CatalogRow = {
  tag?: string;
  name?: string;
  category?: string;
  loft?: string;
  flex?: string;
  /** "RH" or "LH", from the Inventory "Dexterity" column. */
  hand?: string;
  condition?: string;
  /** The Inventory "Buyer notes" column: extra details for shoppers (special edition, shaft …). */
  notes?: string;
  price?: string;
  in_hand?: string;
  photos?: string;
  /** "TRUE" when the Inventory "Featured" checkbox is ticked. */
  featured?: string;
};

export type Club = {
  tag: string;
  /** Section it is listed in: its type, or "Vintage" for vintage clubs. */
  category: string;
  /** Club type from the sheet (Driver, Putter …). */
  type: string;
  /** Name as the sheet has it, minus the "NEW" marker (that shows as a badge instead). */
  name: string;
  /** Brand new, still in the plastic: the sheet name starts with "NEW". */
  isNew: boolean;
  loft: string;
  details: string;
  /** Card fields: brand and model split from the name, plus the specs line pieces. */
  brand: string;
  model: string;
  specs: string;
  condition: string;
  /** Buyer notes: shown only in the club's details view, not on the cards. */
  notes: string;
  price: number;
  photos: string[];
  inHand: boolean;
  /** Ticked "Featured" in the sheet: shown in the Featured carousel at the top. */
  featured: boolean;
};

// Brands as they should display, with patterns that catch common misspellings in the sheet.
const BRANDS: [RegExp, string][] = [
  [/^scotty cameron\b/i, "Scotty Cameron"],
  [/^tour edge\b/i, "Tour Edge"],
  [/^showhand golf\b/i, "Showhand Golf"],
  [/^tommy arm(ou?r)\b/i, "Tommy Armour"],
  [/^ray cook\b/i, "Ray Cook"],
  [/^harry taylor\b/i, "Harry Taylor"],
  [/^tayl?or ?made\b/i, "TaylorMade"],
  [/^macgregor\b/i, "MacGregor"],
  [/^inzone\b/i, "InZone"],
  [/^(xxio|pxg|bgt|tzt)\b/i, ""], // all-caps brands: keep as written, upper-cased
];

/**
 * Markers the sheet puts in front of a name, in any order: "NEW" (brand new, upper case only),
 * "LH" (left-handed) and "Vintage". "NEW LH Callaway Mavrick" → new, left-handed, base "Callaway Mavrick".
 */
export function parseName(raw: string) {
  let base = raw.trim();
  let isNew = false, left = false, vintage = false;
  const kept: string[] = []; // LH / Vintage stay in the displayed name; NEW becomes a badge
  for (let m; (m = base.match(/^(NEW|LH|Vintage)\s+/i)); base = base.slice(m[0].length)) {
    const word = m[1];
    if (word === "NEW") isNew = true;
    else if (/^lh$/i.test(word)) (left = true), kept.push(word);
    else if (/^vintage$/i.test(word)) (vintage = true), kept.push(word);
    else break; // "New" / "new" in mixed case is part of the name, not the marker
  }
  return { base, isNew, left, vintage, name: [...kept, base].join(" ") };
}

/** "TaylorMade Spider Tour X" → { brand: "TaylorMade", model: "Spider Tour X" }; leading markers are dropped. */
export function splitName(name: string) {
  const n = parseName(name).base;
  const vice = n.match(/^(.*?)\bVice Golf\b\s*(.*)$/i); // "Limited Edition USA Vice Golf Driver"
  if (vice) return { brand: "Vice Golf", model: `${vice[1]}${vice[2]}`.trim() || n };
  for (const [re, label] of BRANDS) {
    const m = n.match(re);
    if (m) return { brand: label || m[0].toUpperCase(), model: n.slice(m[0].length).trim() || n };
  }
  const [first, ...rest] = n.split(/\s+/);
  return { brand: first.charAt(0).toUpperCase() + first.slice(1), model: rest.join(" ") || n };
}

export const money = (n: number) => (n > 0 ? "$" + n.toLocaleString("en-US") : "Ask");

function loftLabel(category: string, loft?: string) {
  const l = String(loft ?? "").trim();
  if (!l || l === "Other") return "";
  if (/^\d+$/.test(l)) {
    if (category === "Fairway Wood") return l + "-wood";
    if (category === "Hybrid") return l + "H";
    if (category === "Single Iron" || category === "Utility Iron") return l + "-iron";
  }
  return l;
}

/**
 * Photos cell: comma-separated full URLs, or a count n → the club's repo photos TAG-1…TAG-n.
 * Left blank, every photo in the club's folder is shown.
 */
function photoList(tag: string, value?: string) {
  const v = String(value ?? "").trim();
  if (/https?:\/\//i.test(v)) return v.split(/[\s,]+/).filter((u) => /^https?:\/\//i.test(u));
  const entry = (PHOTO_FOLDERS as Record<string, { folder: string; count: number }>)[tag];
  if (!entry) return [];
  const n = Math.min(v && !v.startsWith("#") ? parseInt(v, 10) || 0 : entry.count, 12);
  const dir = `${PHOTO_DIR}${encodeURIComponent(entry.folder)}/`;
  return Array.from({ length: n }, (_, i) => `${dir}${tag}-${i + 1}.jpg`);
}

export function toClub(r: CatalogRow): Club {
  const tag = String(r.tag).trim();
  const type = (r.category ?? "").trim() || "Other";
  const rawFlex = (r.flex ?? "").trim();
  const flex = rawFlex && !/^(other|n\/a)/i.test(rawFlex) && rawFlex !== "Wedge" ? rawFlex : "";
  const { name, isNew, left: lhName, vintage } = parseName(String(r.name));
  const category = vintage ? "Vintage" : type;
  const loft = loftLabel(type, r.loft);
  // The sheet's hand column is "RH" or "LH" (older rows may still say "Right-handed"/"Left-handed").
  const rawHand = (r.hand ?? "").trim();
  const left = lhName || /^l/i.test(rawHand);
  const hand = left ? "LH" : /^r/i.test(rawHand) ? "RH" : ""; // shown as is, like the sheet
  const condition = (r.condition ?? "").trim();
  const notes = (r.notes ?? "").trim();
  return {
    tag,
    category,
    type,
    name,
    isNew,
    loft,
    // Same order as the card specs (dexterity, degrees, flex), then condition.
    details: [vintage ? type : "", hand, loft, flex, condition].filter(Boolean).join(" · "),
    ...splitName(name),
    specs: [vintage ? type : "", hand, loft, flex].filter(Boolean).join(" • "),
    notes,
    condition,
    price: Number(String(r.price ?? "").replace(/[^0-9.]/g, "")) || 0,
    photos: photoList(tag, r.photos),
    inHand: String(r.in_hand).trim().toUpperCase() === "TRUE",
    featured: String(r.featured ?? "").trim().toUpperCase() === "TRUE",
  };
}

/** Categories present in the data: the standard ones in shop order, then any others, then Vintage. */
export function buildCategories(clubs: Club[]): [string, string][] {
  const seen = new Set(clubs.map((c) => c.category));
  const cats = ORDER.filter(([k]) => k !== "Vintage" && seen.has(k));
  for (const k of seen) if (!ORDER.some(([o]) => o === k)) cats.push([k, k]);
  if (seen.has("Vintage")) cats.push(["Vintage", "Vintage"]);
  return cats;
}

export function matches(c: Club, category: string, query: string) {
  if (category !== "all" && c.category !== category) return false;
  if (!query) return true;
  // The cards say RH/LH, but shoppers may search "left handed" or "lefty", so add the words too.
  const handWords = / LH( |$)/.test(` ${c.specs} `) ? " left handed lefty" : / RH( |$)/.test(` ${c.specs} `) ? " right handed" : "";
  const hay = `${c.tag} ${c.brand} ${c.name} ${c.loft} ${c.details} ${c.category} ${c.type}${c.isNew ? " new" : ""}${handWords} ${c.notes}`.toLowerCase();
  return query.split(/\s+/).every((w) => hay.includes(w));
}

/** A club with no photos yet is listed as coming soon: no price shown and it can't be added to picks. */
export const comingSoon = (c: Club) => c.photos.length === 0;

export const detailLine = (c: Club) => c.details;

export function pickMessage(items: Club[]) {
  const total = items.reduce((a, c) => a + c.price, 0);
  return (
    "Hi! I'm interested in these clubs from your list:\n" +
    items.map((c) => `${c.tag}: ${c.isNew ? "NEW " : ""}${c.name}${c.loft ? " (" + c.loft + ")" : ""}, ${money(c.price)}`).join("\n") +
    (total ? `\nTotal: ${money(total)}.` : "") +
    " Are they still available?"
  );
}
