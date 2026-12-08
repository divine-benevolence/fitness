/**
 * Pose language. All angles are degrees.
 * Root: x/z translate (m), y = lift above auto-ground (m), pitch (+ tips head toward +Z/forward),
 * yaw (+ turns toward the figure's left), roll (+ tips head toward the figure's right),
 * twist (rotation about the body's own long axis, applied first — e.g. knees dropping to one side when lying down).
 * Limbs: flex (+ forward), abd (+ away from midline), horiz (+ outward, about the vertical), rot (+ external).
 * Bilateral shorthands (shFlex, hipFlex, knee …) set both sides unless a sided key is also given.
 */

export const SIDED = ['ShFlex', 'ShAbd', 'ShHoriz', 'ShRot', 'Elbow', 'Wrist', 'HipFlex', 'HipAbd', 'HipRot', 'Knee', 'Ankle'] as const;
type Sided = (typeof SIDED)[number];
export type SidedKey = `l${Sided}` | `r${Sided}`;
export type BilateralKey = 'shFlex' | 'shAbd' | 'shHoriz' | 'shRot' | 'elbow' | 'wrist' | 'hipFlex' | 'hipAbd' | 'hipRot' | 'knee' | 'ankle';
export type CentralKey =
  | 'x' | 'y' | 'z' | 'pitch' | 'yaw' | 'roll' | 'twist'
  | 'spineFlex' | 'spineSide' | 'spineTwist' | 'chestFlex' | 'chestSide' | 'chestTwist' | 'neckFlex' | 'neckSide' | 'neckTwist';
export type PoseKey = SidedKey | CentralKey;
export type Pose = Partial<Record<PoseKey | BilateralKey, number>>;
export type FullPose = Record<PoseKey, number>;

export const ALL_KEYS: PoseKey[] = [
  'x', 'y', 'z', 'pitch', 'yaw', 'roll', 'twist',
  'spineFlex', 'spineSide', 'spineTwist', 'chestFlex', 'chestSide', 'chestTwist', 'neckFlex', 'neckSide', 'neckTwist',
  ...SIDED.flatMap((s) => [`l${s}`, `r${s}`] as SidedKey[]),
];

/** Relaxed standing: arms hang a touch away from the hips. */
export const NEUTRAL: Pose = { shAbd: 6, elbow: 8, wrist: 0 };

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

export function expand(p: Pose): Partial<FullPose> {
  const out: Partial<FullPose> = {};
  for (const s of SIDED) {
    const b = (p as Record<string, number | undefined>)[lower(s)];
    if (b !== undefined) {
      out[`l${s}`] = b;
      out[`r${s}`] = b;
    }
  }
  for (const [k, v] of Object.entries(p)) {
    if (v === undefined) continue;
    if ((SIDED as readonly string[]).includes(k[0].toUpperCase() + k.slice(1))) continue;
    (out as Record<string, number>)[k] = v;
  }
  return out;
}

export function full(...layers: Pose[]): FullPose {
  const out = Object.fromEntries(ALL_KEYS.map((k) => [k, 0])) as FullPose;
  for (const l of layers) Object.assign(out, expand(l));
  return out;
}

const NEGATE_ON_MIRROR: PoseKey[] = ['x', 'yaw', 'roll', 'twist', 'spineSide', 'spineTwist', 'chestSide', 'chestTwist', 'neckSide', 'neckTwist'];

export function mirror(p: FullPose): FullPose {
  const out = { ...p };
  for (const s of SIDED) {
    out[`l${s}`] = p[`r${s}`];
    out[`r${s}`] = p[`l${s}`];
  }
  for (const k of NEGATE_ON_MIRROR) out[k] = -p[k];
  return out;
}

export type Ease = 'inOut' | 'in' | 'out' | 'linear' | 'hold';
export const ease = (e: Ease | undefined, t: number) => {
  switch (e) {
    case 'linear': return t;
    case 'in': return t * t * t;
    case 'out': return 1 - (1 - t) ** 3;
    case 'hold': return t < 0.5 ? 0 : 1;
    default: return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  }
};

export type IkChain = 'lHand' | 'rHand' | 'lFoot' | 'rFoot';
export type IkWeights = Partial<Record<IkChain, number>>;

export interface Keyframe {
  /** Position in the cycle, 0..1 */
  t: number;
  pose: Pose;
  /** Easing used when travelling *to the next* keyframe. */
  ease?: Ease;
  ik?: IkWeights;
}

export type Anchor = 'none' | 'feet' | 'toes' | 'hands' | 'pelvis' | 'head' | 'lFoot' | 'rFoot';
export interface PropSpec {
  kind: 'wall' | 'chair' | 'step';
  /** World position; or 'hands' to put the prop where the planted hands rest (seat height / wall plane follows). */
  z: number;
  x?: number;
  rot?: number;
  at?: 'hands';
}

export interface Anim {
  base?: Pose;
  keys: Keyframe[];
  /** Seconds for one cycle at tempo 1. For alternating anims a cycle covers both sides. */
  cycle: number;
  /** Second half of the cycle replays the keys mirrored (left/right alternate). */
  alternate?: boolean;
  /** Default IK weights (overridable per key). Planted chains stick to where they were at keyframe `plantAt`. */
  ik?: IkWeights;
  plantAt?: number;
  anchor?: Anchor;
  /** auto: lowest point touches the floor. ref: pelvis height = reference frame + pose.y (for planted-feet moves). */
  ground?: 'auto' | 'ref' | 'none';
  props?: PropSpec[];
  hold?: boolean;
  view?: { az: number; el?: number; dist?: number; y?: number };
}

export interface Sample {
  pose: FullPose;
  ik: Required<IkWeights>;
}

/** Evaluate an animation at phase u in [0,1). */
export function sample(anim: Anim, u: number, mirrored = false): Sample {
  u = ((u % 1) + 1) % 1;
  let mir = mirrored;
  let t = u;
  if (anim.alternate) {
    if (u >= 0.5) mir = !mir;
    t = (u % 0.5) * 2;
  }
  const keys = anim.keys;
  const baseIk = { lHand: 0, rHand: 0, lFoot: 0, rFoot: 0, ...anim.ik };
  const layer = (k: Keyframe) => full(NEUTRAL, anim.base ?? {}, k.pose);
  if (keys.length === 1) {
    const p = layer(keys[0]);
    return finish(p, { ...baseIk, ...keys[0].ik }, mir);
  }
  // find segment (keys are cyclic: after the last key we return to the first)
  let i = keys.length - 1;
  for (let k = 0; k < keys.length; k++) if (keys[k].t <= t) i = k;
  const a = keys[i];
  const b = keys[(i + 1) % keys.length];
  const ta = a.t;
  const tb = b.t <= ta ? b.t + 1 : b.t;
  const tt = t < ta ? t + 1 : t;
  const f = ease(a.ease, Math.min(1, Math.max(0, (tt - ta) / (tb - ta || 1))));
  const pa = layer(a);
  const pb = layer(b);
  const p = {} as FullPose;
  for (const key of ALL_KEYS) p[key] = pa[key] + (pb[key] - pa[key]) * f;
  const ia = { ...baseIk, ...a.ik };
  const ib = { ...baseIk, ...b.ik };
  const ik = {
    lHand: ia.lHand + (ib.lHand - ia.lHand) * f,
    rHand: ia.rHand + (ib.rHand - ia.rHand) * f,
    lFoot: ia.lFoot + (ib.lFoot - ia.lFoot) * f,
    rFoot: ia.rFoot + (ib.rFoot - ia.rFoot) * f,
  };
  return finish(p, ik, mir);
}

function finish(p: FullPose, ik: Required<IkWeights>, mir: boolean): Sample {
  if (!mir) return { pose: p, ik };
  return { pose: mirror(p), ik: { lHand: ik.rHand, rHand: ik.lHand, lFoot: ik.rFoot, rFoot: ik.lFoot } };
}
