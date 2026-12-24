// Builds src/data/foods.generated.ts from the USDA National Nutrient Database for Standard Reference,
// Release 28 (public domain), via the `fda-nutrient-database` npm package, and copies the food pictures
// (Microsoft Fluent Emoji 3D, MIT licence) into public/food/.
//
//   npm run data:foods
//
// Every food keeps its USDA NDB number so any value can be cross-checked on FoodData Central (SR Legacy).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const abbrevPath = join(dirname(require.resolve('fda-nutrient-database/package.json')), 'data', 'ABBREV.txt');
const emojiDir = join(dirname(require.resolve('@lobehub/fluent-emoji-3d/package.json')), 'assets');

// SR28 ABBREV.txt column order (sr28_doc.pdf p.44)
const COLS = ['ndb', 'desc', 'water', 'energy', 'protein', 'fat', 'ash', 'carbs', 'fiber', 'sugar', 'calcium', 'iron', 'magnesium', 'phosphorus', 'potassium', 'sodium', 'zinc', 'copper', 'manganese', 'selenium', 'vitC', 'thiamin', 'riboflavin', 'niacin', 'pantothenic', 'vitB6', 'folateTotal', 'folicAcid', 'foodFolate', 'folate', 'choline', 'vitB12', 'vitAIU', 'vitA', 'retinol', 'aCarotene', 'bCarotene', 'bCrypto', 'lycopene', 'lutein', 'vitE', 'vitD', 'vitDIU', 'vitK', 'satFat', 'monoFat', 'polyFat', 'cholesterol', 'gw1', 'gw1d', 'gw2', 'gw2d', 'refuse'];
const KEEP = ['energy', 'protein', 'carbs', 'fiber', 'sugar', 'fat', 'satFat', 'monoFat', 'polyFat', 'water', 'calcium', 'iron', 'magnesium', 'phosphorus', 'potassium', 'sodium', 'zinc', 'copper', 'manganese', 'selenium', 'vitC', 'thiamin', 'riboflavin', 'niacin', 'pantothenic', 'vitB6', 'folate', 'choline', 'vitB12', 'vitA', 'vitE', 'vitD', 'vitK'];

/**
 * group, id, display name, NDB, picture, serving [label, grams], vegan?, extras
 * picture: an emoji code point (Fluent 3D file) optionally with a CSS filter, or a procedural bowl spec.
 */
const FOODS = [
  // grains
  ['grains', 'rice-white', 'White rice, cooked', '20445', { e: '1f35a' }, ['1 cup', 158], true],
  ['grains', 'rice-brown', 'Brown rice, cooked', '20037', { e: '1f35a', f: 'sepia(.55) saturate(1.4) hue-rotate(-8deg)' }, ['1 cup', 195], true],
  ['grains', 'roti', 'Whole-wheat roti (atta)', '20080', { e: '1fad3' }, ['1 roti (30 g flour)', 30], true, { note: 'Values are for the whole-wheat flour (atta) used to make one roti.' }],
  ['grains', 'bread-ww', 'Whole-wheat bread', '18075', { e: '1f35e' }, ['1 slice', 32], true],
  ['grains', 'oats', 'Rolled oats, dry', '08120', { e: '1f963' }, ['½ cup (40 g)', 40], true],
  ['grains', 'quinoa', 'Quinoa, cooked', '20137', { b: ['#f1e3c4', '#d9c19a', 'grain'] }, ['1 cup', 185], true],
  ['grains', 'millet', 'Millet (bajra), cooked', '20032', { b: ['#f3d98b', '#d9b65a', 'grain'] }, ['1 cup', 174], true],
  ['grains', 'amaranth', 'Amaranth grain, cooked', '20002', { b: ['#efd6a2', '#caa86a', 'grain'] }, ['1 cup', 246], true],
  ['grains', 'barley', 'Pearl barley, cooked', '20006', { b: ['#eadbbf', '#c9b38d', 'bean'] }, ['1 cup', 157], true],
  ['grains', 'buckwheat', 'Buckwheat groats, cooked', '20010', { b: ['#b88a5a', '#8a5f37', 'seed'] }, ['1 cup', 168], true],
  ['grains', 'corn', 'Sweet corn, cooked', '11168', { e: '1f33d' }, ['1 ear', 100], true],
  ['grains', 'pasta-ww', 'Whole-wheat pasta, cooked', '20125', { e: '1f35d' }, ['1 cup', 140], true],
  // legumes & soy
  ['legumes', 'lentils', 'Lentils (dal), cooked', '16070', { b: ['#e8a25a', '#c8742f', 'disc'] }, ['1 cup', 198], true],
  ['legumes', 'toor-dal', 'Pigeon peas (toor dal), cooked', '16102', { b: ['#f2c14e', '#d69a26', 'disc'] }, ['1 cup', 168], true],
  ['legumes', 'mung', 'Mung beans, cooked', '16081', { b: ['#8fbf5a', '#5f8f36', 'bean'] }, ['1 cup', 202], true],
  ['legumes', 'mung-sprouts', 'Mung bean sprouts, raw', '11043', { b: ['#eef2d8', '#b9cf7a', 'sprout'] }, ['1 cup', 104], true],
  ['legumes', 'urad', 'Black gram (urad), cooked', '16084', { b: ['#3b3533', '#e9e2d6', 'bean'] }, ['1 cup', 180], true],
  ['legumes', 'chickpeas', 'Chickpeas (chana), cooked', '16057', { e: '1f9c6' }, ['1 cup', 164], true],
  ['legumes', 'rajma', 'Kidney beans (rajma), cooked', '16028', { e: '1fad8' }, ['1 cup', 177], true],
  ['legumes', 'black-beans', 'Black beans, cooked', '16015', { b: ['#2d2730', '#5a4c60', 'bean'] }, ['1 cup', 172], true],
  ['legumes', 'green-peas', 'Green peas, cooked', '11305', { e: '1fadb' }, ['1 cup', 160], true],
  ['legumes', 'soybeans', 'Soybeans, cooked', '16109', { b: ['#e9d79a', '#c9b060', 'sphere'] }, ['1 cup', 172], true, { ala: 0.6 }],
  ['legumes', 'edamame', 'Edamame, cooked', '11212', { e: '1fadb', f: 'saturate(1.3) brightness(1.05)' }, ['1 cup', 155], true, { ala: 0.36 }],
  ['legumes', 'tofu', 'Tofu, firm (calcium-set)', '16126', { b: ['#fbf7ec', '#e6dcc6', 'cube'] }, ['½ cup', 126], true, { ala: 0.4 }],
  ['legumes', 'tempeh', 'Tempeh', '16114', { b: ['#d7b98a', '#9c7a4c', 'cube'] }, ['1 cup', 166], true],
  ['legumes', 'hummus', 'Hummus', '16137', { b: ['#efd8a8', '#c99f5e', 'puree'] }, ['¼ cup', 62], true],
  ['legumes', 'peanuts', 'Peanuts, dry-roasted', '16390', { e: '1f95c' }, ['¼ cup', 37], true],
  ['legumes', 'peanut-butter', 'Peanut butter', '16398', { e: '1f95c', f: 'saturate(.8) brightness(.95)' }, ['2 tbsp', 32], true],
  ['legumes', 'soy-milk', 'Soy milk, fortified', '16222', { e: '1f95b', f: 'sepia(.35) saturate(1.2)' }, ['1 cup', 243], true],
  // dairy
  ['dairy', 'milk', 'Milk, whole', '01077', { e: '1f95b' }, ['1 cup', 244], false, { iodine: 34 }],
  ['dairy', 'milk-lowfat', 'Milk, low-fat (1%)', '01082', { e: '1f95b', f: 'brightness(1.04)' }, ['1 cup', 244], false, { iodine: 34 }],
  ['dairy', 'curd', 'Curd / plain yogurt (whole milk)', '01116', { b: ['#fbfaf5', '#e8e4d8', 'puree'] }, ['1 cup', 245], false, { iodine: 34 }],
  ['dairy', 'greek-yogurt', 'Greek yogurt, plain', '01287', { b: ['#ffffff', '#ecebe6', 'puree'] }, ['¾ cup', 170], false, { iodine: 51 }],
  ['dairy', 'paneer', 'Paneer (fresh cheese)', '01228', { b: ['#fff8e8', '#efe1c2', 'cube'] }, ['100 g', 100], false, { note: 'USDA has no paneer entry; this uses queso fresco, a very similar fresh, unaged cheese.' }],
  ['dairy', 'cheddar', 'Cheddar cheese', '01009', { e: '1f9c0' }, ['1 oz (28 g)', 28], false, { iodine: 50 }],
  ['dairy', 'cottage', 'Cottage cheese, 2%', '01015', { b: ['#fffdf6', '#ede6d3', 'sphere'] }, ['½ cup', 113], false],
  ['dairy', 'ghee', 'Ghee (clarified butter)', '01003', { e: '1f9c8' }, ['1 tbsp', 13], false],
  ['dairy', 'kefir', 'Kefir, plain low-fat', '01289', { e: '1f95b', f: 'brightness(1.06) saturate(.8)' }, ['1 cup', 243], false],
  // nuts & seeds
  ['nuts', 'almonds', 'Almonds', '12061', { b: ['#c98c5a', '#8f5a33', 'almond'] }, ['¼ cup (24 nuts)', 34], true],
  ['nuts', 'walnuts', 'Walnuts', '12155', { e: '1f330', f: 'sepia(.4) brightness(1.15)' }, ['¼ cup', 30], true, { ala: 9.08 }],
  ['nuts', 'cashews', 'Cashews', '12087', { b: ['#f2dcb0', '#d1b07a', 'crescent'] }, ['¼ cup', 34], true],
  ['nuts', 'pistachios', 'Pistachios', '12151', { b: ['#a9c46a', '#d8c08c', 'almond'] }, ['¼ cup', 31], true],
  ['nuts', 'brazil-nuts', 'Brazil nuts', '12078', { b: ['#e9dcc2', '#7a4f2e', 'almond'] }, ['1 nut', 5], true],
  ['nuts', 'chia', 'Chia seeds', '12006', { b: ['#6d6a68', '#d6d1c8', 'seed'] }, ['1 tbsp', 12], true, { ala: 17.83 }],
  ['nuts', 'flax', 'Flaxseed, ground', '12220', { b: ['#a8703f', '#6e4524', 'seed'] }, ['1 tbsp', 7], true, { ala: 22.81 }],
  ['nuts', 'pumpkin-seeds', 'Pumpkin seeds (pepitas)', '12014', { b: ['#7f9f4e', '#4d6b2d', 'almond'] }, ['¼ cup', 32], true, { ala: 0.12 }],
  ['nuts', 'sunflower', 'Sunflower seeds', '12036', { e: '1f33b' }, ['¼ cup', 35], true],
  ['nuts', 'sesame', 'Sesame seeds (til)', '12023', { b: ['#f2e6c8', '#cdb88a', 'seed'] }, ['1 tbsp', 9], true],
  ['nuts', 'tahini', 'Tahini', '12698', { b: ['#d9b77f', '#a9824c', 'puree'] }, ['1 tbsp', 15], true],
  ['nuts', 'hemp', 'Hemp seeds, hulled', '12012', { b: ['#d4d3a6', '#8e9a62', 'seed'] }, ['3 tbsp', 30], true, { ala: 8.68 }],
  ['nuts', 'coconut', 'Coconut, fresh', '12104', { e: '1f965' }, ['½ cup shredded', 40], true],
  // vegetables
  ['veg', 'spinach', 'Spinach (palak), raw', '11457', { e: '1f96c' }, ['1 cup', 30], true],
  ['veg', 'spinach-cooked', 'Spinach, cooked', '11458', { e: '1f96c', f: 'saturate(1.2) brightness(.85)' }, ['½ cup', 90], true],
  ['veg', 'kale', 'Kale, raw', '11233', { e: '1f96c', f: 'hue-rotate(18deg) saturate(1.3) brightness(.85)' }, ['1 cup', 21], true],
  ['veg', 'amaranth-leaves', 'Amaranth leaves (chaulai), cooked', '11004', { e: '1f96c', f: 'hue-rotate(-28deg) saturate(1.4)' }, ['1 cup', 132], true],
  ['veg', 'moringa', 'Moringa (drumstick) leaves', '11222', { b: ['#6fa63a', '#3e7a24', 'leaf'] }, ['1 cup', 21], true],
  ['veg', 'bok-choy', 'Bok choy (pak choi)', '11116', { e: '1f96c', f: 'hue-rotate(-8deg) brightness(1.12)' }, ['1 cup', 70], true],
  ['veg', 'broccoli', 'Broccoli', '11090', { e: '1f966' }, ['1 cup', 91], true],
  ['veg', 'carrot', 'Carrot', '11124', { e: '1f955' }, ['1 medium', 61], true],
  ['veg', 'sweet-potato', 'Sweet potato, baked', '11508', { e: '1f360' }, ['1 medium', 114], true],
  ['veg', 'potato', 'Potato, baked with skin', '11674', { e: '1f954' }, ['1 medium', 173], true],
  ['veg', 'tomato', 'Tomato', '11529', { e: '1f345' }, ['1 medium', 123], true],
  ['veg', 'bell-pepper', 'Red bell pepper', '11821', { e: '1fad1', f: 'hue-rotate(-95deg) saturate(1.3)' }, ['1 medium', 119], true],
  ['veg', 'cauliflower', 'Cauliflower', '11135', { e: '1f966', f: 'saturate(0) brightness(1.55) sepia(.15)' }, ['1 cup', 107], true],
  ['veg', 'cabbage', 'Cabbage', '11109', { e: '1f96c', f: 'saturate(.5) brightness(1.3)' }, ['1 cup', 89], true],
  ['veg', 'okra', 'Okra (bhindi)', '11278', { b: ['#7bb04b', '#4b7d2b', 'pod'] }, ['1 cup', 100], true],
  ['veg', 'eggplant', 'Eggplant (baingan)', '11209', { e: '1f346' }, ['1 cup', 82], true],
  ['veg', 'mushrooms-uv', 'Mushrooms, UV-exposed', '11936', { b: ['#c9a27e', '#8a6446', 'mushroom'] }, ['1 cup', 87], true, { note: 'Only mushrooms exposed to UV light (check the pack) are a meaningful vitamin D source.' }],
  ['veg', 'mushrooms', 'Mushrooms, white', '11260', { b: ['#f3ece2', '#cdbfae', 'mushroom'] }, ['1 cup', 70], true],
  ['veg', 'beetroot', 'Beetroot', '11080', { b: ['#9b1f4a', '#5e0f2c', 'sphere'] }, ['1 cup', 136], true],
  ['veg', 'pumpkin', 'Pumpkin', '11422', { b: ['#f39a33', '#d66d12', 'cube'] }, ['1 cup', 116], true],
  ['veg', 'green-beans', 'Green beans', '11052', { b: ['#6fae46', '#3f7a26', 'pod'] }, ['1 cup', 100], true],
  ['veg', 'bitter-gourd', 'Bitter gourd (karela)', '11024', { e: '1f952', f: 'saturate(1.4) hue-rotate(10deg)' }, ['1 cup', 93], true],
  ['veg', 'cucumber', 'Cucumber', '11205', { e: '1f952' }, ['1 cup', 104], true],
  ['veg', 'onion', 'Onion', '11282', { e: '1f9c5' }, ['1 medium', 110], true],
  ['veg', 'garlic', 'Garlic', '11215', { e: '1f9c4' }, ['3 cloves', 9], true],
  ['veg', 'ginger', 'Ginger root', '11216', { e: '1fada' }, ['1 tbsp', 6], true],
  ['veg', 'brussels', 'Brussels sprouts', '11098', { b: ['#8fbf4d', '#557f2a', 'sphere'] }, ['1 cup', 88], true],
  ['veg', 'nori', 'Nori seaweed (laver)', '11446', { b: ['#2f4a2c', '#1b2a1a', 'sheet'] }, ['1 sheet', 3], true, { note: 'Seaweeds can be rich in iodine but amounts vary hugely; USDA SR28 does not list iodine.' }],
  ['veg', 'spirulina', 'Spirulina, dried', '11667', { b: ['#1f6b5a', '#0f3b33', 'powder'] }, ['1 tbsp', 7], true, { note: 'The B12 in spirulina is mostly an inactive analogue — not a reliable B12 source.' }],
  // fruit
  ['fruit', 'banana', 'Banana', '09040', { e: '1f34c' }, ['1 medium', 118], true],
  ['fruit', 'apple', 'Apple', '09003', { e: '1f34e' }, ['1 medium', 182], true],
  ['fruit', 'orange', 'Orange', '09200', { e: '1f34a' }, ['1 medium', 131], true],
  ['fruit', 'mango', 'Mango', '09176', { e: '1f96d' }, ['1 cup', 165], true],
  ['fruit', 'guava', 'Guava', '09139', { e: '1f350', f: 'hue-rotate(-12deg) saturate(1.2)' }, ['1 fruit', 55], true],
  ['fruit', 'papaya', 'Papaya', '09226', { e: '1f348', f: 'hue-rotate(-70deg) saturate(1.6)' }, ['1 cup', 145], true],
  ['fruit', 'kiwi', 'Kiwi', '09148', { e: '1f95d' }, ['1 fruit', 69], true],
  ['fruit', 'strawberries', 'Strawberries', '09316', { e: '1f353' }, ['1 cup', 152], true],
  ['fruit', 'blueberries', 'Blueberries', '09050', { e: '1fad0' }, ['1 cup', 148], true],
  ['fruit', 'pomegranate', 'Pomegranate', '09286', { b: ['#d11f3f', '#8c0f25', 'sphere'] }, ['½ cup arils', 87], true],
  ['fruit', 'grapes', 'Grapes', '09132', { e: '1f347' }, ['1 cup', 151], true],
  ['fruit', 'dates', 'Dates (Medjool)', '09421', { b: ['#7a3e1d', '#4a2210', 'almond'] }, ['2 dates', 48], true],
  ['fruit', 'figs', 'Figs, dried', '09094', { b: ['#8a5a3c', '#5c3524', 'sphere'] }, ['3 figs', 25], true],
  ['fruit', 'raisins', 'Raisins', '09298', { b: ['#5b2c3f', '#3a1627', 'seed'] }, ['¼ cup', 36], true],
  ['fruit', 'avocado', 'Avocado', '09037', { e: '1f951' }, ['½ fruit', 100], true],
  ['fruit', 'lemon', 'Lemon', '09150', { e: '1f34b' }, ['1 fruit', 58], true],
  ['fruit', 'watermelon', 'Watermelon', '09326', { e: '1f349' }, ['1 cup', 152], true],
  ['fruit', 'pineapple', 'Pineapple', '09266', { e: '1f34d' }, ['1 cup', 165], true],
  ['fruit', 'jackfruit', 'Jackfruit', '09144', { e: '1f348', f: 'hue-rotate(-25deg) saturate(1.3)' }, ['1 cup', 165], true],
  ['fruit', 'pear', 'Pear', '09252', { e: '1f350' }, ['1 medium', 178], true],
  // oils, sweeteners & extras
  ['extras', 'olive-oil', 'Olive oil', '04053', { e: '1fad2' }, ['1 tbsp', 13.5], true, { ala: 0.76 }],
  ['extras', 'mustard-oil', 'Mustard oil', '04583', { e: '1fad2', f: 'hue-rotate(-40deg) saturate(1.6) brightness(1.1)' }, ['1 tbsp', 14], true, { ala: 5.9 }],
  ['extras', 'canola-oil', 'Canola (rapeseed) oil', '04582', { e: '1fad2', f: 'hue-rotate(-20deg) brightness(1.15)' }, ['1 tbsp', 14], true, { ala: 9.14 }],
  ['extras', 'dark-chocolate', 'Dark chocolate 70–85%', '19904', { e: '1f36b' }, ['1 oz (28 g)', 28], true],
  ['extras', 'cocoa', 'Cocoa powder, unsweetened', '19165', { b: ['#6b3f2a', '#43251a', 'powder'] }, ['1 tbsp', 5], true],
  ['extras', 'molasses', 'Molasses', '19304', { e: '1f36f', f: 'brightness(.6) saturate(1.3)' }, ['1 tbsp', 20], true],
  ['extras', 'honey', 'Honey', '19296', { e: '1f36f' }, ['1 tbsp', 21], false],
  ['extras', 'turmeric', 'Turmeric, ground', '02043', { b: ['#f2a900', '#c97f00', 'powder'] }, ['1 tsp', 3], true],
  ['extras', 'salt-iodized', 'Salt, iodized', '02047', { e: '1f9c2' }, ['¼ tsp (1.5 g)', 1.5], true, { iodine: 5000, note: 'Iodine is not in USDA SR28; ~50 µg/g reflects iodized salt sold in the US (NIH ODS). India’s standard is ≥15 µg/g at retail. Check your pack.' }],
];

const rows = new Map();
for (const line of readFileSync(abbrevPath, 'latin1').split(/\r?\n/)) {
  if (!line.trim()) continue;
  const f = line.split('^').map((x) => x.replace(/^~|~$/g, ''));
  rows.set(f[0], f);
}

const outFoods = [];
const copied = new Set();
mkdirSync(join(root, 'public', 'food'), { recursive: true });
for (const [group, id, name, ndb, pic, serving, vegan, extra = {}] of FOODS) {
  const r = rows.get(ndb);
  if (!r) throw new Error(`NDB ${ndb} (${id}) not found`);
  const n = {};
  for (const k of KEEP) {
    const raw = r[COLS.indexOf(k)];
    if (raw === '' || raw === undefined) continue;
    let v = Number(raw);
    if (k === 'copper') v = v * 1000; // mg -> µg to match the DRI unit
    n[k] = Math.round(v * 1000) / 1000;
  }
  if (extra.ala !== undefined) n.ala = extra.ala;
  if (extra.iodine !== undefined) n.iodine = extra.iodine;
  if (pic.e) {
    const file = `${pic.e}.webp`;
    if (!existsSync(join(emojiDir, file))) throw new Error(`emoji ${file} missing for ${id}`);
    if (!copied.has(file)) copyFileSync(join(emojiDir, file), join(root, 'public', 'food', file));
    copied.add(file);
  }
  outFoods.push({
    id, name, group, ndb, usda: r[1], vegan,
    serving: { label: serving[0], g: serving[1] },
    pic: pic.e ? { img: `food/${pic.e}.webp`, filter: pic.f } : { bowl: pic.b },
    note: extra.note,
    approx: [extra.ala !== undefined ? 'ala' : null, extra.iodine !== undefined ? 'iodine' : null].filter(Boolean),
    n,
  });
}

// UI pictures used elsewhere in the site
for (const code of ['1f4aa', '1f957', '1f9d8', '1f6cc', '1f4a7', '1f319', '1f3c3', '1f525', '1f331', '1f338', '1f33f', '1f9e0', '1fac1', '2764-fe0f', '1f34e', '1f966', '1f955', '1f951', '1fad8', '1f95b', '1f9c0', '1f3f7-fe0f', '1f36a', '1f6d1', '26a0-fe0f', '2705', '1f6d2', '1f50d', '1f31e', '1f9b5', '1f3cb-fe0f', '1f48a', '1f91d', '1f939', '1f64f', '1f6b6']) {
  const file = `${code}.webp`;
  if (existsSync(join(emojiDir, file)) && !copied.has(file)) {
    copyFileSync(join(emojiDir, file), join(root, 'public', 'food', file));
    copied.add(file);
  }
}

const header = `// GENERATED by scripts/build-foods.mjs — do not edit by hand.
// Source: USDA National Nutrient Database for Standard Reference, Release 28 (2015, public domain).
// Values are per 100 g edible portion. Copper is in µg. ALA and iodine are added by hand where noted (approx).
`;
writeFileSync(
  join(root, 'src', 'data', 'foods.generated.ts'),
  `${header}import type { Food } from './foodTypes';\n\nexport const FOODS: Food[] = ${JSON.stringify(outFoods, null, 1)};\n`,
);
console.log(`wrote ${outFoods.length} foods, copied ${copied.size} pictures`);
