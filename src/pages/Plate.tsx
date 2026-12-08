import { useMemo, useState } from 'react';
import { FoodPic } from '../components/FoodPic';
import { Icon } from '../components/Icon';
import { ProfileBar } from '../components/ProfileBar';
import { PageHead, Seg, Stepper } from '../components/ui';
import { FOOD_GROUPS, type FoodGroup } from '../data/foodTypes';
import { energyNeed } from '../data/nutrients';
import { num, pct, todayKey } from '../lib/format';
import { analyse, FOOD_BY_ID, searchFoods, suggestions, type Row } from '../lib/nutrition';
import { DEFAULT_MEALS, logDay, plate, type Meal, type PlateItem } from '../state/data';
import { useSettings } from '../state/settings';

const P = (food: string, qty: number): PlateItem => ({ food, qty });
const PRESETS: { id: string; name: string; meals: [PlateItem[], PlateItem[], PlateItem[], PlateItem[]] }[] = [
  {
    id: 'north',
    name: 'North Indian day',
    meals: [
      [P('oats', 1), P('milk', 1), P('banana', 1), P('almonds', 0.5)],
      [P('roti', 3), P('toor-dal', 1), P('spinach-cooked', 1), P('curd', 0.5), P('cucumber', 0.5)],
      [P('chickpeas', 0.5), P('orange', 1)],
      [P('rajma', 1), P('rice-white', 1), P('cauliflower', 1), P('mustard-oil', 1)],
    ],
  },
  {
    id: 'south',
    name: 'South Indian day',
    meals: [
      [P('urad', 0.5), P('rice-white', 1), P('coconut', 0.25)],
      [P('rice-white', 1.5), P('toor-dal', 1), P('okra', 1), P('curd', 1)],
      [P('banana', 1), P('peanuts', 0.5)],
      [P('millet', 1), P('green-beans', 1), P('lentils', 1)],
    ],
  },
  {
    id: 'vegan',
    name: 'Vegan day',
    meals: [
      [P('oats', 1), P('soy-milk', 1), P('chia', 1), P('blueberries', 1)],
      [P('quinoa', 1), P('chickpeas', 1), P('kale', 2), P('tahini', 1), P('lemon', 0.5)],
      [P('almonds', 1), P('apple', 1)],
      [P('tofu', 1), P('rice-brown', 1), P('broccoli', 1), P('flax', 1), P('mushrooms-uv', 1)],
    ],
  },
  {
    id: 'gym',
    name: 'High-protein gym day',
    meals: [
      [P('greek-yogurt', 1), P('oats', 1), P('peanut-butter', 1), P('banana', 1)],
      [P('paneer', 1.5), P('roti', 3), P('lentils', 1), P('spinach-cooked', 1)],
      [P('soy-milk', 1), P('pumpkin-seeds', 0.5)],
      [P('tofu', 1), P('quinoa', 1), P('broccoli', 1), P('olive-oil', 1)],
    ],
  },
];

const STATUS_LABEL: Record<Row['status'], string> = { low: 'Missing', short: 'A little short', good: 'Covered', over: 'Above upper limit', none: '' };

export default function Plate() {
  const s = useSettings();
  const prof = s.profile;
  const st = plate.use();
  const [active, setActive] = useState(st.meals[0]?.id ?? 'breakfast');
  const [q, setQ] = useState('');
  const [grp, setGrp] = useState<FoodGroup | ''>('');
  const [view, setView] = useState<'gaps' | 'all'>('gaps');

  const a = useMemo(() => analyse(st.meals, prof, st.water), [st, prof]);
  const kcalNeed = energyNeed(prof);
  const onPlate = useMemo(() => new Set(st.meals.flatMap((m) => m.items.map((i) => i.food))), [st]);
  const results = useMemo(() => searchFoods(q, prof.diet, grp || undefined), [q, prof.diet, grp]);

  const save = (meals: Meal[], water = st.water) => {
    plate.set({ meals, water, updated: new Date().toISOString() });
    if (meals.some((m) => m.items.length)) logDay((d) => ({ ...d, plate: true }), todayKey());
  };
  const addFood = (food: string, mealId = active) => save(st.meals.map((m) => (m.id === mealId ? { ...m, items: m.items.some((i) => i.food === food) ? m.items.map((i) => (i.food === food ? { ...i, qty: i.qty + 1 } : i)) : [...m.items, { food, qty: 1 }] } : m)));
  const setQty = (mealId: string, food: string, qty: number) => save(st.meals.map((m) => (m.id === mealId ? { ...m, items: qty <= 0 ? m.items.filter((i) => i.food !== food) : m.items.map((i) => (i.food === food ? { ...i, qty } : i)) } : m)));

  const rows = a.rows.filter((r) => r.status !== 'none');
  const gaps = rows.filter((r) => r.status === 'low' || r.status === 'short').sort((x, y) => x.ratio - y.ratio);
  const overs = rows.filter((r) => r.status === 'over');
  const shown = view === 'gaps' ? [...gaps, ...overs] : rows;

  return (
    <div className="page wide-page">
      <PageHead
        eyebrow="Plate check"
        emoji="salad"
        title={
          <>
            What is your day <em>missing?</em>
          </>
        }
        lede="Add what you eat on a typical day. Ojas totals 30 nutrients from USDA food data and compares them with your personal targets — then suggests the vegetarian foods that would close each gap."
      >
        <select
          className="input"
          style={{ width: 'auto' }}
          value=""
          onChange={(e) => {
            const pr = PRESETS.find((x) => x.id === e.target.value);
            if (pr) save(DEFAULT_MEALS().map((m, i) => ({ ...m, items: pr.meals[i].filter((it) => FOOD_BY_ID[it.food]) })));
          }}
          aria-label="Load an example day"
        >
          <option value="">Load an example day…</option>
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="btn ghost" onClick={() => save(DEFAULT_MEALS())}>
          <Icon name="trash" size={16} /> Clear
        </button>
      </PageHead>
      <ProfileBar />

      <div className="plate-layout">
        <div className="plate-left">
          <div className="meals">
            {st.meals.map((m) => (
              <section key={m.id} className={`card meal ${active === m.id ? 'on' : ''}`} onClick={() => setActive(m.id)}>
                <div className="row between">
                  <h2 className="h3">{m.name}</h2>
                  <span className="small muted num">{num(m.items.reduce((acc, i) => acc + ((FOOD_BY_ID[i.food]?.n.energy ?? 0) * (FOOD_BY_ID[i.food]?.serving.g ?? 0) * i.qty) / 100, 0), 0)} kcal</span>
                </div>
                {!m.items.length && <p className="small muted">{active === m.id ? 'Pick foods on the right →' : 'Tap to add foods here'}</p>}
                <ul className="meal-items">
                  {m.items.map((i) => {
                    const f = FOOD_BY_ID[i.food];
                    if (!f) return null;
                    return (
                      <li key={i.food}>
                        <FoodPic food={f} size={44} />
                        <span className="meal-name">
                          <b>{f.name}</b>
                          <small className="muted">
                            {num(i.qty)} × {f.serving.label}
                          </small>
                        </span>
                        <Stepper label={`${f.name} servings`} value={i.qty} min={0} max={20} step={0.5} onChange={(v) => setQty(m.id, i.food, v)} />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
            <section className="card meal water">
              <div className="row between">
                <h2 className="h3">💧 Drinks</h2>
                <Stepper label="glasses of water" value={st.water} min={0} max={20} onChange={(v) => save(st.meals, v)} unit="glasses" />
              </div>
              <p className="small muted">Glasses of water, tea or other drinks (250 ml each). Food water is counted automatically.</p>
            </section>
          </div>

          <div className="card pad food-picker">
            <p className="label">Add to {st.meals.find((m) => m.id === active)?.name.toLowerCase()}</p>
            <div className="search">
              <Icon name="search" size={16} />
              <input className="input" placeholder="Search dal, paneer, spinach, millet…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search foods" />
            </div>
            <div className="row" style={{ margin: '10px 0' }}>
              <button className={`chip ${grp === '' ? 'on' : ''}`} onClick={() => setGrp('')}>
                All
              </button>
              {FOOD_GROUPS.map((g) => (
                <button key={g.id} className={`chip ${grp === g.id ? 'on' : ''}`} onClick={() => setGrp(g.id)}>
                  {g.name}
                </button>
              ))}
            </div>
            <div className="food-grid">
              {results.map((f) => (
                <button key={f.id} className={`food-tile ${onPlate.has(f.id) ? 'in' : ''}`} onClick={() => addFood(f.id)} title={`${f.name} — ${f.serving.label} (${f.serving.g} g)`}>
                  <FoodPic food={f} size={56} />
                  <span>{f.name}</span>
                  <small className="muted">{f.serving.label}</small>
                </button>
              ))}
            </div>
            <p className="small muted">{results.length} foods · values per USDA SR28 · vegetarian, no egg{prof.diet === 'vegan' ? ', vegan only' : ''}</p>
          </div>
        </div>

        <aside className="plate-right">
          <div className="card pad sticky plate-results">
            {a.count === 0 ? (
              <div className="center">
                <p className="h3">Your plate is empty.</p>
                <p className="muted">Add foods, or load an example day above to see how the analysis works.</p>
              </div>
            ) : (
              <>
                <div className="plate-energy">
                  <Donut split={a.split} />
                  <div>
                    <p className="num big">{num(a.energy, 0)} kcal</p>
                    <p className="small muted">{kcalNeed ? `of ~${num(kcalNeed)} estimated need (${pct(a.energy / kcalNeed)})` : 'Add weight & height for an energy estimate'}</p>
                    <ul className="split-legend small">
                      <li>
                        <i className="lg-p" /> Protein {pct(a.split.protein)} <span className="muted">(10–35%)</span>
                      </li>
                      <li>
                        <i className="lg-c" /> Carbs {pct(a.split.carbs)} <span className="muted">(45–65%)</span>
                      </li>
                      <li>
                        <i className="lg-f" /> Fat {pct(a.split.fat)} <span className="muted">(20–35%)</span>
                      </li>
                      <li className={a.split.satFat > 0.1 ? 'warn-text' : ''}>Saturated fat {pct(a.split.satFat)} <span className="muted">(&lt; 10%)</span></li>
                    </ul>
                  </div>
                </div>
                <div className="row between">
                  <h2 className="h3" style={{ margin: 0 }}>
                    {gaps.length ? `${gaps.length} gaps to close` : 'Every tracked nutrient covered'}
                  </h2>
                  <Seg small label="Show" value={view} onChange={setView} options={[{ value: 'gaps', label: 'Gaps' }, { value: 'all', label: 'All 30' }]} />
                </div>
                <ul className="bars">
                  {shown.map((r) => (
                    <BarRow key={r.n.id} r={r} profile={prof} exclude={onPlate} onAdd={(id) => addFood(id)} showSuggest={view === 'gaps'} />
                  ))}
                </ul>
                <div className="plate-notes small">
                  <p>
                    <b>Vitamin D, B12 and iodine</b> are hard to get from vegetarian food — even a perfect plate may fall short. See the <a href="#supplements">supplement guide</a> for the forms to use.
                  </p>
                  <p className="muted">Biotin, chromium, molybdenum and fluoride aren’t in the USDA tables and aren’t tracked. ALA (omega-3) and iodine are only recorded for the foods where they matter most.</p>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function BarRow({ r, profile, exclude, onAdd, showSuggest }: { r: Row; profile: ReturnType<typeof useSettings>['profile']; exclude: Set<string>; onAdd: (id: string) => void; showSuggest: boolean }) {
  const sugg = showSuggest && (r.status === 'low' || r.status === 'short') ? suggestions(r, profile, exclude) : [];
  return (
    <li className={`bar-row st-${r.status}`}>
      <a href={`#n-${r.n.id}`} className="bar-head">
        <span className="bar-name">{r.n.name}</span>
        <span className="num small">
          {num(r.total)} / {num(r.target)} {r.n.unit}
        </span>
      </a>
      <div className="bar big-bar" title={STATUS_LABEL[r.status]}>
        <i style={{ width: pct(Math.min(1, r.ratio)) }} />
        {r.ul && r.target && <b className="ul-mark" style={{ left: pct(Math.min(1, r.target / r.ul)) }} />}
      </div>
      <div className="row between small">
        <span className="bar-status">
          {STATUS_LABEL[r.status]} · {pct(r.ratio)}
        </span>
        {r.note && <span className="muted">{r.note}</span>}
      </div>
      {sugg.length > 0 && (
        <div className="sugg">
          <span className="small muted">Add:</span>
          {sugg.map((x) => (
            <button key={x.food.id} className="sugg-btn" onClick={() => onAdd(x.food.id)} title={`+${num(x.amount)} ${r.n.unit} per ${x.food.serving.label}`}>
              <FoodPic food={x.food} size={28} />
              <span>{x.food.name.split(',')[0]}</span>
              <small className="num">+{num(x.amount)}</small>
            </button>
          ))}
        </div>
      )}
    </li>
  );
}

function Donut({ split }: { split: { protein: number; carbs: number; fat: number } }) {
  const r = 42;
  const c = 2 * Math.PI * r;
  const parts: [number, string][] = [
    [split.protein, 'var(--accent)'],
    [split.carbs, '#e8b04b'],
    [split.fat, '#d98bb5'],
  ];
  let off = 0;
  return (
    <svg viewBox="0 0 100 100" width={110} height={110} className="donut" role="img" aria-label="Energy split by macronutrient">
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--line)" strokeWidth="12" />
      {parts.map(([v, col], i) => {
        const el = <circle key={i} cx="50" cy="50" r={r} fill="none" stroke={col} strokeWidth="12" strokeDasharray={`${v * c} ${c}`} strokeDashoffset={-off * c} transform="rotate(-90 50 50)" />;
        off += v;
        return el;
      })}
    </svg>
  );
}
