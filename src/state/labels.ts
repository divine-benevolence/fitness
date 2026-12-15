import { createStore } from './store';
import type { LabelInput, Verdict } from '../lib/label';
import type { Additive } from '../lib/off';
import { EXAMPLES } from '../data/labels';

/**
 * The Label check, kept in this browser's localStorage (not cookies: nothing is sent anywhere, and it survives
 * restarts until you clear this site's data). Holds the label on screen, your shelf of checked products,
 * recent searches, the guess-the-stamp score and the daily number drill.
 */

export interface ProductMeta {
  source: 'off' | 'manual' | 'example';
  code?: string;
  brand?: string;
  quantity?: string;
  image?: string;
  nutritionImage?: string;
  nova?: number;
  additives?: Additive[];
  ingredients?: string;
  warnings?: string[];
}

export interface ShelfItem {
  id: string;
  at: string;
  name: string;
  verdict: Verdict | null;
  input: LabelInput;
  meta: ProductMeta;
}

export interface Drill {
  /** Local date (YYYY-MM-DD) the questions are for. */
  day: string;
  answers: (number | null)[];
  streak: number;
  best: number;
  lastDone: string | null;
  right: number;
  total: number;
}

export interface LabelState {
  draft: LabelInput;
  meta: ProductMeta;
  /** The shelf entry the label on screen is linked to (edits keep it up to date). */
  shelfId: string | null;
  /** Bumped whenever a new product lands on the label: replays the stamp. */
  seq: number;
  shelf: ShelfItem[];
  searches: string[];
  guessMode: boolean;
  /** For the product on screen: null = no guess pending; 'waiting' = hide the stamp until they guess. */
  guess: Verdict | 'waiting' | null;
  score: { right: number; total: number };
  drill: Drill;
}

const first = EXAMPLES[0];
const INITIAL: LabelState = {
  draft: first.input,
  meta: { source: 'example' },
  shelfId: null,
  seq: 0,
  shelf: [],
  searches: [],
  guessMode: false,
  guess: null,
  score: { right: 0, total: 0 },
  drill: { day: '', answers: [], streak: 0, best: 0, lastDone: null, right: 0, total: 0 },
};

interface Legacy {
  saved?: { id: string; name: string; verdict: Verdict; at: string; input: LabelInput }[];
}

export const labels = createStore<LabelState>('labels', INITIAL, (saved, initial) => {
  const legacy = (saved as Legacy).saved;
  const shelf: ShelfItem[] = Array.isArray(saved.shelf) ? saved.shelf : Array.isArray(legacy) ? legacy.map((s) => ({ ...s, meta: { source: 'manual' as const } })) : [];
  return {
    ...initial,
    ...saved,
    draft: { ...initial.draft, ...saved.draft, v: { ...(saved.draft?.v ?? {}) }, flags: { ...(saved.draft?.flags ?? {}) } },
    meta: saved.meta ?? initial.meta,
    shelf,
    searches: Array.isArray(saved.searches) ? saved.searches : [],
    score: { ...initial.score, ...saved.score },
    drill: { ...initial.drill, ...saved.drill },
  };
});

export const useLabels = () => labels.use();

const MAX_SHELF = 80;
const uid = () => Math.random().toString(36).slice(2, 10);

export function setDraft(patch: Partial<LabelInput>) {
  labels.set((s) => {
    const draft = { ...s.draft, ...patch };
    return { ...s, draft, shelf: s.shelfId ? s.shelf.map((i) => (i.id === s.shelfId ? { ...i, input: draft, name: draft.name || i.name } : i)) : s.shelf };
  });
}

/** Keep the linked shelf entry's stamp in step with edits. */
export function syncShelfVerdict(verdict: Verdict | null) {
  const s = labels.get();
  if (!s.shelfId) return;
  const item = s.shelf.find((i) => i.id === s.shelfId);
  if (item && item.verdict !== verdict) labels.set((st) => ({ ...st, shelf: st.shelf.map((i) => (i.id === st.shelfId ? { ...i, verdict } : i)) }));
}

/** Put a product on the label. Products from the database go straight onto the shelf. */
export function loadLabel(input: LabelInput, meta: ProductMeta, opts: { save?: boolean; shelfId?: string } = {}) {
  labels.set((s) => {
    let shelf = s.shelf;
    let shelfId: string | null = opts.shelfId ?? null;
    if (opts.save) {
      const existing = meta.code ? shelf.find((i) => i.meta.code === meta.code) : undefined;
      shelfId = existing?.id ?? uid();
      const item: ShelfItem = { id: shelfId, at: new Date().toISOString(), name: input.name, verdict: null, input, meta };
      shelf = [item, ...shelf.filter((i) => i.id !== shelfId)].slice(0, MAX_SHELF);
    }
    return { ...s, draft: input, meta, shelfId, shelf, seq: s.seq + 1, guess: s.guessMode ? 'waiting' : null };
  });
}

export function saveDraftToShelf(verdict: Verdict | null) {
  labels.set((s) => {
    const id = s.shelfId ?? uid();
    const item: ShelfItem = { id, at: new Date().toISOString(), name: s.draft.name || 'Unnamed pack', verdict, input: s.draft, meta: s.meta.source === 'example' ? { source: 'manual' } : s.meta };
    return { ...s, shelfId: id, meta: item.meta, shelf: [item, ...s.shelf.filter((i) => i.id !== id)].slice(0, MAX_SHELF), seq: s.seq + 1 };
  });
}

export function removeFromShelf(id: string) {
  labels.set((s) => ({ ...s, shelf: s.shelf.filter((i) => i.id !== id), shelfId: s.shelfId === id ? null : s.shelfId }));
}

export function clearShelf() {
  labels.set((s) => ({ ...s, shelf: [], shelfId: null }));
}

export function rememberSearch(q: string) {
  const t = q.trim();
  if (!t) return;
  labels.set((s) => ({ ...s, searches: [t, ...s.searches.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 8) }));
}

export function clearSearches() {
  labels.set((s) => ({ ...s, searches: [] }));
}

export function setGuessMode(on: boolean) {
  labels.set((s) => ({ ...s, guessMode: on, guess: on ? s.guess : null }));
}

export function makeGuess(pick: Verdict, actual: Verdict) {
  labels.set((s) => ({ ...s, guess: pick, score: { right: s.score.right + (pick === actual ? 1 : 0), total: s.score.total + 1 } }));
}

export function setDrill(patch: Partial<Drill>) {
  labels.set((s) => ({ ...s, drill: { ...s.drill, ...patch } }));
}
