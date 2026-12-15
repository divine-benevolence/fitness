import { BLANK, type FlagKey, type LabelInput } from './label';

/**
 * Open Food Facts (https://world.openfoodfacts.org): a free, open, crowd-sourced database of packaged foods
 * (data under the Open Database License). Its read API needs no key and allows browser requests from any site
 * (CORS), so this works from a static GitHub Pages site. Limits: ~10 searches and ~100 product reads a minute
 * per user, so we search only when asked, never as-you-type.
 *
 * Crowd-sourced data has typos (kJ typed as kcal, sodium left at 0), so every product goes through sanity checks
 * and the label stays editable: the pack in your hand is the source of truth.
 */

const API = 'https://world.openfoodfacts.org';
const SEARCH = 'https://search.openfoodfacts.org/search';
const TIMEOUT = 12000;

export const productUrl = (code: string) => `${API}/product/${encodeURIComponent(code)}`;

export interface OffHit {
  code: string;
  name: string;
  brand: string;
  quantity: string;
  image?: string;
  drink: boolean;
  /** Per 100 g / ml, for the little traffic lights in the results. */
  sugar?: number;
  satFat?: number;
  salt?: number;
}

/** Additives worth a chip, mapped to the "avoid" entry that explains them. */
export interface Additive {
  code: string;
  name: string;
  avoid: 'colours' | 'nss' | 'emulsifiers' | 'phosphates' | 'banned';
}

export interface OffProduct {
  code: string;
  name: string;
  brand: string;
  quantity: string;
  image?: string;
  nutritionImage?: string;
  nova?: number;
  additives: Additive[];
  ingredients: string;
  /** Things we corrected or couldn't trust, in plain words. */
  warnings: string[];
  input: LabelInput;
}

export class OffError extends Error {
  constructor(
    message: string,
    public kind: 'offline' | 'busy' | 'notfound' | 'failed',
  ) {
    super(message);
  }
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new OffError('You’re offline — connect to search the food database.', 'offline');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT);
  const stop = () => ctl.abort();
  signal?.addEventListener('abort', stop);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (res.status === 429 || res.status === 503) throw new OffError('The food database is busy — wait a minute and try again.', 'busy');
    if (res.status === 404) return res.json().catch(() => null);
    if (!res.ok) throw new OffError(`The food database answered ${res.status}. Try again in a moment.`, 'failed');
    return await res.json();
  } catch (e) {
    if (e instanceof OffError) throw e;
    if (signal?.aborted) throw e;
    throw new OffError('Couldn’t reach the food database. Check your connection and try again.', 'failed');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
}

type Raw = Record<string, unknown>;
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : Array.isArray(v) ? v.map(str).filter(Boolean).join(', ') : '');
const numOf = (v: unknown): number | undefined => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? parseFloat(v.replace(',', '.')) : NaN;
  return Number.isFinite(n) ? n : undefined;
};
/** Search results carry brands as ["xx:maggi"]; products as "Maggi, Nestlé". */
const brandOf = (v: unknown) =>
  str(v)
    .split(',')
    .map((b) => b.trim().replace(/^[a-z]{2}:/, ''))
    .filter(Boolean)
    .slice(0, 2)
    .map((b) => (b === b.toLowerCase() ? b.replace(/\b\w/g, (c) => c.toUpperCase()) : b))
    .join(', ');
const nameOf = (p: Raw) => str(p.product_name) || str(p.product_name_en) || str(p.generic_name) || str(p.generic_name_en) || 'Unnamed product';
const isDrinkQty = (q: string) => /\d\s*(ml|cl|l|ltr|litre|liter)s?\b/i.test(q);

function hitOf(p: Raw): OffHit {
  const n = (p.nutriments ?? {}) as Raw;
  const quantity = str(p.quantity);
  const sodium = numOf(n['sodium_100g']);
  return {
    code: str(p.code),
    name: nameOf(p),
    brand: brandOf(p.brands),
    quantity,
    image: str(p.image_front_small_url) || str(p.image_front_thumb_url) || undefined,
    drink: isDrinkQty(quantity) || str(p.product_quantity_unit) === 'ml',
    sugar: numOf(n['sugars_100g']),
    satFat: numOf(n['saturated-fat_100g']),
    salt: numOf(n['salt_100g']) ?? (sodium !== undefined ? sodium * 2.5 : undefined),
  };
}

const HIT_FIELDS = 'code,product_name,product_name_en,generic_name,brands,quantity,product_quantity_unit,image_front_small_url,image_front_thumb_url,nutriments';

/** Text search, most-scanned products first. Falls back to the older search endpoint if the new one is down. */
export async function searchProducts(q: string, signal?: AbortSignal): Promise<OffHit[]> {
  const query = q.trim();
  if (!query) return [];
  let products: Raw[] = [];
  try {
    const url = `${SEARCH}?q=${encodeURIComponent(query)}&page_size=12&sort_by=-unique_scans_n&fields=${HIT_FIELDS}`;
    const d = (await getJson(url, signal)) as { hits?: Raw[] } | null;
    products = d?.hits ?? [];
  } catch (e) {
    if (signal?.aborted || (e instanceof OffError && e.kind === 'offline')) throw e;
    const url = `${API}/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=12&sort_by=unique_scans_n&fields=${HIT_FIELDS}`;
    const d = (await getJson(url, signal)) as { products?: Raw[] } | null;
    products = d?.products ?? [];
  }
  return products.map(hitOf).filter((h) => h.code);
}

const PRODUCT_FIELDS = [
  'code',
  'product_name',
  'product_name_en',
  'generic_name',
  'generic_name_en',
  'brands',
  'quantity',
  'product_quantity',
  'product_quantity_unit',
  'serving_size',
  'serving_quantity',
  'serving_quantity_unit',
  'nutriments',
  'categories_tags',
  'ingredients_text',
  'ingredients_text_en',
  'additives_tags',
  'nova_group',
  'image_front_small_url',
  'image_nutrition_small_url',
  'image_nutrition_url',
].join(',');

/** Look a product up by its barcode. Resolves to null when the database doesn't have it. */
export async function fetchProduct(code: string, signal?: AbortSignal): Promise<OffProduct | null> {
  const clean = code.replace(/\D/g, '');
  if (!clean) return null;
  const get = async (c: string) => {
    const d = (await getJson(`${API}/api/v2/product/${c}.json?fields=${PRODUCT_FIELDS}`, signal)) as { status?: number; product?: Raw } | null;
    return d && d.status === 1 && d.product ? mapProduct({ code: c, ...d.product }) : null;
  };
  // UPC-A (12 digits, US/Canada) is stored as a 13-digit EAN with a leading zero.
  return (await get(clean)) ?? (clean.length === 12 ? await get(`0${clean}`) : null);
}

// ---------- ingredients ----------

/** Split an ingredient list at top-level commas (not inside brackets). */
export function splitIngredients(text: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of text.replace(/\s+/g, ' ')) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';') && depth === 0) {
      if (cur.trim()) out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.map((s) => s.replace(/^ingredients?\s*:\s*/i, '').replace(/[_*]/g, '').trim()).filter(Boolean);
}

const SUGAR_WORDS =
  /\b(sugars?|sucrose|glucose|dextrose|fructose|maltose|invert(ed)? (sugar )?syrup|liquid glucose|glucose syrup|corn syrup|high[- ]fructose|maltodextrin|malt extract|barley malt|jaggery|gur|khandsari|honey|molasses|treacle|golden syrup|rice syrup|agave|date (paste|syrup)|juice concentrate|concentrated [a-z ]*juice|cane juice|icing sugar|caster sugar|brown sugar|coconut sugar)\b/gi;
const SUGAR_ONE = new RegExp(SUGAR_WORDS.source, 'i');

/** Infer the ingredient flags the checker uses from the ingredient text and additive codes. */
export function flagsFromIngredients(text: string, additiveTags: string[] = []): Partial<Record<FlagKey, boolean>> {
  const flags: Partial<Record<FlagKey, boolean>> = {};
  const t = text.toLowerCase();
  if (!t.trim() && !additiveTags.length) return flags;
  const items = splitIngredients(text);
  const first = (items[0] ?? '').toLowerCase();

  // Hydrogenated fat / vanaspati, but not "non-hydrogenated" or "fully hydrogenated".
  const hyd = [...t.matchAll(/(non[- ]?|fully |not )?hydrogenated|vanaspati/g)].some((m) => !m[1]);
  if (hyd) flags.pho = true;

  if (items.slice(0, 3).some((s) => SUGAR_ONE.test(s.replace(/\(.*$/, '')) && !/sugar[- ]free|no (added )?sugar/i.test(s))) flags.sugarTop3 = true;
  const kinds = new Set([...t.matchAll(SUGAR_WORDS)].map((m) => m[1].replace(/s$/, '').replace(/\s+/g, ' ')));
  if (kinds.size >= 3) flags.manySugars = true;

  if (/whole|wholemeal|whole[- ]?grain|\batta\b|chakki/.test(first)) flags.wholeFirst = true;
  else if (/(wheat|white|plain|refined|enriched|all[- ]purpose)\s*flour|maida|corn\s*starch|cornflour|semolina|\bsuji\b|\brava\b|white rice/.test(first)) flags.refinedFirst = true;
  else if (/^(rolled |steel[- ]cut )?oats?\b|millet|ragi|jowar|bajra|brown rice|quinoa|chickpea|chana|lentil|\bdal\b|beans?\b|\bpeas?\b|soy ?beans?|soya ?beans?|peanut|groundnut|almond|cashew|walnut|pistachio|seeds?\b|fruit|tomato|spinach|vegetable/.test(first)) flags.wholeFirst = true;

  const codes = additiveTags.map(normCode);
  if (codes.some((c) => [102, 104, 110, 122, 124, 129].includes(c.n)) || /tartrazine|sunset yellow|carmoisine|ponceau|allura red|quinoline yellow|synthetic (food )?colou?r/.test(t)) flags.colours = true;
  if (codes.some((c) => [950, 951, 952, 954, 955, 960, 961, 962, 969].includes(c.n)) || /aspartame|sucralose|acesulfame|saccharin|stevi(a|ol)|neotame|advantame|cyclamate/.test(t)) flags.sweeteners = true;
  return flags;
}

const normCode = (tag: string) => {
  const c = tag.replace(/^[a-z]{2}:/, '').toLowerCase();
  const m = c.match(/^e(\d{3,4})([a-z]*)/);
  return { tag: c, n: m ? Number(m[1]) : 0, label: m ? `E${m[1]}${m[2] ?? ''}` : c.toUpperCase() };
};

const ADDITIVE_NAMES: Record<number, [string, Additive['avoid']]> = {
  102: ['Tartrazine', 'colours'],
  104: ['Quinoline yellow', 'colours'],
  110: ['Sunset yellow', 'colours'],
  122: ['Carmoisine', 'colours'],
  124: ['Ponceau 4R', 'colours'],
  129: ['Allura red', 'colours'],
  171: ['Titanium dioxide', 'banned'],
  320: ['BHA', 'banned'],
  321: ['BHT', 'banned'],
  924: ['Potassium bromate', 'banned'],
  950: ['Acesulfame K', 'nss'],
  951: ['Aspartame', 'nss'],
  952: ['Cyclamate', 'nss'],
  954: ['Saccharin', 'nss'],
  955: ['Sucralose', 'nss'],
  960: ['Steviol glycosides', 'nss'],
  961: ['Neotame', 'nss'],
  962: ['Aspartame-acesulfame', 'nss'],
  969: ['Advantame', 'nss'],
  407: ['Carrageenan', 'emulsifiers'],
  433: ['Polysorbate 80', 'emulsifiers'],
  460: ['Cellulose', 'emulsifiers'],
  461: ['Methylcellulose', 'emulsifiers'],
  463: ['Hydroxypropyl cellulose', 'emulsifiers'],
  464: ['Hydroxypropyl methylcellulose', 'emulsifiers'],
  465: ['Ethyl methyl cellulose', 'emulsifiers'],
  466: ['Carboxymethylcellulose', 'emulsifiers'],
  468: ['Cross-linked CMC', 'emulsifiers'],
  471: ['Mono- & diglycerides', 'emulsifiers'],
  472: ['Mono- & diglyceride esters', 'emulsifiers'],
  338: ['Phosphoric acid', 'phosphates'],
  339: ['Sodium phosphates', 'phosphates'],
  340: ['Potassium phosphates', 'phosphates'],
  341: ['Calcium phosphates', 'phosphates'],
  343: ['Magnesium phosphates', 'phosphates'],
  450: ['Diphosphates', 'phosphates'],
  451: ['Triphosphates', 'phosphates'],
  452: ['Polyphosphates', 'phosphates'],
};

export function additivesOf(tags: string[]): Additive[] {
  const seen = new Set<string>();
  const out: Additive[] = [];
  for (const t of tags) {
    const c = normCode(t);
    const hit = ADDITIVE_NAMES[c.n];
    if (!hit || seen.has(c.label)) continue;
    seen.add(c.label);
    out.push({ code: c.label, name: hit[0], avoid: hit[1] });
  }
  return out;
}

// ---------- mapping + sanity checks ----------

const MEALS = /meals|instant-noodles|noodles|pastas?$|ready|soups|sandwiches|pizzas|rice-dishes|frozen-foods/;

export function mapProduct(p: Raw): OffProduct {
  const n = (p.nutriments ?? {}) as Raw;
  const g = (k: string) => numOf(n[`${k}_100g`]);
  const warnings: string[] = [];
  const quantity = str(p.quantity);
  const cats = (Array.isArray(p.categories_tags) ? p.categories_tags : []).map(String);
  const drink = (cats.includes('en:beverages') && !cats.some((c) => /yogurts|desserts|powder/.test(c))) || isDrinkQty(quantity) || str(p.product_quantity_unit) === 'ml';
  const unit = drink ? 'ml' : 'g';
  const ingredients = str(p.ingredients_text_en) || str(p.ingredients_text);
  const tags = (Array.isArray(p.additives_tags) ? p.additives_tags : []).map(String);

  const v: LabelInput['v'] = {};
  const set = (k: keyof LabelInput['v'], x: number | undefined, factor = 1) => {
    if (x === undefined || x < 0) return;
    v[k] = Math.round(x * factor * 1000) / 1000;
  };
  set('protein', g('proteins'));
  set('carbs', g('carbohydrates'));
  set('sugar', g('sugars'));
  set('fiber', g('fiber'));
  set('fat', g('fat'));
  set('satFat', g('saturated-fat'));
  set('transFat', g('trans-fat'));
  const sodium = g('sodium') ?? (g('salt') !== undefined ? g('salt')! / 2.5 : undefined);
  set('sodium', sodium, 1000); // g → mg
  // Vitamins and minerals: a 0 almost always means "not on the label", so leave those blank.
  const pos = (x: number | undefined) => (x !== undefined && x > 0 ? x : undefined);
  set('calcium', pos(g('calcium')), 1000);
  set('iron', pos(g('iron')), 1000);
  set('vitD', pos(g('vitamin-d')), 1e6); // g → µg
  set('vitB12', pos(g('vitamin-b12')), 1e6);
  const added = g('added-sugars');
  if (added !== undefined && (v.sugar === undefined || added <= v.sugar + 0.5)) set('addedSugar', added);

  // Impossible values: drop them rather than judge on nonsense.
  for (const k of ['protein', 'carbs', 'sugar', 'fiber', 'fat', 'satFat'] as const) {
    if ((v[k] ?? 0) > 100) {
      warnings.push(`${k === 'satFat' ? 'Saturated fat' : k[0].toUpperCase() + k.slice(1)} was over 100 g per 100 g — left blank.`);
      delete v[k];
    }
  }
  if (v.sugar !== undefined && v.carbs !== undefined && v.sugar > v.carbs + 0.5) {
    warnings.push('Sugar was higher than total carbohydrate — check both on the pack.');
  }
  if (v.satFat !== undefined && v.fat !== undefined && v.satFat > v.fat + 0.5) {
    warnings.push('Saturated fat was higher than total fat — check both on the pack.');
    delete v.satFat;
  }

  // Energy: kJ is often typed into the kcal box (or the other way round). Cross-check with the macros.
  const kcal = g('energy-kcal') ?? (g('energy-kj') !== undefined ? g('energy-kj')! / 4.184 : g('energy') !== undefined ? g('energy')! / 4.184 : undefined);
  const est = v.protein !== undefined && v.carbs !== undefined && v.fat !== undefined ? 4 * v.protein + 4 * v.carbs + 9 * v.fat : undefined;
  if (est !== undefined && est > 40 && (kcal === undefined || Math.abs(kcal - est) / est > 0.35)) {
    if (kcal !== undefined) warnings.push(`Energy said ${Math.round(kcal)} kcal per 100 ${unit}, which doesn’t fit the protein, carbs and fat — using ≈ ${Math.round(est)} kcal worked out from them.`);
    v.energy = Math.round(est);
  } else if (kcal !== undefined) v.energy = Math.round(kcal);

  // Sodium of exactly 0 with salt in the ingredients is a data-entry gap, not a salt-free food.
  if (v.sodium === 0 && /\bsalt\b/i.test(ingredients)) {
    warnings.push('Sodium was listed as 0, but salt is an ingredient — type the sodium from the pack.');
    delete v.sodium;
  }

  // Serving size and pack size.
  let serving = numOf(p.serving_quantity);
  if (!serving) {
    const m = str(p.serving_size).match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i);
    if (m) serving = numOf(m[1]);
  }
  const packQty = numOf(p.product_quantity);
  let servingsPerPack: number | null = null;
  if (serving && packQty && packQty >= serving) servingsPerPack = Math.round((packQty / serving) * 10) / 10;
  if (!serving && packQty && packQty <= 200) {
    serving = packQty;
    servingsPerPack = 1;
    warnings.push(`No serving size listed — treating the whole ${Math.round(packQty)} ${unit} pack as one serving.`);
  }

  const name = nameOf(p);
  const brand = brandOf(p.brands);
  const hasNutrition = Object.keys(v).length > 0;
  if (!hasNutrition) warnings.push('No nutrition table on Open Food Facts yet — type it in from the pack.');

  const input: LabelInput = {
    ...BLANK,
    name: brand && !name.toLowerCase().includes(brand.split(',')[0].toLowerCase()) ? `${brand.split(',')[0]} ${name}` : name,
    kind: drink ? 'drink' : 'food',
    occasion: !drink && (cats.some((c) => MEALS.test(c)) || (serving ?? 0) >= 150) ? 'meal' : 'snack',
    basis: '100g',
    serving: serving ? Math.round(serving * 10) / 10 : null,
    servingsPerPack,
    eaten: 1,
    saltMode: false,
    v,
    flags: flagsFromIngredients(ingredients, tags),
  };

  const nova = numOf(p.nova_group);
  return {
    code: str(p.code),
    name,
    brand,
    quantity,
    image: str(p.image_front_small_url) || undefined,
    nutritionImage: str(p.image_nutrition_url) || str(p.image_nutrition_small_url) || undefined,
    nova: nova && nova >= 1 && nova <= 4 ? nova : undefined,
    additives: additivesOf(tags),
    ingredients,
    warnings,
    input,
  };
}

/** GTIN / EAN / UPC check digit, to reject misreads from the camera. */
export function validBarcode(code: string): boolean {
  if (!/^(\d{8}|\d{12,14})$/.test(code)) return false;
  const digits = code.split('').map(Number);
  const check = digits.pop()!;
  const sum = digits.reverse().reduce((s, d, i) => s + d * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}
