import { useMemo, useState } from 'react';
import { analyse, VERDICT, type Verdict } from '../../lib/label';
import { clearShelf, loadLabel, removeFromShelf, useLabels, type ShelfItem } from '../../state/labels';
import { useSettings } from '../../state/settings';
import { Icon } from '../Icon';
import { ConfirmButton, Emoji } from '../ui';
import { Info } from './Info';
import { ProductPic, Stamp } from './Stamp';

const FILTERS: (Verdict | 'all')[] = ['all', 'good', 'okay', 'limit', 'reject'];

const when = (iso: string) => {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return 'today';
  if (days < 2) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

/** Every pack you've checked, stamped — kept in this browser. */
export function Shelf({ onOpen }: { onOpen: () => void }) {
  const st = useLabels();
  const p = useSettings().profile;
  const [filter, setFilter] = useState<Verdict | 'all'>('all');

  // Re-judge with the current profile, so the shelf follows changes to your numbers.
  const items = useMemo(
    () =>
      st.shelf.map((i) => {
        const a = analyse(i.input, p);
        return { item: i, verdict: a.ready ? a.portion.verdict : i.verdict };
      }),
    [st.shelf, p],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    for (const { verdict } of items) if (verdict) c[verdict] = (c[verdict] ?? 0) + 1;
    return c;
  }, [items]);
  const shown = filter === 'all' ? items : items.filter((x) => x.verdict === filter);

  const open = (i: ShelfItem) => {
    loadLabel(i.input, i.meta, { shelfId: i.id });
    onOpen();
  };

  return (
    <section className="sh card" aria-labelledby="sh-h">
      <div className="sh-head">
        <h2 id="sh-h" className="h3">
          <Icon name="shelf" size={20} /> My shelf
        </h2>
        <span className="sh-count">{items.length} checked</span>
        <Info title="Your shelf">
          <p>Every product you search, scan or save lands here with its stamp. Tap one to put it back on the label.</p>
          <p>
            It’s stored in this browser’s <b>localStorage</b> — not cookies, and never sent anywhere. It stays until you clear this site’s data; Studio → Export saves a copy you can move to another device.
          </p>
        </Info>
        {items.length > 0 && (
          <ConfirmButton className="chip small ghost" ask="Clear all?" onConfirm={clearShelf}>
            <Icon name="trash" size={12} /> Clear
          </ConfirmButton>
        )}
      </div>

      {items.length > 0 && (
        <div className="sh-filters" role="radiogroup" aria-label="Filter by stamp">
          {FILTERS.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} className={`chip small ${filter === f ? 'on' : ''} ${f !== 'all' ? `v-${VERDICT[f].tone}` : ''}`} onClick={() => setFilter(f)}>
              {f === 'all' ? 'All' : VERDICT[f].title} <b>{counts[f] ?? 0}</b>
            </button>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="sh-empty">
          <Emoji name="cart" size={44} />
          <p>Packs you check land here, stamped. Search or scan one above.</p>
        </div>
      ) : shown.length === 0 ? (
        <p className="sh-empty small">Nothing with that stamp yet.</p>
      ) : (
        <ul className="sh-list">
          {shown.map(({ item, verdict }) => (
            <li key={item.id} className={`sh-item ${st.shelfId === item.id ? 'current' : ''}`}>
              <button type="button" className="sh-open" onClick={() => open(item)}>
                {item.meta.image ? <ProductPic src={item.meta.image} /> : <Emoji name={item.input.kind === 'drink' ? 'label' : 'cookie'} size={38} />}
                <span className="sh-t">
                  <b>{item.name || 'Unnamed pack'}</b>
                  <small>
                    {item.meta.brand ? `${item.meta.brand} · ` : ''}
                    {when(item.at)}
                  </small>
                </span>
                {verdict ? <Stamp verdict={verdict} size="xs" slam={false} /> : <span className="sh-nostamp">no stamp</span>}
              </button>
              <button type="button" className="sh-x" aria-label={`Remove ${item.name}`} onClick={() => removeFromShelf(item.id)}>
                <Icon name="close" size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
