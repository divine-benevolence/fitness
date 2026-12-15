import { Icon } from '../components/Icon';
import { NutrientCard } from '../components/NutrientCard';
import { ProfileBar } from '../components/ProfileBar';
import { Emoji, PageHead } from '../components/ui';
import { ACTIVITY, energyNeed, NUT_BY_ID, NUTRIENTS, target } from '../data/nutrients';
import { num } from '../lib/format';
import { useSettings } from '../state/settings';

const PATHS = [
  { href: '#mindmap', emoji: 'brain' as const, title: 'Nutrition mind-map', text: 'Grow it from macro and micro to every vitamin, mineral and the foods that carry them.' },
  { href: '#plate', emoji: 'salad' as const, title: 'Plate check', text: 'Enter what you eat in a day; see exactly what is missing and what to add.' },
  { href: '#table', emoji: 'seedling' as const, title: 'The full table', text: 'Every requirement for every age, male and female, with upper limits. Copy or print.' },
  { href: '#supplements', emoji: 'herb' as const, title: 'Supplement guide', text: 'Which form to buy — glycinate or oxide? D3 or D2? — and who actually needs what.' },
  { href: '#labels', emoji: 'label' as const, title: 'Label check', text: 'Accept or reject any packaged food: cut-offs per serving and per 100 g, and what to avoid.' },
];

export default function Nourish() {
  const s = useSettings();
  const p = s.profile;
  const kcal = energyNeed(p);
  const protein = target(NUT_BY_ID.protein, p);
  const watch = NUTRIENTS.filter((n) => n.vegRisk === 2);
  const groups: [string, typeof NUTRIENTS][] = [
    ['Macronutrients & water', NUTRIENTS.filter((n) => n.kind === 'macro')],
    ['Vitamins', NUTRIENTS.filter((n) => n.kind === 'vitamin')],
    ['Minerals', NUTRIENTS.filter((n) => n.kind === 'mineral')],
  ];

  return (
    <div className="page">
      <PageHead
        eyebrow="Nourish · vegetarian, no egg"
        emoji="salad"
        title={
          <>
            Everything your body needs, <em>at your age.</em>
          </>
        }
        lede="Every macronutrient, vitamin and mineral from the official Dietary Reference Intakes — personalised to your age and sex, with the vegetarian foods that supply them and a source for every number."
      />
      <ProfileBar />

      <div className="need-strip reveal">
        <div className="card pad need">
          <Emoji name="fire" size={40} />
          <div>
            <span className="num big">{kcal ? num(kcal) : '—'}</span>
            <small>kcal / day {kcal ? `(${ACTIVITY[p.activity].label.toLowerCase()})` : '— add weight & height (adults)'}</small>
          </div>
        </div>
        <div className="card pad need">
          <Emoji name="muscle" size={40} />
          <div>
            <span className="num big">{num(protein.value)} g</span>
            <small>protein / day{protein.note ? ` · ${protein.note}` : ' · RDA'}</small>
          </div>
        </div>
        <div className="card pad need">
          <Emoji name="seedling" size={40} />
          <div>
            <span className="num big">{num(target(NUT_BY_ID.fiber, p).value)} g</span>
            <small>fibre / day · AI</small>
          </div>
        </div>
        <div className="card pad need">
          <Emoji name="drop" size={40} />
          <div>
            <span className="num big">{num(target(NUT_BY_ID.water, p).value)} L</span>
            <small>total water / day (food + drinks)</small>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="card pad watch">
          <div>
            <p className="eyebrow">The four to plan for</p>
            <h2 className="h2">
              On a vegetarian diet, <em>watch these.</em>
            </h2>
            <p className="muted">Plants and dairy cover almost everything — but these four are hard to get reliably from food alone, so most guidelines suggest fortified foods or a supplement.</p>
            <a className="btn" href="#supplements">
              What to take, and which form <Icon name="right" size={16} />
            </a>
          </div>
          <div className="watch-grid">
            {watch.map((n) => (
              <a key={n.id} className="watch-item" href={`#n-${n.id}`} style={{ ['--c' as string]: n.color }}>
                <b>{n.name}</b>
                <span className="num">
                  {num(target(n, p).value)} {n.unit}
                </span>
                <small className="muted">{n.supplement.split('.')[0]}.</small>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="grid-auto paths" style={{ ['--min' as string]: '230px' }}>
          {PATHS.map((x) => (
            <a key={x.href} className="card pad path" href={x.href}>
              <Emoji name={x.emoji} size={54} />
              <h3 className="h3">{x.title}</h3>
              <p className="small muted">{x.text}</p>
              <Icon name="right" />
            </a>
          ))}
        </div>
      </section>

      {groups.map(([title, list]) => (
        <section key={title} className="section">
          <div className="section-head">
            <h2 className="h2">{title}</h2>
            <span className="muted small">{list.length} nutrients · tap one for foods, forms and sources</span>
          </div>
          <div className="grid-auto" style={{ ['--min' as string]: '200px', ['--gap' as string]: '12px' }}>
            {list.map((n) => (
              <NutrientCard key={n.id} n={n} p={p} />
            ))}
          </div>
        </section>
      ))}
      <p className="small muted disclaimer">
        Values are Recommended Dietary Allowances (RDA) or Adequate Intakes (AI) for healthy people from the U.S./Canadian Dietary Reference Intakes (National Academies). Pregnancy and breastfeeding change many values — see each nutrient. This is education, not medical advice; talk to a doctor or registered dietitian about your own needs, especially before supplementing.
      </p>
    </div>
  );
}
