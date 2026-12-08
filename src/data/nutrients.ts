/**
 * Daily requirements from the U.S./Canadian Dietary Reference Intakes (National Academies), as tabulated in the
 * NIH Office of Dietary Supplements fact sheets. RDA = Recommended Dietary Allowance (meets the needs of ~97.5% of
 * healthy people); AI = Adequate Intake (used where evidence is insufficient for an RDA); UL = Tolerable Upper Intake Level.
 */
export const STAGES = ['1-3', '4-8', '9-13', '14-18', '19-30', '31-50', '51-70', '71+'] as const;
export type Stage = (typeof STAGES)[number];
export type Sex = 'female' | 'male';

export function stageFor(age: number): Stage {
  if (age < 4) return '1-3';
  if (age < 9) return '4-8';
  if (age < 14) return '9-13';
  if (age < 19) return '14-18';
  if (age < 31) return '19-30';
  if (age < 51) return '31-50';
  if (age < 71) return '51-70';
  return '71+';
}

export type Kind = 'macro' | 'vitamin' | 'mineral';
export type Verdict = 'first choice' | 'good' | 'situational' | 'avoid';

export interface SupplementForm {
  name: string;
  verdict: Verdict;
  note: string;
}

export interface Nutrient {
  id: string;
  name: string;
  short: string;
  aka?: string;
  unit: 'g' | 'mg' | 'µg' | 'L';
  kind: Kind;
  group: string;
  basis: 'RDA' | 'AI' | 'Guideline';
  /** Eight values matching STAGES. null = not set for this stage. */
  male: (number | null)[];
  female: (number | null)[];
  ul?: (number | null)[];
  ulNote?: string;
  /** Key in a food's nutrient map (foods.generated.ts) */
  foodKey?: string;
  role: string;
  deficiency: string;
  excess: string;
  /** 0 low, 1 watch, 2 high — risk of falling short on a vegetarian diet without planning. */
  vegRisk: 0 | 1 | 2;
  veg: string;
  tips: string[];
  forms: SupplementForm[];
  supplement: string;
  lifeStages?: string;
  refs: string[];
  color: string;
}

const all = (v: number): number[] => Array(8).fill(v);
const s = (...v: (number | null)[]) => v;

export const NUTRIENTS: Nutrient[] = [
  // ============ MACRONUTRIENTS ============
  {
    id: 'protein', name: 'Protein', short: 'Protein', unit: 'g', kind: 'macro', group: 'Macronutrient', basis: 'RDA',
    male: s(13, 19, 34, 52, 56, 56, 56, 56), female: s(13, 19, 34, 46, 46, 46, 46, 46), foodKey: 'protein', color: '#e2725b',
    role: 'Builds and repairs muscle, skin, enzymes, hormones and antibodies. Made of 20 amino acids — 9 are essential and must come from food.',
    deficiency: 'Muscle loss, slow wound healing, weakened immunity, oedema in severe cases.',
    excess: 'No UL. Very high intakes are generally safe for healthy kidneys; displace other foods.',
    vegRisk: 1,
    veg: 'Easy to meet with dairy, soy, dals and legumes. Grains are low in lysine and legumes in methionine — eating both across the day gives a complete amino-acid profile. Soy, quinoa, amaranth, buckwheat and dairy are complete on their own.',
    tips: ['The RDA is 0.8 g per kg body weight for adults; active people and older adults often benefit from 1.2–1.6 g/kg (up to ~2.0 g/kg when building muscle).', 'Spread protein over 3–4 meals of ~20–40 g each.', 'Pair dals with rice or roti; add curd, paneer, tofu or seeds.'],
    forms: [
      { name: 'Whey or casein (dairy)', verdict: 'first choice', note: 'Complete, leucine-rich, well studied. Lacto-vegetarian friendly.' },
      { name: 'Soy protein isolate', verdict: 'first choice', note: 'Complete plant protein, vegan.' },
      { name: 'Pea + rice blend', verdict: 'good', note: 'The two complement each other’s amino acids. Vegan.' },
      { name: 'Creatine monohydrate (related)', verdict: 'situational', note: 'Not a nutrient requirement, but vegetarians have lower muscle creatine; 3–5 g/day is one of the best-studied sports supplements.' },
    ],
    supplement: 'Food first. A powder is a convenience when appetite or time is short, not a necessity.',
    lifeStages: 'Pregnancy and lactation: 71 g/day.',
    refs: ['driMacro', 'issnProtein', 'issnCreatine', 'andVeg'],
  },
  {
    id: 'carbs', name: 'Carbohydrate', short: 'Carbs', unit: 'g', kind: 'macro', group: 'Macronutrient', basis: 'RDA',
    male: all(130), female: all(130), foodKey: 'carbs', color: '#e8b04b',
    role: 'The brain’s preferred fuel and the main energy source for hard exercise. Includes starches, sugars and fibre.',
    deficiency: 'Low energy, poor training quality; below ~130 g/day the brain relies on ketones.',
    excess: 'No UL. Acceptable range is 45–65% of energy. Keep free (added) sugars under 10% of energy (WHO).',
    vegRisk: 0,
    veg: 'Vegetarian diets are usually carbohydrate-rich. Favour whole grains, millets, legumes, fruit and vegetables over refined flour and sugar.',
    tips: ['Choose intact grains (brown rice, millets, oats, whole-wheat atta).', 'Carbs around workouts improve performance and recovery.'],
    forms: [],
    supplement: 'Not needed as a supplement.',
    lifeStages: 'Pregnancy 175 g, lactation 210 g.',
    refs: ['driMacro', 'whoSugar', 'dga'],
  },
  {
    id: 'fiber', name: 'Dietary fibre', short: 'Fibre', unit: 'g', kind: 'macro', group: 'Macronutrient', basis: 'AI',
    male: s(19, 25, 31, 38, 38, 38, 30, 30), female: s(19, 25, 26, 26, 25, 25, 21, 21), foodKey: 'fiber', color: '#8fbf5a',
    role: 'Feeds the gut microbiome, keeps bowels regular, slows sugar absorption and lowers LDL cholesterol (soluble fibre). AI = 14 g per 1,000 kcal.',
    deficiency: 'Constipation; higher long-term risk of heart disease, type 2 diabetes and colorectal cancer.',
    excess: 'No UL. Increase gradually with plenty of water to avoid bloating.',
    vegRisk: 0,
    veg: 'Usually abundant: legumes, whole grains, vegetables, fruit, nuts and seeds.',
    tips: ['Soluble: oats, barley, legumes, flax, chia, psyllium.', 'Insoluble: whole-grain bran, vegetable skins, nuts.'],
    forms: [
      { name: 'Psyllium husk (isabgol)', verdict: 'first choice', note: 'Best evidence for regularity and LDL lowering. Take with a full glass of water.' },
      { name: 'Inulin / FOS', verdict: 'situational', note: 'Prebiotic; can cause gas.' },
    ],
    supplement: 'Only if diet falls short; psyllium is the go-to.',
    refs: ['driMacro'],
  },
  {
    id: 'fat', name: 'Total fat', short: 'Fat', unit: 'g', kind: 'macro', group: 'Macronutrient', basis: 'Guideline',
    male: s(null, null, null, null, null, null, null, null), female: s(null, null, null, null, null, null, null, null), foodKey: 'fat', color: '#d98bb5',
    role: 'Concentrated energy, cell membranes, hormone production, and absorption of vitamins A, D, E and K. Acceptable range: 30–40% of energy (ages 1–3), 25–35% (4–18), 20–35% (adults).',
    deficiency: 'Very low-fat diets can impair absorption of fat-soluble vitamins and essential fatty acids.',
    excess: 'Keep saturated fat under 10% of energy; avoid industrial trans fats (vanaspati, partially hydrogenated oils).',
    vegRisk: 0,
    veg: 'Use a mix of fats: mustard/canola oil (omega-3 ALA), olive oil, nuts, seeds; go easy on ghee, butter and coconut oil.',
    tips: ['Prefer unsaturated oils for daily cooking.', 'Avoid repeatedly reheated frying oil.'],
    forms: [],
    supplement: 'Not needed as a supplement (see omega-3 for EPA/DHA).',
    refs: ['driMacro', 'dga'],
  },
  {
    id: 'la', name: 'Linoleic acid (omega-6)', short: 'Omega-6 LA', unit: 'g', kind: 'macro', group: 'Essential fatty acid', basis: 'AI',
    male: s(7, 10, 12, 16, 17, 17, 14, 14), female: s(7, 10, 10, 11, 12, 12, 11, 11), foodKey: 'la', color: '#c9a0dc',
    role: 'An essential polyunsaturated fat: skin barrier, cell signalling, cholesterol metabolism.',
    deficiency: 'Rare: scaly skin, poor wound healing.',
    excess: 'No UL. Typical diets with vegetable oils easily exceed the AI.',
    vegRisk: 0,
    veg: 'Abundant in sunflower, soybean and sesame oils, nuts and seeds.',
    tips: ['In the Plate analyser this is estimated as polyunsaturated fat minus ALA.'],
    forms: [],
    supplement: 'Not needed.',
    refs: ['driMacro'],
  },
  {
    id: 'ala', name: 'Alpha-linolenic acid (omega-3)', short: 'Omega-3 ALA', unit: 'g', kind: 'macro', group: 'Essential fatty acid', basis: 'AI',
    male: s(0.7, 0.9, 1.2, 1.6, 1.6, 1.6, 1.6, 1.6), female: s(0.7, 0.9, 1.0, 1.1, 1.1, 1.1, 1.1, 1.1), foodKey: 'ala', color: '#7fb8d9',
    role: 'The plant omega-3. The body converts a small fraction into EPA and DHA, the long-chain omega-3s important for heart, brain and eyes.',
    deficiency: 'Rare; low omega-3 status is linked with poorer heart health.',
    excess: 'No UL.',
    vegRisk: 1,
    veg: '1 tablespoon of ground flaxseed (~1.6 g ALA) or 1 tbsp chia covers the AI. Walnuts, hemp seeds, mustard and canola oils also help. Because conversion to EPA/DHA is limited, many vegetarians consider an algal-oil supplement.',
    tips: ['Grind flaxseed — whole seeds pass through undigested.', 'Store flax and oils away from light and heat.'],
    forms: [
      { name: 'Algal oil (DHA ± EPA)', verdict: 'first choice', note: 'Supplies EPA/DHA directly; the original source fish get it from. Vegan. Typical 250–500 mg EPA+DHA/day.' },
      { name: 'Flaxseed oil', verdict: 'situational', note: 'ALA only — conversion to EPA/DHA is limited.' },
      { name: 'Fish oil', verdict: 'avoid', note: 'Not vegetarian.' },
    ],
    supplement: 'No DRI exists for EPA/DHA. EFSA sets an adequate intake of 250 mg EPA+DHA per day for adults; algal oil is the vegetarian route.',
    lifeStages: 'Pregnancy 1.4 g ALA; lactation 1.3 g. Extra DHA (100–200 mg) is commonly advised in pregnancy.',
    refs: ['omega3', 'driMacro', 'efsa'],
  },
  {
    id: 'water', name: 'Water (total)', short: 'Water', unit: 'L', kind: 'macro', group: 'Macronutrient', basis: 'AI',
    male: s(1.3, 1.7, 2.4, 3.3, 3.7, 3.7, 3.7, 3.7), female: s(1.3, 1.7, 2.1, 2.3, 2.7, 2.7, 2.7, 2.7), color: '#5fb7e8',
    role: 'Temperature regulation, blood volume, joint lubrication, digestion. The AI is total water — about 80% comes from drinks and 20% from food.',
    deficiency: 'Dehydration: headache, fatigue, poor concentration, reduced exercise capacity.',
    excess: 'Rare in healthy people; extreme intakes during endurance events can cause hyponatraemia.',
    vegRisk: 0,
    veg: 'Fruit, vegetables, curd and dal all contribute water.',
    tips: ['Pale-yellow urine is a simple guide.', 'Add ~0.4–0.8 L per hour of exercise, more in heat.'],
    forms: [],
    supplement: 'Electrolyte drinks only for long, sweaty sessions.',
    refs: ['driWater'],
  },

  // ============ VITAMINS ============
  {
    id: 'vitA', name: 'Vitamin A', short: 'Vit A', aka: 'retinol, beta-carotene', unit: 'µg', kind: 'vitamin', group: 'Fat-soluble vitamin', basis: 'RDA',
    male: s(300, 400, 600, 900, 900, 900, 900, 900), female: s(300, 400, 600, 700, 700, 700, 700, 700),
    ul: s(600, 900, 1700, 2800, 3000, 3000, 3000, 3000), ulNote: 'UL applies to preformed vitamin A (retinol), not beta-carotene.',
    foodKey: 'vitA', color: '#f08a24',
    role: 'Vision (especially in dim light), immunity, skin and the linings of the gut and lungs, cell growth. Amounts are µg RAE (retinol activity equivalents).',
    deficiency: 'Night blindness, dry eyes, frequent infections.',
    excess: 'Too much preformed retinol can damage the liver and bones and cause birth defects.',
    vegRisk: 0,
    veg: 'Plants supply beta-carotene, which the body converts as needed: carrots, sweet potato, pumpkin, mango, papaya, spinach, amaranth and moringa leaves. Dairy provides some retinol.',
    tips: ['Eat orange and green vegetables with a little fat to absorb the carotenoids.', 'Cooking and pureeing raise carotenoid availability.'],
    forms: [
      { name: 'Beta-carotene', verdict: 'good', note: 'Converted only as needed, so no retinol toxicity — but high-dose supplements raised lung cancer risk in smokers.' },
      { name: 'Retinyl acetate / palmitate', verdict: 'situational', note: 'Preformed vitamin A. Counts toward the UL; avoid excess in pregnancy.' },
    ],
    supplement: 'Rarely needed on a varied vegetarian diet.',
    lifeStages: 'Pregnancy 770 µg, lactation 1,300 µg.',
    refs: ['vitA', 'dri2001'],
  },
  {
    id: 'vitD', name: 'Vitamin D', short: 'Vit D', aka: 'calciferol', unit: 'µg', kind: 'vitamin', group: 'Fat-soluble vitamin', basis: 'RDA',
    male: s(15, 15, 15, 15, 15, 15, 15, 20), female: s(15, 15, 15, 15, 15, 15, 15, 20),
    ul: s(63, 75, 100, 100, 100, 100, 100, 100), ulNote: '15 µg = 600 IU; 20 µg = 800 IU; 100 µg = 4,000 IU.',
    foodKey: 'vitD', color: '#f5c542',
    role: 'Lets you absorb calcium and phosphorus; essential for bones, muscle function and immunity.',
    deficiency: 'Rickets in children, soft bones (osteomalacia) and bone loss in adults, muscle weakness.',
    excess: 'Hypercalcaemia: nausea, kidney stones, heart rhythm problems — almost always from supplements.',
    vegRisk: 2,
    veg: 'Very few foods contain it whatever your diet. Sunlight on skin is the main source; fortified milk, fortified soy milk and UV-exposed mushrooms help. Indoor lifestyles, darker skin, high latitudes and sunscreen all lower production.',
    tips: ['Take supplements with a meal containing fat.', 'A blood test (25-hydroxy vitamin D) shows your status.'],
    forms: [
      { name: 'Vitamin D3 (cholecalciferol) — lichen-derived', verdict: 'first choice', note: 'Raises and sustains blood levels well. Lichen D3 is vegan.' },
      { name: 'Vitamin D3 — lanolin-derived', verdict: 'good', note: 'From sheep’s wool: vegetarian, not vegan.' },
      { name: 'Vitamin D2 (ergocalciferol)', verdict: 'good', note: 'Vegan, from fungi/yeast. Works, but may be less effective than D3 at maintaining levels.' },
    ],
    supplement: 'Many people benefit from 600–1,000 IU (15–25 µg) daily, especially in winter or with little sun. Higher doses only after testing and with advice.',
    refs: ['vitD', 'driCaD'],
  },
  {
    id: 'vitE', name: 'Vitamin E', short: 'Vit E', aka: 'alpha-tocopherol', unit: 'mg', kind: 'vitamin', group: 'Fat-soluble vitamin', basis: 'RDA',
    male: s(6, 7, 11, 15, 15, 15, 15, 15), female: s(6, 7, 11, 15, 15, 15, 15, 15),
    ul: s(200, 300, 600, 800, 1000, 1000, 1000, 1000), ulNote: 'UL applies to supplemental alpha-tocopherol.',
    foodKey: 'vitE', color: '#c7d36f',
    role: 'An antioxidant that protects cell membranes; supports immunity.',
    deficiency: 'Rare; nerve and muscle damage in fat-malabsorption conditions.',
    excess: 'High-dose supplements raise bleeding risk.',
    vegRisk: 0,
    veg: 'Almonds, sunflower seeds, peanuts, spinach, and vegetable oils make this easy.',
    tips: ['A small handful of almonds or sunflower seeds supplies about half a day’s need.'],
    forms: [
      { name: 'd-alpha-tocopherol (natural)', verdict: 'good', note: 'About twice as potent as the synthetic form.' },
      { name: 'dl-alpha-tocopherol (synthetic)', verdict: 'situational', note: 'Half the activity per mg.' },
    ],
    supplement: 'Not usually needed.',
    refs: ['vitE', 'dri2000'],
  },
  {
    id: 'vitK', name: 'Vitamin K', short: 'Vit K', aka: 'phylloquinone, menaquinone', unit: 'µg', kind: 'vitamin', group: 'Fat-soluble vitamin', basis: 'AI',
    male: s(30, 55, 60, 75, 120, 120, 120, 120), female: s(30, 55, 60, 75, 90, 90, 90, 90),
    foodKey: 'vitK', color: '#5aa469',
    role: 'Blood clotting and bone protein activation.',
    deficiency: 'Easy bruising and bleeding (rare in adults).',
    excess: 'No UL. People on warfarin should keep intake consistent rather than avoid it.',
    vegRisk: 0,
    veg: 'Leafy greens are the richest sources (K1). Fermented foods such as natto and some cheeses supply K2.',
    tips: ['A cup of raw spinach or kale exceeds the AI.'],
    forms: [
      { name: 'Vitamin K1 (phylloquinone)', verdict: 'good', note: 'The form in greens.' },
      { name: 'Vitamin K2 (MK-7)', verdict: 'situational', note: 'Longer-lasting form from natto; sometimes paired with vitamin D. Evidence for bone outcomes is mixed.' },
    ],
    supplement: 'Not usually needed; never change intake on anticoagulants without your doctor.',
    refs: ['vitK', 'dri2001'],
  },
  {
    id: 'vitC', name: 'Vitamin C', short: 'Vit C', aka: 'ascorbic acid', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(15, 25, 45, 75, 90, 90, 90, 90), female: s(15, 25, 45, 65, 75, 75, 75, 75),
    ul: s(400, 650, 1200, 1800, 2000, 2000, 2000, 2000),
    foodKey: 'vitC', color: '#f2a03d',
    role: 'Collagen for skin, tendons and blood vessels; antioxidant; strongly boosts absorption of plant (non-heme) iron.',
    deficiency: 'Fatigue, bleeding gums, poor wound healing; scurvy when severe.',
    excess: 'Diarrhoea and stomach upset above the UL.',
    vegRisk: 0,
    veg: 'Guava, amla, citrus, kiwi, bell peppers, broccoli and tomatoes are excellent.',
    tips: ['Smokers need 35 mg/day more.', 'Add lemon, tomato or peppers to dal, greens and legumes to multiply iron absorption.', 'Heat and long storage destroy vitamin C — eat some raw.'],
    forms: [
      { name: 'Ascorbic acid', verdict: 'first choice', note: 'Identical to the vitamin in food, inexpensive.' },
      { name: 'Sodium / calcium ascorbate', verdict: 'good', note: 'Buffered, gentler on sensitive stomachs.' },
      { name: 'Liposomal vitamin C', verdict: 'situational', note: 'Pricier; limited evidence of practical benefit.' },
    ],
    supplement: 'Rarely needed with daily fruit and vegetables.',
    lifeStages: 'Pregnancy 85 mg, lactation 120 mg.',
    refs: ['vitC', 'dri2000'],
  },
  {
    id: 'thiamin', name: 'Thiamin (B1)', short: 'B1', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(0.5, 0.6, 0.9, 1.2, 1.2, 1.2, 1.2, 1.2), female: s(0.5, 0.6, 0.9, 1.0, 1.1, 1.1, 1.1, 1.1),
    foodKey: 'thiamin', color: '#9ad0c2',
    role: 'Turns carbohydrate into energy; nerve and heart function.',
    deficiency: 'Fatigue, irritability, nerve damage (beriberi) — risk with heavily polished rice diets or alcohol overuse.',
    excess: 'No UL.',
    vegRisk: 0,
    veg: 'Whole grains, legumes, sunflower seeds, peas.',
    tips: ['Choose whole or parboiled rice over polished white rice.'],
    forms: [
      { name: 'Thiamin HCl / mononitrate', verdict: 'good', note: 'Standard forms in B-complex.' },
      { name: 'Benfotiamine', verdict: 'situational', note: 'Fat-soluble derivative with higher bioavailability; used clinically.' },
    ],
    supplement: 'Not usually needed.',
    refs: ['thiamin', 'dri1998'],
  },
  {
    id: 'riboflavin', name: 'Riboflavin (B2)', short: 'B2', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(0.5, 0.6, 0.9, 1.3, 1.3, 1.3, 1.3, 1.3), female: s(0.5, 0.6, 0.9, 1.0, 1.1, 1.1, 1.1, 1.1),
    foodKey: 'riboflavin', color: '#f3d250',
    role: 'Energy production; helps recycle other B vitamins and antioxidants.',
    deficiency: 'Cracks at the corners of the mouth, sore tongue, skin problems.',
    excess: 'No UL. Supplements turn urine bright yellow — harmless.',
    vegRisk: 1,
    veg: 'Milk and curd are major sources; vegans rely on almonds, mushrooms, fortified foods, soy and leafy greens.',
    tips: ['Light destroys riboflavin — store milk away from sunlight.'],
    forms: [{ name: 'Riboflavin / riboflavin-5′-phosphate', verdict: 'good', note: 'Both are well absorbed.' }],
    supplement: 'Rarely needed; usually in a B-complex.',
    refs: ['riboflavin', 'dri1998'],
  },
  {
    id: 'niacin', name: 'Niacin (B3)', short: 'B3', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(6, 8, 12, 16, 16, 16, 16, 16), female: s(6, 8, 12, 14, 14, 14, 14, 14),
    ul: s(10, 15, 20, 30, 35, 35, 35, 35), ulNote: 'UL applies to supplements and fortified foods.',
    foodKey: 'niacin', color: '#e6a57e',
    role: 'Energy metabolism, DNA repair, skin and nerve health. Amounts are niacin equivalents (the body also makes it from tryptophan).',
    deficiency: 'Pellagra: dermatitis, diarrhoea, confusion.',
    excess: 'Flushing, liver damage at high doses.',
    vegRisk: 0,
    veg: 'Peanuts, mushrooms, whole grains, legumes.',
    tips: ['Peanuts are one of the richest vegetarian sources.'],
    forms: [
      { name: 'Niacinamide', verdict: 'good', note: 'No flushing.' },
      { name: 'Nicotinic acid', verdict: 'situational', note: 'Causes flushing; high-dose use for lipids only under supervision.' },
    ],
    supplement: 'Not usually needed.',
    refs: ['niacin', 'dri1998'],
  },
  {
    id: 'pantothenic', name: 'Pantothenic acid (B5)', short: 'B5', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'AI',
    male: s(2, 3, 4, 5, 5, 5, 5, 5), female: s(2, 3, 4, 5, 5, 5, 5, 5),
    foodKey: 'pantothenic', color: '#b9d77a',
    role: 'Part of coenzyme A — central to energy and fat metabolism.',
    deficiency: 'Very rare.',
    excess: 'No UL.',
    vegRisk: 0,
    veg: 'Found in nearly all foods — mushrooms, avocado, whole grains, legumes, milk.',
    tips: [],
    forms: [{ name: 'Calcium pantothenate', verdict: 'good', note: 'Standard form.' }],
    supplement: 'Not needed.',
    refs: ['pantothenic', 'dri1998'],
  },
  {
    id: 'vitB6', name: 'Vitamin B6', short: 'B6', aka: 'pyridoxine', unit: 'mg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(0.5, 0.6, 1.0, 1.3, 1.3, 1.3, 1.7, 1.7), female: s(0.5, 0.6, 1.0, 1.2, 1.3, 1.3, 1.5, 1.5),
    ul: s(30, 40, 60, 80, 100, 100, 100, 100),
    foodKey: 'vitB6', color: '#a3c4f3',
    role: 'Over 100 enzyme reactions: protein metabolism, neurotransmitters, red blood cells, immunity.',
    deficiency: 'Anaemia, depression, confusion, dermatitis.',
    excess: 'Long-term high-dose supplements can cause nerve damage (tingling, numbness).',
    vegRisk: 0,
    veg: 'Chickpeas, bananas, potatoes, pistachios, sunflower seeds.',
    tips: [],
    forms: [
      { name: 'Pyridoxine HCl', verdict: 'good', note: 'Standard, inexpensive.' },
      { name: 'Pyridoxal-5′-phosphate (P5P)', verdict: 'situational', note: 'The active form; no clear advantage for most people.' },
    ],
    supplement: 'Not usually needed. Check labels — many “energy” products contain very high doses.',
    refs: ['vitB6', 'dri1998'],
  },
  {
    id: 'biotin', name: 'Biotin (B7)', short: 'B7', unit: 'µg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'AI',
    male: s(8, 12, 20, 25, 30, 30, 30, 30), female: s(8, 12, 20, 25, 30, 30, 30, 30),
    color: '#d4a5d8',
    role: 'Carbohydrate, fat and amino-acid metabolism; hair and nail keratin.',
    deficiency: 'Rare: hair thinning, rash.',
    excess: 'No UL — but high-dose biotin (hair/nail supplements) can falsify lab tests including thyroid and troponin.',
    vegRisk: 0,
    veg: 'Peanuts, almonds, sunflower seeds, sweet potato, mushrooms, legumes. (USDA SR28 does not list biotin, so it isn’t tracked in the Plate.)',
    tips: ['Tell your doctor if you take biotin before blood tests.'],
    forms: [{ name: 'D-biotin', verdict: 'good', note: 'The only form; rarely needed.' }],
    supplement: 'Not needed.',
    refs: ['biotin', 'dri1998', 'fdaBiotin'],
  },
  {
    id: 'folate', name: 'Folate (B9)', short: 'Folate', aka: 'folic acid', unit: 'µg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(150, 200, 300, 400, 400, 400, 400, 400), female: s(150, 200, 300, 400, 400, 400, 400, 400),
    ul: s(300, 400, 600, 800, 1000, 1000, 1000, 1000), ulNote: 'UL applies to folic acid from supplements and fortified foods. Amounts are µg DFE.',
    foodKey: 'folate', color: '#6dbb63',
    role: 'DNA synthesis and cell division; prevents neural-tube defects in early pregnancy.',
    deficiency: 'Megaloblastic anaemia, fatigue, mouth sores; neural-tube defects in pregnancy.',
    excess: 'High folic acid can mask B12 deficiency.',
    vegRisk: 0,
    veg: 'Vegetarians often eat plenty: dals, chickpeas, rajma, spinach, asparagus, avocado.',
    tips: ['Folate is heat-sensitive — don’t overcook greens.'],
    forms: [
      { name: 'Folic acid', verdict: 'first choice', note: 'Best-studied, used in fortification and pregnancy guidance.' },
      { name: 'L-methylfolate (5-MTHF)', verdict: 'good', note: 'Active form; an option for MTHFR variants, though routine need is unproven.' },
    ],
    supplement: 'Anyone who could become pregnant: 400 µg folic acid daily (standard public-health advice).',
    lifeStages: 'Pregnancy 600 µg DFE, lactation 500 µg DFE.',
    refs: ['folate', 'dri1998'],
  },
  {
    id: 'vitB12', name: 'Vitamin B12', short: 'B12', aka: 'cobalamin', unit: 'µg', kind: 'vitamin', group: 'Water-soluble vitamin', basis: 'RDA',
    male: s(0.9, 1.2, 1.8, 2.4, 2.4, 2.4, 2.4, 2.4), female: s(0.9, 1.2, 1.8, 2.4, 2.4, 2.4, 2.4, 2.4),
    foodKey: 'vitB12', color: '#e05d5d',
    role: 'Red blood cell formation, DNA synthesis and protecting the nerves (myelin).',
    deficiency: 'Fatigue, anaemia, tingling or numbness, memory and mood changes. Nerve damage can become permanent.',
    excess: 'No UL — very low toxicity.',
    vegRisk: 2,
    veg: 'The most important nutrient to plan on a vegetarian diet. Plants do not reliably contain active B12 (spirulina and nori mostly contain inactive analogues). Dairy gives some (~1 µg per cup of milk); vegans must use fortified foods or supplements.',
    tips: ['Absorption is capped per dose (~1.5 µg via intrinsic factor + ~1% passive), so either eat fortified foods 2–3×/day or take a larger supplement.', 'Over 50s absorb food-bound B12 poorly — use fortified foods or supplements.', 'Metformin and acid-reducing medicines lower absorption.'],
    forms: [
      { name: 'Cyanocobalamin', verdict: 'first choice', note: 'Most studied, stable, inexpensive. The cyanide content is negligible.' },
      { name: 'Methylcobalamin', verdict: 'good', note: 'An active form; less stable, often needs higher doses.' },
      { name: 'Hydroxocobalamin', verdict: 'situational', note: 'Mainly used for injections.' },
    ],
    supplement: 'Vegan Society guidance: ≥3 µg/day from fortified foods, or 10 µg daily, or 2,000 µg weekly (cyanocobalamin). Check with a serum B12 + MMA or holo-TC test.',
    lifeStages: 'Pregnancy 2.6 µg, lactation 2.8 µg.',
    refs: ['vitB12', 'dri1998', 'veganB12', 'andVeg'],
  },
  {
    id: 'choline', name: 'Choline', short: 'Choline', unit: 'mg', kind: 'vitamin', group: 'Vitamin-like nutrient', basis: 'AI',
    male: s(200, 250, 375, 550, 550, 550, 550, 550), female: s(200, 250, 375, 400, 425, 425, 425, 425),
    ul: s(1000, 1000, 2000, 3000, 3500, 3500, 3500, 3500),
    foodKey: 'choline', color: '#f7a8b8',
    role: 'Cell membranes, the neurotransmitter acetylcholine, liver fat transport, fetal brain development.',
    deficiency: 'Fatty liver, muscle damage.',
    excess: 'Fishy body odour, low blood pressure, sweating.',
    vegRisk: 1,
    veg: 'Without eggs, choline takes attention: soybeans, tofu, kidney beans, chickpeas, quinoa, broccoli, mushrooms, milk and wheat germ.',
    tips: ['Most people (not just vegetarians) fall short of the AI.'],
    forms: [
      { name: 'Choline bitartrate', verdict: 'good', note: 'Inexpensive, most common.' },
      { name: 'Citicoline (CDP-choline) / alpha-GPC', verdict: 'situational', note: 'Pricier; studied for cognition.' },
      { name: 'Sunflower or soy lecithin', verdict: 'good', note: 'Phosphatidylcholine from plants.' },
    ],
    supplement: 'Consider in pregnancy (prenatal vitamins often contain little choline).',
    lifeStages: 'Pregnancy 450 mg, lactation 550 mg.',
    refs: ['choline', 'dri1998'],
  },

  // ============ MINERALS ============
  {
    id: 'calcium', name: 'Calcium', short: 'Ca', unit: 'mg', kind: 'mineral', group: 'Major mineral', basis: 'RDA',
    male: s(700, 1000, 1300, 1300, 1000, 1000, 1000, 1200), female: s(700, 1000, 1300, 1300, 1000, 1000, 1200, 1200),
    ul: s(2500, 2500, 3000, 3000, 2500, 2500, 2000, 2000),
    foodKey: 'calcium', color: '#f1f0e8',
    role: 'Bones and teeth, muscle contraction, nerve signalling, blood clotting.',
    deficiency: 'Low bone density and fractures over time; muscle cramps when severe.',
    excess: 'Kidney stones, constipation; may interfere with iron and zinc absorption.',
    vegRisk: 1,
    veg: 'Lacto-vegetarians do well with milk, curd and paneer. Vegans: calcium-set tofu, fortified plant milks, sesame/tahini, almonds, figs, and low-oxalate greens (kale, bok choy, broccoli). Spinach calcium is poorly absorbed (~5%) because of oxalate.',
    tips: ['Absorption is best in amounts of ~500 mg or less at a time.', 'Vitamin D is needed to absorb calcium.'],
    forms: [
      { name: 'Calcium citrate', verdict: 'first choice', note: '21% calcium; absorbed with or without food, better with low stomach acid.' },
      { name: 'Calcium carbonate', verdict: 'good', note: '40% calcium, inexpensive; take with meals. Can constipate.' },
      { name: 'Algae-derived calcium', verdict: 'good', note: 'Vegan, often with magnesium and trace minerals.' },
    ],
    supplement: 'Only to fill a gap — check your diet in the Plate first.',
    refs: ['calcium', 'driCaD', 'andVeg'],
  },
  {
    id: 'phosphorus', name: 'Phosphorus', short: 'P', unit: 'mg', kind: 'mineral', group: 'Major mineral', basis: 'RDA',
    male: s(460, 500, 1250, 1250, 700, 700, 700, 700), female: s(460, 500, 1250, 1250, 700, 700, 700, 700),
    ul: s(3000, 3000, 4000, 4000, 4000, 4000, 4000, 3000),
    foodKey: 'phosphorus', color: '#d7c9aa',
    role: 'Bones and teeth, ATP (cellular energy), DNA.',
    deficiency: 'Rare.',
    excess: 'From colas and processed-food additives; problematic in kidney disease.',
    vegRisk: 0,
    veg: 'Abundant in dairy, legumes, grains, nuts and seeds.',
    tips: [],
    forms: [],
    supplement: 'Not needed.',
    refs: ['phosphorus', 'dri1997'],
  },
  {
    id: 'magnesium', name: 'Magnesium', short: 'Mg', unit: 'mg', kind: 'mineral', group: 'Major mineral', basis: 'RDA',
    male: s(80, 130, 240, 410, 400, 420, 420, 420), female: s(80, 130, 240, 360, 310, 320, 320, 320),
    ul: s(65, 110, 350, 350, 350, 350, 350, 350), ulNote: 'UL applies only to supplements and medicines, not food.',
    foodKey: 'magnesium', color: '#9bc1bc',
    role: 'Over 300 enzyme systems: muscle and nerve function, energy production, blood sugar and blood pressure regulation, bone.',
    deficiency: 'Muscle cramps, fatigue, irregular heartbeat; long-term low intake is linked to diabetes and hypertension.',
    excess: 'From supplements: diarrhoea and cramping.',
    vegRisk: 0,
    veg: 'Vegetarians typically do well: pumpkin seeds, almonds, cashews, chia, dals, spinach, whole grains, dark chocolate.',
    tips: ['Refining grains strips most of the magnesium.'],
    forms: [
      { name: 'Magnesium glycinate (bisglycinate)', verdict: 'first choice', note: 'Well absorbed and the gentlest on the gut; a common evening choice.' },
      { name: 'Magnesium citrate', verdict: 'good', note: 'Well absorbed; has a laxative effect at higher doses.' },
      { name: 'Magnesium malate / chloride / lactate', verdict: 'good', note: 'Soluble, well absorbed forms.' },
      { name: 'Magnesium L-threonate', verdict: 'situational', note: 'Marketed for the brain; human evidence is limited and it supplies little elemental magnesium.' },
      { name: 'Magnesium oxide', verdict: 'avoid', note: 'Lots of magnesium on the label but poorly absorbed; mainly a laxative.' },
      { name: 'Magnesium sulfate (Epsom salt)', verdict: 'avoid', note: 'A laxative; skin absorption from baths is unproven.' },
    ],
    supplement: 'If diet falls short: 100–350 mg elemental magnesium (glycinate or citrate). Check the label for “elemental” amount.',
    lifeStages: 'Pregnancy 350–360 mg, lactation 310–320 mg (adults).',
    refs: ['magnesium', 'dri1997'],
  },
  {
    id: 'potassium', name: 'Potassium', short: 'K', unit: 'mg', kind: 'mineral', group: 'Major mineral', basis: 'AI',
    male: s(2000, 2300, 2500, 3000, 3400, 3400, 3400, 3400), female: s(2000, 2300, 2300, 2300, 2600, 2600, 2600, 2600),
    foodKey: 'potassium', color: '#f4a259',
    role: 'Fluid balance, nerve signals, muscle contraction; counteracts sodium to lower blood pressure.',
    deficiency: 'Weakness, cramps, irregular heartbeat (severe deficiency is usually from illness or medicines).',
    excess: 'Dangerous in kidney disease or with some blood-pressure drugs (ACE inhibitors, potassium-sparing diuretics).',
    vegRisk: 0,
    veg: 'Potatoes, beans, lentils, bananas, coconut water, dried apricots, spinach, curd.',
    tips: ['Food first — supplements are restricted for safety reasons.'],
    forms: [{ name: 'Potassium citrate / chloride', verdict: 'situational', note: 'Only on medical advice.' }],
    supplement: 'Not recommended without medical advice.',
    refs: ['potassium', 'driNaK'],
  },
  {
    id: 'sodium', name: 'Sodium', short: 'Na', unit: 'mg', kind: 'mineral', group: 'Major mineral', basis: 'AI',
    male: s(800, 1000, 1200, 1500, 1500, 1500, 1500, 1500), female: s(800, 1000, 1200, 1500, 1500, 1500, 1500, 1500),
    ul: s(1200, 1500, 1800, 2300, 2300, 2300, 2300, 2300), ulNote: 'This is the Chronic Disease Risk Reduction intake (CDRR): reduce intake if above it.',
    foodKey: 'sodium', color: '#c9cbd2',
    role: 'Fluid balance, nerve and muscle function.',
    deficiency: 'Rare; hyponatraemia from extreme sweating plus over-drinking water.',
    excess: 'High blood pressure, stroke and heart disease risk. 1 teaspoon of salt ≈ 2,300 mg sodium.',
    vegRisk: 0,
    veg: 'Watch pickles, papads, namkeen, instant noodles, sauces and restaurant food.',
    tips: ['Most sodium comes from packaged and restaurant foods, not the salt shaker.'],
    forms: [],
    supplement: 'Not needed.',
    refs: ['driNaK'],
  },
  {
    id: 'iron', name: 'Iron', short: 'Fe', unit: 'mg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(7, 10, 8, 11, 8, 8, 8, 8), female: s(7, 10, 8, 15, 18, 18, 8, 8),
    ul: s(40, 40, 40, 45, 45, 45, 45, 45),
    foodKey: 'iron', color: '#b5523b',
    role: 'Carries oxygen in haemoglobin and myoglobin; energy metabolism; brain development.',
    deficiency: 'Iron-deficiency anaemia: fatigue, breathlessness, pale skin, poor concentration, hair loss — very common in menstruating women.',
    excess: 'Constipation and nausea; overload damages organs. Iron supplements are a leading cause of poisoning in young children — store safely.',
    vegRisk: 2,
    veg: 'Plant (non-heme) iron is less absorbed, so the IOM suggests vegetarians aim for 1.8× the RDA. Best sources: dals, chickpeas, rajma, tofu, pumpkin seeds, sesame, amaranth, moringa, millets, dried figs, dark chocolate.',
    tips: ['Add vitamin C (lemon, amla, guava, tomato, peppers) to iron-rich meals — it can multiply absorption.', 'Keep tea and coffee at least an hour away from iron-rich meals.', 'Soaking, sprouting and fermenting (idli, dosa, dhokla) reduce phytates.', 'Cooking in cast-iron pans adds iron.'],
    forms: [
      { name: 'Ferrous bisglycinate (iron chelate)', verdict: 'first choice', note: 'Well absorbed and kinder to the stomach.' },
      { name: 'Ferrous sulfate', verdict: 'good', note: 'Cheapest and best studied; more stomach upset.' },
      { name: 'Ferrous fumarate / gluconate', verdict: 'good', note: 'Alternatives with similar effect.' },
      { name: 'Heme iron polypeptide', verdict: 'avoid', note: 'Animal-derived — not vegetarian.' },
    ],
    supplement: 'Only after a blood test (ferritin, haemoglobin). Taking iron on alternate days can improve absorption.',
    lifeStages: 'Pregnancy 27 mg, lactation 9–10 mg.',
    refs: ['iron', 'dri2001', 'ironAlt', 'andVeg'],
  },
  {
    id: 'zinc', name: 'Zinc', short: 'Zn', unit: 'mg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(3, 5, 8, 11, 11, 11, 11, 11), female: s(3, 5, 8, 9, 8, 8, 8, 8),
    ul: s(7, 12, 23, 34, 40, 40, 40, 40),
    foodKey: 'zinc', color: '#8d99ae',
    role: 'Immunity, wound healing, taste and smell, growth, DNA synthesis, testosterone production.',
    deficiency: 'Frequent infections, slow healing, hair loss, poor appetite, loss of taste.',
    excess: 'Long-term intakes above 40 mg cause copper deficiency.',
    vegRisk: 1,
    veg: 'Phytates in grains and legumes reduce absorption; the IOM suggests vegetarians may need up to 50% more. Pumpkin seeds, cashews, chickpeas, lentils, tofu, oats, hemp seeds, cheese.',
    tips: ['Sprouting, soaking and fermenting improve zinc availability.', 'Leavened bread has more available zinc than flatbread.'],
    forms: [
      { name: 'Zinc gluconate / citrate / picolinate / bisglycinate', verdict: 'first choice', note: 'Well absorbed.' },
      { name: 'Zinc oxide', verdict: 'situational', note: 'Less well absorbed.' },
    ],
    supplement: 'If needed, 8–15 mg/day; avoid long-term doses above 40 mg.',
    lifeStages: 'Pregnancy 11–12 mg, lactation 12–13 mg.',
    refs: ['zinc', 'dri2001', 'andVeg'],
  },
  {
    id: 'copper', name: 'Copper', short: 'Cu', unit: 'µg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(340, 440, 700, 890, 900, 900, 900, 900), female: s(340, 440, 700, 890, 900, 900, 900, 900),
    ul: s(1000, 3000, 5000, 8000, 10000, 10000, 10000, 10000),
    foodKey: 'copper', color: '#c97b4a',
    role: 'Iron metabolism, connective tissue, energy production, nervous system.',
    deficiency: 'Anaemia, low white cells — usually from high-dose zinc supplements.',
    excess: 'Liver damage (rare).',
    vegRisk: 0,
    veg: 'Vegetarian diets are rich in copper: cashews, sesame, legumes, whole grains, cocoa, mushrooms.',
    tips: [],
    forms: [{ name: 'Copper gluconate / bisglycinate', verdict: 'good', note: 'Usually only paired with long-term zinc.' }],
    supplement: 'Not usually needed.',
    refs: ['copper', 'dri2001'],
  },
  {
    id: 'manganese', name: 'Manganese', short: 'Mn', unit: 'mg', kind: 'mineral', group: 'Trace mineral', basis: 'AI',
    male: s(1.2, 1.5, 1.9, 2.2, 2.3, 2.3, 2.3, 2.3), female: s(1.2, 1.5, 1.6, 1.6, 1.8, 1.8, 1.8, 1.8),
    ul: s(2, 3, 6, 9, 11, 11, 11, 11),
    foodKey: 'manganese', color: '#a7a3c9',
    role: 'Bone formation, antioxidant enzymes, carbohydrate metabolism.',
    deficiency: 'Very rare.',
    excess: 'Neurological effects (mostly occupational or from water).',
    vegRisk: 0,
    veg: 'Plentiful: whole grains, oats, nuts, legumes, tea.',
    tips: [],
    forms: [],
    supplement: 'Not needed.',
    refs: ['manganese', 'dri2001'],
  },
  {
    id: 'selenium', name: 'Selenium', short: 'Se', unit: 'µg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(20, 30, 40, 55, 55, 55, 55, 55), female: s(20, 30, 40, 55, 55, 55, 55, 55),
    ul: s(90, 150, 280, 400, 400, 400, 400, 400),
    foodKey: 'selenium', color: '#a8d5ba',
    role: 'Antioxidant enzymes, thyroid hormone metabolism, immunity.',
    deficiency: 'Weakened immunity, thyroid problems.',
    excess: 'Brittle hair and nails, garlic breath, nerve problems.',
    vegRisk: 1,
    veg: 'Plant selenium depends on soil. One Brazil nut can supply a full day (amounts vary hugely); also sunflower seeds, whole grains, mushrooms, dairy.',
    tips: ['1–2 Brazil nuts a few times a week is plenty — don’t eat handfuls daily.'],
    forms: [
      { name: 'Selenomethionine', verdict: 'good', note: 'Well absorbed and stored.' },
      { name: 'Sodium selenite / selenate', verdict: 'good', note: 'Common inorganic forms.' },
    ],
    supplement: 'Rarely needed; avoid exceeding 400 µg/day.',
    refs: ['selenium', 'dri2000'],
  },
  {
    id: 'iodine', name: 'Iodine', short: 'I', unit: 'µg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(90, 90, 120, 150, 150, 150, 150, 150), female: s(90, 90, 120, 150, 150, 150, 150, 150),
    ul: s(200, 300, 600, 900, 1100, 1100, 1100, 1100),
    foodKey: 'iodine', color: '#9b8bd1',
    role: 'Makes thyroid hormones, which control metabolism; critical for brain development in pregnancy and infancy.',
    deficiency: 'Goitre, hypothyroidism, fatigue; in pregnancy, impaired fetal brain development.',
    excess: 'Thyroid dysfunction (especially from kelp supplements).',
    vegRisk: 2,
    veg: 'Iodised salt and dairy are the main sources. Vegans who avoid iodised salt (or use only sea/rock/pink salt) are at real risk. Seaweed varies wildly — some kelps contain dangerous amounts.',
    tips: ['Use iodised salt for cooking (just not more salt).', 'Most processed foods use non-iodised salt.'],
    forms: [
      { name: 'Potassium iodide / iodate', verdict: 'first choice', note: 'Used in iodised salt and supplements; predictable dose.' },
      { name: 'Kelp tablets', verdict: 'avoid', note: 'Unpredictable, sometimes excessive amounts.' },
    ],
    supplement: 'If you don’t use iodised salt or dairy: a supplement with ~150 µg potassium iodide.',
    lifeStages: 'Pregnancy 220 µg, lactation 290 µg.',
    refs: ['iodine', 'dri2001', 'andVeg'],
  },
  {
    id: 'chromium', name: 'Chromium', short: 'Cr', unit: 'µg', kind: 'mineral', group: 'Trace mineral', basis: 'AI',
    male: s(11, 15, 25, 35, 35, 35, 30, 30), female: s(11, 15, 21, 24, 25, 25, 20, 20),
    color: '#b8c0d9',
    role: 'May enhance insulin action.',
    deficiency: 'Very rare.',
    excess: 'No UL for trivalent chromium from food.',
    vegRisk: 0,
    veg: 'Broccoli, whole grains, potatoes, grape juice. (Food data are sparse; not tracked in the Plate.)',
    tips: [],
    forms: [{ name: 'Chromium picolinate', verdict: 'situational', note: 'Popular for blood sugar; evidence is mixed.' }],
    supplement: 'Not needed.',
    refs: ['chromium', 'dri2001'],
  },
  {
    id: 'molybdenum', name: 'Molybdenum', short: 'Mo', unit: 'µg', kind: 'mineral', group: 'Trace mineral', basis: 'RDA',
    male: s(17, 22, 34, 43, 45, 45, 45, 45), female: s(17, 22, 34, 43, 45, 45, 45, 45),
    ul: s(300, 600, 1100, 1700, 2000, 2000, 2000, 2000),
    color: '#c3b1a0',
    role: 'Cofactor for enzymes that break down sulfur amino acids and toxins.',
    deficiency: 'Essentially unknown in healthy people.',
    excess: 'Rare.',
    vegRisk: 0,
    veg: 'Legumes are the richest source; also grains and nuts. (Not tracked in the Plate.)',
    tips: [],
    forms: [],
    supplement: 'Not needed.',
    refs: ['molybdenum', 'dri2001'],
  },
  {
    id: 'fluoride', name: 'Fluoride', short: 'F', unit: 'mg', kind: 'mineral', group: 'Trace mineral', basis: 'AI',
    male: s(0.7, 1, 2, 3, 4, 4, 4, 4), female: s(0.7, 1, 2, 3, 3, 3, 3, 3),
    ul: s(1.3, 2.2, 10, 10, 10, 10, 10, 10),
    color: '#b5e2fa',
    role: 'Strengthens tooth enamel and helps prevent cavities.',
    deficiency: 'More dental caries.',
    excess: 'Dental fluorosis (children); skeletal fluorosis at very high intakes.',
    vegRisk: 0,
    veg: 'Fluoridated water, tea, fluoride toothpaste. (Not tracked in the Plate.)',
    tips: [],
    forms: [],
    supplement: 'Only on dental advice.',
    refs: ['fluoride', 'dri1997'],
  },
];

export const NUT_BY_ID = Object.fromEntries(NUTRIENTS.map((n) => [n.id, n])) as Record<string, Nutrient>;

export function need(n: Nutrient, sex: Sex, age: number): number | null {
  const i = STAGES.indexOf(stageFor(age));
  return (sex === 'male' ? n.male : n.female)[i] ?? null;
}
export function upper(n: Nutrient, age: number): number | null {
  if (!n.ul) return null;
  return n.ul[STAGES.indexOf(stageFor(age))] ?? null;
}

export interface Profile {
  age: number;
  sex: Sex;
  weight?: number; // kg
  height?: number; // cm
  activity: 'sedentary' | 'light' | 'moderate' | 'very' | 'athlete';
  diet: 'lacto' | 'vegan';
}

export const ACTIVITY: Record<Profile['activity'], { label: string; factor: number; protein: [number, number] }> = {
  sedentary: { label: 'Mostly sitting', factor: 1.2, protein: [0.8, 1.0] },
  light: { label: 'Light (1–3 workouts/wk)', factor: 1.375, protein: [1.0, 1.2] },
  moderate: { label: 'Moderate (3–5/wk)', factor: 1.55, protein: [1.2, 1.6] },
  very: { label: 'Very active (6–7/wk)', factor: 1.725, protein: [1.4, 1.8] },
  athlete: { label: 'Athlete / building muscle', factor: 1.9, protein: [1.6, 2.0] },
};

/** Mifflin–St Jeor resting energy × activity factor. Adults only; returns null without weight & height. */
export function energyNeed(p: Profile): number | null {
  if (!p.weight || !p.height || p.age < 18) return null;
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  return Math.round((bmr * ACTIVITY[p.activity].factor) / 10) * 10;
}

/** Personalised target: adds body-weight protein and the vegetarian iron/zinc adjustments. */
export function target(n: Nutrient, p: Profile): { value: number | null; note?: string } {
  const base = need(n, p.sex, p.age);
  if (n.id === 'protein' && p.weight && p.age >= 19) {
    const [lo] = ACTIVITY[p.activity].protein;
    const v = Math.max(base ?? 0, Math.round(p.weight * lo));
    return { value: v, note: `${lo} g/kg for your activity level` };
  }
  if (n.id === 'iron' && base) return { value: Math.round(base * 1.8 * 10) / 10, note: 'RDA × 1.8 for vegetarian diets (IOM)' };
  if (n.id === 'zinc' && base && p.diet === 'vegan') return { value: Math.round(base * 1.5 * 10) / 10, note: 'RDA × 1.5 for high-phytate vegan diets (IOM)' };
  if (n.id === 'fat' || n.id === 'carbs') {
    const e = energyNeed(p);
    if (n.id === 'fat' && e) return { value: Math.round((e * 0.3) / 9), note: '30% of your estimated energy' };
  }
  return { value: base };
}

export const RISK_LABEL = ['Usually easy', 'Plan for it', 'Key for vegetarians'] as const;
