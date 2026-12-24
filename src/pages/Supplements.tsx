import { useState } from 'react';
import { Icon } from '../components/Icon';
import { TenCard } from '../components/Tens';
import { ExtLink, PageHead } from '../components/ui';
import { NUT_BY_ID, target, upper } from '../data/nutrients';
import { REFS } from '../data/refs';
import { num } from '../lib/format';
import { useSettings } from '../state/settings';

/** Elemental share of common mineral compounds (approximate, by mass) — for reading labels. */
const COMPOUNDS: { mineral: string; name: string; share: number; note: string }[] = [
  { mineral: 'magnesium', name: 'Magnesium glycinate (bisglycinate)', share: 0.141, note: 'Gentle; well absorbed' },
  { mineral: 'magnesium', name: 'Magnesium citrate', share: 0.161, note: 'Well absorbed; laxative at high doses' },
  { mineral: 'magnesium', name: 'Magnesium malate', share: 0.155, note: 'Well absorbed' },
  { mineral: 'magnesium', name: 'Magnesium chloride (hexahydrate)', share: 0.12, note: 'Well absorbed' },
  { mineral: 'magnesium', name: 'Magnesium L-threonate', share: 0.072, note: 'Little elemental Mg per capsule' },
  { mineral: 'magnesium', name: 'Magnesium oxide', share: 0.603, note: 'Big number on the label, poorly absorbed' },
  { mineral: 'calcium', name: 'Calcium carbonate', share: 0.4, note: 'Take with food' },
  { mineral: 'calcium', name: 'Calcium citrate', share: 0.21, note: 'With or without food' },
  { mineral: 'iron', name: 'Ferrous sulfate (heptahydrate)', share: 0.2, note: 'Standard; more stomach upset' },
  { mineral: 'iron', name: 'Ferrous fumarate', share: 0.33, note: '' },
  { mineral: 'iron', name: 'Ferrous gluconate', share: 0.12, note: '' },
  { mineral: 'iron', name: 'Ferrous bisglycinate', share: 0.2, note: 'Gentle; well absorbed' },
  { mineral: 'zinc', name: 'Zinc gluconate', share: 0.143, note: '' },
  { mineral: 'zinc', name: 'Zinc citrate', share: 0.31, note: '' },
  { mineral: 'zinc', name: 'Zinc picolinate', share: 0.21, note: '' },
  { mineral: 'zinc', name: 'Zinc oxide', share: 0.8, note: 'Less well absorbed' },
];

const TIERS: { title: string; blurb: string; ids: string[]; tone: string }[] = [
  { title: 'Most vegetarians should plan for', blurb: 'Hard to get reliably from plants and dairy. Use fortified foods or a supplement.', ids: ['vitB12', 'vitD', 'iodine', 'ala'], tone: 'accent' },
  { title: 'Test first, then decide', blurb: 'Common shortfalls, but too much is harmful — check a blood test or your Plate before supplementing.', ids: ['iron', 'zinc', 'calcium', 'choline', 'selenium'], tone: 'warn' },
  { title: 'Usually covered by food', blurb: 'A varied vegetarian diet supplies these. Supplements rarely help and can exceed the upper limit.', ids: ['magnesium', 'folate', 'vitC', 'vitA', 'vitE', 'vitK', 'vitB6', 'riboflavin'], tone: 'good' },
];

export default function Supplements() {
  const p = useSettings().profile;
  const [cmp, setCmp] = useState(COMPOUNDS[0].name);
  const [mg, setMg] = useState(500);
  const c = COMPOUNDS.find((x) => x.name === cmp)!;
  const n = NUT_BY_ID[c.mineral];
  const elemental = mg * c.share;
  const need = target(n, p).value;
  const ul = upper(n, p.age);

  return (
    <div className="page">
      <PageHead
        eyebrow="Supplement guide"
        emoji="herb"
        title={
          <>
            Which form, <em>exactly?</em>
          </>
        }
        lede="Food first — but some nutrients are genuinely hard on a vegetarian diet. Here is who needs what, the form that works best (glycinate or oxide? D3 or D2?), and how to read a label."
      />

      <TenCard id="supplements" linked />

      {TIERS.map((t) => (
        <section key={t.title} className="section">
          <div className="section-head">
            <div>
              <h2 className="h2">{t.title}</h2>
              <p className="muted">{t.blurb}</p>
            </div>
          </div>
          <div className="supp-grid">
            {t.ids.map((id) => {
              const nn = NUT_BY_ID[id];
              const best = nn.forms.find((f) => f.verdict === 'first choice') ?? nn.forms.find((f) => f.verdict === 'good');
              const avoid = nn.forms.filter((f) => f.verdict === 'avoid');
              return (
                <a key={id} className={`card pad supp tone-${t.tone}`} href={`#n-${id}`} style={{ ['--c' as string]: nn.color }}>
                  <div className="row between">
                    <h3 className="h3">{nn.name}</h3>
                    <span className="num small">
                      {num(target(nn, p).value)} {nn.unit}/day
                    </span>
                  </div>
                  {best && (
                    <p className="supp-best">
                      <span className="tag good">Best form</span> <b>{best.name}</b>
                    </p>
                  )}
                  {best && <p className="small muted">{best.note}</p>}
                  {avoid.length > 0 && (
                    <p className="small">
                      <span className="tag bad">Skip</span> {avoid.map((a) => a.name).join(', ')}
                    </p>
                  )}
                  <p className="small">{nn.supplement}</p>
                </a>
              );
            })}
          </div>
        </section>
      ))}

      <section className="section">
        <div className="card pad label-reader">
          <div>
            <p className="eyebrow">Label reader</p>
            <h2 className="h2">
              “500 mg magnesium glycinate” is <em>not</em> 500 mg of magnesium.
            </h2>
            <p className="muted">Labels sometimes list the weight of the whole compound. Pick the form and the amount on the label to see the elemental mineral you actually get.</p>
          </div>
          <div className="stack">
            <label className="field">
              <span>Form on the label</span>
              <select className="input" value={cmp} onChange={(e) => setCmp(e.target.value)}>
                {['magnesium', 'calcium', 'iron', 'zinc'].map((m) => (
                  <optgroup key={m} label={NUT_BY_ID[m].name}>
                    {COMPOUNDS.filter((x) => x.mineral === m).map((x) => (
                      <option key={x.name} value={x.name}>
                        {x.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Compound amount (mg)</span>
              <input className="input num" type="number" min={1} value={mg} onChange={(e) => setMg(Math.max(0, Number(e.target.value)))} />
            </label>
            <div className="reader-out">
              <span className="num big">≈ {num(elemental)} mg</span>
              <span>
                elemental {n.name.toLowerCase()} ({Math.round(c.share * 100)}% by weight){c.note ? ` · ${c.note}` : ''}
              </span>
              {need && <span className="muted small">That is {Math.round((elemental / need) * 100)}% of your daily need ({num(need)} mg).</span>}
              {ul && elemental > ul && (
                <span className="tag bad">
                  Above the upper limit of {num(ul)} mg {c.mineral === 'magnesium' ? 'from supplements' : ''}
                </span>
              )}
              <span className="small muted">If the label says “elemental” or “as magnesium/calcium/iron/zinc”, the number already is the elemental amount.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card pad prose">
          <h2 className="h2">Magnesium forms, side by side</h2>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Form</th>
                  <th>Verdict</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                {NUT_BY_ID.magnesium.forms.map((f) => (
                  <tr key={f.name}>
                    <td>
                      <b>{f.name}</b>
                    </td>
                    <td>
                      <span className={`tag ${f.verdict === 'first choice' ? 'good' : f.verdict === 'avoid' ? 'bad' : f.verdict === 'situational' ? 'warn' : ''}`}>{f.verdict}</span>
                    </td>
                    <td className="muted">{f.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted">The supplemental upper limit for adults is 350 mg/day of magnesium (food magnesium doesn’t count toward it).</p>
        </div>
      </section>

      <section className="section">
        <div className="card pad prose">
          <h2 className="h2">Sports supplements worth knowing</h2>
          <ul>
            <li>
              <b>Creatine monohydrate, 3–5 g/day</b> — the most researched sports supplement; vegetarians start with lower muscle creatine and often respond well. <ExtLink href={REFS.issnCreatine.url}>ISSN position</ExtLink>
            </li>
            <li>
              <b>Protein powder</b> — only a convenience. Whey (dairy) or soy/pea-rice blends (vegan) all work. Aim for 1.2–2.0 g protein per kg body weight if you train hard. <ExtLink href={REFS.issnProtein.url}>ISSN position</ExtLink>
            </li>
            <li>
              <b>Caffeine</b> — up to 400 mg/day is considered safe for most adults (EFSA); keep it 8+ hours before bed. <a href="#sleep">See the caffeine curve</a>.
            </li>
          </ul>
          <p className="small muted">
            <Icon name="info" size={14} /> Supplements can interact with medicines (e.g., vitamin K with warfarin, high-dose biotin with lab tests, iron with thyroid medication). Check with a doctor or pharmacist — especially in pregnancy, for children, or with kidney disease.
          </p>
        </div>
      </section>
    </div>
  );
}
