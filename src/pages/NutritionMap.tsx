import { useMemo } from 'react';
import { FoodPic } from '../components/FoodPic';
import { MindMap, type MapNode } from '../components/MindMap';
import { ProfileBar } from '../components/ProfileBar';
import { PageHead } from '../components/ui';
import { NUT_BY_ID, target, type Nutrient, type Profile } from '../data/nutrients';
import { num } from '../lib/format';
import { FOOD_BY_ID, topSources } from '../lib/nutrition';
import { useSettings } from '../state/settings';

const foodLeaf = (id: string, parent: string, sub?: string): MapNode | null => {
  const f = FOOD_BY_ID[id];
  return f ? { id: `${parent}-${id}`, label: f.name.split(',')[0], sub, art: <FoodPic food={f} size={54} />, kind: 'pic' } : null;
};

function nutrientNode(n: Nutrient, p: Profile, extra: MapNode[] = []): MapNode {
  const t = target(n, p).value;
  const foods = topSources(n, p, 4).map((x) => ({
    id: `${n.id}-f-${x.food.id}`,
    label: x.food.name.split(',')[0],
    sub: `${num(x.amount)} ${n.unit === 'L' ? 'g' : n.unit} / ${x.food.serving.label}`,
    art: <FoodPic food={x.food} size={54} />,
    kind: 'pic' as const,
    color: n.color,
  }));
  return {
    id: n.id,
    label: n.short.length > 12 ? n.name : n.name.replace(/ \(.*\)/, ''),
    sub: t !== null ? `${num(t)} ${n.unit}/day` : n.id === 'fat' ? '20–35% of kcal' : undefined,
    color: n.color,
    href: `#n-${n.id}`,
    children: [...extra, ...foods],
  };
}

const compact = (list: (MapNode | null)[]) => list.filter((x): x is MapNode => !!x);

export default function NutritionMap() {
  const p = useSettings().profile;
  const N = NUT_BY_ID;
  const root = useMemo<MapNode>(() => {
    const leaf = (id: string, label: string, sub?: string, color?: string, children?: MapNode[]): MapNode => ({ id, label, sub, color, children });
    return {
      id: 'root',
      label: 'Nutrition',
      sub: 'what a body needs daily',
      art: <span style={{ fontSize: 40 }}>🥗</span>,
      kind: 'root',
      children: [
        {
          id: 'macro',
          label: 'Macronutrients',
          sub: 'energy & building blocks',
          color: '#e2725b',
          children: [
            nutrientNode(N.protein, p, [
              leaf('pr-complete', 'Complete proteins', 'all 9 essential amino acids', '#e2725b', compact([foodLeaf('tofu', 'pc'), foodLeaf('paneer', 'pc'), foodLeaf('quinoa', 'pc'), foodLeaf('amaranth', 'pc')])),
              leaf('pr-combine', 'Combine', 'grains (low lysine) + legumes (low methionine)', '#e2725b', compact([foodLeaf('rice-white', 'pk', 'rice'), foodLeaf('toor-dal', 'pk', '+ dal'), foodLeaf('roti', 'pk', 'roti'), foodLeaf('rajma', 'pk', '+ rajma')])),
            ]),
            nutrientNode(N.carbs, p, [
              leaf('cb-starch', 'Starches', 'whole grains, millets, legumes', '#e8b04b', compact([foodLeaf('millet', 'cs'), foodLeaf('oats', 'cs'), foodLeaf('rice-brown', 'cs')])),
              leaf('cb-sugar', 'Sugars', 'free sugars < 10% of energy (WHO)', '#e8b04b', compact([foodLeaf('banana', 'cg', 'fruit sugar'), foodLeaf('honey', 'cg', 'free sugar'), foodLeaf('milk', 'cg', 'lactose')])),
              nutrientNode(N.fiber, p, [leaf('fb-sol', 'Soluble', 'oats, legumes, flax — lowers LDL', '#8fbf5a'), leaf('fb-ins', 'Insoluble', 'bran, skins, nuts — regularity', '#8fbf5a')]),
            ]),
            {
              ...nutrientNode(N.fat, p, []),
              children: [
                leaf('ft-sat', 'Saturated', '< 10% of energy', '#d98bb5', compact([foodLeaf('ghee', 'fs'), foodLeaf('coconut', 'fs'), foodLeaf('cheddar', 'fs')])),
                leaf('ft-mono', 'Monounsaturated', 'heart-friendly', '#d98bb5', compact([foodLeaf('olive-oil', 'fm'), foodLeaf('almonds', 'fm'), foodLeaf('avocado', 'fm')])),
                leaf('ft-poly', 'Polyunsaturated', 'essential fats', '#d98bb5', [nutrientNode(N.ala, p), nutrientNode(N.la, p), leaf('ft-epa', 'EPA + DHA', '250–500 mg · algal oil', '#7fb8d9')]),
                leaf('ft-trans', 'Trans fats', 'avoid — vanaspati, reheated oil', '#999'),
              ],
            },
            nutrientNode(N.water, p),
          ],
        },
        {
          id: 'micro',
          label: 'Micronutrients',
          sub: 'tiny amounts, vital roles',
          color: '#6aa6d6',
          children: [
            {
              id: 'vitamins',
              label: 'Vitamins',
              color: '#f2a03d',
              children: [
                leaf('v-fat', 'Fat-soluble', 'stored in the body · eat with fat', '#f2a03d', ['vitA', 'vitD', 'vitE', 'vitK'].map((k) => nutrientNode(N[k], p))),
                leaf('v-water', 'Water-soluble', 'not stored · need regularly', '#f2a03d', ['vitC', 'thiamin', 'riboflavin', 'niacin', 'pantothenic', 'vitB6', 'biotin', 'folate', 'vitB12', 'choline'].map((k) => nutrientNode(N[k], p))),
              ],
            },
            {
              id: 'minerals',
              label: 'Minerals',
              color: '#9bc1bc',
              children: [
                leaf('m-major', 'Major minerals', '> 100 mg a day', '#9bc1bc', ['calcium', 'phosphorus', 'magnesium', 'potassium', 'sodium'].map((k) => nutrientNode(N[k], p))),
                leaf('m-trace', 'Trace minerals', 'micrograms to milligrams', '#9bc1bc', ['iron', 'zinc', 'copper', 'manganese', 'selenium', 'iodine', 'chromium', 'molybdenum', 'fluoride'].map((k) => nutrientNode(N[k], p))),
              ],
            },
          ],
        },
      ],
    };
  }, [p.age, p.sex, p.diet, p.weight, p.activity]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page wide-page">
      <PageHead
        eyebrow="Nutrition mind-map"
        emoji="brain"
        title={
          <>
            Watch it <em>grow.</em>
          </>
        }
        lede="Start at the centre. Open macronutrients or micronutrients, then the types within them, then each nutrient — with your daily amount — and finally the foods that supply it. Numbers follow your age and sex."
      >
        <a className="btn" href="#table">
          Prefer a table?
        </a>
      </PageHead>
      <ProfileBar compact />
      <div style={{ height: 16 }} />
      <MindMap key={`${p.age}-${p.sex}-${p.diet}`} root={root} initiallyOpen={['macro', 'micro']} height="80vh" />
    </div>
  );
}
