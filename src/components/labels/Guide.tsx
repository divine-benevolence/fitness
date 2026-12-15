import { useState } from 'react';
import { AVOID, CLAIMS, FINE, HABITS, PANTRY, SWAPS, TIERS, TRICKS, type AvoidItem, type Tier } from '../../data/labels';
import { REFS } from '../../data/refs';
import { PER100, SHARE } from '../../lib/label';
import { FOOD_BY_ID } from '../../lib/nutrition';
import { FoodPic } from '../FoodPic';
import { Emoji, ExtLink, Seg } from '../ui';
import { Info } from './Info';

/** Short in-text citations for the references this tab uses. */
const CITE: Record<string, string> = {
  mozaffarian: 'Mozaffarian 2006, NEJM',
  whoTrans: 'WHO trans fat',
  fssaiTrans: 'FSSAI 2021',
  malikSsb: 'Malik 2010, Diabetes Care',
  whoSugar: 'WHO sugars 2015',
  nutriGrade: 'HPB Nutri-Grade',
  hallUpf: 'Hall 2019, Cell Metab',
  laneUpf: 'Lane 2024, BMJ',
  icmrDgi: 'ICMR-NIN 2024',
  whoSalt: 'WHO sodium',
  heSalt: 'He 2013, BMJ',
  dga: 'Dietary Guidelines for Americans',
  driMacro: 'IOM macronutrient DRIs',
  reynoldsFibre: 'Reynolds 2019, Lancet',
  mccannColours: 'McCann 2007, Lancet',
  whoNss: 'WHO sweeteners 2023',
  aspartame: 'WHO/IARC/JECFA 2023',
  chassaingEmul: 'Chassaing 2015, Nature',
  sellemEmul: 'Sellem 2023, BMJ',
  tuckerCola: 'Tucker 2006, AJCN',
  efsaTio2: 'EFSA 2021',
  eu1924: 'EU Reg. 1924/2006',
  hollandsPortion: 'Hollands 2015, Cochrane',
};

const PAGE_REFS = ['ukFop', 'fdaLabel', 'eu1924', 'nutriGrade', 'icmrDgi', 'whoSugar', 'whoSalt', 'whoTrans', 'fssaiTrans', 'hollandsPortion', ...AVOID.flatMap((a) => a.refs)].filter((r, i, all) => all.indexOf(r) === i);

const SHORT: Record<string, string> = {
  trans: 'Trans fat · vanaspati',
  ssb: 'Sugary drinks, daily',
  hfss: '“Two reds” as everyday food',
  sugar: 'Added sugar',
  sodium: 'Salt (sodium)',
  satfat: 'Palm oil & sat fat',
  refined: 'Maida, low fibre',
  upf: 'Ultra-processed as a base',
  colours: 'Synthetic colours',
  nss: 'Sweeteners',
  emulsifiers: 'Some emulsifiers',
  phosphates: 'Phosphate additives',
  banned: 'Banned-elsewhere additives',
};
const SWAP_SHORT = ['Roasted chana or nuts', 'Makhana or roasted chana', 'Half the sachet + veg & tofu', 'Lemon water, chaas, soda + lime', 'Plain oats + fruit', 'Plain curd + fruit', '100% whole-wheat bread', 'Rinsed canned chana or rajma', 'Frozen whole-wheat rotis', 'Greek yogurt or roasted chana'];
const FINE_SHORT = ['Milk & fruit sugar', 'MSG', 'E-numbers', 'Frozen veg', 'Canned beans', 'Fortified foods', 'Gluten'];
const TIER_TITLE: Record<Tier, string> = { must: 'Must avoid', should: 'Should avoid', ideally: 'Ideally avoid' };

function Refs({ ids }: { ids: string[] }) {
  return (
    <p className="info-refs">
      {ids.map((id) =>
        REFS[id] ? (
          <ExtLink key={id} href={REFS[id].url}>
            {CITE[id] ?? REFS[id].title}
          </ExtLink>
        ) : null,
      )}
    </p>
  );
}

function AvoidDetail({ item }: { item: AvoidItem }) {
  return (
    <>
      <div className="info-names">
        {item.names.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <dl className="info-dl">
        <dt>Where</dt>
        <dd>{item.where}</dd>
        <dt>How much</dt>
        <dd>{item.limit}</dd>
        <dt>Harm</dt>
        <dd>{item.harm}</dd>
        <dt>Long term</dt>
        <dd>{item.longTerm}</dd>
      </dl>
      <p className="small">
        Evidence: <b>{item.evidence}</b>
      </p>
      <Refs ids={item.refs} />
    </>
  );
}

export function AvoidBoard() {
  return (
    <section className="ab card" aria-labelledby="ab-h">
      <div className="ab-head">
        <h2 id="ab-h" className="h3">
          What to avoid
        </h2>
        <span className="ab-tap">tap any for the why</span>
      </div>
      <div className="ab-cols">
        {TIERS.map((t) => (
          <div key={t.id} className={`ab-col tier-${t.id}`}>
            <div className="ab-col-h">
              <Emoji name={t.emoji} size={30} />
              <span>
                <b>{TIER_TITLE[t.id]}</b>
                <small>{t.tag}</small>
              </span>
            </div>
            <div className="ab-chips">
              {AVOID.filter((a) => a.tier === t.id).map((item) => (
                <Info key={item.id} title={item.title} className="ab-chip" label={`${item.title}: details`} trigger={SHORT[item.id] ?? item.title}>
                  <AvoidDetail item={item} />
                </Info>
              ))}
            </div>
          </div>
        ))}
        <div className="ab-col tier-fine">
          <div className="ab-col-h">
            <Emoji name="check" size={30} />
            <span>
              <b>No need to fear</b>
              <small>Sounds scary, isn’t</small>
            </span>
          </div>
          <div className="ab-chips">
            {FINE.map((f, i) => (
              <Info key={f.title} title={f.title} className="ab-chip" label={`${f.title}: details`} trigger={FINE_SHORT[i] ?? f.title}>
                <p>{f.text}</p>
              </Info>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const LIGHT_ROWS: [string, 'sugar' | 'satFat' | 'salt' | 'fat'][] = [
  ['Sugar', 'sugar'],
  ['Sat fat', 'satFat'],
  ['Salt', 'salt'],
  ['Fat', 'fat'],
];

export function CheatSheet() {
  const [kind, setKind] = useState<'food' | 'drink'>('food');
  const t = PER100[kind];
  const u = kind === 'drink' ? 'ml' : 'g';
  return (
    <section className="cs card" aria-labelledby="cs-h">
      <div className="cs-head">
        <h2 id="cs-h" className="h3">
          Cheat sheet
        </h2>
        <Seg
          small
          label="Food or drink"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'food', label: 'Food' },
            { value: 'drink', label: 'Drink' },
          ]}
        />
      </div>

      <div className="cs-grid">
        <div className="cs-block">
          <h3 className="cs-h">
            Per 100 {u}
            <Info title="Traffic lights per 100 g / 100 ml">
              <p>The UK front-of-pack scheme: green up to the first number, amber up to the second, red above. Per 100 g tells you what the food is made of, and a tiny “serving size” can’t hide it.</p>
              <p>Fat is coloured too, but the stamp doesn’t count it: the type of fat matters more than the total.</p>
              <Refs ids={['ukFop']} />
            </Info>
          </h3>
          <div className="cs-lights">
            {LIGHT_ROWS.map(([name, k]) => (
              <div key={k} className="cs-light">
                <span className="cs-ln">{name}</span>
                <div className="cs-bar">
                  <i className="lv-low">≤ {t[k][0]}</i>
                  <i className="lv-med" />
                  <i className="lv-high">&gt; {t[k][1]}</i>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cs-block">
          <h3 className="cs-h">
            Per portion
            <Info title="Share of your day">
              <p>What one portion uses of your own daily limit for sugar, saturated fat and sodium. Same idea as the US “5% is low, 20% is high” rule; meals get a bigger share.</p>
              <p>One portion using half a day’s limit or more is rejected on its own.</p>
              <Refs ids={['fdaLabel', 'ukFop']} />
            </Info>
          </h3>
          {(['snack', 'meal'] as const).map((o) => (
            <div key={o} className="cs-light">
              <span className="cs-ln">{o === 'snack' ? 'Snack' : 'Meal'}</span>
              <div className="cs-bar">
                <i className="lv-low">≤ {SHARE[o][0] * 100}%</i>
                <i className="lv-med" />
                <i className="lv-high">&gt; {SHARE[o][1] * 100}%</i>
              </div>
            </div>
          ))}
          <div className="cs-conv">
            <span>
              <b>4 g</b> sugar = 1 tsp
            </span>
            <span>
              <b>1 g</b> salt = 400 mg sodium
            </span>
            <span>
              <b>kJ ÷ 4.2</b> = kcal
            </span>
            <span>
              <b>IU ÷ 40</b> = µg vit D
            </span>
          </div>
        </div>
      </div>

      <h3 className="cs-h">
        Front-of-pack tricks
        <Info title="What the claims must legally mean">
          <table className="info-table">
            <thead>
              <tr>
                <th>Claim</th>
                <th>Food</th>
                <th>Drink</th>
              </tr>
            </thead>
            <tbody>
              {CLAIMS.map(([c, f, d]) => (
                <tr key={c}>
                  <td>{c}</td>
                  <td>{f}</td>
                  <td>{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Refs ids={['eu1924']} />
        </Info>
      </h3>
      <div className="cs-tricks">
        {TRICKS.map((tr) => (
          <Info key={tr.title} title={tr.title} className="cs-trick" label={`${tr.title}: how it works`} trigger={<span>{tr.title}</span>}>
            <p>
              <b>The trick:</b> {tr.how}
            </p>
            <p>
              <b>Beat it:</b> {tr.fix}
            </p>
          </Info>
        ))}
      </div>

      <h3 className="cs-h">Swap it</h3>
      <ul className="cs-swaps">
        {SWAPS.map((s, i) => (
          <li key={s.from}>
            <span className="cs-from">{s.from}</span>
            <span className="cs-arrow" aria-hidden="true">
              →
            </span>
            <span className="cs-to">{SWAP_SHORT[i] ?? s.to}</span>
            <Info title={`${s.from} → better`}>
              <p>{s.to}</p>
              <p className="small">{s.why}</p>
            </Info>
          </li>
        ))}
      </ul>

      <h3 className="cs-h">
        Worth keeping in the cupboard
        <Info title="Habits for a 9-to-5">
          <ul className="info-list">
            {HABITS.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
          <Refs ids={['hollandsPortion']} />
        </Info>
      </h3>
      <div className="cs-pantry">
        {PANTRY.map((pt) => {
          const f = FOOD_BY_ID[pt.id];
          if (!f) return null;
          return (
            <div key={pt.id} className="cs-pantry-item">
              <FoodPic food={f} size={40} />
              <span>{pt.tip}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Sources() {
  return (
    <footer className="lc-foot">
      <Info title="Sources" trigger={<>Sources</>} className="chip small" label="Sources">
        <ol className="info-list refs">
          {PAGE_REFS.map((id) =>
            REFS[id] ? (
              <li key={id}>
                <ExtLink href={REFS[id].url}>{REFS[id].title}</ExtLink> <small>— {REFS[id].who}, {REFS[id].year}</small>
              </li>
            ) : null,
          )}
        </ol>
        <p className="small">
          Product data: <ExtLink href="https://world.openfoodfacts.org">Open Food Facts</ExtLink> (Open Database License).
        </p>
      </Info>
      <Info title="Not medical advice" trigger={<>Not medical advice</>} className="chip small" label="Disclaimer">
        <p>This is education. With diabetes, high blood pressure, kidney disease, allergies or in pregnancy, follow your own doctor’s or dietitian’s targets. Example labels show typical values; always use the pack in your hand.</p>
      </Info>
    </footer>
  );
}
