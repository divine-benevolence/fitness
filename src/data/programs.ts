import { item, timedSession, type Workout } from '../lib/workout';
import type { Region } from './regions';

const W = (o: Omit<Workout, 'restRounds' | 'rounds' | 'restBetween'> & Partial<Pick<Workout, 'restRounds' | 'rounds' | 'restBetween'>>): Workout => ({
  rounds: 1,
  restBetween: 20,
  restRounds: 60,
  ...o,
});

const t = (id: string, seconds: number) => item(id, { mode: 'time', seconds, rest: 0 });
const r = (id: string, reps: number, sets = 1, rest = 30) => item(id, { mode: 'reps', reps, sets, rest });

const WARM_UPPER = [t('march', 40), t('arm-circles', 40), t('neck-rolls', 30), t('torso-twist', 30), t('wrist-circles', 30)];
const WARM_LOWER = [t('march', 45), t('hip-circles', 40), r('leg-swings', 10), t('torso-twist', 30)];
const WARM_FULL = [t('march', 45), t('arm-circles', 30), t('hip-circles', 30), r('cat-cow', 6), t('jumping-jacks', 30)];

export interface ProgramMeta {
  group: 'Follow-along' | 'Body part' | 'Full body' | 'Everyday';
  hue: string;
}

/** Curated timed classes — 10 and 20 minutes, coach-led from the first second to the last. */
const FOLLOW: [focus: string, minutes: number, level: 1 | 2 | 3, hue: string, title: string][] = [
  ['full', 10, 2, '#ff5b3a', 'Full Body Express'],
  ['full', 20, 2, '#ff7a45', 'Full Body Sweat'],
  ['core', 10, 2, '#4fc3a1', 'Core in Ten'],
  ['core', 20, 3, '#2fa88a', 'Core Strong'],
  ['lower', 10, 2, '#3f8ce0', 'Legs Express'],
  ['lower', 20, 2, '#5b6ee0', 'Lower Body Builder'],
  ['upper', 10, 1, '#d65f5f', 'Upper Body Basics'],
  ['upper', 20, 2, '#e2725b', 'Upper Body Strong'],
  ['glutes', 10, 1, '#e0457b', 'Glute Wake-up'],
  ['glutes', 20, 2, '#c93a6c', 'Glutes & Hips Burn'],
  ['cardio', 10, 2, '#ffb000', 'Cardio Blast'],
  ['cardio', 20, 3, '#ff8a00', 'HIIT Twenty'],
  ['arms', 10, 2, '#f2a03d', 'Arms in Ten'],
  ['back', 10, 1, '#6aa6d6', 'Posture Fix'],
  ['stretch', 10, 1, '#6dbb63', 'Ten-Minute Unwind'],
  ['stretch', 20, 1, '#4f9a5a', 'Deep Stretch'],
];

const FOLLOW_ALONG: (Workout & ProgramMeta)[] = FOLLOW.map(([focus, minutes, level, hue, title]) => {
  const w = timedSession(focus, minutes, level);
  return { ...w, name: title, custom: false, group: 'Follow-along' as const, hue };
});

export const PROGRAMS: (Workout & ProgramMeta)[] = [
  ...FOLLOW_ALONG,
  {
    ...W({
      id: 'classic-7',
      name: 'The Classic 7',
      emoji: '⏱️',
      blurb: 'The famous 12-exercise, 7-minute high-intensity circuit (Klika & Jordan, ACSM 2013): 30 s work, 10 s rest. Wrapped in a warm-up and cool-down. One substitution: shoulder taps stand in for push-up-with-rotation.',
      focus: ['quads', 'chest', 'core', 'glutes'] as Region[],
      level: 2,
      warmup: [t('march', 40), t('arm-circles', 30), t('hip-circles', 30)],
      main: ['jumping-jacks', 'wall-sit', 'push-up', 'crunch', 'step-up', 'squat', 'chair-dip', 'plank', 'high-knees', 'reverse-lunge', 'shoulder-taps', 'side-plank'].map((id) => item(id, { mode: 'time', seconds: id === 'step-up' || id === 'side-plank' ? 15 : 30, rest: 0 })),
      cooldown: [t('quad-stretch', 25), t('forward-fold', 30), t('chest-opener', 25), t('childs-pose', 40)],
      restBetween: 10,
      source: 'hict',
    }),
    group: 'Full body',
    hue: '#ff5b3a',
  },
  {
    ...W({
      id: 'first-steps',
      name: 'First Steps',
      emoji: '🌱',
      blurb: 'A gentle full-body start for complete beginners: wall push-ups, chair-free squats and floor core. Every move has an easier option.',
      focus: ['quads', 'glutes', 'chest', 'core'] as Region[],
      level: 1,
      warmup: [t('march', 45), t('arm-circles', 30), t('hip-circles', 30)],
      main: [r('squat', 10), r('wall-push-up', 10), r('glute-bridge', 12), r('bird-dog', 8), r('dead-bug', 8), r('calf-raise', 12)],
      cooldown: [t('quad-stretch', 25), t('forward-fold', 30), t('cross-body-shoulder', 25), t('childs-pose', 40)],
      rounds: 2,
      restBetween: 25,
    }),
    group: 'Full body',
    hue: '#7cc47a',
  },
  {
    ...W({
      id: 'full-body-20',
      name: 'Full Body 20',
      emoji: '🔥',
      blurb: 'A complete strength circuit for every major muscle group — push, squat, hinge, lunge, core — three rounds.',
      focus: ['quads', 'chest', 'glutes', 'core', 'upperBack'] as Region[],
      level: 2,
      warmup: WARM_FULL,
      main: [r('squat', 15), r('push-up', 10), r('reverse-lunge', 12), r('superman', 12), r('glute-bridge', 15), t('plank', 40)],
      cooldown: [t('quad-stretch', 25), t('hip-flexor-stretch', 25), t('chest-opener', 25), t('downward-dog', 30), t('childs-pose', 40)],
      rounds: 3,
      restBetween: 20,
      restRounds: 60,
    }),
    group: 'Full body',
    hue: '#ff8a3d',
  },
  {
    ...W({
      id: 'hiit-burner',
      name: 'HIIT Burner',
      emoji: '⚡',
      blurb: 'Big-muscle cardio bursts — 40 s on, 20 s off. Sweaty, short and scalable: march or step instead of jumping any time.',
      focus: ['quads', 'glutes', 'core', 'calves'] as Region[],
      level: 3,
      warmup: [t('march', 45), t('butt-kicks', 30), t('arm-circles', 30), t('hip-circles', 30), r('leg-swings', 10)],
      main: [t('jumping-jacks', 40), t('mountain-climber', 40), t('skaters', 40), t('high-knees', 40), t('plank-jacks', 40), t('jump-squat', 40), t('burpee', 40)],
      cooldown: [t('march', 40), t('calf-stretch', 25), t('quad-stretch', 25), t('forward-fold', 30), t('childs-pose', 40)],
      rounds: 2,
      restBetween: 20,
      restRounds: 75,
    }),
    group: 'Full body',
    hue: '#ffcc00',
  },
  {
    ...W({
      id: 'chest-triceps',
      name: 'Chest & Triceps',
      emoji: '🫸',
      blurb: 'A push-day ladder from wall to floor to diamond push-ups, finished with dips. Pick the variation that lets you keep a straight line.',
      focus: ['chest', 'triceps', 'shoulders'] as Region[],
      level: 2,
      warmup: WARM_UPPER,
      main: [r('wall-push-up', 15), r('knee-push-up', 12), r('push-up', 10), r('wide-push-up', 8), r('chair-dip', 12), r('diamond-push-up', 6)],
      cooldown: [t('chest-opener', 30), t('triceps-stretch', 25), t('cross-body-shoulder', 25), t('childs-pose', 40)],
      rounds: 2,
    }),
    group: 'Body part',
    hue: '#e2725b',
  },
  {
    ...W({
      id: 'back-posture',
      name: 'Back & Posture',
      emoji: '🧍',
      blurb: 'Undo the desk hunch: strengthen the upper back and spinal erectors, then open the chest and lengthen the spine.',
      focus: ['upperBack', 'lowerBack', 'shoulders'] as Region[],
      level: 1,
      warmup: [t('march', 40), t('arm-circles', 30), r('cat-cow', 8), t('torso-twist', 30)],
      main: [r('prone-y-raise', 12), r('superman', 12), r('bird-dog', 10), r('good-morning', 12), t('plank', 30)],
      cooldown: [t('childs-pose', 40), t('cobra', 30), t('chest-opener', 30), t('supine-twist', 30), t('knee-to-chest', 30)],
      rounds: 3,
    }),
    group: 'Body part',
    hue: '#6aa6d6',
  },
  {
    ...W({
      id: 'shoulders-neck',
      name: 'Shoulders & Neck',
      emoji: '🙆',
      blurb: 'Healthy, mobile shoulders: pike presses and Y-raises for strength, then gentle neck and shoulder releases.',
      focus: ['shoulders', 'neck', 'upperBack'] as Region[],
      level: 2,
      warmup: [t('neck-rolls', 40), t('arm-circles', 40), t('wrist-circles', 30), r('cat-cow', 6)],
      main: [r('pike-push-up', 8), r('prone-y-raise', 12), r('shoulder-taps', 16), r('wall-push-up', 15), t('plank', 30)],
      cooldown: [t('neck-stretch', 25), t('cross-body-shoulder', 25), t('triceps-stretch', 25), t('childs-pose', 40)],
      rounds: 2,
    }),
    group: 'Body part',
    hue: '#b38be0',
  },
  {
    ...W({
      id: 'arms',
      name: 'Arm Sculpt',
      emoji: '💪',
      blurb: 'No dumbbells needed: towel curls load the biceps, dips and diamond push-ups hit the triceps, plus grip and wrist work.',
      focus: ['biceps', 'triceps', 'forearms'] as Region[],
      level: 2,
      warmup: WARM_UPPER,
      main: [r('towel-curl', 10, 2, 20), r('chair-dip', 12), r('diamond-push-up', 8), r('knee-push-up', 12), t('plank', 30)],
      cooldown: [t('triceps-stretch', 25), t('cross-body-shoulder', 25), t('chest-opener', 30), t('wrist-circles', 30)],
      rounds: 2,
    }),
    group: 'Body part',
    hue: '#f2a03d',
  },
  {
    ...W({
      id: 'core',
      name: 'Core Crush',
      emoji: '🎯',
      blurb: 'Anti-extension, anti-rotation and flexion work for a strong, stable middle — with a back-friendly cool-down.',
      focus: ['core', 'obliques', 'hipFlexors'] as Region[],
      level: 2,
      warmup: [t('march', 40), t('torso-twist', 30), r('cat-cow', 6), t('hip-circles', 30), r('side-bend', 8)],
      main: [r('dead-bug', 12), r('crunch', 15), r('bicycle-crunch', 20), t('plank', 40), t('side-plank', 25), r('leg-raise', 10), r('russian-twist', 20), t('hollow-hold', 20)],
      cooldown: [t('cobra', 30), t('supine-twist', 30), t('knee-to-chest', 30), t('side-stretch', 25), t('childs-pose', 40)],
      rounds: 2,
      restBetween: 15,
    }),
    group: 'Body part',
    hue: '#4fc3a1',
  },
  {
    ...W({
      id: 'glutes',
      name: 'Glutes & Hips',
      emoji: '🍑',
      blurb: 'Every angle of the glutes — bridges, kicks, hydrants and clamshells — for stronger hips and a happier lower back.',
      focus: ['glutes', 'hipFlexors', 'adductors'] as Region[],
      level: 1,
      warmup: WARM_LOWER,
      main: [r('glute-bridge', 15), r('donkey-kick', 12), r('fire-hydrant', 12), r('clamshell', 15), r('single-leg-bridge', 10), r('sumo-squat', 15)],
      cooldown: [t('hip-flexor-stretch', 30), t('butterfly', 40), t('knee-to-chest', 30), t('supine-twist', 30)],
      rounds: 2,
    }),
    group: 'Body part',
    hue: '#e0457b',
  },
  {
    ...W({
      id: 'legs',
      name: 'Leg Day',
      emoji: '🦵',
      blurb: 'Quads, hamstrings, inner thighs and calves: squats, lunges in three directions, a wall sit and calf raises.',
      focus: ['quads', 'hamstrings', 'adductors', 'calves', 'glutes'] as Region[],
      level: 2,
      warmup: WARM_LOWER,
      main: [r('squat', 15), r('reverse-lunge', 12), r('side-lunge', 10), r('curtsy-lunge', 10), r('good-morning', 12), t('wall-sit', 45), r('calf-raise', 20)],
      cooldown: [t('quad-stretch', 30), t('seated-forward-fold', 40), t('butterfly', 30), t('calf-stretch', 25), t('hip-flexor-stretch', 25)],
      rounds: 2,
    }),
    group: 'Body part',
    hue: '#3f8ce0',
  },
  {
    ...W({
      id: 'upper-body',
      name: 'Upper Body Strength',
      emoji: '🏋️',
      blurb: 'Chest, back, shoulders and arms in one balanced session — push and pull in equal measure.',
      focus: ['chest', 'upperBack', 'shoulders', 'triceps'] as Region[],
      level: 2,
      warmup: WARM_UPPER,
      main: [r('push-up', 10, 2, 40), r('prone-y-raise', 12, 2, 30), r('pike-push-up', 8, 2, 40), r('superman', 12), r('chair-dip', 12), r('shoulder-taps', 16)],
      cooldown: [t('chest-opener', 30), t('cross-body-shoulder', 25), t('triceps-stretch', 25), t('childs-pose', 40)],
      rounds: 1,
      restBetween: 30,
    }),
    group: 'Body part',
    hue: '#d65f5f',
  },
  {
    ...W({
      id: 'lower-body',
      name: 'Lower Body Burn',
      emoji: '🔥',
      blurb: 'High-rep legs and glutes with a jump finisher (or slow squats if you prefer no impact).',
      focus: ['quads', 'glutes', 'hamstrings', 'calves'] as Region[],
      level: 2,
      warmup: WARM_LOWER,
      main: [r('sumo-squat', 15), r('step-up', 10), r('single-leg-bridge', 10), r('skaters', 12), r('calf-raise', 20), r('jump-squat', 10)],
      cooldown: [t('quad-stretch', 30), t('forward-fold', 30), t('hip-flexor-stretch', 25), t('calf-stretch', 25), t('childs-pose', 40)],
      rounds: 3,
      restBetween: 20,
    }),
    group: 'Body part',
    hue: '#8a6ae0',
  },
  {
    ...W({
      id: 'morning',
      name: 'Morning Mobility',
      emoji: '🌅',
      blurb: 'Ten unhurried minutes to wake every joint: spine waves, hip circles, inchworms and a long side reach.',
      focus: ['lowerBack', 'hipFlexors', 'shoulders', 'hamstrings'] as Region[],
      level: 1,
      warmup: [t('march', 45), t('neck-rolls', 40)],
      main: [r('cat-cow', 8), t('hip-circles', 40), t('arm-circles', 40), r('inchworm', 5), r('leg-swings', 10), r('side-bend', 8), t('torso-twist', 40)],
      cooldown: [t('downward-dog', 30), t('cobra', 30), t('side-stretch', 25), t('forward-fold', 30)],
      restBetween: 6,
    }),
    group: 'Everyday',
    hue: '#ffb84d',
  },
  {
    ...W({
      id: 'desk-reset',
      name: 'Desk Reset',
      emoji: '🖥️',
      blurb: 'Five minutes beside your chair: neck, shoulders, wrists, hips and back — undo hours of sitting.',
      focus: ['neck', 'shoulders', 'forearms', 'hipFlexors'] as Region[],
      level: 1,
      warmup: [t('march', 30)],
      main: [t('neck-rolls', 30), t('wrist-circles', 30), t('arm-circles', 30), t('chest-opener', 30), t('torso-twist', 30), r('wall-push-up', 10), t('hip-flexor-stretch', 25)],
      cooldown: [t('neck-stretch', 20), t('forward-fold', 30)],
      restBetween: 5,
    }),
    group: 'Everyday',
    hue: '#5fb7e8',
  },
  {
    ...W({
      id: 'squat-snack',
      name: 'Squat Snack',
      emoji: '🦵',
      blurb: 'Thirty squats in three easy sets of ten, with a short warm-up and stretch. Small enough to fit between two meetings.',
      focus: ['quads', 'glutes', 'adductors'] as Region[],
      level: 1,
      warmup: [t('march', 30), t('hip-circles', 20)],
      main: [r('squat', 10), r('sumo-squat', 10), r('squat', 10)],
      cooldown: [t('quad-stretch', 20), t('calf-stretch', 20)],
      restBetween: 20,
    }),
    group: 'Everyday',
    hue: '#3f8ce0',
  },
  {
    ...W({
      id: 'bedtime',
      name: 'Bedtime Unwind',
      emoji: '🌙',
      blurb: 'Slow floor stretches that cue the nervous system to rest. Pair it with 4-7-8 breathing for deeper sleep.',
      focus: ['lowerBack', 'hamstrings', 'hipFlexors', 'adductors'] as Region[],
      level: 1,
      warmup: [r('cat-cow', 6)],
      main: [t('childs-pose', 50), t('butterfly', 45), t('seated-forward-fold', 45), t('supine-twist', 40), t('knee-to-chest', 45)],
      cooldown: [t('neck-stretch', 25)],
      restBetween: 6,
    }),
    group: 'Everyday',
    hue: '#8a7fd6',
  },
  {
    ...W({
      id: 'stretch-all',
      name: 'Total Stretch',
      emoji: '🧘',
      blurb: 'A head-to-toe flexibility session — every major muscle group held for 30–40 s.',
      focus: ['hamstrings', 'hipFlexors', 'chest', 'quads', 'calves'] as Region[],
      level: 1,
      warmup: [t('march', 40), t('arm-circles', 30)],
      main: [t('neck-stretch', 25), t('cross-body-shoulder', 25), t('triceps-stretch', 25), t('chest-opener', 30), t('side-stretch', 25), t('quad-stretch', 30), t('hip-flexor-stretch', 30), t('calf-stretch', 25), t('downward-dog', 30), t('seated-forward-fold', 40), t('butterfly', 40), t('supine-twist', 30)],
      cooldown: [t('childs-pose', 45)],
      restBetween: 5,
    }),
    group: 'Everyday',
    hue: '#6dbb63',
  },
];

export const PROGRAM_BY_ID = Object.fromEntries(PROGRAMS.map((p) => [p.id, p])) as Record<string, Workout & ProgramMeta>;

/** A gentle weekly rotation for the "today" suggestion. Index = Date#getDay(). */
export const WEEK_PLAN = ['bedtime', 'upper-body', 'lower-body', 'core', 'full-body-20', 'glutes', 'morning'];

/** Resolve any playable workout id: curated programs, saved custom workouts, or generated follow-along ids (fa-<focus>-<min>-<level>). */
export function resolveWorkout(id: string, custom: Workout[]): Workout | null {
  if (PROGRAM_BY_ID[id]) return PROGRAM_BY_ID[id];
  const c = custom.find((w) => w.id === id);
  if (c) return c;
  const m = /^fa-([a-z]+)-(\d+)-([123])$/.exec(id);
  if (m) return timedSession(m[1], Number(m[2]), Number(m[3]) as 1 | 2 | 3);
  return null;
}
