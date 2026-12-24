import { createStore } from './store';
import type { Workout } from '../lib/workout';
import { todayKey } from '../lib/format';

/** Custom workouts made in the builder (plus the last quick session). */
export const workouts = createStore<Workout[]>('workouts', []);

export interface DoneWorkout {
  id: string;
  name: string;
  seconds: number;
  kcal: number;
  at: string;
  feel?: number;
  /** Seconds of strength and core work actually done */
  strength?: number;
  /** Squat reps actually done */
  squats?: number;
}
export interface DayLog {
  workouts: DoneWorkout[];
  /** Paced breathing and meditation together */
  breathMin: number;
  /** The meditation part of breathMin */
  stillMin?: number;
  water: number;
  sleep?: { bed: string; wake: string; hours: number; quality?: number };
  mood?: number;
  plate?: boolean;
  note?: string;
  // the 10 S's
  sun?: number;
  squats?: number;
  trained?: boolean;
  supps?: boolean;
  social?: boolean;
  skillMin?: number;
  savor?: string[];
}
export const emptyDay = (): DayLog => ({ workouts: [], breathMin: 0, water: 0 });

export const journal = createStore<Record<string, DayLog>>('journal', {});

export function logDay(fn: (d: DayLog) => DayLog, key = todayKey()) {
  journal.set((j) => ({ ...j, [key]: fn({ ...emptyDay(), ...(j[key] ?? {}) }) }));
}

/** Choices behind the 10 S's: the daily squat goal and the skill being learned. */
export interface TensPrefs {
  squatGoal: number;
  skill: string;
}
export const tensPrefs = createStore<TensPrefs>('tens', { squatGoal: 30, skill: '' }, (saved, init) => ({ ...init, ...saved }));

/** Petals of a day: move, nourish, breathe, sleep — each 0..1. */
export function petals(d: DayLog | undefined) {
  if (!d) return { move: 0, nourish: 0, breathe: 0, sleep: 0, water: 0 };
  const mv = d.workouts.reduce((a, w) => a + w.seconds, 0) / 60;
  return {
    move: Math.min(1, mv / 20),
    nourish: d.plate ? 1 : 0,
    breathe: Math.min(1, d.breathMin / 5),
    sleep: d.sleep ? Math.min(1, d.sleep.hours / 7.5) : 0,
    water: Math.min(1, d.water / 8),
  };
}

export function streak(j: Record<string, DayLog>) {
  let n = 0;
  const d = new Date();
  // today counts if anything is logged; otherwise start from yesterday
  const has = (k: string) => {
    const p = petals(j[k]);
    return p.move + p.nourish + p.breathe + p.sleep > 0;
  };
  if (!has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (has(todayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---------- the Plate (diet analyser) ----------
export interface PlateItem {
  food: string;
  qty: number;
}
export interface Meal {
  id: string;
  name: string;
  items: PlateItem[];
}
export interface PlateState {
  meals: Meal[];
  water: number;
  updated?: string;
}
export const DEFAULT_MEALS = (): Meal[] => [
  { id: 'breakfast', name: 'Breakfast', items: [] },
  { id: 'lunch', name: 'Lunch', items: [] },
  { id: 'snacks', name: 'Snacks', items: [] },
  { id: 'dinner', name: 'Dinner', items: [] },
];
export const plate = createStore<PlateState>('plate', { meals: DEFAULT_MEALS(), water: 6 });
