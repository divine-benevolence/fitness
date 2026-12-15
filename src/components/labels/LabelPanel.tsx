import { useEffect, useState } from 'react';
import { amounts, FLAGS, MICROS, PER100, SALT_PER_MG_SODIUM, switchBasis, VERDICT, type Analysis, type FieldKey, type FlagKey, type LabelInput, type Level, type MicroKey, type Verdict } from '../../lib/label';
import { productUrl } from '../../lib/off';
import { num } from '../../lib/format';
import { makeGuess, saveDraftToShelf, type LabelState } from '../../state/labels';
import { Icon } from '../Icon';
import { ExtLink, Seg, Stepper } from '../ui';
import { Info } from './Info';
import { ProductPic, Stamp, StampPending } from './Stamp';

type Row = { k: FieldKey; label: string; unit: string; sub?: boolean };
const ROWS: Row[] = [
  { k: 'energy', label: 'Energy', unit: 'kcal' },
  { k: 'protein', label: 'Protein', unit: 'g' },
  { k: 'carbs', label: 'Carbohydrate', unit: 'g' },
  { k: 'sugar', label: 'Total sugars', unit: 'g', sub: true },
  { k: 'addedSugar', label: 'Added sugars', unit: 'g', sub: true },
  { k: 'fiber', label: 'Dietary fibre', unit: 'g', sub: true },
  { k: 'fat', label: 'Total fat', unit: 'g' },
  { k: 'satFat', label: 'Saturated fat', unit: 'g', sub: true },
  { k: 'transFat', label: 'Trans fat', unit: 'g', sub: true },
  { k: 'sodium', label: 'Sodium', unit: 'mg' },
];

const FLAG_SHORT: Record<FlagKey, string> = {
  pho: 'Hydrogenated fat / vanaspati',
  sugarTop3: 'Sugar in the top 3',
  manySugars: '3+ kinds of sugar',
  refinedFirst: 'Refined flour first',
  colours: 'Synthetic colours',
  sweeteners: 'Sweeteners',
  wholeFirst: 'Whole food first',
  naturalOnly: 'Sugar only from milk / fruit',
};

const SHORT_MISSING: Record<string, string> = { 'serving size (g)': 'serving size', 'serving size (ml)': 'serving size', 'saturated fat': 'sat fat' };

const LV: Record<Level, string> = { low: 'Low', med: 'Med', high: 'High' };

/** A number cell that can be typed into like a label (keeps "1." while typing). */
function NumCell({ value, onChange, label }: { value: number | undefined; onChange: (v: number | undefined) => void; label: string }) {
  const [text, setText] = useState(value === undefined ? '' : String(value));
  useEffect(() => {
    const parsed = parseFloat(text.replace(',', '.'));
    if (value === undefined ? text.trim() !== '' && Number.isFinite(parsed) : parsed !== value) setText(value === undefined ? '' : String(value));
  }, [value]);
  return (
    <input
      className="lp-in"
      inputMode="decimal"
      aria-label={label}
      placeholder="—"
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,]/g, '');
        setText(t);
        const n = parseFloat(t.replace(',', '.'));
        onChange(t.trim() === '' || !Number.isFinite(n) ? undefined : n);
      }}
    />
  );
}

export function LabelPanel({ input, a, st, onChange }: { input: LabelInput; a: Analysis; st: LabelState; onChange: (patch: Partial<LabelInput>) => void }) {
  const [micros, setMicros] = useState(() => MICROS.some((m) => input.v[m.key] !== undefined));
  const [editFlags, setEditFlags] = useState(false);
  const meta = st.meta;
  const u = input.kind === 'drink' ? 'ml' : 'g';
  const per100Edit = input.basis === '100g';
  const verdict = a.ready ? a.portion.verdict : null;

  const setV = (k: FieldKey | MicroKey, x: number | undefined) => {
    const v = { ...input.v };
    if (x === undefined) delete v[k];
    else v[k] = x;
    onChange({ v });
  };
  const toggleSalt = () => {
    const x = input.v.sodium;
    // salt (g) = sodium (mg) × 0.0025; sodium (mg) = salt (g) ÷ 0.0025
    const conv = x === undefined ? undefined : input.saltMode ? Math.round(x / SALT_PER_MG_SODIUM) : Math.round(x * SALT_PER_MG_SODIUM * 1000) / 1000;
    const v = { ...input.v };
    if (conv === undefined) delete v.sodium;
    else v.sodium = conv;
    onChange({ saltMode: !input.saltMode, v });
  };

  // Levels and shares for a row.
  const rowInfo = (k: FieldKey) => {
    const am = amounts(input, k);
    const b = a.b;
    let l100: Level | undefined;
    let lvPortion: Level | undefined;
    let judged = false;
    let share: number | undefined;
    let positive = false;
    const r =
      k === 'sugar' || k === 'addedSugar' ? (a.byKey.sugar?.src === k ? a.byKey.sugar : undefined) : k === 'satFat' || k === 'sodium' || k === 'transFat' || k === 'fat' || k === 'energy' || k === 'fiber' || k === 'protein' ? a.byKey[k] : undefined;
    if (r) {
      l100 = r.l100;
      lvPortion = r.lens.portion;
      judged = r.judged;
      share = r.share.portion;
      positive = !!r.positive;
    }
    if (k === 'carbs' && am.portion !== null) share = am.portion / ((b.kcal * 0.5) / 4);
    return { am, l100, lvPortion, judged, share, positive };
  };

  const fmtVal = (k: FieldKey | MicroKey, x: number | null) => {
    if (x === null) return '—';
    if (k === 'sodium' && input.saltMode) return num(x * SALT_PER_MG_SODIUM, 2);
    if (k === 'energy' || k === 'sodium' || k === 'calcium') return num(Math.round(x));
    return num(x);
  };

  const editValue = (k: FieldKey | MicroKey) => input.v[k];

  const guessing = st.guess === 'waiting' && a.ready;
  const guessed = st.guess && st.guess !== 'waiting' ? st.guess : null;
  const onFlags = FLAGS.filter((f) => input.flags[f.key]);

  return (
    <article className="lp" aria-label="Nutrition label">
      {/* header */}
      <header className="lp-head">
        {meta.image && <ProductPic src={meta.image} className="lp-img" />}
        <div className="lp-title">
          <input className="lp-name" value={input.name} placeholder="Product name" aria-label="Product name" onChange={(e) => onChange({ name: e.target.value })} />
          <div className="lp-meta">
            {meta.source === 'off' ? (
              <>
                <span className="lp-src">Open Food Facts</span>
                {meta.quantity && <span>{meta.quantity}</span>}
                <Info title="From Open Food Facts">
                  <p>Crowd-sourced data — always check it against the pack in your hand. Every number on this label is editable.</p>
                  {meta.warnings && meta.warnings.length > 0 && (
                    <ul className="info-list warn">
                      {meta.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  )}
                  {meta.ingredients && (
                    <p className="small">
                      <b>Ingredients:</b> {meta.ingredients}
                    </p>
                  )}
                  {meta.code && (
                    <p className="small">
                      Barcode {meta.code} · <ExtLink href={productUrl(meta.code)}>See or fix it on Open Food Facts</ExtLink>
                      {meta.nutritionImage && (
                        <>
                          {' '}
                          · <ExtLink href={meta.nutritionImage}>Photo of the label</ExtLink>
                        </>
                      )}
                    </p>
                  )}
                </Info>
              </>
            ) : meta.source === 'example' ? (
              <span className="lp-src ex">Example · typical values</span>
            ) : (
              <span className="lp-src me">Typed in by you</span>
            )}
            {meta.warnings && meta.warnings.length > 0 && <span className="lp-warn">⚠ {meta.warnings.length} to check</span>}
          </div>
        </div>
        <Info title="How to read this label" size="md">
          <p>
            Type the numbers from the pack into the column with the <b>pencil</b> — per 100 g or per serving, whichever the pack shows. Tap the other column’s heading to switch.
          </p>
          <p>
            <span className="lv-demo lv-low">Low</span> <span className="lv-demo lv-med">Med</span> <span className="lv-demo lv-high">High</span> per 100 g use the UK front-of-pack traffic lights. The last column is what <em>your</em> portion uses of <em>your</em> day.
          </p>
          <p>
            The stamp is judged on sugar, saturated fat, sodium and trans fat. Two highs = rejected. One high = handle with care. Two mediums = go easy. Hydrogenated fat, or one portion using half a day’s limit, = rejected on its own.
          </p>
        </Info>
      </header>

      <div className="lp-rule thick" />
      <div className="lp-facts-title">
        Nutrition information
        <span className="lp-kind">{input.kind === 'drink' ? 'drink · per 100 ml' : 'food · per 100 g'}</span>
      </div>
      <div className="lp-serving">
        <label>
          <span>Serving size</span>
          <span className="lp-box">
            <input inputMode="decimal" value={input.serving ?? ''} placeholder="?" aria-label={`Serving size in ${u}`} onChange={(e) => onChange({ serving: Number(e.target.value.replace(',', '.')) || null })} />
            {u}
          </span>
        </label>
        <label>
          <span>Servings per pack</span>
          <span className="lp-box">
            <input inputMode="decimal" value={input.servingsPerPack ?? ''} placeholder="?" aria-label="Servings per pack" onChange={(e) => onChange({ servingsPerPack: Number(e.target.value.replace(',', '.')) || null })} />
          </span>
        </label>
      </div>
      <div className="lp-rule mid" />

      {/* table */}
      <div className="lp-grid lp-colhead" role="row">
        <span />
        <button type="button" className={`lp-col ${per100Edit ? 'edit' : ''}`} aria-pressed={per100Edit} onClick={() => !per100Edit && onChange(switchBasis(input, '100g'))}>
          <span className="lp-long">Per&nbsp;</span>100&nbsp;{u}
          {per100Edit && <Icon name="edit" size={11} />}
        </button>
        <button type="button" className={`lp-col ${!per100Edit ? 'edit' : ''}`} aria-pressed={!per100Edit} onClick={() => per100Edit && onChange(switchBasis(input, 'serving'))}>
          <span className="lp-long">Per&nbsp;</span>serving
          {!per100Edit && <Icon name="edit" size={11} />}
        </button>
        <span className="lp-col you">
          You
          <small>% day</small>
        </span>
      </div>

      {ROWS.map((row) => {
        const { am, l100, lvPortion, judged, share, positive } = rowInfo(row.k);
        const isSodium = row.k === 'sodium';
        const label = isSodium && input.saltMode ? 'Salt' : row.label;
        const unit = isSodium && input.saltMode ? 'g' : row.unit;
        const editCell = <NumCell value={editValue(row.k)} label={`${label} ${per100Edit ? `per 100 ${u}` : 'per serving'}`} onChange={(x) => setV(row.k, x)} />;
        const tint = l100 ? `lv-${l100} ${judged ? '' : 'soft'}` : '';
        const shareCls = share === undefined ? '' : positive ? (share >= 0.1 ? 'lv-pos' : '') : judged && lvPortion ? `lv-${lvPortion}` : '';
        return (
          <div key={row.k} className={`lp-grid lp-row ${row.sub ? 'sub' : ''} ${row.k === 'energy' ? 'energy' : ''}`}>
            <span className="lp-n">
              {isSodium ? (
                <button type="button" className="lp-salt" onClick={toggleSalt} title={input.saltMode ? 'Switch to sodium (mg)' : 'Pack shows salt? Switch to salt (g)'}>
                  {label} <small>{unit}</small> <span aria-hidden="true">⇄</span>
                </button>
              ) : (
                <>
                  {label} <small>{unit}</small>
                </>
              )}
            </span>
            <span className={`lp-v ${per100Edit ? 'editable' : ''} ${tint}`} title={l100 ? `${LV[l100]} per 100 ${u}` : undefined}>
              {per100Edit ? editCell : fmtVal(row.k, am.per100)}
              {l100 && <i className="lv-tag">{LV[l100][0]}</i>}
            </span>
            <span className={`lp-v ${!per100Edit ? 'editable' : ''}`}>{!per100Edit ? editCell : fmtVal(row.k, am.serving)}</span>
            <span className={`lp-v pct ${shareCls}`}>{share === undefined ? (row.k === 'transFat' ? 'aim 0' : '') : `${Math.round(share * 100)}%`}</span>
          </div>
        );
      })}

      <button type="button" className="lp-more" aria-expanded={micros} onClick={() => setMicros((m) => !m)}>
        <Icon name={micros ? 'minus' : 'plus'} size={13} /> Vitamins & minerals
      </button>
      {micros &&
        MICROS.map((m) => {
          const am = amounts(input, m.key);
          const share = am.portion !== null ? am.portion / a.b.micro[m.key] : undefined;
          const editCell = <NumCell value={editValue(m.key)} label={`${m.label} ${per100Edit ? `per 100 ${u}` : 'per serving'}`} onChange={(x) => setV(m.key, x)} />;
          return (
            <div key={m.key} className="lp-grid lp-row sub micro">
              <span className="lp-n">
                {m.label} <small>{m.unit}</small>
              </span>
              <span className={`lp-v ${per100Edit ? 'editable' : ''}`}>{per100Edit ? editCell : fmtVal(m.key, am.per100)}</span>
              <span className={`lp-v ${!per100Edit ? 'editable' : ''}`}>{!per100Edit ? editCell : fmtVal(m.key, am.serving)}</span>
              <span className={`lp-v pct ${share !== undefined && share >= 0.1 ? 'lv-pos' : ''}`}>{share === undefined ? '' : `${Math.round(share * 100)}%`}</span>
            </div>
          );
        })}

      <div className="lp-rule mid" />

      {/* ingredients watch */}
      <div className="lp-ingr">
        <span className="lp-ingr-h">
          Ingredients
          <Info title="Ingredient flags">
            <p>Read from the ingredient list when the product comes from the database; tap “Edit” to set them yourself. Hydrogenated fat or vanaspati rejects a pack on its own.</p>
            <ul className="info-list">
              {FLAGS.map((f) => (
                <li key={f.key}>
                  <b>{FLAG_SHORT[f.key]}:</b> {f.label}
                </li>
              ))}
            </ul>
          </Info>
        </span>
        <div className="lp-chips">
          {(editFlags ? FLAGS : onFlags).map((f) => (
            <button key={f.key} type="button" className={`lp-chip t-${f.tone} ${input.flags[f.key] ? 'on' : ''}`} aria-pressed={!!input.flags[f.key]} disabled={!editFlags} onClick={() => onChange({ flags: { ...input.flags, [f.key]: !input.flags[f.key] } })}>
              {FLAG_SHORT[f.key]}
            </button>
          ))}
          {meta.additives?.map((ad) => (
            <span key={ad.code} className="lp-chip t-add on" title={ad.name}>
              {ad.code} {ad.name}
            </span>
          ))}
          {meta.nova === 4 && <span className="lp-chip t-warn on">Ultra-processed (NOVA 4)</span>}
          {!editFlags && onFlags.length === 0 && !meta.additives?.length && meta.nova !== 4 && <span className="lp-none">Nothing flagged</span>}
          <button type="button" className="lp-chip edit" onClick={() => setEditFlags((e) => !e)}>
            {editFlags ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      <div className="lp-rule thick" />

      {/* verdict */}
      <footer className="lp-verdict">
        <div className="lp-why">
          {a.ready ? (
            guessing ? (
              <p className="lp-guess-q">Your call — which stamp?</p>
            ) : (
              <>
                <ul className="lp-reasons">
                  {a.portion.reasons.slice(0, 3).map((r) => (
                    <li key={r} className={verdict === 'okay' ? 'med' : 'high'}>
                      {r}
                    </li>
                  ))}
                  {a.portion.reasons.length === 0 && <li className="low">No highs for sugar, sat fat or salt</li>}
                  {a.missing.length > 0 && <li className="none">Not checked: {a.missing.map((m) => SHORT_MISSING[m] ?? m).join(', ')} — type it in</li>}
                </ul>
                {a.goods.length > 0 && (
                  <div className="lp-goods">
                    {a.goods.map((g) => (
                      <span key={g}>+ {g}</span>
                    ))}
                  </div>
                )}
                {a.pack && a.pack.verdict !== a.portion.verdict && (
                  <div className="lp-pack">
                    Whole pack{a.grams.pack ? ` (${num(a.grams.pack)} ${u})` : ''}: <Stamp verdict={a.pack.verdict} size="xs" slam={false} />
                  </div>
                )}
                {guessed && verdict && <p className={`lp-guess-r ${guessed === verdict ? 'right' : 'wrong'}`}>{guessed === verdict ? '✓ Spot on!' : `✗ You said “${VERDICT[guessed].title}”`}</p>}
              </>
            )
          ) : (
            <p className="lp-need">Fill in {a.missing.map((m) => SHORT_MISSING[m] ?? m).join(', ')} to get a stamp.</p>
          )}
        </div>
        <div className="lp-stamp-slot">
          {!a.ready ? (
            <StampPending missing={a.missing.map((m) => SHORT_MISSING[m] ?? m)} />
          ) : guessing ? (
            <div className="lp-guess">
              {(['good', 'okay', 'limit', 'reject'] as Verdict[]).map((g) => (
                <button key={g} type="button" className={`lp-guess-b v-${VERDICT[g].tone}`} onClick={() => makeGuess(g, verdict!)}>
                  {VERDICT[g].title}
                </button>
              ))}
            </div>
          ) : (
            <Stamp key={`${st.seq}-${verdict}`} verdict={verdict!} />
          )}
        </div>
      </footer>

      {a.ready && !st.shelfId && !guessing && (
        <button type="button" className="lp-save" onClick={() => saveDraftToShelf(verdict)}>
          <Icon name="plus" size={14} /> Put it on my shelf
        </button>
      )}
    </article>
  );
}

/** Food or drink, snack or meal, and how much you'll really eat. */
export function PortionBar({ input, a, onChange }: { input: LabelInput; a: Analysis; onChange: (patch: Partial<LabelInput>) => void }) {
  const packN = input.servingsPerPack ?? 0;
  const u = input.kind === 'drink' ? 'ml' : 'g';
  return (
    <div className="pbar">
      <Seg
        small
        label="Food or drink"
        value={input.kind}
        onChange={(kind) => onChange({ kind })}
        options={[
          { value: 'food', label: 'Food' },
          { value: 'drink', label: 'Drink' },
        ]}
      />
      <Seg
        small
        label="Snack or meal"
        value={input.occasion}
        onChange={(occasion) => onChange({ occasion })}
        options={[
          { value: 'snack', label: 'Snack' },
          { value: 'meal', label: 'Meal' },
        ]}
      />
      <div className="pbar-eat">
        <span className="pbar-l">I’ll have</span>
        <Stepper label="Servings you’ll eat" value={input.eaten} min={0.5} max={Math.max(10, packN)} step={0.5} onChange={(eaten) => onChange({ eaten })} format={(v) => num(v)} />
        <span className="pbar-g">{a.grams.portion ? `${num(a.grams.portion)} ${u}` : 'serving'}</span>
        {packN > 1 && (
          <button type="button" className={`chip ${Math.abs(input.eaten - packN) < 1e-9 ? 'on' : ''}`} onClick={() => onChange({ eaten: packN })}>
            Whole pack
          </button>
        )}
      </div>
      <Info title="Snack or meal?">
        <p>A snack should use at most about 10% of a daily limit (over 20% is high); a meal about 20% (over 30% is high). Drinks use the stricter per-100 ml lights.</p>
        <p className="small">
          Per 100 {u} lights for a {input.kind}: sugar ≤ {PER100[input.kind].sugar[0]} / &gt; {PER100[input.kind].sugar[1]} g · sat fat ≤ {PER100[input.kind].satFat[0]} / &gt; {PER100[input.kind].satFat[1]} g · salt ≤ {PER100[input.kind].salt[0]} / &gt; {PER100[input.kind].salt[1]} g.
        </p>
      </Info>
    </div>
  );
}
