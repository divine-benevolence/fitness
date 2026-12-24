import type { EMOJI } from '../components/ui';
import type { DayLog, TensPrefs } from '../state/data';
import { num, todayKey } from './format';

export type TenId = 'sleep' | 'sunlight' | 'squats' | 'strength' | 'supplements' | 'social' | 'skillset' | 'savor' | 'stress' | 'stillness';

export interface Ten {
  id: TenId;
  name: string;
  tagline: string;
  emoji: keyof typeof EMOJI;
  color: string;
  why: string;
  /** Keys into REFS */
  refs: string[];
  /** Where in Mojo this one lives */
  href: string;
  cta: string;
}

export const TENS: Ten[] = [
  {
    id: 'sleep', name: 'Sleep', tagline: 'The one that makes the other nine easier.', emoji: 'moon', color: '#9b8bd1',
    why: 'Adults do best with 7 hours or more a night; teenagers and children need more. The goal here follows the age in your profile.',
    refs: ['sleepAdult', 'sleepKids'], href: '#sleep', cta: 'Log last night',
  },
  {
    id: 'sunlight', name: 'Sunlight', tagline: 'Ten minutes outside, early if you can.', emoji: 'sun', color: '#ffb703',
    why: 'Bright light by day and dim light in the evening keep the body clock on time, which helps you feel awake now and sleepy later. Never look at the sun, and cover up or find shade when the UV index is 3 or more.',
    refs: ['daylight', 'whoUv'], href: '#sleep', cta: 'Sleep tools',
  },
  {
    id: 'squats', name: 'Squats', tagline: 'Sets of ten, scattered through the day.', emoji: 'leg', color: '#3f8ce0',
    why: 'Squats train the biggest muscles you have and break up sitting. In a small trial (18 men with overweight or obesity), short squat breaks every 45 minutes kept blood sugar lower across a day of sitting than one 30-minute walk did.',
    refs: ['squatBreaks'], href: '#program-squat-snack', cta: 'Squat Snack',
  },
  {
    id: 'strength', name: 'Strength training', tagline: 'Two days a week is the floor.', emoji: 'lifter', color: '#ff5b3a',
    why: 'The WHO recommends muscle-strengthening work on two or more days a week. You don’t need it every day, so this stays ticked on rest days while you have two days in the last seven.',
    refs: ['whoPA'], href: '#move', cta: 'Start a class',
  },
  {
    id: 'supplements', name: 'Supplements', tagline: 'Only the ones you need.', emoji: 'pill', color: '#6dbb63',
    why: 'Food comes first. B12 is the one vegetarians, and vegans above all, should plan for; most of the rest depend on your diet or a blood test. “None needed” counts too.',
    refs: ['andVeg', 'vitB12'], href: '#supplements', cta: 'Who needs what',
  },
  {
    id: 'social', name: 'Socialization', tagline: 'Real time with someone.', emoji: 'handshake', color: '#e0457b',
    why: 'Across 148 studies, people with stronger relationships had about 50% higher odds of still being alive at follow-up. A walk, a meal or a proper phone call all count.',
    refs: ['socialTies'], href: '', cta: '',
  },
  {
    id: 'skillset', name: 'Skillset', tagline: 'New and awkward. The struggle is the point.', emoji: 'juggle', color: '#f2a03d',
    why: 'Pick something you are bad at and stay in the clumsy part. In older adults, three months of learning a demanding new skill improved memory; easier, familiar activities did less.',
    refs: ['newSkill'], href: '#library', cta: 'Try a new move',
  },
  {
    id: 'savor', name: 'Savor', tagline: 'Gratitude rewires.', emoji: 'hands', color: '#d9a441',
    why: 'People asked to list what they were grateful for reported better mood than those who listed hassles. In one small brain-imaging study, a gratitude-writing exercise was linked to a stronger brain response to gratitude three months later.',
    refs: ['blessings', 'gratitudeBrain'], href: '#breathe', cta: '',
  },
  {
    id: 'stress', name: 'Stress control', tagline: 'Five minutes of slow breathing.', emoji: 'lungs', color: '#5fb7e8',
    why: 'You can’t remove every stressor, but you can bring your body down from one. Five minutes a day of cyclic sighing lifted mood more than the same time spent on mindfulness meditation.',
    refs: ['sigh'], href: '#breathe', cta: 'Breathe now',
  },
  {
    id: 'stillness', name: 'Stillness', tagline: 'Sit. Do nothing. Notice.', emoji: 'lotus', color: '#4fc3a1',
    why: 'Meditation programmes bring small to moderate reductions in several measures of psychological stress. The timer’s bowl begins and ends the sit.',
    refs: ['meditation'], href: '#breathe?to=meditate', cta: 'Start a sit',
  },
];
export const TEN_BY_ID = Object.fromEntries(TENS.map((t) => [t.id, t])) as Record<TenId, Ten>;

/** Exercises whose reps count toward the daily squats. */
export const SQUAT_IDS = ['squat', 'sumo-squat', 'jump-squat'];

export const SUN_GOAL = 10;
export const SKILL_GOAL = 15;
export const CALM_GOAL = 5;
export const STILL_GOAL = 5;
/** Seconds of strength or core work that make a strength day (a 10-minute strength class has at least this much). */
export const STRENGTH_SECS = 120;

/** Lower end of the AASM range for an age. */
export const sleepGoal = (age: number) => (age >= 18 ? 7 : age >= 13 ? 8 : age >= 6 ? 9 : age >= 3 ? 10 : 11);

export const squatsOf = (d: DayLog | undefined) => (d?.squats ?? 0) + (d?.workouts.reduce((a, w) => a + (w.squats ?? 0), 0) ?? 0);
export const isStrengthDay = (d: DayLog | undefined) => !!d && (!!d.trained || d.workouts.reduce((a, w) => a + (w.strength ?? 0), 0) >= STRENGTH_SECS);

export interface TenState {
  /** 0..1; 1 = done */
  value: number;
  text: string;
}

export function keyBefore(key: string, days: number) {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() - days);
  return todayKey(d);
}

/** How far each of the ten is on a given day, worked out from everything logged across Mojo. */
export function tensOf(j: Record<string, DayLog>, key: string, prefs: TensPrefs, age: number): Record<TenId, TenState> {
  const d = j[key];
  const part = (v: number, goal: number) => Math.min(1, Math.max(0, v / goal));
  const need = sleepGoal(age);
  const squats = squatsOf(d);
  const still = d?.stillMin ?? 0;
  const calm = Math.max(0, (d?.breathMin ?? 0) - still);
  const savored = (d?.savor ?? []).filter((x) => x.trim()).length;
  const days = Array.from({ length: 7 }, (_, i) => j[keyBefore(key, i)]).filter(isStrengthDay).length;
  const today = isStrengthDay(d);
  return {
    sleep: { value: part(d?.sleep?.hours ?? 0, need), text: d?.sleep ? `${num(d.sleep.hours)} of ${need} h` : 'Not logged yet' },
    sunlight: { value: part(d?.sun ?? 0, SUN_GOAL), text: `${d?.sun ?? 0} of ${SUN_GOAL} min` },
    squats: { value: part(squats, prefs.squatGoal), text: `${squats} of ${prefs.squatGoal}` },
    strength: { value: today ? 1 : part(days, 2), text: `${today ? 'Trained today · ' : ''}${days} ${days === 1 ? 'day' : 'days'} in the last 7` },
    supplements: { value: d?.supps ? 1 : 0, text: d?.supps ? 'Sorted for today' : 'Not ticked yet' },
    social: { value: d?.social ? 1 : 0, text: d?.social ? 'Connected today' : 'Not ticked yet' },
    skillset: { value: part(d?.skillMin ?? 0, SKILL_GOAL), text: `${d?.skillMin ?? 0} of ${SKILL_GOAL} min` },
    savor: { value: part(savored, 3), text: `${savored} of 3 things` },
    stress: { value: part(calm, CALM_GOAL), text: `${calm} of ${CALM_GOAL} min` },
    stillness: { value: part(still, STILL_GOAL), text: `${still} of ${STILL_GOAL} min` },
  };
}

export const countDone = (s: Record<TenId, TenState>) => TENS.filter((t) => s[t.id].value >= 1).length;
