export interface Ref {
  id: string;
  title: string;
  who: string;
  year: string;
  url: string;
}

const ods = (slug: string, name: string): Ref => ({
  id: `ods-${slug}`,
  title: `${name} — Fact Sheet for Health Professionals`,
  who: 'NIH Office of Dietary Supplements',
  year: 'current',
  url: `https://ods.od.nih.gov/factsheets/${slug}-HealthProfessional/`,
});

export const REFS: Record<string, Ref> = {
  driMacro: { id: 'driMacro', title: 'Dietary Reference Intakes for Energy, Carbohydrate, Fiber, Fat, Fatty Acids, Cholesterol, Protein, and Amino Acids', who: 'Institute of Medicine / National Academies', year: '2005', url: 'https://nap.nationalacademies.org/catalog/10490' },
  driCaD: { id: 'driCaD', title: 'Dietary Reference Intakes for Calcium and Vitamin D', who: 'Institute of Medicine / National Academies', year: '2011', url: 'https://nap.nationalacademies.org/catalog/13050' },
  dri1997: { id: 'dri1997', title: 'Dietary Reference Intakes for Calcium, Phosphorus, Magnesium, Vitamin D, and Fluoride', who: 'Institute of Medicine / National Academies', year: '1997', url: 'https://nap.nationalacademies.org/catalog/5776' },
  dri1998: { id: 'dri1998', title: 'Dietary Reference Intakes for Thiamin, Riboflavin, Niacin, Vitamin B6, Folate, Vitamin B12, Pantothenic Acid, Biotin, and Choline', who: 'Institute of Medicine / National Academies', year: '1998', url: 'https://nap.nationalacademies.org/catalog/6015' },
  dri2000: { id: 'dri2000', title: 'Dietary Reference Intakes for Vitamin C, Vitamin E, Selenium, and Carotenoids', who: 'Institute of Medicine / National Academies', year: '2000', url: 'https://nap.nationalacademies.org/catalog/9810' },
  dri2001: { id: 'dri2001', title: 'Dietary Reference Intakes for Vitamin A, Vitamin K, Arsenic, Boron, Chromium, Copper, Iodine, Iron, Manganese, Molybdenum, Nickel, Silicon, Vanadium, and Zinc', who: 'Institute of Medicine / National Academies', year: '2001', url: 'https://nap.nationalacademies.org/catalog/10026' },
  driWater: { id: 'driWater', title: 'Dietary Reference Intakes for Water, Potassium, Sodium, Chloride, and Sulfate', who: 'Institute of Medicine / National Academies', year: '2005', url: 'https://nap.nationalacademies.org/catalog/10925' },
  driNaK: { id: 'driNaK', title: 'Dietary Reference Intakes for Sodium and Potassium', who: 'National Academies of Sciences, Engineering, and Medicine', year: '2019', url: 'https://nap.nationalacademies.org/catalog/25353' },
  driEnergy: { id: 'driEnergy', title: 'Dietary Reference Intakes for Energy', who: 'National Academies of Sciences, Engineering, and Medicine', year: '2023', url: 'https://nap.nationalacademies.org/catalog/26818' },
  dga: { id: 'dga', title: 'Dietary Guidelines for Americans, 2020–2025', who: 'USDA & HHS', year: '2020', url: 'https://www.dietaryguidelines.gov/' },
  whoSugar: { id: 'whoSugar', title: 'Guideline: Sugars intake for adults and children', who: 'World Health Organization', year: '2015', url: 'https://www.who.int/publications/i/item/9789241549028' },
  icmr: { id: 'icmr', title: 'Nutrient Requirements for Indians — Recommended Dietary Allowances and Estimated Average Requirements', who: 'ICMR – National Institute of Nutrition, India', year: '2020', url: 'https://www.nin.res.in/' },
  efsa: { id: 'efsa', title: 'Dietary Reference Values for the EU — DRV Finder', who: 'European Food Safety Authority', year: 'current', url: 'https://multimedia.efsa.europa.eu/drvs/index.htm' },
  fdc: { id: 'fdc', title: 'FoodData Central (SR Legacy = Standard Reference Release 28)', who: 'USDA Agricultural Research Service', year: '2019–', url: 'https://fdc.nal.usda.gov/' },
  andVeg: { id: 'andVeg', title: 'Position of the Academy of Nutrition and Dietetics: Vegetarian Diets (J Acad Nutr Diet 116:1970–1980)', who: 'Melina V, Craig W, Levin S', year: '2016', url: 'https://doi.org/10.1016/j.jand.2016.09.025' },
  veganB12: { id: 'veganB12', title: 'Vitamin B12 — what every vegan should know', who: 'The Vegan Society', year: 'current', url: 'https://www.vegansociety.com/resources/nutrition-and-health/nutrients/vitamin-b12' },
  issnProtein: { id: 'issnProtein', title: 'ISSN Position Stand: protein and exercise (J Int Soc Sports Nutr 14:20)', who: 'Jäger R et al.', year: '2017', url: 'https://doi.org/10.1186/s12970-017-0177-8' },
  issnCreatine: { id: 'issnCreatine', title: 'ISSN exercise & sports nutrition review update: research & recommendations — creatine (J Int Soc Sports Nutr 14:18)', who: 'Kreider RB et al.', year: '2017', url: 'https://doi.org/10.1186/s12970-017-0173-z' },
  ironAlt: { id: 'ironAlt', title: 'Iron absorption from supplements is greater with alternate day than with consecutive day dosing (Lancet Haematol 4:e524)', who: 'Stoffel NU et al.', year: '2017', url: 'https://doi.org/10.1016/S2352-3026(17)30182-5' },
  mifflin: { id: 'mifflin', title: 'A new predictive equation for resting energy expenditure in healthy individuals (Am J Clin Nutr 51:241–247)', who: 'Mifflin MD, St Jeor ST et al.', year: '1990', url: 'https://doi.org/10.1093/ajcn/51.2.241' },
  fdaBiotin: { id: 'fdaBiotin', title: 'Biotin (Vitamin B7): Safety Communication — may interfere with lab tests', who: 'U.S. Food & Drug Administration', year: '2019', url: 'https://www.fda.gov/medical-devices/safety-communications' },
  // movement, sleep, breath
  whoPA: { id: 'whoPA', title: 'WHO guidelines on physical activity and sedentary behaviour', who: 'World Health Organization', year: '2020', url: 'https://www.who.int/publications/i/item/9789240015128' },
  compendium: { id: 'compendium', title: '2011 Compendium of Physical Activities (Med Sci Sports Exerc 43:1575–1581)', who: 'Ainsworth BE et al.', year: '2011', url: 'https://doi.org/10.1249/MSS.0b013e31821ece12' },
  hict: { id: 'hict', title: 'High-intensity circuit training using body weight: maximum results with minimal investment (ACSM Health Fit J 17:8–13)', who: 'Klika B, Jordan C', year: '2013', url: 'https://doi.org/10.1249/FIT.0b013e31828cb1e8' },
  sleepAdult: { id: 'sleepAdult', title: 'Recommended amount of sleep for a healthy adult (J Clin Sleep Med 11:591–592)', who: 'Watson NF et al. — AASM & SRS', year: '2015', url: 'https://doi.org/10.5664/jcsm.4758' },
  sleepKids: { id: 'sleepKids', title: 'Recommended amount of sleep for pediatric populations (J Clin Sleep Med 12:785–786)', who: 'Paruthi S et al. — AASM', year: '2016', url: 'https://doi.org/10.5664/jcsm.5866' },
  sigh: { id: 'sigh', title: 'Brief structured respiration practices enhance mood and reduce physiological arousal (Cell Rep Med 4:100895)', who: 'Balban MY et al.', year: '2023', url: 'https://doi.org/10.1016/j.xcrm.2022.100895' },
  caffeine: { id: 'caffeine', title: 'Scientific Opinion on the safety of caffeine (EFSA Journal 13:4102)', who: 'EFSA NDA Panel', year: '2015', url: 'https://doi.org/10.2903/j.efsa.2015.4102' },
  fluent: { id: 'fluent', title: 'Fluent Emoji (3D) — food pictures, MIT licence', who: 'Microsoft', year: '2021', url: 'https://github.com/microsoft/fluentui-emoji' },

  vitA: ods('VitaminA', 'Vitamin A and Carotenoids'),
  vitC: ods('VitaminC', 'Vitamin C'),
  vitD: ods('VitaminD', 'Vitamin D'),
  vitE: ods('VitaminE', 'Vitamin E'),
  vitK: ods('VitaminK', 'Vitamin K'),
  thiamin: ods('Thiamin', 'Thiamin'),
  riboflavin: ods('Riboflavin', 'Riboflavin'),
  niacin: ods('Niacin', 'Niacin'),
  pantothenic: ods('PantothenicAcid', 'Pantothenic Acid'),
  vitB6: ods('VitaminB6', 'Vitamin B6'),
  biotin: ods('Biotin', 'Biotin'),
  folate: ods('Folate', 'Folate'),
  vitB12: ods('VitaminB12', 'Vitamin B12'),
  choline: ods('Choline', 'Choline'),
  calcium: ods('Calcium', 'Calcium'),
  phosphorus: ods('Phosphorus', 'Phosphorus'),
  magnesium: ods('Magnesium', 'Magnesium'),
  potassium: ods('Potassium', 'Potassium'),
  iron: ods('Iron', 'Iron'),
  zinc: ods('Zinc', 'Zinc'),
  copper: ods('Copper', 'Copper'),
  manganese: ods('Manganese', 'Manganese'),
  selenium: ods('Selenium', 'Selenium'),
  iodine: ods('Iodine', 'Iodine'),
  chromium: ods('Chromium', 'Chromium'),
  molybdenum: ods('Molybdenum', 'Molybdenum'),
  fluoride: ods('Fluoride', 'Fluoride'),
  omega3: ods('Omega3FattyAcids', 'Omega-3 Fatty Acids'),
};
