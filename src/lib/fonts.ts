// Self-hosted, Latin-only font files (SIL Open Font License, via Fontsource). Registered lazily with the FontFace API
// so only the faces in use are downloaded, and the build stays small enough for any static host.
import fraunces from '@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2?url';
import frauncesItalic from '@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2?url';
import instrument from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
import instrumentItalic from '@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url';
import syne from '@fontsource-variable/syne/files/syne-latin-wght-normal.woff2?url';
import unbounded from '@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2?url';
import space from '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2?url';
import outfit from '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2?url';
import manrope from '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2?url';
import inter from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url';
import interItalic from '@fontsource-variable/inter/files/inter-latin-wght-italic.woff2?url';
import dmsans from '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url';
import dmsansItalic from '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-italic.woff2?url';
import atkinson from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2?url';
import atkinsonBold from '@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2?url';
import jetbrains from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url';

export type FontId = 'fraunces' | 'instrument' | 'syne' | 'unbounded' | 'space' | 'outfit' | 'manrope' | 'inter' | 'dmsans' | 'atkinson' | 'jetbrains';

interface Face {
  url: string;
  weight: string;
  style?: 'italic';
}
export interface FontDef {
  id: FontId;
  name: string;
  family: string;
  fallback: string;
  note: string;
  roles: ('display' | 'body' | 'numerals')[];
  faces: Face[];
}

const v = (url: string, style?: 'italic'): Face => ({ url, weight: '100 900', style });

export const FONTS: FontDef[] = [
  { id: 'fraunces', name: 'Fraunces', family: 'Ojas Fraunces', fallback: 'Georgia, serif', note: 'Soft, wonky old-style serif', roles: ['display', 'numerals'], faces: [v(fraunces), v(frauncesItalic, 'italic')] },
  { id: 'instrument', name: 'Instrument Serif', family: 'Ojas Instrument', fallback: 'Georgia, serif', note: 'Elegant condensed editorial serif', roles: ['display'], faces: [{ url: instrument, weight: '400' }, { url: instrumentItalic, weight: '400', style: 'italic' }] },
  { id: 'syne', name: 'Syne', family: 'Ojas Syne', fallback: 'system-ui, sans-serif', note: 'Art-gallery grotesk with flair', roles: ['display'], faces: [v(syne)] },
  { id: 'unbounded', name: 'Unbounded', family: 'Ojas Unbounded', fallback: 'system-ui, sans-serif', note: 'Wide, round and loud', roles: ['display', 'numerals'], faces: [v(unbounded)] },
  { id: 'space', name: 'Space Grotesk', family: 'Ojas Space', fallback: 'system-ui, sans-serif', note: 'Quirky technical grotesk', roles: ['display', 'body', 'numerals'], faces: [v(space)] },
  { id: 'outfit', name: 'Outfit', family: 'Ojas Outfit', fallback: 'system-ui, sans-serif', note: 'Geometric and friendly', roles: ['display', 'body', 'numerals'], faces: [v(outfit)] },
  { id: 'manrope', name: 'Manrope', family: 'Ojas Manrope', fallback: 'system-ui, sans-serif', note: 'Modern, open, calm', roles: ['display', 'body'], faces: [v(manrope)] },
  { id: 'inter', name: 'Inter', family: 'Ojas Inter', fallback: 'system-ui, sans-serif', note: 'Neutral and very readable', roles: ['body'], faces: [v(inter), v(interItalic, 'italic')] },
  { id: 'dmsans', name: 'DM Sans', family: 'Ojas DM Sans', fallback: 'system-ui, sans-serif', note: 'Low-contrast, gentle', roles: ['body'], faces: [v(dmsans), v(dmsansItalic, 'italic')] },
  { id: 'atkinson', name: 'Atkinson Hyperlegible', family: 'Ojas Atkinson', fallback: 'system-ui, sans-serif', note: 'Designed for low vision', roles: ['body'], faces: [{ url: atkinson, weight: '400' }, { url: atkinsonBold, weight: '700' }] },
  { id: 'jetbrains', name: 'JetBrains Mono', family: 'Ojas JetBrains', fallback: 'ui-monospace, monospace', note: 'Monospaced, precise', roles: ['numerals'], faces: [v(jetbrains)] },
];
export const FONT_BY_ID = Object.fromEntries(FONTS.map((f) => [f.id, f])) as Record<FontId, FontDef>;

const registered = new Set<FontId>();

export function ensureFont(id: FontId) {
  if (registered.has(id) || typeof FontFace === 'undefined') return;
  registered.add(id);
  const def = FONT_BY_ID[id];
  if (!def) return;
  for (const f of def.faces) {
    const face = new FontFace(def.family, `url(${f.url}) format('woff2')`, { weight: f.weight, style: f.style ?? 'normal', display: 'swap' });
    document.fonts.add(face);
    face.load().catch(() => {});
  }
}

export const stackOf = (id: FontId) => {
  const d = FONT_BY_ID[id] ?? FONT_BY_ID.inter;
  return `'${d.family}', ${d.fallback}`;
};
