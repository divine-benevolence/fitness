import { createStore } from './store';
import type { AvatarId } from '../figure/avatars';
import type { Look } from '../figure/stage';
import type { Profile } from '../data/nutrients';
import type { FontId } from '../lib/fonts';

export interface Theme {
  id: string;
  name: string;
  mood: string;
  scheme: 'dark' | 'light';
  bg: string;
  card: string;
  ink: string;
  muted: string;
  accent: string;
  accent2: string;
  onAccent: string;
  aura: [string, string, string];
  mat: string;
  fonts: { display: FontId; body: FontId; numerals: FontId };
}

export const THEMES: Theme[] = [
  { id: 'pulse', name: 'Pulse', mood: 'Ember on oxblood', scheme: 'dark', bg: '#120b0d', card: '#22151a', ink: '#f8eee9', muted: '#b39b95', accent: '#ff5b3a', accent2: '#ffb199', onAccent: '#ffffff', aura: ['#7a1630', '#ff5b3a', '#3a1a5e'], mat: '#3b1d24', fonts: { display: 'fraunces', body: 'inter', numerals: 'space' } },
  { id: 'chalk', name: 'Chalk', mood: 'Warm paper, vermilion ink', scheme: 'light', bg: '#f4efe6', card: '#fffaf2', ink: '#1b1714', muted: '#776c62', accent: '#e2442f', accent2: '#f4a593', onAccent: '#ffffff', aura: ['#f7c9a8', '#c9dbe8', '#f1e3b0'], mat: '#dccfbe', fonts: { display: 'instrument', body: 'manrope', numerals: 'space' } },
  { id: 'lagoon', name: 'Lagoon', mood: 'Deep water, bright current', scheme: 'dark', bg: '#061719', card: '#0c2427', ink: '#e8fbf8', muted: '#86aca8', accent: '#2de0c0', accent2: '#9ef2e2', onAccent: '#03201b', aura: ['#0b5a5a', '#1f8f7f', '#163a6b'], mat: '#123638', fonts: { display: 'space', body: 'dmsans', numerals: 'space' } },
  { id: 'matcha', name: 'Matcha', mood: 'Tea house calm', scheme: 'light', bg: '#edf0e2', card: '#f9fbf2', ink: '#18201a', muted: '#63705e', accent: '#3f7d3a', accent2: '#a7c88d', onAccent: '#ffffff', aura: ['#cfe0b0', '#f0dfb7', '#bcd8c9'], mat: '#c9d4b4', fonts: { display: 'fraunces', body: 'dmsans', numerals: 'outfit' } },
  { id: 'dusk', name: 'Dusk', mood: 'Violet hour, peach light', scheme: 'dark', bg: '#140f26', card: '#1e1836', ink: '#f3edff', muted: '#a69dc4', accent: '#ff9e7a', accent2: '#c59bff', onAccent: '#2a1020', aura: ['#4b2a8a', '#ff7a8a', '#1f3f8f'], mat: '#2c2350', fonts: { display: 'syne', body: 'manrope', numerals: 'unbounded' } },
  { id: 'glacier', name: 'Glacier', mood: 'Crisp air, cobalt sky', scheme: 'light', bg: '#e9f0f7', card: '#f8fbfe', ink: '#0f1a26', muted: '#5b6b7d', accent: '#2f5bff', accent2: '#9fb6ff', onAccent: '#ffffff', aura: ['#bcd7f2', '#e1e9ff', '#c9f0ee'], mat: '#c8d6e6', fonts: { display: 'unbounded', body: 'inter', numerals: 'unbounded' } },
  { id: 'sakura', name: 'Sakura', mood: 'Blossom and cream', scheme: 'light', bg: '#fbeef1', card: '#fff8f9', ink: '#2a1419', muted: '#8a6870', accent: '#e0457b', accent2: '#f7a8c0', onAccent: '#ffffff', aura: ['#ffd0dc', '#ffe7c7', '#e8d3ff'], mat: '#efcfd6', fonts: { display: 'instrument', body: 'outfit', numerals: 'outfit' } },
  { id: 'mono', name: 'Mono', mood: 'Black, white, one acid spark', scheme: 'dark', bg: '#0b0b0b', card: '#161616', ink: '#f2f2f2', muted: '#9a9a9a', accent: '#e4ff3a', accent2: '#ffffff', onAccent: '#111111', aura: ['#262626', '#3a3a3a', '#1a1a1a'], mat: '#222222', fonts: { display: 'unbounded', body: 'space', numerals: 'jetbrains' } },
  { id: 'saffron', name: 'Saffron', mood: 'Spice market at dusk', scheme: 'dark', bg: '#1a1108', card: '#261a0e', ink: '#fff3e0', muted: '#c0a784', accent: '#ff9f1c', accent2: '#ffd089', onAccent: '#241300', aura: ['#7a3d00', '#c46a00', '#5e2a10'], mat: '#3a2814', fonts: { display: 'fraunces', body: 'outfit', numerals: 'space' } },
];
export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<string, Theme>;

export type FlashStyle = 'edge' | 'full' | 'ring' | 'off';

export interface Settings {
  theme: string;
  /** Overrides the theme accent ('' = theme default) */
  accent: string;
  display: FontId;
  body: FontId;
  numerals: FontId;
  textScale: number;
  roundness: number;
  avatar: AvatarId;
  /** '' = the avatar's own default */
  tone: string;
  flash: FlashStyle;
  /** '' = accent */
  flashColor: string;
  flashFrom: number;
  beeps: boolean;
  voice: boolean;
  voiceName: string;
  haptics: boolean;
  countIn: number;
  autoAdvance: boolean;
  aura: boolean;
  grain: boolean;
  reduceMotion: boolean;
  units: 'metric' | 'imperial';
  profile: Profile;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'pulse',
  accent: '',
  display: 'fraunces',
  body: 'inter',
  numerals: 'space',
  textScale: 1,
  roundness: 1,
  avatar: 'clay',
  tone: '',
  flash: 'edge',
  flashColor: '',
  flashFrom: 3,
  beeps: true,
  voice: true,
  voiceName: '',
  haptics: true,
  countIn: 10,
  autoAdvance: true,
  aura: true,
  grain: true,
  reduceMotion: false,
  units: 'metric',
  profile: { age: 30, sex: 'female', weight: 62, height: 163, activity: 'moderate', diet: 'lacto' },
};

export const settings = createStore<Settings>('settings', DEFAULT_SETTINGS, (saved, init) => ({
  ...init,
  ...saved,
  profile: { ...init.profile, ...(saved.profile ?? {}) },
}));

export const useSettings = () => settings.use();
export const patch = (p: Partial<Settings>) => settings.set((s) => ({ ...s, ...p }));
export const patchProfile = (p: Partial<Profile>) => settings.set((s) => ({ ...s, profile: { ...s.profile, ...p } }));

export function themeOf(s: Settings) {
  const t = THEME_BY_ID[s.theme] ?? THEMES[0];
  return s.accent ? { ...t, accent: s.accent } : t;
}

/** Everything the 3D figure needs from the current settings. */
export function lookOf(s: Settings): Look {
  const t = themeOf(s);
  return {
    avatar: s.avatar,
    tone: s.tone,
    accent: t.accent,
    accent2: t.accent2,
    mat: t.mat,
    ink: t.ink,
    shadow: t.scheme === 'dark' ? 0.42 : 0.2,
  };
}

export const lookKey = (l: Look) => [l.avatar, l.tone, l.accent, l.accent2, l.mat].join('|');
