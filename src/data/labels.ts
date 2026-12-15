import type { LabelInput } from '../lib/label';

/**
 * Packaged-food guidance: what to avoid (by strength of evidence), label tricks, what the claims legally mean,
 * realistic swaps, and example labels for the checker. Every claim carries the REFS keys it rests on.
 */

export type Tier = 'must' | 'should' | 'ideally';
export type Evidence = 'Strong' | 'Moderate' | 'Emerging' | 'Precautionary';

export interface AvoidItem {
  id: string;
  tier: Tier;
  title: string;
  /** How it shows up on a label. */
  names: string[];
  where: string;
  /** How much is acceptable, in label numbers. */
  limit: string;
  /** What it does in the body now. */
  harm: string;
  /** What years of it do. */
  longTerm: string;
  evidence: Evidence;
  refs: string[];
}

export const TIERS: { id: Tier; title: string; tag: string; blurb: string; emoji: 'stop' | 'warning' | 'search' }[] = [
  { id: 'must', title: 'Must avoid', tag: 'Put it back, every time', blurb: 'Strong evidence of harm, no nutritional upside, and easy to spot on a label.', emoji: 'stop' },
  { id: 'should', title: 'Should avoid', tag: 'Limit hard — check the number', blurb: 'You can’t dodge these completely, so the numbers decide. Stay inside the green and amber bands.', emoji: 'warning' },
  { id: 'ideally', title: 'Ideally avoid', tag: 'Prefer the alternative when there is one', blurb: 'Weaker or emerging evidence, or a risk for specific groups. Not worth panic — worth a second option.', emoji: 'search' },
];

export const AVOID: AvoidItem[] = [
  // ---------------- MUST ----------------
  {
    id: 'trans',
    tier: 'must',
    title: 'Industrial trans fat',
    names: ['Partially hydrogenated vegetable oil', 'Hydrogenated vegetable fat', 'Vanaspati', 'Bakery shortening (older types)', '“Trans fat” above 0 g'],
    where: 'Older-style biscuits, rusks, puffs and khari, cream fillings, frozen parathas and snacks, deep-fried namkeen and sweets made in reused vanaspati.',
    limit: 'None. Any “hydrogenated” in the ingredients = reject. WHO keeps all trans fat under 1% of energy (about 2 g a day) and caps industrial trans fat at 2 g per 100 g of fat; India has enforced that 2% cap since January 2022.',
    harm: 'Raises LDL (“bad”) cholesterol and lowers HDL (“good”) cholesterol at the same time — the worst combination of any fat — and promotes inflammation inside artery walls.',
    longTerm: 'Coronary heart disease and heart attacks. Getting just 2% of energy from trans fat (about 4–5 g a day) is linked to roughly a 23% higher risk of coronary heart disease. WHO estimates industrial trans fat causes more than 278,000 deaths a year.',
    evidence: 'Strong',
    refs: ['mozaffarian', 'whoTrans', 'fssaiTrans'],
  },
  {
    id: 'ssb',
    tier: 'must',
    title: 'Sugary drinks as a daily habit',
    names: ['Soft drinks and colas', '“Fruit drink” / nectar', 'Energy drinks', 'Sweetened iced tea & cold coffee', 'Flavoured milk', 'Glucose-fructose syrup, HFCS'],
    where: 'Fridges at work, vending machines, “juice” cartons, ready-to-drink coffees.',
    limit: 'Per 100 ml: ≤ 2.5 g sugar is low, above 11.25 g is high. Singapore’s Nutri-Grade A/B (≤ 5 g sugar per 100 ml) is a good everyday line. One 330 ml cola has about 35 g sugar — roughly 70% of a whole day’s limit.',
    harm: 'Liquid sugar doesn’t make you feel full, so you don’t eat less later. It spikes blood sugar and insulin, and the acid plus sugar dissolves tooth enamel.',
    longTerm: 'Weight gain, type 2 diabetes (1–2 sugary drinks a day ≈ 26% higher risk than less than one a month), fatty liver, gout, heart disease and tooth decay.',
    evidence: 'Strong',
    refs: ['malikSsb', 'whoSugar', 'nutriGrade'],
  },
  {
    id: 'hfss',
    tier: 'must',
    title: '“Two reds” foods as everyday food',
    names: ['Two or more reds among sugar, saturated fat and salt', 'Called HFSS: high in fat, sugar or salt'],
    where: 'Cream and chocolate biscuits, chips and namkeen, instant noodles, cakes and pastries, packaged mithai, chocolate spreads.',
    limit: 'Treat it as a treat: once or twice a week, from a single-portion pack, never eaten straight from a family pack.',
    harm: 'Engineered combinations of fat + sugar or fat + salt are easy to over-eat. In a tightly controlled trial, people offered ultra-processed meals ate about 500 kcal a day more and gained about 0.9 kg in two weeks.',
    longTerm: 'Observational studies link the highest intakes to more weight gain, type 2 diabetes, high blood pressure, heart-disease death, anxiety and depression.',
    evidence: 'Strong',
    refs: ['hallUpf', 'laneUpf', 'icmrDgi'],
  },

  // ---------------- SHOULD ----------------
  {
    id: 'sugar',
    tier: 'should',
    title: 'Added sugar',
    names: ['Sugar, sucrose', 'Glucose, dextrose, fructose', 'Liquid glucose, glucose / corn syrup', 'Invert sugar, maltose, malt extract', 'Jaggery (gur), khandsari, brown / cane sugar', 'Honey, date syrup, molasses', 'Fruit juice concentrate', 'Maltodextrin (not counted as sugar, but acts like it)'],
    where: 'Biscuits, breakfast cereals, “health” and malt drinks, flavoured yogurt, ketchup and sauces (about one-fifth sugar), protein and granola bars, bread.',
    limit: 'Per 100 g: ≤ 5 g low, > 22.5 g high. Per snack: ≤ 5 g (about 1 tsp) is fine, > 10 g is too much. Per day: under 50 g, ideally under 25 g (about 6 tsp). 4 g of sugar ≈ 1 teaspoon.',
    harm: 'Energy with no nutrients. Fast blood-sugar rises and dips leave you hungry again sooner, and sugar feeds the mouth bacteria that cause cavities.',
    longTerm: 'Weight gain, type 2 diabetes, fatty liver, higher triglycerides and heart-disease risk, and tooth decay — the outcomes behind WHO’s free-sugar limits.',
    evidence: 'Strong',
    refs: ['whoSugar', 'malikSsb'],
  },
  {
    id: 'sodium',
    tier: 'should',
    title: 'Sodium (salt)',
    names: ['Salt, sodium chloride', 'Rock salt (sendha), black salt (kala namak) — still sodium', 'Monosodium glutamate (MSG, 621)', 'Baking soda (sodium bicarbonate, 500)', 'Disodium inosinate / guanylate (631, 627)', 'Soy sauce, stock cubes, “tastemaker”, “seasoning”'],
    where: 'Instant noodles (often 1,000 mg or more a pack), namkeen and chips, pickles, papad, sauces, ready-to-eat curries, cheese, bread, soups.',
    limit: 'Per 100 g: ≤ 120 mg sodium (0.3 g salt) low, > 600 mg (1.5 g salt) high. Per snack ≤ 200 mg; per meal ≤ 600 mg. Per day: under 2,000 mg sodium = 5 g salt ≈ 1 level teaspoon. The world average is about double that.',
    harm: 'Raises blood pressure in most people within days to weeks, and causes water retention and puffiness.',
    longTerm: 'High blood pressure, stroke, heart attack, heart failure and kidney disease; very salty diets are also linked to stomach cancer. Cutting salt by even a few grams a day lowers blood pressure.',
    evidence: 'Strong',
    refs: ['whoSalt', 'heSalt', 'icmrDgi'],
  },
  {
    id: 'satfat',
    tier: 'should',
    title: 'Saturated fat (palm oil & “vegetable fat”)',
    names: ['Palm oil, palmolein, palm kernel oil', '“Edible vegetable oil / fat” (often palm)', 'Interesterified fat', 'Coconut oil, cocoa butter', 'Butter, ghee, cream, milk fat'],
    where: 'Biscuits, cookies, puffs, instant noodles (fried in palm oil), chips, namkeen, non-dairy creamers, chocolate, frozen snacks.',
    limit: 'Per 100 g: ≤ 1.5 g low, > 5 g high. Per snack ≤ 2 g; > 4 g is high. Per day: under 10% of energy (about 22 g on 2,000 kcal).',
    harm: 'Raises LDL cholesterol, the main driver of plaque in arteries.',
    longTerm: 'Atherosclerosis → heart attack and stroke. Swapping saturated fat for unsaturated oils (mustard, groundnut, olive, nuts, seeds) lowers that risk. Whole foods such as paneer, nuts and plain dairy carry saturated fat with protein and minerals — keep their portions sensible; it’s palm-fat snacks that add up fastest.',
    evidence: 'Strong',
    refs: ['dga', 'driMacro'],
  },
  {
    id: 'refined',
    tier: 'should',
    title: 'Refined flour with little fibre',
    names: ['Refined wheat flour (maida)', 'Plain “wheat flour” (≠ whole wheat)', 'Enriched / white flour', 'Corn starch, modified starch', '“Multigrain”, “made with whole grains”, “digestive” — check the order'],
    where: 'White and “brown” bread, biscuits including most “digestive” and “atta” ones, rusks, frozen parathas, pasta, instant noodles, cakes.',
    limit: 'A whole grain should be the first ingredient. Fibre: ≥ 3 g per 100 g is a source, ≥ 6 g is high. Under 3 g with maida first = refined.',
    harm: 'Digests almost as fast as sugar: blood sugar spikes, you’re hungry sooner, and you miss the fibre that feeds gut bacteria.',
    longTerm: 'People who eat the most fibre and whole grains have 15–30% lower rates of death, heart disease, stroke, type 2 diabetes and bowel cancer than those who eat the least. Low-fibre diets also mean constipation.',
    evidence: 'Strong',
    refs: ['reynoldsFibre', 'dga'],
  },
  {
    id: 'upf',
    tier: 'should',
    title: 'Ultra-processed food as the base of your diet',
    names: ['Long ingredient lists', 'Things you wouldn’t cook with: hydrolysed protein, maltodextrin, invert sugar, emulsifiers, flavour enhancers, “flavours”, colours, glazing agents'],
    where: 'Most packaged snacks, instant meals, sweet breakfast cereals, reconstituted “nuggets” and patties, sweetened drinks.',
    limit: 'Not every packaged food is ultra-processed: plain oats, frozen peas, tofu, curd, canned beans and plain nuts are minimally processed. Aim for most of each day to be food like that.',
    harm: 'Soft, fast-to-eat, energy-dense food that bypasses fullness signals; it also crowds out fibre, fruit, vegetables and pulses.',
    longTerm: 'An umbrella review of 45 meta-analyses linked high intakes to 32 health problems, with the strongest evidence for heart-disease death, type 2 diabetes, anxiety and depression. ICMR-NIN asks Indians to keep ultra-processed and HFSS foods to a minimum.',
    evidence: 'Moderate',
    refs: ['laneUpf', 'hallUpf', 'icmrDgi'],
  },

  // ---------------- IDEALLY ----------------
  {
    id: 'colours',
    tier: 'ideally',
    title: 'Synthetic colours',
    names: ['Tartrazine (102)', 'Quinoline yellow (104)', 'Sunset yellow (110)', 'Carmoisine (122)', 'Ponceau 4R (124)', 'Allura red (129)', '“Contains permitted synthetic food colours”'],
    where: 'Sweets, jelly, coloured drinks, cake icing, some namkeen and chutneys.',
    limit: 'No need to count — just prefer the uncoloured version, especially for children.',
    harm: 'In a randomised trial, mixes of these six colours (with the preservative sodium benzoate) increased hyperactive behaviour in children; the EU requires a warning label. Tartrazine can trigger hives or asthma in a few sensitive people.',
    longTerm: 'No clear long-term harm shown in adults. They mostly signal a sweet, low-nutrient product.',
    evidence: 'Moderate',
    refs: ['mccannColours'],
  },
  {
    id: 'nss',
    tier: 'ideally',
    title: 'Non-sugar sweeteners',
    names: ['Aspartame (951)', 'Acesulfame K (950)', 'Sucralose (955)', 'Saccharin (954)', 'Steviol glycosides (960)', 'Sugar alcohols: maltitol (965), sorbitol (420), erythritol (968)'],
    where: '“Diet”, “zero”, “sugar-free” drinks, sugar-free sweets and chocolate, protein bars and powders, flavoured yogurts.',
    limit: 'Fine as a stepping stone away from sugar; don’t rely on them. Aspartame’s acceptable daily intake (40 mg/kg) is about 9–14 cans of diet soda a day for a 70 kg adult.',
    harm: 'Considered safe in normal amounts. Sugar alcohols (maltitol, sorbitol) cause bloating and a laxative effect in larger amounts.',
    longTerm: 'WHO (2023) advises against using them for weight control: no lasting benefit on body fat, and observational links to type 2 diabetes and heart disease (which may partly reflect who drinks them). IARC classed aspartame as “possibly carcinogenic” on limited evidence; JECFA kept the safe limit unchanged.',
    evidence: 'Emerging',
    refs: ['whoNss', 'aspartame'],
  },
  {
    id: 'emulsifiers',
    tier: 'ideally',
    title: 'Some emulsifiers & thickeners',
    names: ['Carboxymethylcellulose (466) and other celluloses (460–468)', 'Polysorbate 80 (433)', 'Carrageenan (407)', 'Mono- and diglyceride esters (472)'],
    where: 'Ice cream, creamy sauces, packaged breads and cakes, non-dairy creamers, plant milks, instant desserts.',
    limit: 'Precautionary: prefer shorter ingredient lists; no need to count.',
    harm: 'In mice, common emulsifiers thinned the gut’s protective mucus, shifted gut bacteria and caused low-grade inflammation. A small human feeding trial of carboxymethylcellulose also changed gut bacteria.',
    longTerm: 'Not proven in people. A French cohort of 95,000 adults linked higher intakes of cellulose thickeners and some E472 esters with more heart disease — an association that needs confirming.',
    evidence: 'Emerging',
    refs: ['chassaingEmul', 'sellemEmul'],
  },
  {
    id: 'phosphates',
    tier: 'ideally',
    title: 'Phosphate additives',
    names: ['Phosphoric acid (338)', 'Sodium / potassium / calcium phosphates (339–341)', 'Di-, tri- and polyphosphates (450–452)'],
    where: 'Colas, processed cheese and cheese slices, instant noodles, baking powder in packaged bakes, some ready meals.',
    limit: 'Most important if you have kidney disease — then ask your doctor. Otherwise, another reason to keep colas and processed cheese occasional.',
    harm: 'Added phosphate is absorbed almost completely (far more than the phosphorus naturally in dal or nuts), raising blood phosphate.',
    longTerm: 'High phosphate stiffens blood vessels in kidney disease. Cola drinking has been linked to lower bone density in older women.',
    evidence: 'Emerging',
    refs: ['tuckerCola', 'sellemEmul'],
  },
  {
    id: 'banned',
    tier: 'ideally',
    title: 'Additives other countries have banned',
    names: ['Titanium dioxide (171) — a whitener', 'Potassium bromate (924) — a flour improver', 'Brominated vegetable oil', 'BHA (320) / BHT (321) antioxidants'],
    where: 'White sweets and icing, chewing gum, some imported breads and baked goods, citrus soft drinks, some snack oils.',
    limit: 'If you see one, pick another brand — there is almost always one without.',
    harm: 'Titanium dioxide was banned as a food additive in the EU in 2022 because damage to DNA couldn’t be ruled out. Potassium bromate is a possible carcinogen, banned in India since 2016 and long banned in the EU and UK. Brominated vegetable oil lost US approval in 2024 over thyroid effects in animal studies; BHA is classed as a possible carcinogen.',
    longTerm: 'Precautionary: the concern is cancer risk from DNA damage, shown in lab and animal studies rather than in people.',
    evidence: 'Precautionary',
    refs: ['efsaTio2'],
  },
];

/** Things people worry about that the evidence doesn't support — to keep the guidance honest. */
export const FINE: { title: string; text: string }[] = [
  { title: 'Natural sugar in plain milk, curd and whole fruit', text: 'Not “free sugar” in WHO’s definition. Plain milk shows ~5 g sugar per 100 ml: that’s lactose. Juice is different — its sugar counts.' },
  { title: 'MSG (621)', text: 'Safe at normal amounts. It has about a third of the sodium of table salt, so a pinch of MSG with less salt can cut sodium. Count it as sodium, not as poison.' },
  { title: 'E-numbers as a group', text: 'An E/INS number just means approved and coded. E300 is vitamin C, E306 vitamin E, E101 riboflavin, E160a beta-carotene, E330 citric acid, E322 lecithin, E440 pectin.' },
  { title: 'Frozen vegetables and fruit', text: 'Frozen soon after picking, they keep their vitamins as well as — sometimes better than — “fresh” produce that’s spent a week in transit.' },
  { title: 'Canned or tetra-pack beans and chickpeas', text: 'Real food. Drain and rinse them to wash away a good share of the salt.' },
  { title: 'Fortification', text: 'Iodised salt and B12-, D- and calcium-fortified milks and soy milks genuinely help vegetarians. A bonus — never a reason to accept a red food.' },
  { title: 'Gluten', text: 'Only a problem for people with coeliac disease or a diagnosed sensitivity. “Gluten-free” biscuits are still biscuits.' },
];

export interface Trick {
  title: string;
  how: string;
  fix: string;
}

export const TRICKS: Trick[] = [
  { title: 'The tiny serving', how: '“Serving: 2 biscuits” on a pack of 4, “½ cup” of cereal, 15 g of namkeen. Every number looks small.', fix: 'Multiply by what you will actually eat — and compare products per 100 g, which can’t be shrunk.' },
  { title: '“0 g trans fat”', how: 'Labels may round small amounts down to zero (in the US, anything under 0.5 g a serving).', fix: 'Read the ingredients: “hydrogenated” or “vanaspati” means trans fat, whatever the table says.' },
  { title: 'Sugar split into many names', how: 'Sugar + liquid glucose + invert syrup + malt extract: each sits lower in the list than “sugar” alone would.', fix: 'Count the sugars. Any in the first three, or three or more types, means a sugar product.' },
  { title: '“No added sugar”', how: 'Sweetened with fruit-juice concentrate, date paste or sweeteners instead.', fix: 'Check total sugars per 100 g. Juice and concentrates count as free sugar.' },
  { title: '“Multigrain”, “atta”, “digestive”, “ragi”, “oats”', how: 'A few per cent of the hero grain, with maida first.', fix: 'The first ingredient should be whole. Indian labels often state the % of the named grain — look for it.' },
  { title: '“Baked, not fried”', how: 'Baked snacks can carry as much fat and salt as fried ones.', fix: 'Judge the numbers, not the cooking method.' },
  { title: '“Lite”, “light”, “reduced fat”', how: 'Only means 30% less than their own regular version — often with sugar added back.', fix: 'Compare sugar and saturated fat per 100 g with a plain alternative.' },
  { title: '“Natural”, “no preservatives”, “no MSG”, “organic”', how: 'Say nothing about sugar, salt or fat. “No MSG” crisps can still be salty.', fix: 'Skip the front of the pack entirely; go straight to the table.' },
  { title: '“High protein”', how: 'Cookies and bars with a little whey added — and plenty of sugar and palm fat.', fix: 'Check sugar and saturated fat first. Good bar: ≥ 10 g protein, ≤ 5 g sugar.' },
  { title: '%RDA / %GDA columns', how: 'Calculated for one serving and a 2,000 kcal adult.', fix: 'Scale to your real portion; if you need fewer calories, every % is bigger for you.' },
];

/** What nutrition claims must mean (EU Reg. 1924/2006; most countries following Codex use similar cut-offs). */
export const CLAIMS: [string, string, string][] = [
  ['Sugar-free', '≤ 0.5 g sugar / 100 g', '≤ 0.5 g / 100 ml'],
  ['Low sugar', '≤ 5 g / 100 g', '≤ 2.5 g / 100 ml'],
  ['No added sugars', 'No sugars or sweet ingredients added — may still have natural sugar', 'Same'],
  ['Fat-free', '≤ 0.5 g fat / 100 g', '≤ 0.5 g / 100 ml'],
  ['Low fat', '≤ 3 g / 100 g', '≤ 1.5 g / 100 ml'],
  ['Low saturated fat', 'Saturated + trans ≤ 1.5 g / 100 g and ≤ 10% of energy', '≤ 0.75 g / 100 ml'],
  ['Low salt / sodium', '≤ 0.3 g salt (0.12 g sodium) / 100 g', 'Same'],
  ['Very low salt', '≤ 0.1 g salt (0.04 g sodium) / 100 g', 'Same'],
  ['Source of fibre', '≥ 3 g / 100 g', '—'],
  ['High fibre', '≥ 6 g / 100 g', '—'],
  ['Source of protein', '≥ 12% of energy from protein', 'Same'],
  ['High protein', '≥ 20% of energy from protein', 'Same'],
  ['Reduced / light', '≥ 30% less than a similar product (salt: 25%)', 'Same'],
];

export const SWAPS: { from: string; to: string; why: string }[] = [
  { from: 'Cream or chocolate biscuits', to: 'Roasted chana, a handful of nuts, fruit with peanut butter, or 2 squares of 70%+ dark chocolate', why: 'Swaps 2 reds for protein, fibre and good fats.' },
  { from: 'Chips & namkeen', to: 'Roasted makhana or chana, unsalted peanuts, air-popped popcorn', why: 'A fraction of the salt and palm fat, and more fibre.' },
  { from: 'Instant noodles', to: 'Use half the tastemaker, add frozen peas or mixed veg + tofu or paneer — or 10-minute poha / upma from plain poha or rava', why: 'Much of the sodium is in the sachet, so half of it cuts a big share; the add-ins bring protein and fibre.' },
  { from: 'Soft drinks, packaged juice, cold coffee', to: 'Water with lemon, chaas, plain soda + lime, unsweetened tea, whole fruit', why: 'Liquid sugar is the easiest sugar to cut.' },
  { from: 'Sweet breakfast cereal', to: 'Plain rolled oats or no-added-sugar muesli + fruit + seeds', why: 'Whole grain first, sugar you control.' },
  { from: 'Flavoured yogurt', to: 'Plain curd or Greek yogurt + fruit (and a teaspoon of honey if you like)', why: 'A teaspoon of honey is about 6 g of sugar; flavoured cups often add 9–15 g.' },
  { from: 'White or “brown” bread', to: '100% whole-wheat bread with whole wheat first and ≥ 6 g fibre / 100 g', why: '“Brown” is often maida plus caramel colour.' },
  { from: 'Ready-to-eat curry pouch', to: 'Rinsed canned chickpeas or rajma + tomato purée + spices; or split one pouch over two meals with extra veg and rice', why: 'A pouch often carries around half a day’s sodium.' },
  { from: 'Frozen parathas', to: 'Frozen whole-wheat rotis (check: atta first, no vanaspati)', why: 'Many frozen parathas are maida layered with fat.' },
  { from: 'Protein bars & “protein” cookies', to: 'Greek yogurt, roasted chana, a glass of milk or soy milk', why: 'Same protein without the sugar and palm fat.' },
];

/** Minimally processed packaged foods worth keeping in the kitchen (ids from the food database). */
export const PANTRY: { id: string; tip: string }[] = [
  { id: 'oats', tip: 'Plain rolled oats' },
  { id: 'green-peas', tip: 'Frozen peas & mixed veg' },
  { id: 'spinach-cooked', tip: 'Frozen spinach' },
  { id: 'chickpeas', tip: 'Canned chickpeas — rinse' },
  { id: 'rajma', tip: 'Canned rajma — rinse' },
  { id: 'tofu', tip: 'Tofu' },
  { id: 'curd', tip: 'Plain curd' },
  { id: 'greek-yogurt', tip: 'Plain Greek yogurt' },
  { id: 'soy-milk', tip: 'Unsweetened fortified soy milk' },
  { id: 'paneer', tip: 'Paneer, sensible portions' },
  { id: 'peanuts', tip: 'Roasted peanuts / chana' },
  { id: 'peanut-butter', tip: '100% peanut butter' },
  { id: 'almonds', tip: 'Unsalted nuts' },
  { id: 'bread-ww', tip: '100% whole-wheat bread' },
  { id: 'millet', tip: 'Millets, brown rice, quinoa' },
  { id: 'dark-chocolate', tip: '70%+ dark chocolate' },
];

export const HABITS: string[] = [
  'Buy the small pack. People reliably eat more from bigger packs and plates — so decant a portion into a bowl and put the pack away.',
  'Shop on a full stomach, with a list. Keep the “reject” foods out of the flat: if they’re not in the cupboard at 11 pm, you won’t eat them.',
  'Batch-cook one pot of dal and one grain on Sunday. With frozen veg and curd, a dinner takes 10 minutes — faster than delivery.',
  'Keep fruit, nuts and roasted chana visible on your desk. The first snack you see is the one you eat.',
  'Use the 80/20 rule of thumb: if most of what you eat in a week is whole or minimally processed, a few packaged treats won’t undo it.',
];

const v = (o: LabelInput['v']) => o;

/** Example labels for the checker. Typical values for illustration only — always use your own pack. */
export const EXAMPLES: { id: string; title: string; input: LabelInput }[] = [
  {
    id: 'biscuits',
    title: 'Your example: 4-biscuit pack, 16 g sugar per 2 biscuits',
    input: { name: 'Cream biscuits (4-biscuit pack)', kind: 'food', occasion: 'snack', basis: 'serving', serving: 40, servingsPerPack: 2, eaten: 1, saltMode: false, v: v({ energy: 192, protein: 2, carbs: 27, sugar: 16, fiber: 0.8, fat: 8, satFat: 4, transFat: 0, sodium: 120 }), flags: { refinedFirst: true, sugarTop3: true } },
  },
  {
    id: 'noodles',
    title: 'Instant noodles, 70 g pack',
    input: { name: 'Instant noodles', kind: 'food', occasion: 'meal', basis: 'serving', serving: 70, servingsPerPack: 1, eaten: 1, saltMode: false, v: v({ energy: 315, protein: 7, carbs: 44, sugar: 1.5, fiber: 2, fat: 12.5, satFat: 6, transFat: 0, sodium: 1050 }), flags: { refinedFirst: true } },
  },
  {
    id: 'namkeen',
    title: 'Namkeen / bhujia, 200 g pack',
    input: { name: 'Namkeen / bhujia', kind: 'food', occasion: 'snack', basis: '100g', serving: 30, servingsPerPack: 7, eaten: 1, saltMode: false, v: v({ energy: 560, protein: 11, carbs: 48, sugar: 2, fiber: 5, fat: 36, satFat: 15, transFat: 0, sodium: 800 }), flags: {} },
  },
  {
    id: 'cola',
    title: 'Cola, 330 ml can',
    input: { name: 'Cola, 330 ml can', kind: 'drink', occasion: 'snack', basis: '100g', serving: 330, servingsPerPack: 1, eaten: 1, saltMode: false, v: v({ energy: 42, protein: 0, carbs: 10.6, sugar: 10.6, fat: 0, satFat: 0, sodium: 10 }), flags: { sugarTop3: true } },
  },
  {
    id: 'yogurt',
    title: 'Fruit yogurt cup, 100 g',
    input: { name: 'Fruit yogurt cup', kind: 'food', occasion: 'snack', basis: '100g', serving: 100, servingsPerPack: 1, eaten: 1, saltMode: false, v: v({ energy: 99, protein: 3.8, carbs: 15, sugar: 13.5, addedSugar: 9, fiber: 0, fat: 2.8, satFat: 1.8, transFat: 0, sodium: 50 }), flags: { sugarTop3: true } },
  },
  {
    id: 'bread',
    title: '100% whole-wheat bread, 2 slices',
    input: { name: 'Whole-wheat bread', kind: 'food', occasion: 'meal', basis: '100g', serving: 64, servingsPerPack: 6, eaten: 1, saltMode: false, v: v({ energy: 252, protein: 12.5, carbs: 42.7, sugar: 4.4, fiber: 6, fat: 3.5, satFat: 0.7, transFat: 0, sodium: 450 }), flags: { wholeFirst: true } },
  },
  {
    id: 'oats',
    title: 'Plain rolled oats, 40 g',
    input: { name: 'Plain rolled oats', kind: 'food', occasion: 'meal', basis: '100g', serving: 40, servingsPerPack: 25, eaten: 1, saltMode: false, v: v({ energy: 379, protein: 13.2, carbs: 67.7, sugar: 1, fiber: 10.1, fat: 6.5, satFat: 1.1, transFat: 0, sodium: 6 }), flags: { wholeFirst: true } },
  },
  {
    id: 'soymilk',
    title: 'Unsweetened fortified soy milk, 250 ml',
    input: { name: 'Unsweetened soy milk (fortified)', kind: 'drink', occasion: 'snack', basis: '100g', serving: 250, servingsPerPack: 4, eaten: 1, saltMode: false, v: v({ energy: 33, protein: 3.3, carbs: 0.8, sugar: 0.3, fiber: 0.6, fat: 1.9, satFat: 0.3, transFat: 0, sodium: 35, calcium: 120, vitD: 0.75, vitB12: 0.38 }), flags: { wholeFirst: true } },
  },
];
