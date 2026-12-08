export type FoodGroup = 'grains' | 'legumes' | 'dairy' | 'nuts' | 'veg' | 'fruit' | 'extras';

export interface Food {
  id: string;
  name: string;
  group: FoodGroup;
  /** USDA SR28 NDB number — searchable on FoodData Central (SR Legacy). */
  ndb: string;
  /** The USDA short description, for cross-checking. */
  usda: string;
  vegan: boolean;
  serving: { label: string; g: number };
  pic: { img: string; filter?: string } | { bowl: [string, string, string] };
  note?: string;
  /** Nutrients whose values were added by hand and are approximate. */
  approx: string[];
  /** Per 100 g. */
  n: Partial<Record<string, number>>;
}

export const FOOD_GROUPS: { id: FoodGroup; name: string }[] = [
  { id: 'grains', name: 'Grains & millets' },
  { id: 'legumes', name: 'Legumes, dals & soy' },
  { id: 'dairy', name: 'Dairy' },
  { id: 'nuts', name: 'Nuts & seeds' },
  { id: 'veg', name: 'Vegetables & greens' },
  { id: 'fruit', name: 'Fruit' },
  { id: 'extras', name: 'Oils, spices & extras' },
];
