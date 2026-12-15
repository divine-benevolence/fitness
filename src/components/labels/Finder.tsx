import { lazy, Suspense, useRef, useState } from 'react';
import { BLANK, PER100, type Level } from '../../lib/label';
import { fetchProduct, OffError, searchProducts, validBarcode, type OffHit, type OffProduct } from '../../lib/off';
import { clearSearches, loadLabel, rememberSearch, setGuessMode, useLabels } from '../../state/labels';
import { EXAMPLES } from '../../data/labels';
import { Icon } from '../Icon';
import { Info } from './Info';
import { ProductPic } from './Stamp';

const Scanner = lazy(() => import('./Scanner'));

const EX_SHORT: Record<string, string> = { biscuits: 'Biscuits', noodles: 'Noodles', namkeen: 'Namkeen', cola: 'Cola', yogurt: 'Fruit yogurt', bread: 'Brown bread', oats: 'Oats', soymilk: 'Soy milk' };

const grade = (v: number | undefined, [lo, hi]: readonly [number, number]): Level | undefined => (v === undefined ? undefined : v <= lo ? 'low' : v <= hi ? 'med' : 'high');

function Lights({ hit }: { hit: OffHit }) {
  const t = PER100[hit.drink ? 'drink' : 'food'];
  const items: [string, Level | undefined][] = [
    ['Sugar', grade(hit.sugar, t.sugar)],
    ['Sat fat', grade(hit.satFat, t.satFat)],
    ['Salt', grade(hit.salt, t.salt)],
  ];
  return (
    <span className="fd-lights" aria-label={items.map(([n, l]) => `${n} ${l ?? 'unknown'}`).join(', ')}>
      {items.map(([n, l]) => (
        <i key={n} className={l ? `lv-${l}` : 'lv-none'} title={`${n}: ${l ?? '?'}`}>
          {n[0]}
        </i>
      ))}
    </span>
  );
}

export function Finder({ onLoaded }: { onLoaded: () => void }) {
  const st = useLabels();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<OffHit[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scan, setScan] = useState(false);
  const ctl = useRef<AbortController | null>(null);

  const fresh = () => {
    ctl.current?.abort();
    ctl.current = new AbortController();
    return ctl.current.signal;
  };

  const land = (p: OffProduct) => {
    loadLabel(p.input, { source: 'off', code: p.code, brand: p.brand, quantity: p.quantity, image: p.image, nutritionImage: p.nutritionImage, nova: p.nova, additives: p.additives, ingredients: p.ingredients, warnings: p.warnings }, { save: true });
    setHits(null);
    onLoaded();
  };

  const lookup = async (code: string) => {
    const signal = fresh();
    setBusy('Looking up the barcode…');
    setError(null);
    try {
      const p = await fetchProduct(code, signal);
      if (p) land(p);
      else setError(`Barcode ${code} isn’t in Open Food Facts yet. Type the label in below — and you can add it on openfoodfacts.org for the next person.`);
    } catch (e) {
      if (!signal.aborted) setError(e instanceof OffError ? e.message : 'Something went wrong — try again.');
    } finally {
      if (!signal.aborted) setBusy(null);
    }
  };

  const search = async (text: string) => {
    const t = text.trim();
    if (!t) return;
    const digits = t.replace(/[\s-]/g, '');
    rememberSearch(t);
    if (/^\d{8,14}$/.test(digits)) return lookup(digits);
    const signal = fresh();
    setBusy('Searching…');
    setError(null);
    try {
      const r = await searchProducts(t, signal);
      setHits(r);
      if (!r.length) setError('No matches. Try the brand + product (“parle g”), fewer words, or scan the barcode.');
    } catch (e) {
      if (!signal.aborted) setError(e instanceof OffError ? e.message : 'Something went wrong — try again.');
    } finally {
      if (!signal.aborted) setBusy(null);
    }
  };

  const pick = (hit: OffHit) => lookup(hit.code);

  return (
    <section className="fd card" aria-label="Find a product">
      <form
        className="fd-bar"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          search(q);
        }}
      >
        <Icon name="search" size={20} className="fd-ico" />
        <input className="fd-q" type="search" enterKeyHint="search" placeholder="Product name or barcode" aria-label="Search a product or type its barcode" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="submit" className="btn fd-go" disabled={!q.trim() || !!busy}>
          Go
        </button>
        <button type="button" className="btn primary fd-scan" onClick={() => setScan(true)}>
          <Icon name="barcode" size={20} />
          <span>Scan</span>
        </button>
      </form>

      <div className="fd-row">
        {st.searches.length > 0 && (
          <div className="fd-recent" aria-label="Recent searches">
            {st.searches.slice(0, 6).map((s) => (
              <button
                key={s}
                type="button"
                className="chip small"
                onClick={() => {
                  setQ(s);
                  search(s);
                }}
              >
                {s}
              </button>
            ))}
            <button type="button" className="chip small ghost" aria-label="Clear recent searches" onClick={clearSearches}>
              <Icon name="close" size={12} />
            </button>
          </div>
        )}
        <div className="fd-tools">
          <button type="button" className="chip small" onClick={() => loadLabel({ ...BLANK }, { source: 'manual' })}>
            <Icon name="edit" size={13} /> Type a label
          </button>
          <button type="button" className={`chip small ${st.guessMode ? 'on' : ''}`} aria-pressed={st.guessMode} onClick={() => setGuessMode(!st.guessMode)}>
            🎯 Guess first{st.score.total > 0 && <b className="fd-score">{st.score.right}/{st.score.total}</b>}
          </button>
          <Info title="Search, scan or type">
            <p>
              Search and scan use <b>Open Food Facts</b>, a free, open database of 3 million+ packaged foods built by volunteers. Only your search words or the barcode are sent — nothing about you.
            </p>
            <p>Scanning reads the barcode with your camera, right in the browser. Data is crowd-sourced, so glance at the pack: every number stays editable.</p>
            <p>
              <b>Guess first</b> hides the stamp until you’ve made your call — the fastest way to get a feel for labels.
            </p>
          </Info>
        </div>
      </div>

      {(busy || error) && (
        <p className={`fd-status ${error ? 'err' : ''}`} role="status">
          {busy && <span className="fd-spin" aria-hidden="true" />}
          {busy ?? error}
        </p>
      )}

      {hits && hits.length > 0 && (
        <div className="fd-hits">
          <div className="fd-hits-head">
            <span>{hits.length} matches · most-scanned first</span>
            <button type="button" className="chip small ghost" onClick={() => setHits(null)} aria-label="Close results">
              <Icon name="close" size={12} />
            </button>
          </div>
          <ul>
            {hits.map((h) => (
              <li key={h.code}>
                <button type="button" className="fd-hit" onClick={() => pick(h)}>
                  <ProductPic src={h.image} />
                  <span className="fd-hit-t">
                    <b>{h.name}</b>
                    <small>{[h.brand, h.quantity].filter(Boolean).join(' · ') || h.code}</small>
                  </span>
                  <Lights hit={h} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="fd-try">
        <span>No pack handy? Try</span>
        {EXAMPLES.map((ex) => (
          <button key={ex.id} type="button" className="chip small" onClick={() => (loadLabel(ex.input, { source: 'example' }), onLoaded())}>
            {EX_SHORT[ex.id] ?? ex.title}
          </button>
        ))}
      </div>

      {scan && (
        <Suspense fallback={null}>
          <Scanner
            onClose={() => setScan(false)}
            onCode={(code) => {
              setScan(false);
              setQ(code);
              rememberSearch(code);
              lookup(code);
            }}
            validate={validBarcode}
          />
        </Suspense>
      )}
    </section>
  );
}
