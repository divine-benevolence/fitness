import { FOODS } from '../data/foods.generated';
import type { Food } from '../data/foodTypes';
import { NUTRIENTS, target, upper, type Nutrient, type Profile } from '../data/nutrients';
import type { Meal } from '../state/data';

export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f])) as Record<string, Food>;
export { FOODS };

/** Amount of a nutrient in 100 g of a food (derives linoleic acid from total PUFA − ALA). */
export function per100(f: Food, key: string): number | undefined {
  if (key === 'la') {
    const p = f.n.polyFat;
    if (p === undefined) return undefined;
    return Math.max(0, p - (f.n.ala ?? 0));
  }
  return f.n[key];
}

export const perServing = (f: Food, key: string, qty = 1) => ((per100(f, key) ?? 0) * f.serving.g * qty) / 100;

export const allowed = (f: Food, diet: Profile['diet']) => diet !== 'vegan' || f.vegan;

/** Best food sources of a nutrient, ranked per typical serving. */
export function topSources(n: Nutrient, p: Profile, limit = 12, by: 'serving' | '100g' = 'serving') {
  if (!n.foodKey) return [];
  const t = target(n, p).value ?? 0;
  return FOODS.filter((f) => allowed(f, p.diet) && (per100(f, n.foodKey!) ?? 0) > 0 && (f.id !== 'salt-iodized' || n.id === 'iodine' || n.id === 'sodium'))
    .map((f) => {
      const amount = by === 'serving' ? perServing(f, n.foodKey!) : per100(f, n.foodKey!) ?? 0;
      return { food: f, amount, pct: t ? perServing(f, n.foodKey!) / t : 0 };
    })
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export const PLATE_KEYS = NUTRIENTS.filter((n) => n.foodKey && n.id !== 'water').map((n) => n.id);

export type Status = 'low' | 'short' | 'good' | 'over' | 'none';
export interface Row {
  n: Nutrient;
  total: number;
  target: number | null;
  ul: number | null;
  ratio: number;
  status: Status;
  note?: string;
}

export function analyse(meals: Meal[], profile: Profile, waterGlasses = 0) {
  const items = meals.flatMap((m) => m.items).filter((i) => FOOD_BY_ID[i.food]);
  const sum = (key: string) => items.reduce((a, i) => a + perServing(FOOD_BY_ID[i.food], key, i.qty), 0);
  const energy = sum('energy');
  const rows: Row[] = NUTRIENTS.filter((n) => n.foodKey || n.id === 'water').map((n) => {
    const total = n.id === 'water' ? sum('water') / 1000 + waterGlasses * 0.25 : sum(n.foodKey!);
    const tg = target(n, profile);
    const ul = upper(n, profile.age);
    const ratio = tg.value ? total / tg.value : 0;
    let status: Status = !tg.value ? 'none' : ratio < 0.5 ? 'low' : ratio < 0.9 ? 'short' : 'good';
    // ULs for Mg, folate, niacin, vit E and preformed vit A apply to supplements/fortificants, not food
    const foodUL = ul !== null && !['magnesium', 'folate', 'niacin', 'vitE', 'vitA'].includes(n.id);
    if (foodUL && total > ul!) status = 'over';
    return { n, total, target: tg.value, ul, ratio, status, note: tg.note };
  });
  const macros = {
    protein: sum('protein'),
    carbs: sum('carbs'),
    fat: sum('fat'),
    satFat: sum('satFat'),
    sugar: sum('sugar'),
  };
  const kcalFrom = { protein: macros.protein * 4, carbs: macros.carbs * 4, fat: macros.fat * 9 };
  const kcalTotal = kcalFrom.protein + kcalFrom.carbs + kcalFrom.fat || 1;
  return {
    energy,
    rows,
    macros,
    split: { protein: kcalFrom.protein / kcalTotal, carbs: kcalFrom.carbs / kcalTotal, fat: kcalFrom.fat / kcalTotal, satFat: (macros.satFat * 9) / (energy || 1) },
    count: items.length,
  };
}

/** Foods that would close a nutrient gap the most per serving (excluding what is already on the plate). */
export function suggestions(row: Row, profile: Profile, exclude: Set<string>, n = 3) {
  if (!row.n.foodKey || !row.target) return [];
  const gap = Math.max(0, row.target - row.total);
  return FOODS.filter((f) => allowed(f, profile.diet) && !exclude.has(f.id) && f.id !== 'salt-iodized' && f.group !== 'extras')
    .map((f) => ({ food: f, amount: perServing(f, row.n.foodKey!) }))
    .filter((x) => x.amount > 0)
    .sort((a, b) => Math.min(b.amount, gap) - Math.min(a.amount, gap) || b.amount - a.amount)
    .slice(0, n);
}

export function searchFoods(q: string, diet: Profile['diet'], group?: string) {
  const needle = q.trim().toLowerCase();
  return FOODS.filter((f) => allowed(f, diet) && (!group || f.group === group) && (!needle || `${f.name} ${f.usda}`.toLowerCase().includes(needle)));
}

/** FoodData Central search URL for cross-checking a food's values by its SR Legacy NDB number. */
export const fdcUrl = (f: Food) => `https://fdc.nal.usda.gov/food-search?type=SR%20Legacy&query=${encodeURIComponent(f.ndb)}`;
