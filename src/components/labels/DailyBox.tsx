import { useState } from 'react';
import { ACTIVITY, NUT_BY_ID, target, type Profile } from '../../data/nutrients';
import { amounts, type Analysis, type LabelInput, type Level } from '../../lib/label';
import { num, todayKey } from '../../lib/format';
import { useSettings } from '../../state/settings';
import { ProfileBar } from '../ProfileBar';
import { Icon } from '../Icon';
import { Seg } from '../ui';
import { Info } from './Info';

type Kind = 'max' | 'least' | 'about';
interface Tile {
  id: string;
  label: string;
  unit: string;
  value: number;
  kind: Kind;
  hook: string;
  /** Link to the nutrient's own page. */
  nut?: string;
  /** Share of the daily amount the portion on the label uses. */
  share?: number;
  level?: Level | 'pos';
  big?: boolean;
}

const KIND: Record<Kind, string> = { max: 'max', least: 'at least', about: 'about' };
const SCALE = { day: 1, meal: 0.3, snack: 0.1 } as const;
type Scale = keyof typeof SCALE;

const MICRO_IDS: [string, string][] = [
  ['calcium', '≈ {n} glasses of milk or fortified soy milk'],
  ['iron', 'Vegetarian target: 1.8 × the RDA'],
  ['vitB12', 'On a veg diet: dairy, fortified foods or a supplement'],
  ['vitD', 'Sun + fortified foods; hard from food alone'],
  ['folate', 'Dal, chana, rajma and greens'],
  ['vitC', 'One guava or an orange and a half'],
  ['vitA', 'Orange and dark-green veg (beta-carotene)'],
  ['potassium', 'Fruit, veg and dal — it offsets sodium'],
  ['magnesium', 'Nuts, seeds and whole grains'],
  ['zinc', 'Seeds, pulses, dairy and whole grains'],
  ['iodine', 'Mostly from iodised salt and dairy'],
];
const MICRO_LABEL: Record<string, string> = { calcium: 'Calcium', iron: 'Iron', vitB12: 'B12', vitD: 'Vit D', folate: 'Folate', vitC: 'Vit C', vitA: 'Vit A', potassium: 'Potassium', magnesium: 'Magnesium', zinc: 'Zinc', iodine: 'Iodine' };
const LABEL_MICRO: Record<string, 'calcium' | 'iron' | 'vitD' | 'vitB12'> = { calcium: 'calcium', iron: 'iron', vitD: 'vitD', vitB12: 'vitB12' };

function profileLine(p: Profile, kcalPersonal: boolean) {
  return [p.sex === 'male' ? 'Male' : 'Female', `${p.age} y`, p.weight ? `${Math.round(p.weight)} kg` : null, p.height ? `${Math.round(p.height)} cm` : null, kcalPersonal ? ACTIVITY[p.activity].label.split(' (')[0] : null, p.diet === 'vegan' ? 'Vegan' : 'Vegetarian'].filter(Boolean).join(' · ');
}

const dayOfYear = () => {
  const d = new Date(todayKey());
  return Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
};

/** The big box: your daily numbers, scaled to a meal or a snack, with the label's portion drawn into each. */
export function DailyBox({ a, input }: { a: Analysis; input: LabelInput }) {
  const p = useSettings().profile;
  const [scale, setScale] = useState<Scale>('day');
  const [edit, setEdit] = useState(false);
  const b = a.b;
  const k = SCALE[scale];
  const row = a.byKey;
  const showBars = a.ready || a.rows.length > 0;

  const water = target(NUT_BY_ID.water, p).value ?? 2.7;
  const carbs = Math.round((b.kcal * 0.5) / 4);
  const transMax = Math.round(((b.kcal * 0.01) / 9) * 10) / 10;
  const carbPortion = amounts(input, 'carbs').portion;
  const transPortion = amounts(input, 'transFat').portion;

  const macros: Tile[] = [
    { id: 'energy', label: 'Energy', unit: 'kcal', value: b.kcal, kind: 'about', hook: `A snack ≈ ${Math.round(b.kcal * 0.1)} kcal, a meal ≈ ${Math.round(b.kcal * 0.3)}`, share: row.energy?.share.portion, big: true },
    { id: 'protein', label: 'Protein', unit: 'g', value: b.protein, kind: 'least', hook: `≈ ${Math.round(b.protein / 3)} g at each meal`, nut: 'protein', share: row.protein?.share.portion, level: 'pos', big: true },
    { id: 'sugar', label: 'Added sugar', unit: 'g', value: b.sugarMax, kind: 'max', hook: `= ${num(b.sugarMax / 4)} teaspoons · ideally ≤ ${b.sugarIdeal} g`, share: row.sugar?.judged ? row.sugar.share.portion : undefined, level: row.sugar?.lens.portion, big: true },
    { id: 'satFat', label: 'Saturated fat', unit: 'g', value: b.satFat, kind: 'max', hook: 'On a label: over 5 g per 100 g is high', share: row.satFat?.share.portion, level: row.satFat?.lens.portion, big: true },
    { id: 'sodium', label: 'Sodium', unit: 'mg', value: b.sodium, kind: 'max', hook: '= 5 g salt — about one level teaspoon', nut: 'sodium', share: row.sodium?.share.portion, level: row.sodium?.lens.portion, big: true },
    { id: 'fiber', label: 'Fibre', unit: 'g', value: b.fiber, kind: 'least', hook: 'On a label: 3 g per 100 g is a source, 6 g is high', nut: 'fiber', share: row.fiber?.share.portion, level: 'pos' },
    { id: 'carbs', label: 'Carbs', unit: 'g', value: carbs, kind: 'about', hook: 'About half your energy — mostly whole grains', nut: 'carbs', share: carbPortion !== null ? carbPortion / carbs : undefined },
    { id: 'fat', label: 'Total fat', unit: 'g', value: b.fat, kind: 'max', hook: '≤ 30% of energy — the type matters most', nut: 'fat', share: row.fat?.share.portion },
    { id: 'transFat', label: 'Trans fat', unit: 'g', value: transMax, kind: 'max', hook: 'Aim for 0 — skip “hydrogenated” and vanaspati', share: transPortion ? transPortion / transMax : undefined, level: transPortion ? 'high' : undefined },
    { id: 'water', label: 'Water', unit: 'L', value: water, kind: 'about', hook: 'All fluids count, and water in food', nut: 'water' },
  ];

  const micros: Tile[] = MICRO_IDS.map(([id, hook]) => {
    const n = NUT_BY_ID[id];
    const value = target(n, p).value ?? 0;
    const lm = LABEL_MICRO[id];
    const m = lm ? a.micros.find((x) => x.key === lm) : undefined;
    return { id, label: MICRO_LABEL[id] ?? n.short, unit: n.unit, value, kind: 'least' as Kind, hook: hook.replace('{n}', num(value / 300, 0)), nut: id, share: m?.share, level: 'pos' as const };
  });

  const all = [...macros, ...micros];
  const todays = all[dayOfYear() % all.length].id;

  const tile = (t: Tile) => {
    const shown = t.value * k;
    const sh = t.share !== undefined ? t.share / k : undefined;
    const lv = t.level === 'pos' ? (sh !== undefined && sh >= 0.1 ? 'pos' : 'none') : t.level ?? 'none';
    return (
      <div key={t.id} className={`db-tile k-${t.kind} ${t.big ? 'big' : ''} ${t.id === todays ? 'today' : ''}`}>
        {t.id === todays && <span className="db-today">Number of the day</span>}
        <div className="db-tile-h">
          <span className="db-name">{t.label}</span>
          <Info title={`${t.label}: ${num(t.value)} ${t.unit} a day`}>
            <p>
              <b>{KIND[t.kind][0].toUpperCase() + KIND[t.kind].slice(1)}</b> {num(t.value)} {t.unit} a day for you — {num(t.value * 0.3)} {t.unit} a meal, {num(t.value * 0.1)} {t.unit} a snack.
            </p>
            <p>{t.hook}.</p>
            {t.nut && (
              <p>
                <a href={`#n-${t.nut}`}>More about {t.label.toLowerCase()} →</a>
              </p>
            )}
          </Info>
        </div>
        <div className="db-val">
          <span className="db-kind">{KIND[t.kind]}</span>
          <b className="num">{num(shown, shown < 10 && t.unit !== 'kcal' ? 1 : 0)}</b>
          <small>{t.unit}</small>
        </div>
        {t.id === todays && <p className="db-hook">{t.hook}</p>}
        {showBars && sh !== undefined && sh > 0 && (
          <div className={`db-bar lv-${lv}`} title={`This portion: ${Math.round(sh * 100)}% of ${scale === 'day' ? 'your day' : `a ${scale}`}`}>
            <i style={{ width: `${Math.min(100, sh * 100)}%` }} />
            <span>
              {Math.round(sh * 100)}%{sh > 1 ? ' !' : ''}
            </span>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="db card" aria-labelledby="db-h">
      <div className="db-head">
        <div>
          <h2 id="db-h" className="h3">
            Your {scale === 'day' ? 'day' : scale}, in numbers
          </h2>
          <p className="db-who">
            {profileLine(p, b.personal)}
            {!b.personal && <span className="db-ref"> · 2,000 kcal reference</span>}
            <button type="button" className="chip small" aria-expanded={edit} onClick={() => setEdit((e) => !e)}>
              <Icon name="edit" size={12} /> {edit ? 'Done' : 'Edit'}
            </button>
          </p>
        </div>
        <div className="db-scale">
          <Seg
            small
            label="Show amounts for"
            value={scale}
            onChange={setScale}
            options={[
              { value: 'day', label: 'Day' },
              { value: 'meal', label: 'Meal' },
              { value: 'snack', label: 'Snack' },
            ]}
          />
          <Info title="Where these numbers come from">
            <p>
              Energy: Mifflin–St Jeor × your activity{b.personal ? '' : ' (add weight and height for yours; until then a 2,000 kcal reference adult)'}. Sugar, saturated fat and total fat are WHO shares of that energy (10%, 10%, 30%). Sodium: WHO’s 2,000 mg. Protein, fibre, water, vitamins and minerals: the Dietary Reference Intakes for your age and sex, with the vegetarian iron (×1.8) and vegan zinc (×1.5) adjustments.
            </p>
            <p>Meal ≈ 30% and snack ≈ 10% of the day. The bars show what the portion on the label uses.</p>
          </Info>
        </div>
      </div>
      {edit && <ProfileBar />}
      <div className="db-grid macro">{macros.map(tile)}</div>
      <h3 className="db-sub">Vitamins & minerals</h3>
      <div className="db-grid micro">{micros.map(tile)}</div>
    </section>
  );
}
