import { useState } from 'react';
import { FoodPic } from '../components/FoodPic';
import { Icon } from '../components/Icon';
import { ProfileBar } from '../components/ProfileBar';
import { Emoji, ExtLink, Seg } from '../components/ui';
import { NUT_BY_ID, NUTRIENTS, RISK_LABEL, STAGES, target, upper, type Nutrient } from '../data/nutrients';
import { REFS } from '../data/refs';
import { num, pct } from '../lib/format';
import { fdcUrl, per100, topSources } from '../lib/nutrition';
import { useSettings } from '../state/settings';

export default function NutrientDetail({ id }: { id: string }) {
  const n = NUT_BY_ID[id];
  const s = useSettings();
  const p = s.profile;
  const [by, setBy] = useState<'serving' | '100g'>('serving');
  if (!n) {
    return (
      <div className="page narrow center-page">
        <Emoji name="salad" size={90} />
        <h1 className="display">Nutrient not found.</h1>
        <a className="btn primary" href="#nourish">
          All nutrients
        </a>
      </div>
    );
  }
  const t = target(n, p);
  const ul = upper(n, p.age);
  const foods = topSources(n, p, 16, by);
  const idx = NUTRIENTS.indexOf(n);
  const prev = NUTRIENTS[(idx - 1 + NUTRIENTS.length) % NUTRIENTS.length];
  const next = NUTRIENTS[(idx + 1) % NUTRIENTS.length];

  return (
    <div className="page" style={{ ['--c' as string]: n.color }}>
      <div className="row between">
        <a className="back" href="#nourish">
          <Icon name="left" size={16} /> All nutrients
        </a>
        <div className="row">
          <a className="chip" href={`#n-${prev.id}`}>
            <Icon name="left" size={14} /> {prev.short}
          </a>
          <a className="chip" href={`#n-${next.id}`}>
            {next.short} <Icon name="right" size={14} />
          </a>
        </div>
      </div>

      <header className="nut-hero reveal">
        <div className="nut-orb" aria-hidden="true">
          <span>{n.short.replace('Vit ', '')}</span>
        </div>
        <div>
          <p className="eyebrow">
            {n.group} {n.aka && <span className="muted">· {n.aka}</span>}
          </p>
          <h1 className="display">{n.name}</h1>
          <p className="lede">{n.role}</p>
        </div>
      </header>

      <ProfileBar compact />

      <div className="nut-facts">
        <div className="card pad fact main-fact">
          <p className="label">Your daily need</p>
          <p className="fact-big">
            <span className="num">{t.value !== null ? num(t.value) : n.id === 'fat' ? '20–35' : '—'}</span>
            <small>{t.value !== null ? n.unit : n.id === 'fat' ? '% of energy' : ''}</small>
          </p>
          <p className="small muted">
            {n.basis === 'RDA' ? 'Recommended Dietary Allowance' : n.basis === 'AI' ? 'Adequate Intake' : 'Guideline'}
            {t.note ? ` · ${t.note}` : ''}
          </p>
        </div>
        <div className="card pad fact">
          <p className="label">Upper limit (UL)</p>
          <p className="fact-big">
            <span className="num">{ul !== null ? num(ul) : 'None set'}</span>
            <small>{ul !== null ? n.unit : ''}</small>
          </p>
          <p className="small muted">{n.ulNote ?? (ul !== null ? 'Daily intake from all sources not to exceed long-term.' : 'No tolerable upper level has been established.')}</p>
        </div>
        <div className="card pad fact">
          <p className="label">Vegetarian risk</p>
          <p className="fact-big">
            <span className={`risk-dot risk-${n.vegRisk}`} /> <span style={{ fontSize: '1.4rem' }}>{RISK_LABEL[n.vegRisk]}</span>
          </p>
          <p className="small muted">{n.lifeStages ?? 'Needs may differ in pregnancy, lactation and illness.'}</p>
        </div>
      </div>

      <div className="split section">
        <div className="stack">
          <div className="card pad">
            <h2 className="h3">If you get too little</h2>
            <p>{n.deficiency}</p>
            <h2 className="h3" style={{ marginTop: 18 }}>
              If you get too much
            </h2>
            <p>{n.excess}</p>
          </div>
          <div className="card pad">
            <h2 className="h3">For vegetarians</h2>
            <p>{n.veg}</p>
            {n.tips.length > 0 && (
              <ul className="tips">
                {n.tips.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
          </div>
          <StageChart n={n} />
        </div>
        <div className="stack">
          <div className="card pad">
            <div className="row between">
              <h2 className="h3">Best vegetarian sources</h2>
              <Seg small label="Amount per" value={by} onChange={setBy} options={[{ value: 'serving', label: 'Per serving' }, { value: '100g', label: 'Per 100 g' }]} />
            </div>
            {!foods.length && <p className="muted">{n.foodKey ? 'No foods in our list are a meaningful source.' : 'This nutrient isn’t listed in the USDA food tables we use.'} {n.veg}</p>}
            <ol className="source-list">
              {foods.map(({ food, amount, pct: share }) => (
                <li key={food.id}>
                  <FoodPic food={food} size={52} />
                  <div className="source-text">
                    <b>{food.name}</b>
                    <small className="muted">
                      {by === 'serving' ? food.serving.label : '100 g'} {!food.vegan && '· dairy'}
                      {n.foodKey && food.approx.includes(n.foodKey) && ' · approx.'}
                    </small>
                  </div>
                  <div className="source-amt">
                    <span className="num">
                      {num(amount)} {n.unit === 'L' ? 'g' : n.unit}
                    </span>
                    {by === 'serving' && t.value ? (
                      <span className="bar">
                        <i style={{ width: pct(Math.min(1, share)) }} />
                      </span>
                    ) : null}
                    {by === 'serving' && t.value ? <small className="muted">{pct(share)} of your need</small> : null}
                  </div>
                  <a className="ndb" href={fdcUrl(food)} target="_blank" rel="noopener noreferrer" title={`Cross-check: USDA SR Legacy NDB ${food.ndb} — ${food.usda}`}>
                    NDB {food.ndb}
                  </a>
                </li>
              ))}
            </ol>
            {n.foodKey && <p className="small muted">Food values: USDA SR28 (FoodData Central “SR Legacy”). Tap an NDB number to cross-check. {n.foodKey && foods.some((f) => per100(f.food, n.foodKey!) !== undefined && f.food.approx.includes(n.foodKey!)) ? 'Values marked approx. were added from published averages.' : ''}</p>}
          </div>
          {n.forms.length > 0 && (
            <div className="card pad">
              <h2 className="h3">If you supplement — which form?</h2>
              <p className="small muted">{n.supplement}</p>
              <ul className="forms">
                {n.forms.map((f) => (
                  <li key={f.name} className={`form v-${f.verdict.replace(' ', '-')}`}>
                    <span className="tag">{f.verdict}</span>
                    <div>
                      <b>{f.name}</b>
                      <small>{f.note}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!n.forms.length && (
            <div className="card pad">
              <h2 className="h3">Supplement?</h2>
              <p className="muted">{n.supplement}</p>
            </div>
          )}
          <div className="card pad">
            <h2 className="h3">Sources & cross-checks</h2>
            <ol className="refs">
              {n.refs.map((r) =>
                REFS[r] ? (
                  <li key={r}>
                    <ExtLink href={REFS[r].url}>{REFS[r].title}</ExtLink>
                    <small className="muted">
                      {' '}
                      — {REFS[r].who}, {REFS[r].year}
                    </small>
                  </li>
                ) : null,
              )}
              {n.foodKey && (
                <li>
                  <ExtLink href={REFS.fdc.url}>{REFS.fdc.title}</ExtLink>
                  <small className="muted"> — {REFS.fdc.who}</small>
                </li>
              )}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

function StageChart({ n }: { n: Nutrient }) {
  const p = useSettings().profile;
  const vals = [...n.male, ...n.female].filter((v): v is number => v !== null);
  if (!vals.length) return null;
  const max = Math.max(...vals, ...(n.ul ?? []).filter((v): v is number => v !== null).filter((v) => v < Math.max(...vals) * 3));
  const W = 520;
  const H = 200;
  const bw = W / STAGES.length;
  const y = (v: number) => H - 24 - (v / max) * (H - 50);
  const cur = STAGES.indexOf(p.age < 4 ? '1-3' : p.age < 9 ? '4-8' : p.age < 14 ? '9-13' : p.age < 19 ? '14-18' : p.age < 31 ? '19-30' : p.age < 51 ? '31-50' : p.age < 71 ? '51-70' : '71+');
  return (
    <div className="card pad">
      <h2 className="h3">Across a lifetime</h2>
      <p className="small muted">Daily need by age ({n.unit}). Your stage is highlighted.</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="stage-chart" role="img" aria-label={`${n.name} needs by age for males and females`}>
        {STAGES.map((st, i) => {
          const m = n.male[i];
          const f = n.female[i];
          const x = i * bw;
          return (
            <g key={st}>
              {i === cur && <rect x={x + 2} y={4} width={bw - 4} height={H - 8} rx={10} className="sc-cur" />}
              {f !== null && <rect x={x + bw * 0.2} y={y(f)} width={bw * 0.28} height={H - 24 - y(f)} rx={4} className="sc-f" />}
              {m !== null && <rect x={x + bw * 0.52} y={y(m)} width={bw * 0.28} height={H - 24 - y(m)} rx={4} className="sc-m" />}
              <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="sc-label">
                {st}
              </text>
              {f !== null && (
                <text x={x + bw * 0.34} y={y(f) - 4} textAnchor="middle" className="sc-val">
                  {num(f)}
                </text>
              )}
              {m !== null && m !== f && (
                <text x={x + bw * 0.66} y={y(m) - 4} textAnchor="middle" className="sc-val">
                  {num(m)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="row small">
        <span className="legend f" /> Female <span className="legend m" /> Male
      </div>
    </div>
  );
}
