import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { FoodPic } from '../components/FoodPic';
import { Icon } from '../components/Icon';
import { ConfirmButton, Emoji, ExtLink, PageHead, Seg, Stepper } from '../components/ui';
import { AVOID, CLAIMS, EXAMPLES, FINE, HABITS, PANTRY, SWAPS, TIERS, TRICKS, type AvoidItem } from '../data/labels';
import { REFS } from '../data/refs';
import { num } from '../lib/format';
import { analyse, BLANK, FIELDS, FLAGS, HALF_DAY, MICROS, PER100, pctOf, SALT_PER_MG_SODIUM, SHARE, VERDICT, type Analysis, type Budgets, type FieldKey, type LabelInput, type Lens, type Level, type MicroKey, type Row } from '../lib/label';
import { FOOD_BY_ID } from '../lib/nutrition';
import { labels } from '../state/labels';
import { useSettings } from '../state/settings';

const SECTIONS: [string, string][] = [
  ['lc-scan', '30-second scan'],
  ['lc-check', 'Check a label'],
  ['lc-numbers', 'The numbers'],
  ['lc-avoid', 'What to avoid'],
  ['lc-tricks', 'Label tricks'],
  ['lc-swaps', 'Swaps'],
];

/** Short in-text citations for the references this page uses. */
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

const PAGE_REFS = ['ukFop', 'fdaLabel', 'eu1924', 'nutriGrade', 'icmrDgi', 'whoSugar', 'whoSalt', 'whoTrans', 'fssaiTrans', 'hollandsPortion', ...new Set(AVOID.flatMap((a) => a.refs))].filter((r, i, all) => all.indexOf(r) === i);

const LEVEL_WORD: Record<Level, string> = { low: 'low', med: 'medium', high: 'high' };

export default function Labels() {
  const prof = useSettings().profile;
  const st = labels.use();
  const a = useMemo(() => analyse(st.draft, prof), [st.draft, prof]);

  const loadExample = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (ex) labels.set((s) => ({ ...s, draft: structuredClone(ex.input) }));
  };

  return (
    <div className="page wide-page labels-page">
      <PageHead
        eyebrow="Label check · packaged food"
        emoji="label"
        title={
          <>
            Read the back, <em>not the front.</em>
          </>
        }
        lede="Packaged food is part of real life — especially living alone on a 9-to-5. Here’s how to read a label in 30 seconds, the exact numbers to accept or reject a pack by (per serving and per 100 g), and what to avoid and why."
      />
      <SectionNav />
      <Scan />
      <Checker a={a} input={st.draft} />
      <Numbers b={a.b} onOpenExample={() => loadExample('biscuits')} />
      <Avoid />
      <Tricks />
      <Swaps />
      <Sources />
      <p className="small muted disclaimer">
        Thresholds are the UK front-of-pack traffic lights (per 100 g / 100 ml), WHO daily limits for free sugars, saturated fat and sodium, and the FDA’s 5% / 20% Daily Value rule for portions. Example labels show typical values for illustration — always use the numbers on your own pack. This is education, not medical advice: people with diabetes, high blood pressure, kidney disease, allergies or in pregnancy should follow their own doctor’s or dietitian’s targets.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- navigation

function scrollToId(id: string) {
  const reduce = document.documentElement.dataset.motion === 'reduced';
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

function SectionNav() {
  const [active, setActive] = useState(SECTIONS[0][0]);
  useEffect(() => {
    const els = SECTIONS.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-25% 0px -65% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return (
    <nav className="lc-nav" aria-label="On this page">
      {SECTIONS.map(([id, label]) => (
        <button key={id} type="button" className={`chip ${active === id ? 'on' : ''}`} aria-current={active === id ? 'true' : undefined} onClick={() => scrollToId(id)}>
          {label}
        </button>
      ))}
    </nav>
  );
}

// ---------------------------------------------------------------- 30-second scan

function Scan() {
  const steps: [string, ReactNode][] = [
    ['Flip the pack', 'The front is marketing. The nutrition table and the ingredient list are the facts.'],
    ['How much will you really eat?', 'Serving size × the servings you’ll actually eat — often the whole pack.'],
    [
      'Count the reds per 100 g',
      <>
        Sugar &gt; 22.5 g · saturated fat &gt; 5 g · salt &gt; 1.5 g (sodium &gt; 600 mg). Drinks: sugar &gt; 11.25 g per 100 ml.
      </>,
    ],
    ['Read the first three ingredients', 'Sugar or maida up top is a warning. “Hydrogenated” or “vanaspati” anywhere is a straight reject.'],
    ['Decide', '0 reds: accept · 1 red: limit · 2+ reds, any trans fat, or one portion over half your day’s limit: reject.'],
  ];
  return (
    <section id="lc-scan" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">30-second scan</p>
          <h2 className="h2">
            Five steps, <em>in the aisle.</em>
          </h2>
        </div>
      </div>
      <ol className="lc-scan">
        {steps.map(([t, d], i) => (
          <li key={t} className="card pad">
            <span className="lc-step num">{i + 1}</span>
            <h3 className="h3">{t}</h3>
            <p className="small muted">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------- the checker

const setDraft = (patch: Partial<LabelInput>) => labels.set((s) => ({ ...s, draft: { ...s.draft, ...patch } }));
const setValue = (key: FieldKey | MicroKey, x: number | null) =>
  labels.set((s) => {
    const v = { ...s.draft.v };
    if (x === null) delete v[key];
    else v[key] = x;
    return { ...s, draft: { ...s.draft, v } };
  });

function NumField({ label, unit, hint, value, onChange, id }: { label: ReactNode; unit?: string; hint?: string; value: number | null | undefined; onChange: (v: number | null) => void; id: string }) {
  return (
    <label className="field lc-num" htmlFor={id}>
      <span>
        {label}
        {hint && <small className="muted"> · {hint}</small>}
      </span>
      <span className="lc-num-box">
        <input
          id={id}
          className="input num"
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={value ?? ''}
          placeholder="—"
          onChange={(e) => {
            const raw = e.target.value;
            const n = Number(raw);
            onChange(raw === '' || Number.isNaN(n) ? null : Math.max(0, n));
          }}
        />
        {unit && <em>{unit}</em>}
      </span>
    </label>
  );
}

function Checker({ a, input }: { a: Analysis; input: LabelInput }) {
  const drink = input.kind === 'drink';
  const g = drink ? 'ml' : 'g';
  const packN = input.servingsPerPack ?? 0;

  const toggleSalt = (salt: boolean) => {
    if (salt === input.saltMode) return;
    const cur = input.v.sodium;
    const next = cur === undefined ? undefined : salt ? Math.round(cur * SALT_PER_MG_SODIUM * 100) / 100 : Math.round(cur / SALT_PER_MG_SODIUM / 1000);
    labels.set((s) => ({ ...s, draft: { ...s.draft, saltMode: salt, v: next === undefined ? s.draft.v : { ...s.draft.v, sodium: next } } }));
  };

  return (
    <section id="lc-check" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">Check a label</p>
          <h2 className="h2">
            Accept or reject <em>this pack?</em>
          </h2>
          <p className="muted">Copy the numbers from the back of the pack — per serving or per 100 g, whichever is easier. Mojo converts both ways, scales to what you’ll actually eat, and grades it against your own daily limits.</p>
        </div>
      </div>

      <div className="lc-layout">
        <div className="card pad lc-form">
          <div className="row between">
            <select className="input lc-example-pick" value="" onChange={(e) => e.target.value && labels.set((s) => ({ ...s, draft: structuredClone(EXAMPLES.find((x) => x.id === e.target.value)!.input) }))} aria-label="Load an example label">
              <option value="">Load an example label…</option>
              {EXAMPLES.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
            <button type="button" className="btn ghost small" onClick={() => setDraft(structuredClone(BLANK))}>
              <Icon name="trash" size={15} /> Clear
            </button>
          </div>

          <label className="field">
            <span>Product</span>
            <input className="input" placeholder="e.g. chocolate cream biscuits" value={input.name} onChange={(e) => setDraft({ name: e.target.value })} />
          </label>

          <div className="lc-segs">
            <div className="field">
              <span>It’s a</span>
              <Seg small label="Food or drink" value={input.kind} onChange={(kind) => setDraft({ kind })} options={[{ value: 'food', label: 'Food' }, { value: 'drink', label: 'Drink' }]} />
            </div>
            <div className="field">
              <span>Eaten as a</span>
              <Seg small label="Snack or meal" value={input.occasion} onChange={(occasion) => setDraft({ occasion })} options={[{ value: 'snack', label: 'Snack' }, { value: 'meal', label: 'Meal' }]} />
            </div>
            <div className="field">
              <span>Numbers I’m copying are</span>
              <Seg small label="Label column" value={input.basis} onChange={(basis) => setDraft({ basis })} options={[{ value: 'serving', label: 'Per serving' }, { value: '100g', label: drink ? 'Per 100 ml' : 'Per 100 g' }]} />
            </div>
          </div>

          <div className="lc-pack">
            <NumField id="lc-serving" label="Serving size" unit={g} value={input.serving} onChange={(serving) => setDraft({ serving })} />
            <NumField id="lc-servings" label="Servings per pack" value={input.servingsPerPack} onChange={(servingsPerPack) => setDraft({ servingsPerPack })} />
            <div className="field">
              <span>You’ll eat</span>
              <div className="row">
                <Stepper label="servings you will eat" value={input.eaten} min={0.5} max={100} step={0.5} onChange={(eaten) => setDraft({ eaten })} unit={input.eaten === 1 ? 'serving' : 'servings'} />
                {packN > 0 && (
                  <button type="button" className={`chip ${Math.abs(input.eaten - packN) < 1e-9 ? 'on' : ''}`} onClick={() => setDraft({ eaten: packN })}>
                    Whole pack
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="label lc-sub">
            Nutrition table <span className="muted">· {input.basis === 'serving' ? 'per serving' : `per 100 ${g}`} · leave blank if not listed</span>
          </p>
          <div className="lc-fields">
            {FIELDS.map((f) =>
              f.key === 'sodium' ? (
                <div key={f.key} className="lc-sodium">
                  <NumField id="lc-sodium" label={input.saltMode ? 'Salt' : 'Sodium'} unit={input.saltMode ? 'g' : 'mg'} value={input.v.sodium} onChange={(x) => setValue('sodium', x)} />
                  <Seg small label="Sodium or salt" value={input.saltMode ? 'salt' : 'sodium'} onChange={(m) => toggleSalt(m === 'salt')} options={[{ value: 'sodium', label: 'Sodium mg' }, { value: 'salt', label: 'Salt g' }]} />
                </div>
              ) : (
                <NumField key={f.key} id={`lc-${f.key}`} label={f.label} unit={f.unit} hint={'hint' in f ? f.hint : undefined} value={input.v[f.key]} onChange={(x) => setValue(f.key, x)} />
              ),
            )}
          </div>

          <details className="lc-more" open={MICROS.some((m) => input.v[m.key] !== undefined) || undefined}>
            <summary>Fortified with vitamins or minerals? (optional)</summary>
            <div className="lc-fields">
              {MICROS.map((m) => (
                <NumField key={m.key} id={`lc-${m.key}`} label={m.label} unit={m.unit} hint={m.hint || undefined} value={input.v[m.key]} onChange={(x) => setValue(m.key, x)} />
              ))}
            </div>
            <p className="small muted">Enter amounts in the same column as the table above. Fortification is a bonus — it never cancels a red.</p>
          </details>

          <p className="label lc-sub">Ingredients · tick what you see</p>
          <div className="lc-flags">
            {FLAGS.map((f) => (
              <label key={f.key} className={`lc-flag t-${f.tone} ${input.flags[f.key] ? 'on' : ''}`}>
                <input type="checkbox" checked={!!input.flags[f.key]} onChange={(e) => setDraft({ flags: { ...input.flags, [f.key]: e.target.checked } })} />
                <span>{f.label}</span>
              </label>
            ))}
          </div>
        </div>

        <aside className="lc-side">
          <div id="lc-result" className="card pad sticky lc-out" aria-live="polite">
            {a.ready ? <Result a={a} input={input} /> : <Waiting a={a} />}
          </div>
          <SavedList />
        </aside>
      </div>
      {a.ready && <MiniVerdict a={a} />}
    </section>
  );
}

/** On a phone the result sits below the form: a small pill above the dock keeps the verdict in sight while typing. */
function MiniVerdict({ a }: { a: Analysis }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const form = document.querySelector('.lc-form');
    const out = document.getElementById('lc-result');
    if (!form || !out) return;
    const seen = { form: false, out: false };
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.target === form ? 'form' : 'out'] = e.isIntersecting;
      setShow(seen.form && !seen.out);
    });
    io.observe(form);
    io.observe(out);
    return () => io.disconnect();
  }, []);
  const V = VERDICT[a.portion.verdict];
  return (
    <button type="button" className={`lc-mini v-${V.tone} ${show ? 'on' : ''}`} tabIndex={show ? 0 : -1} aria-hidden={!show} onClick={() => scrollToId('lc-result')}>
      <Emoji name={V.emoji} size={26} />
      <b>{V.title}</b>
      <span className="small muted">
        {a.portion.reds.length} red · {a.portion.ambers.length} amber
      </span>
      <Icon name="down" size={16} />
    </button>
  );
}

function Waiting({ a }: { a: Analysis }) {
  return (
    <div className="center lc-wait">
      <Emoji name="search" size={64} />
      <p className="h3">Waiting for the label</p>
      <p className="small muted">
        Add the {a.missing.length ? a.missing.join(', ') : 'numbers'} to see the verdict — or load an example label above.
      </p>
    </div>
  );
}

function Result({ a, input }: { a: Analysis; input: LabelInput }) {
  const g = input.kind === 'drink' ? 'ml' : 'g';
  const j = a.portion;
  const V = VERDICT[j.verdict];
  const eatenWord = `${num(input.eaten)} serving${input.eaten === 1 ? '' : 's'}`;
  const pack = a.pack;
  const save = () => {
    const name = input.name.trim() || 'Untitled product';
    labels.set((s) => {
      const rest = s.saved.filter((x) => x.name.toLowerCase() !== name.toLowerCase());
      return { ...s, saved: [{ id: `l${Date.now().toString(36)}`, name, verdict: j.verdict, at: new Date().toISOString(), input: structuredClone({ ...input, name }) }, ...rest].slice(0, 60) };
    });
  };

  return (
    <>
      <div className={`lc-verdict v-${V.tone}`}>
        <Emoji name={V.emoji} size={58} />
        <div>
          <p className="eyebrow">
            {input.name.trim() || 'This pack'} · {eatenWord}
            {a.grams.portion ? ` (${num(a.grams.portion)} ${g})` : ''}
          </p>
          <h3 className="h2">{V.title}</h3>
          <p className="small">{V.sub}</p>
        </div>
      </div>
      {j.reasons.length > 0 ? (
        <ul className="lc-reasons small">
          {j.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ) : (
        <p className="small muted">No reds for sugar, saturated fat or salt — on either lens.</p>
      )}
      <p className="small muted">
        {j.reds.length} red · {j.ambers.length} amber, judged on sugar, saturated fat, sodium and trans fat.
      </p>
      {a.missing.length > 0 && <p className="small warn-text">Not entered: {a.missing.join(', ')} — the verdict can’t check {a.missing.length > 1 ? 'them' : 'it'}.</p>}
      {pack && pack.verdict !== j.verdict && (
        <p className={`lc-packnote v-${VERDICT[pack.verdict].tone}`}>
          <b>If you finish the pack</b> ({input.servingsPerPack} servings{a.grams.pack ? `, ${num(a.grams.pack)} ${g}` : ''}): <b>{VERDICT[pack.verdict].title.toLowerCase()}</b>. {pack.reasons[0] ?? (pack.ambers.length ? `${pack.ambers.map((r) => r.label).join(', ')} in the amber zone.` : '')}
        </p>
      )}

      <div className="table-wrap lc-tablewrap">
        <table className="data lc-table">
          <thead>
            <tr>
              <th scope="col">Nutrient</th>
              <th scope="col" className="n">
                Per 100 {g}
              </th>
              <th scope="col" className="n">
                You eat
                <small>{a.grams.portion ? `${num(a.grams.portion)} ${g}` : eatenWord}</small>
              </th>
              <th scope="col" className="n">
                Whole pack
                <small>{a.grams.pack ? `${num(a.grams.pack)} ${g}` : 'servings?'}</small>
              </th>
            </tr>
          </thead>
          <tbody>
            {a.rows.map((r) => (
              <ResultRow key={r.key} r={r} g={g} />
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted lc-legend">
        <i className="lv lv-low" /> low <i className="lv lv-med" /> medium <i className="lv lv-high" /> high · % = share of your daily limit ({num(a.b.kcal)} kcal day{a.b.personal ? '' : ', reference adult'})
      </p>

      {(a.goods.length > 0 || a.nutriGrade) && (
        <div className="lc-goods">
          {a.nutriGrade && <span className={`ng ng-${a.nutriGrade}`} title="Approximate Nutri-Grade from sugar and saturated fat per 100 ml">Nutri-Grade ≈ {a.nutriGrade}</span>}
          {a.goods.map((x) => (
            <span key={x} className="tag good">
              {x}
            </span>
          ))}
        </div>
      )}
      {a.notes.length > 0 && (
        <ul className="lc-notes small">
          {a.notes.map((n) => (
            <li key={n.text} className={`t-${n.tone}`}>
              {n.text}
            </li>
          ))}
        </ul>
      )}
      <div className="row">
        <button type="button" className="btn primary small" onClick={save}>
          <Icon name="plus" size={15} /> Save to my list
        </button>
        <span className="small muted">Keep a list of the packs you’ve already checked.</span>
      </div>
    </>
  );
}

function Cell({ v, unit, level, share, extra }: { v: number | null; unit: string; level?: Level; share?: number; extra?: string }) {
  if (v === null) return <td className="n muted">—</td>;
  return (
    <td className="n">
      <span className="lc-cell">
        {level && <i className={`lv lv-${level}`} title={LEVEL_WORD[level]} />}
        {num(v)} {unit}
      </span>
      {(share !== undefined || extra) && (
        <small>
          {share !== undefined ? `${pctOf(share)} of day` : ''}
          {share !== undefined && extra ? ' · ' : ''}
          {extra}
        </small>
      )}
    </td>
  );
}

function ResultRow({ r, g }: { r: Row; g: string }) {
  const tsp = (x: number | null) => (r.key === 'sugar' && x !== null && x >= 1 ? `${num(x / 4)} tsp` : undefined);
  const salt = (x: number | null) => (r.key === 'sodium' && x !== null ? `${num(x * SALT_PER_MG_SODIUM)} g salt` : undefined);
  const extra = (x: number | null) => tsp(x) ?? salt(x);
  const cellLevel = (lens: Lens) => (r.positive ? undefined : r.lens[lens]);
  return (
    <tr className={r.judged ? '' : 'lc-context'}>
      <th scope="row">
        {r.label}
        {r.note && <small className="muted">{r.note}</small>}
      </th>
      <Cell v={r.per100} unit={r.unit} level={r.positive ? undefined : r.l100} extra={extra(r.per100) ?? (r.key === 'energy' || r.positive ? undefined : `per 100 ${g}`)} />
      <Cell v={r.portion} unit={r.unit} level={cellLevel('portion')} share={r.share.portion} extra={extra(r.portion)} />
      <Cell v={r.pack} unit={r.unit} level={cellLevel('pack')} share={r.share.pack} extra={extra(r.pack)} />
    </tr>
  );
}

function SavedList() {
  const saved = labels.use().saved;
  if (!saved.length) return null;
  return (
    <div className="card pad lc-saved">
      <div className="row between">
        <h3 className="h3">My checked packs</h3>
        <ConfirmButton className="btn ghost small" ask="Tap again to clear all" onConfirm={() => labels.set((s) => ({ ...s, saved: [] }))}>
          Clear all
        </ConfirmButton>
      </div>
      <ul>
        {saved.map((x) => {
          const V = VERDICT[x.verdict];
          return (
            <li key={x.id}>
              <button
                type="button"
                className="lc-saved-item"
                onClick={() => {
                  labels.set((s) => ({ ...s, draft: structuredClone(x.input) }));
                  scrollToId('lc-check');
                }}
                title="Open in the checker"
              >
                <Emoji name={V.emoji} size={26} />
                <span>
                  <b>{x.name}</b>
                  <small className="muted">
                    {V.title} · {new Date(x.at).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                  </small>
                </span>
              </button>
              <button type="button" className="icon-btn sm" aria-label={`Remove ${x.name}`} onClick={() => labels.set((s) => ({ ...s, saved: s.saved.filter((y) => y.id !== x.id) }))}>
                <Icon name="close" size={14} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- the numbers

const r1 = (v: number) => (v >= 100 ? Math.round(v / 10) * 10 : v >= 10 ? Math.round(v) : Math.round(v * 2) / 2);

function Numbers({ b, onOpenExample }: { b: Budgets; onOpenExample: () => void }) {
  const portionRows: { name: string; daily: number; unit: string; note?: string }[] = [
    { name: 'Added / free sugar', daily: b.sugarMax, unit: 'g' },
    { name: 'Saturated fat', daily: b.satFat, unit: 'g' },
    { name: 'Sodium', daily: b.sodium, unit: 'mg' },
  ];
  // the user's biscuit example
  const ex = { sugar: 16, servings: 2 };
  const whole = ex.sugar * ex.servings;
  const minWeightForAmber = (ex.sugar / PER100.food.sugar[1]) * 100;

  return (
    <section id="lc-numbers" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">The numbers</p>
          <h2 className="h2">
            The cut-offs, <em>per 100 g and per serving.</em>
          </h2>
          <p className="muted">Per 100 g tells you what the food is made of and lets you compare brands — it can’t be gamed by a tiny serving size. Per serving tells you what actually goes into you. Use both: a pack has to pass on each.</p>
        </div>
      </div>

      <div className="lc-budget reveal">
        {[
          ['Free sugar', `< ${b.sugarMax} g`, `ideally < ${b.sugarIdeal} g (${num(b.sugarIdeal / 4, 0)} tsp)`],
          ['Saturated fat', `< ${b.satFat} g`, '< 10% of your energy'],
          ['Sodium', `< ${num(b.sodium)} mg`, '= 5 g salt ≈ 1 level tsp'],
          ['Trans fat', '0 g', 'nothing “hydrogenated”'],
          ['Fibre', `≥ ${num(b.fiber)} g`, 'more is better'],
          ['Protein', `≥ ${num(b.protein)} g`, 'spread over meals'],
        ].map(([k, v, s]) => (
          <div key={k} className="card pad lc-bud">
            <small className="label">{k} / day</small>
            <span className="num big">{v}</span>
            <small className="muted">{s}</small>
          </div>
        ))}
      </div>
      <p className="small muted">
        Your daily limits{b.personal ? `, scaled to your estimated ${num(b.kcal)} kcal a day.` : ' for a 2,000 kcal reference adult — add your age, weight and height on '}
        {!b.personal && <a href="#nourish">Nourish</a>}
        {!b.personal && ' to personalise them.'} Sources: <ExtLink href={REFS.whoSugar.url}>WHO sugars</ExtLink> · <ExtLink href={REFS.whoSalt.url}>WHO sodium</ExtLink> · <ExtLink href={REFS.whoTrans.url}>WHO trans fat</ExtLink>
      </p>

      <div className="lc-two">
        <div className="card pad">
          <h3 className="h3">Per 100 g — foods</h3>
          <ThreshTable kind="food" />
        </div>
        <div className="card pad">
          <h3 className="h3">Per 100 ml — drinks</h3>
          <ThreshTable kind="drink" />
          <p className="small muted">
            <b>Singapore’s Nutri-Grade</b> grades drinks on sugar and saturated fat per 100 ml: <b>A</b> ≤ 1 g and ≤ 0.7 g with no sweetener · <b>B</b> ≤ 5 g and ≤ 1.2 g · <b>C</b> ≤ 10 g and ≤ 2.8 g · <b>D</b> above that. Aim for A or B for everyday drinks. <ExtLink href={REFS.nutriGrade.url}>HPB</ExtLink>
          </p>
        </div>
      </div>
      <p className="small muted">
        <b>Look for</b> as well: fibre ≥ 3 g per 100 g (a “source”) or ≥ 6 g (“high”), and protein ≥ 12% of the energy (protein g × 4 ÷ kcal; ≥ 20% is “high”). Per-100 g colours: UK front-of-pack scheme. <ExtLink href={REFS.ukFop.url}>DHSC & FSA 2016</ExtLink>
      </p>

      <div className="card pad lc-portion">
        <h3 className="h3">Per serving — the amount you’ll actually eat</h3>
        <p className="small muted">
          A snack should use no more than about 10% of a daily limit, and over 20% is high (the FDA’s “20% Daily Value is a lot” rule). A meal can use up to 20%, and over 30% is high. Numbers below are for your limits.
        </p>
        <div className="table-wrap">
          <table className="data lc-compact lc-portion-table">
            <thead>
              <tr>
                <th>Per portion</th>
                <th className="n">
                  Snack<small>accept · reject</small>
                </th>
                <th className="n">
                  Meal<small>accept · reject</small>
                </th>
              </tr>
            </thead>
            <tbody>
              {portionRows.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  {(['snack', 'meal'] as const).map((o) => (
                    <td key={o} className="n">
                      <span className="good-text">
                        ≤ {num(r1(r.daily * SHARE[o][0]))} {r.unit}
                      </span>
                      <span className="bad-text">
                        &gt; {num(r1(r.daily * SHARE[o][1]))} {r.unit}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Energy (context)</th>
                <td className="n">~{num(r1(b.kcal * 0.1))} kcal</td>
                <td className="n">
                  ~{num(r1(b.kcal * 0.25))}–{num(r1(b.kcal * 0.35))} kcal
                </td>
              </tr>
              <tr>
                <th scope="row">Fibre (look for)</th>
                <td className="n good-text">≥ {num(r1(b.fiber * 0.1))} g</td>
                <td className="n good-text">≥ {num(r1(b.fiber * 0.25))} g</td>
              </tr>
              <tr>
                <th scope="row">Protein (look for)</th>
                <td className="n good-text">≥ {num(r1(b.protein * 0.1))} g</td>
                <td className="n good-text">≥ {num(r1(b.protein * 0.3))} g</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          <b>Hard stop:</b> if one portion uses {pctOf(HALF_DAY)} or more of a day’s sugar, saturated fat or sodium, reject it whatever else it has going for it. <ExtLink href={REFS.fdaLabel.url}>FDA: 5% low, 20% high</ExtLink>
        </p>
      </div>

      <div className="lc-two">
        <div className="card pad">
          <h3 className="h3">Micronutrients on the label</h3>
          <p className="small">
            <b>Sodium is the one that decides</b> — it’s graded above. The rest are bonuses: a serving with ≥ 10% of your daily need is a <i>good source</i>, ≥ 20% an <i>excellent source</i>. For vegetarians, B12, vitamin D and calcium in fortified milks, soy milks and cereals are genuinely useful — when the sugar passes.
          </p>
          <div className="table-wrap">
            <table className="data lc-compact">
              <thead>
                <tr>
                  <th>Per serving</th>
                  <th className="n">Your day</th>
                  <th className="n">
                    Good<small>≥ 10%</small>
                  </th>
                  <th className="n">
                    Excellent<small>≥ 20%</small>
                  </th>
                </tr>
              </thead>
              <tbody>
                {MICROS.map((m) => (
                  <tr key={m.key}>
                    <th scope="row">{m.label}</th>
                    <td className="n">
                      {num(b.micro[m.key])} {m.unit}
                    </td>
                    <td className="n">
                      {num(b.micro[m.key] * 0.1)} {m.unit}
                    </td>
                    <td className="n">
                      {num(b.micro[m.key] * 0.2)} {m.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted">Indian labels show %RDA per serve; US labels show %Daily Value — both use a 2,000 kcal adult. Fortification never cancels a red.</p>
        </div>
        <div className="card pad">
          <h3 className="h3">Handy conversions</h3>
          <ul className="lc-conv">
            <li>
              <b>4 g sugar</b> ≈ 1 teaspoon
            </li>
            <li>
              <b>Salt = sodium × 2.5</b> · 1 g salt = 400 mg sodium
            </li>
            <li>
              <b>1 level tsp salt</b> ≈ 5 g ≈ 2,000 mg sodium
            </li>
            <li>
              <b>Per 100 g</b> = per serving ÷ serving weight × 100
            </li>
            <li>
              <b>kcal</b> = kJ ÷ 4.184
            </li>
            <li>
              <b>Vitamin D:</b> 1 µg = 40 IU
            </li>
            <li>
              <b>Protein share</b> = protein g × 4 ÷ kcal
            </li>
          </ul>
        </div>
      </div>

      <div className="card pad lc-example">
        <div className="lc-example-head">
          <Emoji name="cookie" size={64} />
          <div>
            <p className="eyebrow">Your example, worked through</p>
            <h3 className="h2">
              4 biscuits, serving = 2, <em>16 g sugar</em> per serving.
            </h3>
          </div>
        </div>
        <ol className="lc-steps">
          <li>
            <b>Per serving (2 biscuits):</b> 16 g = 4 teaspoons = {pctOf(ex.sugar / b.sugarMax)} of your {b.sugarMax} g daily sugar limit, and {pctOf(ex.sugar / b.sugarIdeal)} of the {b.sugarIdeal} g ideal. A snack goes red above {num(r1(b.sugarMax * SHARE.snack[1]))} g. <span className="tag bad">Red</span>
          </li>
          <li>
            <b>The whole pack (4 biscuits):</b> {whole} g = {whole / 4} teaspoons = {pctOf(whole / b.sugarMax)} of your daily limit — {whole > b.sugarIdeal ? 'more than a whole day’s ideal sugar' : 'most of a day’s ideal sugar'} in four biscuits. Over half a day’s limit in one sitting is a reject on its own. <span className="tag bad">Reject</span>
          </li>
          <li>
            <b>Per 100 g:</b> sugar per 100 g = 16 ÷ (weight of 2 biscuits) × 100. Two biscuits would have to weigh more than {num(minWeightForAmber, 0)} g just to get down to amber (22.5 g). Two biscuits carrying 16 g of sugar usually weigh 30–40 g, which works out to 40–53 g of sugar per 100 g. <span className="tag bad">Red</span>
          </li>
        </ol>
        <p>
          <b>Verdict: reject as an everyday snack.</b> If you want one, have <b>one biscuit</b> (4 g, a teaspoon of sugar) with your tea and put the rest away — or try a swap below. Then check its saturated fat: cream biscuits are usually made with palm fat and go red there too.
        </p>
        <div className="row">
          <button
            type="button"
            className="btn"
            onClick={() => {
              onOpenExample();
              scrollToId('lc-check');
            }}
          >
            Open it in the checker <Icon name="up" size={16} />
          </button>
          <span className="small muted">Then type in your pack’s real serving weight.</span>
        </div>
      </div>
    </section>
  );
}

function ThreshTable({ kind }: { kind: 'food' | 'drink' }) {
  const t = PER100[kind];
  const u = kind === 'drink' ? '100 ml' : '100 g';
  const rows: [string, ReactNode, ReactNode, ReactNode][] = [
    ['Sugars', `≤ ${t.sugar[0]} g`, `${t.sugar[0]}–${t.sugar[1]} g`, `> ${t.sugar[1]} g`],
    ['Saturated fat', `≤ ${t.satFat[0]} g`, `${t.satFat[0]}–${t.satFat[1]} g`, `> ${t.satFat[1]} g`],
    [
      'Salt',
      <>
        ≤ {t.salt[0]} g<small>{num(t.salt[0] / SALT_PER_MG_SODIUM)} mg sodium</small>
      </>,
      `${t.salt[0]}–${t.salt[1]} g`,
      <>
        &gt; {t.salt[1]} g<small>{num(t.salt[1] / SALT_PER_MG_SODIUM)} mg sodium</small>
      </>,
    ],
    ['Total fat', `≤ ${t.fat[0]} g`, `${t.fat[0]}–${t.fat[1]} g`, `> ${t.fat[1]} g`],
    ['Trans fat', '0 g', 'trace, dairy only', 'any “hydrogenated”'],
  ];
  return (
    <div className="table-wrap">
      <table className="data lc-thresh">
        <thead>
          <tr>
            <th>Per {u}</th>
            <th className="n">
              <i className="lv lv-low" /> Accept
            </th>
            <th className="n">
              <i className="lv lv-med" /> Limit
            </th>
            <th className="n">
              <i className="lv lv-high" /> Reject
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([n, a, m, r]) => (
            <tr key={n}>
              <th scope="row">{n}</th>
              <td className="n">{a}</td>
              <td className="n">{m}</td>
              <td className="n">{r}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------- what to avoid

function Refs({ ids }: { ids: string[] }) {
  return (
    <p className="small muted lc-refs">
      Sources:{' '}
      {ids.map((r, i) => (
        <span key={r}>
          {i > 0 && ' · '}
          <ExtLink href={REFS[r].url}>{CITE[r] ?? REFS[r].who}</ExtLink>
        </span>
      ))}
    </p>
  );
}

function AvoidCard({ x }: { x: AvoidItem }) {
  return (
    <article className={`card pad avoid-card tier-${x.tier}`}>
      <div className="row between avoid-top">
        <h4 className="h3">{x.title}</h4>
        <span className={`tag ev-${x.evidence.toLowerCase()}`}>{x.evidence} evidence</span>
      </div>
      <div className="avoid-names" aria-label="How it appears on labels">
        {x.names.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <dl className="avoid-dl">
        <div>
          <dt>Found in</dt>
          <dd>{x.where}</dd>
        </div>
        <div className="avoid-limit">
          <dt>How much is OK</dt>
          <dd>{x.limit}</dd>
        </div>
        <div>
          <dt>What it does</dt>
          <dd>{x.harm}</dd>
        </div>
        <div>
          <dt>Long term</dt>
          <dd>{x.longTerm}</dd>
        </div>
      </dl>
      <Refs ids={x.refs} />
    </article>
  );
}

function Avoid() {
  return (
    <section id="lc-avoid" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">What to avoid</p>
          <h2 className="h2">
            Must, should, <em>ideally.</em>
          </h2>
          <p className="muted">Ranked by how strong the evidence of harm is — with the names each one hides under, how much is acceptable, what it does now, and what years of it do.</p>
        </div>
      </div>
      {TIERS.map((t) => (
        <div key={t.id} className={`avoid-tier tier-${t.id}`}>
          <div className="avoid-tier-head">
            <Emoji name={t.emoji} size={44} />
            <div>
              <h3 className="h2">{t.title}</h3>
              <p className="small">
                <b>{t.tag}.</b> <span className="muted">{t.blurb}</span>
              </p>
            </div>
          </div>
          <div className="avoid-grid">
            {AVOID.filter((x) => x.tier === t.id).map((x) => (
              <AvoidCard key={x.id} x={x} />
            ))}
          </div>
        </div>
      ))}
      <div className="card pad lc-fine">
        <div className="avoid-tier-head">
          <Emoji name="check" size={44} />
          <div>
            <h3 className="h2">No need to fear</h3>
            <p className="small muted">Common worries the evidence doesn’t support — so you can spend your attention on sugar, salt and fat instead.</p>
          </div>
        </div>
        <div className="lc-fine-grid">
          {FINE.map((f) => (
            <div key={f.title}>
              <b>{f.title}</b>
              <p className="small muted">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- tricks

function Tricks() {
  return (
    <section id="lc-tricks" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">Label tricks</p>
          <h2 className="h2">
            How packs <em>look healthier</em> than they are.
          </h2>
        </div>
      </div>
      <div className="lc-tricks">
        {TRICKS.map((t) => (
          <div key={t.title} className="card pad lc-trick">
            <h3 className="h3">{t.title}</h3>
            <p className="small muted">{t.how}</p>
            <p className="small lc-fix">
              <Icon name="check" size={15} /> {t.fix}
            </p>
          </div>
        ))}
      </div>
      <div className="card pad lc-claims">
        <h3 className="h3">What the front-of-pack claims are allowed to mean</h3>
        <p className="small muted">EU rules; countries following Codex, including India, use similar cut-offs for sugar, fat, salt and fibre claims.</p>
        <div className="table-wrap">
          <table className="data lc-compact">
            <thead>
              <tr>
                <th>Claim</th>
                <th>Foods</th>
                <th>Drinks</th>
              </tr>
            </thead>
            <tbody>
              {CLAIMS.map(([c, f, d]) => (
                <tr key={c}>
                  <th scope="row">“{c}”</th>
                  <td>{f}</td>
                  <td className="muted">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Refs ids={['eu1924']} />
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- swaps

function Swaps() {
  return (
    <section id="lc-swaps" className="section lc-anchor">
      <div className="section-head">
        <div>
          <p className="eyebrow">Swaps for a 9-to-5</p>
          <h2 className="h2">
            Living alone, short on time — <em>still doable.</em>
          </h2>
          <p className="muted">You don’t have to give up packaged food. Swap the reds for packs that are barely processed, and keep the ultra-processed ones for treats.</p>
        </div>
      </div>
      <div className="card pad">
        <div className="table-wrap">
          <table className="data lc-compact lc-swaps">
            <thead>
              <tr>
                <th>Instead of</th>
                <th>Try</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {SWAPS.map((s) => (
                <tr key={s.from}>
                  <th scope="row">{s.from}</th>
                  <td>{s.to}</td>
                  <td className="muted">{s.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="lc-two">
        <div className="card pad">
          <div className="row">
            <Emoji name="cart" size={40} />
            <h3 className="h3">Packaged foods worth keeping</h3>
          </div>
          <p className="small muted">Minimally processed, quick, and they pass the label check.</p>
          <div className="lc-pantry">
            {PANTRY.map((p) => {
              const f = FOOD_BY_ID[p.id];
              if (!f) return null;
              return (
                <div key={p.id} className="lc-pantry-item">
                  <FoodPic food={f} size={44} />
                  <span className="small">{p.tip}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card pad">
          <h3 className="h3">Habits that do the work for you</h3>
          <ul className="lc-habits">
            {HABITS.map((h) => (
              <li key={h} className="small">
                {h}
              </li>
            ))}
          </ul>
          <Refs ids={['hollandsPortion']} />
        </div>
      </div>
    </section>
  );
}

function Sources() {
  return (
    <section className="section">
      <div className="card pad prose">
        <h2 className="h3">Sources</h2>
        <ol className="refs">
          {PAGE_REFS.map((id) =>
            REFS[id] ? (
              <li key={id}>
                <ExtLink href={REFS[id].url}>{REFS[id].title}</ExtLink>
                <small className="muted">
                  {' '}
                  — {REFS[id].who}, {REFS[id].year}
                </small>
              </li>
            ) : null,
          )}
        </ol>
      </div>
    </section>
  );
}
