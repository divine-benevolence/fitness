import { energyNeed, NUT_BY_ID, target, type Profile } from '../data/nutrients';

/**
 * Packaged-food label checker.
 *
 * Two lenses, as the user reads a real label:
 *  1. Per 100 g / 100 ml — how "dense" the food is in sugar, saturated fat and salt. Thresholds are the UK
 *     front-of-pack traffic lights (Department of Health & FSA, 2016), the most widely used per-100 g scheme.
 *  2. Per portion you will actually eat — what share of your own daily limit it uses. A snack should use ≤10% of
 *     a limit (≥20% is "high", matching the U.S. FDA's 5%/20% Daily Value rule); a meal ≤20% (>30% is high, matching
 *     the UK's per-portion red criterion of 30% of the reference intake).
 * A nutrient's grade is the worse of the two lenses, so small "serving sizes" can't hide a sugary food and a big
 * portion of a moderate food still counts.
 */

export type Kind = 'food' | 'drink';
export type Occasion = 'snack' | 'meal';
export type Basis = 'serving' | '100g';
export type Level = 'low' | 'med' | 'high';
export type Verdict = 'good' | 'okay' | 'limit' | 'reject';

export const FIELDS = [
  { key: 'energy', label: 'Energy', unit: 'kcal', hint: 'kJ ÷ 4.184' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Total carbohydrate', unit: 'g' },
  { key: 'sugar', label: 'Total sugars', unit: 'g' },
  { key: 'addedSugar', label: 'Added sugars', unit: 'g', hint: 'if listed' },
  { key: 'fiber', label: 'Dietary fibre', unit: 'g' },
  { key: 'fat', label: 'Total fat', unit: 'g' },
  { key: 'satFat', label: 'Saturated fat', unit: 'g' },
  { key: 'transFat', label: 'Trans fat', unit: 'g' },
  { key: 'sodium', label: 'Sodium', unit: 'mg' },
] as const;
export type FieldKey = (typeof FIELDS)[number]['key'];

/** Optional fortification — bonuses, never a reason to accept a red food. */
export const MICROS = [
  { key: 'calcium', label: 'Calcium', unit: 'mg', hint: '' },
  { key: 'iron', label: 'Iron', unit: 'mg', hint: '' },
  { key: 'vitD', label: 'Vitamin D', unit: 'µg', hint: 'IU ÷ 40' },
  { key: 'vitB12', label: 'Vitamin B12', unit: 'µg', hint: '' },
] as const;
export type MicroKey = (typeof MICROS)[number]['key'];

export const FLAGS = [
  { key: 'pho', tone: 'bad', label: 'Partially hydrogenated oil, hydrogenated fat or vanaspati' },
  { key: 'sugarTop3', tone: 'warn', label: 'A sugar (any name) is one of the first three ingredients' },
  { key: 'manySugars', tone: 'warn', label: 'Three or more different sugars or syrups' },
  { key: 'refinedFirst', tone: 'warn', label: 'Refined flour (maida, plain “wheat flour”) is the first ingredient' },
  { key: 'colours', tone: 'warn', label: 'Synthetic colours (INS / E 102, 104, 110, 122, 124 or 129)' },
  { key: 'sweeteners', tone: 'info', label: 'Non-sugar sweeteners (aspartame, sucralose, acesulfame K…)' },
  { key: 'wholeFirst', tone: 'good', label: 'A whole grain, pulse, nut, fruit or vegetable is the first ingredient' },
  { key: 'naturalOnly', tone: 'good', label: 'No sugar, syrup, honey, jaggery or juice in the ingredients — the sugar is only from plain milk or whole fruit' },
] as const;
export type FlagKey = (typeof FLAGS)[number]['key'];

export interface LabelInput {
  name: string;
  kind: Kind;
  occasion: Occasion;
  /** Which column of the label the numbers were copied from. */
  basis: Basis;
  /** Serving size in g (food) or ml (drink). */
  serving: number | null;
  servingsPerPack: number | null;
  /** How many servings you will actually eat in one go. */
  eaten: number;
  /** The sodium field holds salt in grams instead of sodium in mg. */
  saltMode: boolean;
  v: Partial<Record<FieldKey | MicroKey, number>>;
  flags: Partial<Record<FlagKey, boolean>>;
}

export const BLANK: LabelInput = { name: '', kind: 'food', occasion: 'snack', basis: 'serving', serving: null, servingsPerPack: null, eaten: 1, saltMode: false, v: {}, flags: {} };

// ---------- thresholds ----------

/** UK FoP colour coding, per 100 g (foods) or 100 ml (drinks): [green up to, amber up to]; above = red. Salt in g. */
export const PER100 = {
  food: { sugar: [5, 22.5], satFat: [1.5, 5], salt: [0.3, 1.5], fat: [3, 17.5] },
  drink: { sugar: [2.5, 11.25], satFat: [0.75, 2.5], salt: [0.3, 0.75], fat: [1.5, 8.75] },
} as const;

/** Share of one day's limit a single portion may use: [green up to, amber up to]; above = red. */
export const SHARE: Record<Occasion, [number, number]> = { snack: [0.1, 0.2], meal: [0.2, 0.3] };
/** Energy is shown, not judged: a snack ~10%, a meal ~30% of the day. */
const ENERGY_SHARE: Record<Occasion, [number, number]> = { snack: [0.1, 0.2], meal: [0.3, 0.4] };

/** The largest pack (g or ml) we assume someone might finish in one sitting — for the "if you finish the pack" warning. */
const SITTING = { food: 250, drink: 600 };

/** One portion using half or more of a whole day's limit is a reject on its own. */
export const HALF_DAY = 0.5;

/** Salt (g) = sodium (g) × 2.5, so 1 g salt = 400 mg sodium. */
export const SALT_PER_MG_SODIUM = 2.5 / 1000;

export interface Budgets {
  kcal: number;
  personal: boolean;
  sugarMax: number;
  sugarIdeal: number;
  satFat: number;
  fat: number;
  sodium: number;
  fiber: number;
  protein: number;
  micro: Record<MicroKey, number>;
}

/** Daily limits scaled to the person's estimated energy (2,000 kcal reference adult if unknown). */
export function budgets(p: Profile): Budgets {
  const est = energyNeed(p);
  const kcal = est ?? 2000;
  return {
    kcal,
    personal: !!est,
    sugarMax: Math.round((kcal * 0.1) / 4), // WHO: free sugars < 10% of energy
    sugarIdeal: Math.round((kcal * 0.05) / 4), // WHO: further benefit < 5%
    satFat: Math.round((kcal * 0.1) / 9), // WHO / DGA: < 10% of energy
    fat: Math.round((kcal * 0.3) / 9), // ≤ 30% of energy (WHO)
    sodium: 2000, // WHO: < 2,000 mg sodium (5 g salt)
    fiber: target(NUT_BY_ID.fiber, p).value ?? 28,
    protein: target(NUT_BY_ID.protein, p).value ?? 50,
    micro: {
      calcium: target(NUT_BY_ID.calcium, p).value ?? 1000,
      iron: target(NUT_BY_ID.iron, p).value ?? 18,
      vitD: target(NUT_BY_ID.vitD, p).value ?? 15,
      vitB12: target(NUT_BY_ID.vitB12, p).value ?? 2.4,
    },
  };
}

const RANK: Record<Level, number> = { low: 0, med: 1, high: 2 };
const worse = (a?: Level, b?: Level): Level | undefined => (!a ? b : !b ? a : RANK[a] >= RANK[b] ? a : b);
const grade = (v: number, [lo, hi]: readonly [number, number]): Level => (v <= lo ? 'low' : v <= hi ? 'med' : 'high');

// ---------- analysis ----------

export type RowKey = 'energy' | 'sugar' | 'satFat' | 'sodium' | 'transFat' | 'fat' | 'fiber' | 'protein';
export type Lens = 'portion' | 'pack';

export interface Row {
  key: RowKey;
  /** The label field it was read from (sugar may come from total or added sugars). */
  src: FieldKey;
  label: string;
  unit: string;
  per100: number | null;
  portion: number | null;
  pack: number | null;
  /** Grade on the per-100 g lens. */
  l100?: Level;
  /** Grade on the share-of-day lens, for your portion and for the whole pack. */
  lens: Partial<Record<Lens, Level>>;
  share: Partial<Record<Lens, number>>;
  /** Counts toward the verdict (sugar, saturated fat, sodium, trans fat). */
  judged: boolean;
  /** Higher is better (fibre, protein). */
  positive?: boolean;
  note?: string;
}

export interface Judgement {
  verdict: Verdict;
  reds: Row[];
  ambers: Row[];
  reasons: string[];
}

export interface Analysis {
  ready: boolean;
  missing: string[];
  rows: Row[];
  byKey: Partial<Record<RowKey, Row>>;
  portion: Judgement;
  pack: Judgement | null;
  goods: string[];
  notes: { tone: 'bad' | 'warn' | 'info' | 'good'; text: string }[];
  micros: { key: MicroKey; label: string; unit: string; amount: number; share: number }[];
  nutriGrade: 'A' | 'B' | 'C' | 'D' | null;
  /** Grams (or ml) you eat, and the pack total. */
  grams: { portion: number | null; pack: number | null };
  b: Budgets;
}

const LABEL: Record<RowKey, [string, string]> = {
  energy: ['Energy', 'kcal'],
  sugar: ['Sugar', 'g'],
  satFat: ['Saturated fat', 'g'],
  sodium: ['Sodium', 'mg'],
  transFat: ['Trans fat', 'g'],
  fat: ['Total fat', 'g'],
  fiber: ['Fibre', 'g'],
  protein: ['Protein', 'g'],
};

export const pctOf = (v: number) => `${Math.round(v * 100)}%`;

/** One label field in every column: per 100 g, per serving, your portion and the whole pack. */
export function amounts(inp: LabelInput, k: FieldKey | MicroKey) {
  const serving = inp.serving && inp.serving > 0 ? inp.serving : null;
  const packN = inp.servingsPerPack && inp.servingsPerPack > 0 ? inp.servingsPerPack : null;
  let x: number | null = inp.v[k] ?? null;
  if (x !== null && Number.isNaN(x)) x = null;
  if (x !== null && k === 'sodium' && inp.saltMode) x = x / SALT_PER_MG_SODIUM; // salt g → sodium mg
  const per100 = x === null ? null : inp.basis === '100g' ? x : serving ? (x / serving) * 100 : null;
  const perServing = x === null ? null : inp.basis === 'serving' ? x : serving ? (x * serving) / 100 : null;
  return {
    per100,
    serving: perServing,
    portion: perServing === null ? null : perServing * Math.max(0, inp.eaten || 0),
    pack: perServing === null || !packN ? null : perServing * packN,
  };
}

/** Switch which column the numbers are typed into, converting what's there (needs a serving size). */
export function switchBasis(inp: LabelInput, basis: Basis): LabelInput {
  if (inp.basis === basis) return inp;
  const s = inp.serving && inp.serving > 0 ? inp.serving : null;
  if (!s) return { ...inp, basis };
  const f = basis === '100g' ? 100 / s : s / 100;
  const v: LabelInput['v'] = {};
  for (const [k, x] of Object.entries(inp.v)) if (typeof x === 'number' && !Number.isNaN(x)) v[k as FieldKey] = Math.round(x * f * 100) / 100;
  return { ...inp, basis, v };
}

export function analyse(inp: LabelInput, p: Profile): Analysis {
  const b = budgets(p);
  const serving = inp.serving && inp.serving > 0 ? inp.serving : null;
  const packN = inp.servingsPerPack && inp.servingsPerPack > 0 ? inp.servingsPerPack : null;
  const eaten = Math.max(0, inp.eaten || 0);
  const occ: Occasion = inp.occasion;
  const t = PER100[inp.kind];

  const raw = (k: FieldKey | MicroKey): number | null => {
    const x = inp.v[k];
    if (x === undefined || x === null || Number.isNaN(x)) return null;
    if (k === 'sodium' && inp.saltMode) return x / SALT_PER_MG_SODIUM; // salt g → sodium mg
    return x;
  };
  const to100 = (x: number | null) => (x === null ? null : inp.basis === '100g' ? x : serving ? (x / serving) * 100 : null);
  const toServ = (x: number | null) => (x === null ? null : inp.basis === 'serving' ? x : serving ? (x * serving) / 100 : null);
  const portionOf = (x: number | null) => {
    const s = toServ(x);
    return s === null ? null : s * eaten;
  };
  const packOf = (x: number | null) => {
    const s = toServ(x);
    return s === null || !packN ? null : s * packN;
  };

  const missing: string[] = [];
  if (!serving) missing.push(inp.kind === 'drink' ? 'serving size (ml)' : 'serving size (g)');
  const has = (k: FieldKey) => raw(k) !== null;
  if (!has('sugar') && !has('addedSugar') && !inp.flags.naturalOnly) missing.push('sugar');
  if (!has('satFat')) missing.push('saturated fat');
  if (!has('sodium')) missing.push(inp.saltMode ? 'salt' : 'sodium');

  // Sugar: drinks are judged on total sugars (juice sugar is "free sugar" even with 0 g added).
  // Foods use added sugars when the label gives them. Ticking "only from milk / whole fruit" sets the sugar aside.
  const sugarKey: FieldKey = inp.kind === 'food' && has('addedSugar') ? 'addedSugar' : has('sugar') ? 'sugar' : 'addedSugar';
  const sugarJudged = !inp.flags.naturalOnly;

  const rows: Row[] = [];
  const make = (key: RowKey, src: FieldKey, opts: { judged: boolean; positive?: boolean; budget?: number; share?: [number, number]; per100?: (v: number) => Level | undefined; note?: string }): Row | null => {
    const r = raw(src);
    if (r === null) return null;
    const [label, unit] = LABEL[key];
    const row: Row = { key, src, label, unit, per100: to100(r), portion: portionOf(r), pack: packOf(r), lens: {}, share: {}, judged: opts.judged, positive: opts.positive, note: opts.note };
    if (row.per100 !== null && opts.per100) row.l100 = opts.per100(row.per100);
    if (opts.budget) {
      for (const lens of ['portion', 'pack'] as Lens[]) {
        const amt = row[lens];
        if (amt === null) continue;
        row.share[lens] = amt / opts.budget;
        if (opts.share) row.lens[lens] = grade(row.share[lens]!, opts.share);
      }
    }
    rows.push(row);
    return row;
  };

  make('energy', 'energy', { judged: false, budget: b.kcal, share: ENERGY_SHARE[occ] });
  make('sugar', sugarKey, {
    judged: sugarJudged,
    budget: b.sugarMax,
    share: SHARE[occ],
    per100: (v) => grade(v, t.sugar),
    note: !sugarJudged ? 'Natural milk / fruit sugar — not counted' : sugarKey === 'addedSugar' ? 'Added sugars' : inp.kind === 'drink' ? 'Total sugars (juice sugar counts as free sugar)' : 'Total sugars — may include some natural milk or fruit sugar',
  });
  make('satFat', 'satFat', { judged: true, budget: b.satFat, share: SHARE[occ], per100: (v) => grade(v, t.satFat) });
  make('sodium', 'sodium', { judged: true, budget: b.sodium, share: SHARE[occ], per100: (v) => grade(v * SALT_PER_MG_SODIUM, t.salt) });
  // Trans fat: 0 is the goal. Above 2 g per 100 g of fat breaks the WHO best-practice limit (and India's legal cap).
  const fat100 = to100(raw('fat'));
  make('transFat', 'transFat', {
    judged: true,
    per100: (v) => {
      if (v <= 0) return 'low';
      if (fat100 && fat100 > 0 && v / fat100 > 0.02) return 'high';
      return 'med';
    },
    note: 'Goal: 0. Dairy fat carries a little natural trans fat; anything else is industrial.',
  });
  make('fat', 'fat', { judged: false, budget: b.fat, share: SHARE[occ], per100: (v) => grade(v, t.fat), note: 'Shown, not judged — the type of fat matters more than the total' });
  make('fiber', 'fiber', { judged: false, positive: true, budget: b.fiber });
  make('protein', 'protein', { judged: false, positive: true, budget: b.protein });

  const byKey = Object.fromEntries(rows.map((r) => [r.key, r])) as Partial<Record<RowKey, Row>>;

  const judge = (lens: Lens): Judgement => {
    const reds: Row[] = [];
    const ambers: Row[] = [];
    const reasons: string[] = [];
    let hard = false;
    const halfDay = new Set<RowKey>();
    if (inp.flags.pho) {
      hard = true;
      reasons.push('Hydrogenated fat / vanaspati — trans fat');
    }
    for (const r of rows) {
      if (!r.judged) continue;
      const lv = worse(r.l100, r.lens[lens]);
      if (lv === 'high') reds.push(r);
      else if (lv === 'med') ambers.push(r);
      const sh = r.share[lens];
      if (sh !== undefined && sh >= HALF_DAY) {
        hard = true;
        halfDay.add(r.key);
        reasons.push(`${r.label}: ${pctOf(sh)} of your day in ${lens === 'pack' ? 'the pack' : 'one go'}`);
      }
    }
    for (const r of reds) {
      if (halfDay.has(r.key)) continue;
      const per = `per 100 ${inp.kind === 'drink' ? 'ml' : 'g'}`;
      if (r.key === 'transFat') reasons.push('Trans fat over the WHO limit');
      else if (r.l100 === 'high' && r.lens[lens] === 'high') reasons.push(`${r.label} high ${per} and per ${lens === 'pack' ? 'pack' : 'portion'}`);
      else if (r.l100 === 'high') reasons.push(`${r.label} high ${per}`);
      else reasons.push(`${r.label}: ${pctOf(r.share[lens] ?? 0)} of your day in ${lens === 'pack' ? 'the pack' : 'one go'}`);
    }
    const verdict: Verdict = hard || reds.length >= 2 ? 'reject' : reds.length === 1 ? 'limit' : ambers.length >= 2 ? 'okay' : 'good';
    if (verdict === 'okay') reasons.push(`Medium: ${ambers.map((r) => r.label.toLowerCase()).join(', ')}`);
    return { verdict, reds, ambers, reasons: [...new Set(reasons)] };
  };

  // positives
  const goods: string[] = [];
  const fib = byKey.fiber;
  if (fib?.per100 !== null && fib?.per100 !== undefined) {
    if (fib.per100 >= 6) goods.push('High fibre');
    else if (fib.per100 >= 3) goods.push('Source of fibre');
  }
  const prot = byKey.protein;
  const kcal100 = byKey.energy?.per100;
  if (prot?.per100 && kcal100 && kcal100 > 0) {
    const e = (prot.per100 * 4) / kcal100;
    if (e >= 0.2) goods.push('High protein');
    else if (e >= 0.12) goods.push('Source of protein');
  }
  if (inp.flags.wholeFirst) goods.push('Whole food first');

  const micros: Analysis['micros'] = [];
  for (const m of MICROS) {
    const amt = portionOf(raw(m.key));
    if (amt === null || amt <= 0) continue;
    const share = amt / b.micro[m.key];
    micros.push({ key: m.key, label: m.label, unit: m.unit, amount: amt, share });
    if (share >= 0.1) goods.push(`${m.label} ${pctOf(share)}`);
  }

  const notes: Analysis['notes'] = [];
  if (inp.flags.sugarTop3) notes.push({ tone: 'warn', text: 'Sugar is near the top of the ingredients — by weight, this is largely a sugar product.' });
  if (inp.flags.manySugars) notes.push({ tone: 'warn', text: 'Several kinds of sugar: splitting sugar into different names pushes each one lower down the list.' });
  if (inp.flags.refinedFirst) notes.push({ tone: 'warn', text: `Refined flour first${fib?.per100 !== undefined && fib.per100 !== null && fib.per100 < 3 ? ' and under 3 g fibre per 100 g' : ''}: digests fast, spikes blood sugar, keeps you full for less time.` });
  if (inp.flags.colours) notes.push({ tone: 'warn', text: 'Synthetic “Southampton” colours: linked to hyperactivity in children; the EU requires a warning label.' });
  if (inp.flags.sweeteners) notes.push({ tone: 'info', text: 'Non-sugar sweeteners: better than sugar as a stepping stone, but WHO advises against relying on them for weight control.' });
  if (inp.flags.naturalOnly) notes.push({ tone: 'good', text: 'Sugar set aside as natural (plain milk or whole fruit). Fruit juice and dried-fruit pastes don’t qualify.' });

  let nutriGrade: Analysis['nutriGrade'] = null;
  if (inp.kind === 'drink') {
    const s = to100(raw('sugar'));
    const sf = to100(raw('satFat'));
    if (s !== null && sf !== null) {
      const gs = s <= 1 ? 0 : s <= 5 ? 1 : s <= 10 ? 2 : 3;
      const gf = sf <= 0.7 ? 0 : sf <= 1.2 ? 1 : sf <= 2.8 ? 2 : 3;
      let g = Math.max(gs, gf);
      if (g === 0 && inp.flags.sweeteners) g = 1; // grade A requires no sweetener
      nutriGrade = (['A', 'B', 'C', 'D'] as const)[g];
    }
  }

  const ready = !!serving && rows.some((r) => r.judged);
  // Only warn about finishing the pack when it's a pack someone could finish in one go.
  const packTotal = serving && packN ? serving * packN : null;
  const finishable = packTotal !== null && packN! > eaten + 1e-9 && packTotal <= (inp.kind === 'drink' ? SITTING.drink : SITTING.food);
  return {
    ready,
    missing,
    rows,
    byKey,
    portion: judge('portion'),
    pack: finishable ? judge('pack') : null,
    goods,
    notes,
    micros,
    nutriGrade,
    grams: { portion: serving ? serving * eaten : null, pack: serving && packN ? serving * packN : null },
    b,
  };
}

/** The stamp: a word you can read across the room, and one line of meaning. */
export const VERDICT: Record<Verdict, { title: string; stamp: string[]; sub: string; emoji: 'check' | 'warning' | 'stop'; tone: string }> = {
  good: { title: 'Approved', stamp: ['Approved'], sub: 'An everyday pick', emoji: 'check', tone: 'good' },
  okay: { title: 'Go easy', stamp: ['Go easy'], sub: 'Fine in a normal portion — the mediums add up', emoji: 'check', tone: 'okay' },
  limit: { title: 'Handle with care', stamp: ['Handle', 'with care'], sub: 'One red — keep it small and not daily', emoji: 'warning', tone: 'warn' },
  reject: { title: 'Rejected', stamp: ['Rejected'], sub: 'Put it back — or keep it a rare treat', emoji: 'stop', tone: 'bad' },
};
