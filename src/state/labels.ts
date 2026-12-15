import { createStore } from './store';
import type { LabelInput, Verdict } from '../lib/label';
import { EXAMPLES } from '../data/labels';

/** The Label check: the label being typed in, plus products the person has checked and saved. */
export interface SavedLabel {
  id: string;
  name: string;
  verdict: Verdict;
  at: string;
  input: LabelInput;
}
export interface LabelState {
  draft: LabelInput;
  saved: SavedLabel[];
}

export const labels = createStore<LabelState>('labels', { draft: EXAMPLES[0].input, saved: [] }, (saved, initial) => ({
  draft: { ...initial.draft, ...saved.draft, v: { ...(saved.draft?.v ?? {}) }, flags: { ...(saved.draft?.flags ?? {}) } },
  saved: Array.isArray(saved.saved) ? saved.saved : [],
}));
