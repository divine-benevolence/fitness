import { EXERCISES, EX_BY_ID, repSeconds, type Exercise } from '../data/exercises';
import { REGION_BY_ID, type Region } from '../data/regions';

export type Section = 'warmup' | 'main' | 'cooldown';
export const SECTION_LABEL: Record<Section, string> = { warmup: 'Warm-up', main: 'Workout', cooldown: 'Cool-down' };

export interface Item {
  ex: string;
  sets: number;
  mode: 'reps' | 'time';
  reps: number;
  seconds: number;
  /** Rest between sets of this exercise */
  rest: number;
}

export interface Workout {
  id: string;
  name: string;
  blurb?: string;
  emoji?: string;
  focus: Region[];
  level?: 1 | 2 | 3;
  warmup: Item[];
  main: Item[];
  cooldown: Item[];
  /** Times the main block is repeated (circuit rounds) */
  rounds: number;
  /** Rest after each main exercise */
  restBetween: number;
  /** Rest between rounds */
  restRounds: number;
  custom?: boolean;
  source?: string;
}

export function item(id: string, o: Partial<Omit<Item, 'ex'>> = {}): Item {
  const e = EX_BY_ID[id];
  if (!e) throw new Error(`Unknown exercise ${id}`);
  return {
    ex: id,
    sets: o.sets ?? 1,
    mode: o.mode ?? e.mode,
    reps: o.reps ?? e.reps ?? 10,
    seconds: o.seconds ?? e.seconds ?? 30,
    rest: o.rest ?? 20,
  };
}

export type StepKind = 'ready' | 'work' | 'rest' | 'switch';

export interface Step {
  kind: StepKind;
  section: Section;
  ex: Exercise;
  /** For rep sets: target reps. */
  reps: number;
  mode: 'reps' | 'time';
  /** Planned duration (rep sets: reps × rep time). */
  seconds: number;
  side?: 'left' | 'right';
  set: number;
  sets: number;
  round: number;
  rounds: number;
  title: string;
}

const TRANSITION = 6;
const SWITCH = 5;

export function buildSteps(w: Workout, countIn = 10): Step[] {
  const steps: Step[] = [];
  const all = [...w.warmup, ...w.main, ...w.cooldown];
  if (!all.length) return steps;
  const first = EX_BY_ID[all[0].ex];
  steps.push({ kind: 'ready', section: w.warmup.length ? 'warmup' : w.main.length ? 'main' : 'cooldown', ex: first, reps: 0, mode: 'time', seconds: countIn, set: 1, sets: 1, round: 1, rounds: 1, title: 'Get ready' });

  const pushItem = (it: Item, section: Section, round: number, rounds: number) => {
    const ex = EX_BY_ID[it.ex];
    if (!ex) return;
    const per = it.mode === 'reps' ? it.reps * repSeconds(ex) : it.seconds;
    const sides: (undefined | 'left' | 'right')[] = ex.sides ? ['left', 'right'] : [undefined];
    for (let s = 1; s <= it.sets; s++) {
      sides.forEach((side, si) => {
        if (si > 0) steps.push({ kind: 'switch', section, ex, reps: 0, mode: 'time', seconds: SWITCH, side, set: s, sets: it.sets, round, rounds, title: 'Switch sides' });
        steps.push({ kind: 'work', section, ex, reps: it.reps, mode: it.mode, seconds: per, side, set: s, sets: it.sets, round, rounds, title: ex.name });
      });
      if (s < it.sets && it.rest > 0) steps.push({ kind: 'rest', section, ex, reps: 0, mode: 'time', seconds: it.rest, set: s + 1, sets: it.sets, round, rounds, title: 'Rest' });
    }
  };

  const transition = (section: Section, next: Item | undefined, secs: number, title = 'Rest') => {
    if (!next || secs <= 0) return;
    steps.push({ kind: 'rest', section, ex: EX_BY_ID[next.ex], reps: 0, mode: 'time', seconds: secs, set: 1, sets: next.sets, round: 1, rounds: 1, title });
  };

  w.warmup.forEach((it, i) => {
    pushItem(it, 'warmup', 1, 1);
    transition('warmup', w.warmup[i + 1] ?? w.main[0] ?? w.cooldown[0], TRANSITION, 'Next up');
  });
  for (let r = 1; r <= Math.max(1, w.rounds); r++) {
    w.main.forEach((it, i) => {
      pushItem(it, 'main', r, w.rounds);
      const lastInRound = i === w.main.length - 1;
      if (!lastInRound) transition('main', w.main[i + 1], w.restBetween);
      else if (r < w.rounds) transition('main', w.main[0], w.restRounds, `Round ${r + 1} next`);
      else transition('main', w.cooldown[0], Math.max(TRANSITION, Math.min(w.restBetween, 20)), 'Cool-down next');
    });
  }
  w.cooldown.forEach((it, i) => {
    pushItem(it, 'cooldown', 1, 1);
    transition('cooldown', w.cooldown[i + 1], TRANSITION, 'Next up');
  });
  // fix rest rounds on transitions (rest steps take the round of the exercise that follows)
  return steps;
}

export const totalSeconds = (steps: Step[]) => steps.reduce((a, s) => a + s.seconds, 0);

/** kcal = MET × 3.5 × kg ÷ 200 per minute (ACSM). Rest counted at 1.5 MET. */
export function kcal(steps: Step[], kg = 65) {
  let total = 0;
  for (const s of steps) {
    const met = s.kind === 'work' ? s.ex.met : 1.5;
    total += ((met * 3.5 * kg) / 200) * (s.seconds / 60);
  }
  return Math.round(total);
}

export function summary(w: Workout, kg = 65) {
  const steps = buildSteps(w, 0);
  return { seconds: totalSeconds(steps), kcal: kcal(steps, kg), count: new Set([...w.warmup, ...w.main, ...w.cooldown].map((i) => i.ex)).size };
}

/** Regions a workout's main block works, weighted. */
export function worked(items: Item[]): Region[] {
  const score = new Map<Region, number>();
  for (const it of items) {
    const e = EX_BY_ID[it.ex];
    if (!e) continue;
    e.primary.forEach((r) => score.set(r, (score.get(r) ?? 0) + 2));
    e.secondary.forEach((r) => score.set(r, (score.get(r) ?? 0) + 1));
  }
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([r]) => r);
}

function pick(category: Exercise['category'][], focus: Region[], n: number, always: string[] = []) {
  const weight = (r: Region) => {
    const i = focus.indexOf(r);
    return i < 0 ? 0 : 1 + (focus.length - i) / focus.length;
  };
  const scored = EXERCISES.filter((e) => category.includes(e.category) && !always.includes(e.id))
    .map((e) => ({ e, s: e.primary.reduce((a, r) => a + 2 * weight(r), 0) + e.secondary.reduce((a, r) => a + weight(r), 0) - e.level * 0.15 }))
    .sort((a, b) => b.s - a.s);
  return [...always.map((id) => EX_BY_ID[id]), ...scored.slice(0, n - always.length).map((x) => x.e)];
}

/** A warm-up that raises the pulse, then mobilises the joints the session will load. */
export function autoWarmup(focus: Region[]): Item[] {
  const lower = focus.some((r) => ['quads', 'glutes', 'hamstrings', 'adductors', 'calves', 'hipFlexors'].includes(r));
  const always = ['march', lower ? 'hip-circles' : 'arm-circles'];
  return pick(['warmup'], focus.length ? focus : ['shoulders', 'hipFlexors'], 4, always).map((e) => item(e.id, { seconds: 40, reps: e.reps ?? 10, rest: 0 }));
}

/** A cool-down that stretches what was worked, finishing with a calming floor stretch. */
export function autoCooldown(focus: Region[]): Item[] {
  const chosen = pick(['stretch'], focus.length ? focus : ['hamstrings', 'lowerBack'], 4);
  if (!chosen.some((e) => e.id === 'childs-pose' || e.id === 'knee-to-chest')) chosen.push(EX_BY_ID['childs-pose']);
  return chosen.map((e) => item(e.id, { seconds: e.seconds ?? 30, rest: 0 }));
}

/** A balanced quick session for any body region (or group of regions). */
export function quickWorkout(regions: Region[], name?: string): Workout {
  const main = pick(['strength', 'core', 'cardio'], regions, 5)
    .sort((a, b) => a.level - b.level)
    .map((e) => item(e.id, { rest: 20 }));
  const label = name ?? regions.map((r) => REGION_BY_ID[r].name).join(' & ');
  return {
    id: 'quick',
    name: `${label} — quick session`,
    blurb: 'Built on the fly from the exercises that target this area best, with a matched warm-up and cool-down.',
    focus: regions,
    warmup: autoWarmup(regions),
    main,
    cooldown: autoCooldown(worked(main).slice(0, 4)),
    rounds: 2,
    restBetween: 20,
    restRounds: 60,
    custom: true,
  };
}

// ---------------------------------------------------------------------------
// Follow-along sessions: a timed class of an exact length (10, 20, 30 min …),
// built as interval rounds so the 3D coach leads every second of it.
// ---------------------------------------------------------------------------

export interface FocusPreset {
  id: string;
  name: string;
  regions: Region[];
  categories: Exercise['category'][];
  emoji: string;
  /** Exercises to prefer, in order (falls back to best matches). */
  prefer?: string[];
}

export const FOCUS_PRESETS: FocusPreset[] = [
  { id: 'full', name: 'Full body', emoji: '🔥', regions: ['quads', 'glutes', 'chest', 'core', 'upperBack', 'shoulders'], categories: ['strength', 'core', 'cardio'], prefer: ['squat', 'push-up', 'reverse-lunge', 'superman', 'glute-bridge', 'plank', 'jumping-jacks', 'mountain-climber'] },
  { id: 'upper', name: 'Upper body', emoji: '💪', regions: ['chest', 'upperBack', 'shoulders', 'triceps', 'biceps'], categories: ['strength', 'core'], prefer: ['knee-push-up', 'prone-y-raise', 'chair-dip', 'pike-push-up', 'push-up', 'towel-curl', 'shoulder-taps', 'superman'] },
  { id: 'lower', name: 'Lower body', emoji: '🦵', regions: ['quads', 'glutes', 'hamstrings', 'adductors', 'calves'], categories: ['strength', 'cardio'], prefer: ['squat', 'reverse-lunge', 'glute-bridge', 'side-lunge', 'calf-raise', 'sumo-squat', 'curtsy-lunge', 'wall-sit'] },
  { id: 'core', name: 'Core & abs', emoji: '🎯', regions: ['core', 'obliques', 'hipFlexors'], categories: ['core'], prefer: ['dead-bug', 'crunch', 'plank', 'bicycle-crunch', 'russian-twist', 'leg-raise', 'side-plank', 'flutter-kicks'] },
  { id: 'glutes', name: 'Glutes & hips', emoji: '🍑', regions: ['glutes', 'hipFlexors', 'adductors'], categories: ['strength'], prefer: ['glute-bridge', 'donkey-kick', 'fire-hydrant', 'sumo-squat', 'clamshell', 'single-leg-bridge', 'curtsy-lunge'] },
  { id: 'chest', name: 'Chest & triceps', emoji: '🫸', regions: ['chest', 'triceps', 'shoulders'], categories: ['strength'], prefer: ['wall-push-up', 'knee-push-up', 'push-up', 'chair-dip', 'wide-push-up', 'diamond-push-up'] },
  { id: 'back', name: 'Back & posture', emoji: '🧍', regions: ['upperBack', 'lowerBack', 'shoulders'], categories: ['strength', 'core'], prefer: ['prone-y-raise', 'superman', 'bird-dog', 'good-morning', 'plank'] },
  { id: 'arms', name: 'Arms & shoulders', emoji: '🙌', regions: ['biceps', 'triceps', 'shoulders', 'forearms'], categories: ['strength', 'core'], prefer: ['towel-curl', 'chair-dip', 'pike-push-up', 'diamond-push-up', 'shoulder-taps', 'knee-push-up'] },
  { id: 'cardio', name: 'Cardio burn', emoji: '⚡', regions: ['quads', 'calves', 'core', 'glutes'], categories: ['cardio'], prefer: ['jumping-jacks', 'high-knees', 'mountain-climber', 'skaters', 'butt-kicks', 'plank-jacks', 'jump-squat', 'burpee'] },
  { id: 'stretch', name: 'Stretch & mobility', emoji: '🧘', regions: ['hamstrings', 'hipFlexors', 'lowerBack', 'chest', 'shoulders', 'quads'], categories: ['stretch', 'warmup'], prefer: ['cat-cow', 'downward-dog', 'cobra', 'hip-flexor-stretch', 'quad-stretch', 'seated-forward-fold', 'butterfly', 'supine-twist', 'side-stretch', 'chest-opener'] },
];
export const FOCUS_BY_ID = Object.fromEntries(FOCUS_PRESETS.map((f) => [f.id, f])) as Record<string, FocusPreset>;

const sidedCost = (e: Exercise, work: number) => (e.sides ? work * 2 + SWITCH : work);

function timedItems(list: Exercise[], target: number, perItem: number, rest = 0): Item[] {
  const out: Item[] = [];
  let used = 0;
  for (const e of list) {
    const cost = sidedCost(e, perItem) + TRANSITION;
    if (used + cost > target + 10 && out.length >= 2) break;
    out.push(item(e.id, { mode: 'time', seconds: perItem, rest }));
    used += cost;
  }
  return out;
}

/**
 * Build a follow-along class that lasts `minutes` (±~20 s). Warm-up and cool-down scale with length;
 * the middle is interval rounds (work/rest) of exercises picked for the focus and level.
 */
export function timedSession(focusId: string, minutes: number, level: 1 | 2 | 3 = 2): Workout {
  const f = FOCUS_BY_ID[focusId] ?? FOCUS_PRESETS[0];
  const total = minutes * 60;
  const isStretch = f.id === 'stretch';
  const warmLen = isStretch ? 90 : minutes <= 10 ? 120 : minutes <= 20 ? 180 : 240;
  const coolLen = isStretch ? 60 : minutes <= 10 ? 110 : minutes <= 20 ? 170 : 220;
  const warmup = timedItems(autoWarmup(f.regions).map((i) => EX_BY_ID[i.ex]), warmLen, isStretch ? 40 : 30);
  const cooldown = timedItems(autoCooldown(f.regions).map((i) => EX_BY_ID[i.ex]), coolLen, 30);
  const cost = (items: Item[]) => items.reduce((a, i) => a + sidedCost(EX_BY_ID[i.ex], i.seconds) + TRANSITION, 0);
  const budget = total - cost(warmup) - cost(cooldown);

  // candidate pool: preferred first, then best matches — shaped by level
  const pref = (f.prefer ?? []).map((id) => EX_BY_ID[id]).filter(Boolean);
  const more = pick(f.categories, f.regions, 14).filter((e) => !pref.includes(e));
  let ordered = [...pref, ...more];
  if (level === 1) {
    const easy = ordered.filter((e) => e.level === 1);
    if (easy.length >= 3) ordered = easy;
  } else if (level === 2) {
    ordered = ordered.filter((e) => e.level <= 2).length >= 4 ? ordered.filter((e) => e.level <= 2) : ordered;
  } else {
    ordered = [...ordered].sort((a, b) => (b.level >= 2 ? 1 : 0) - (a.level >= 2 ? 1 : 0));
  }

  const [work, rest] = isStretch ? [40, 6] : level === 1 ? [30, 20] : level === 3 ? [45, 15] : minutes <= 10 ? [35, 15] : [40, 20];
  let best: { n: number; rounds: number; total: number } | null = null;
  for (let n = 3; n <= Math.min(8, ordered.length); n++) {
    for (let rounds = 1; rounds <= 6; rounds++) {
      const circuit = ordered.slice(0, n).reduce((a, e) => a + sidedCost(e, work) + rest, 0);
      const t = circuit * rounds + (rounds - 1) * rest;
      if (t <= budget + 15 && (!best || t > best.total || (t === best.total && rounds < best.rounds))) best = { n, rounds, total: t };
    }
  }
  const b = best ?? { n: 3, rounds: 1, total: 0 };
  const chosen = ordered.slice(0, b.n);
  // stretch the work interval (in 5 s steps) so the class lands on time; the remainder lengthens the final stretch
  const workUnits = chosen.reduce((a, e) => a + (e.sides ? 2 : 1), 0) * b.rounds;
  const slack = budget - b.total;
  const adj = Math.max(-10, Math.min(15, Math.floor(slack / workUnits / 5) * 5));
  const left = slack - adj * workUnits;
  const last = cooldown[cooldown.length - 1];
  if (last && left > 5) last.seconds += Math.min(40, Math.round(left / (EX_BY_ID[last.ex].sides ? 2 : 1) / 5) * 5);
  const main = chosen.map((e) => item(e.id, { mode: 'time', seconds: work + adj, rest: 0 }));
  const name = `${minutes}-min ${f.name}`;
  return {
    id: `fa-${f.id}-${minutes}-${level}`,
    name,
    emoji: f.emoji,
    blurb: `A ${minutes}-minute follow-along class: ${warmup.length}-move warm-up, ${b.rounds} round${b.rounds > 1 ? 's' : ''} of ${chosen.length} exercises (${work + adj} s on, ${rest} s off), then a ${cooldown.length}-stretch cool-down. Just press play and move with the coach.`,
    focus: f.regions,
    level,
    warmup,
    main,
    cooldown,
    rounds: b.rounds,
    restBetween: rest,
    restRounds: rest * 2,
    custom: true,
  };
}
