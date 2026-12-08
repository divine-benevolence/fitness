import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Region } from '../data/regions';

/**
 * A procedural, sculptural mannequin. Every joint is a Group; meshes hang off joints.
 * Conventions: Y up, the figure faces +Z, its left side is +X. Bones point down their joint's -Y.
 */

export const DIM = {
  hipX: 0.088,
  hipY: -0.035,
  thigh: 0.43,
  shin: 0.42,
  ankleH: 0.075,
  spineY: 0.07,
  abdomen: 0.17,
  chest: 0.27,
  shoulderX: 0.178,
  shoulderY: 0.215,
  upperArm: 0.285,
  forearm: 0.25,
  neck: 0.085,
};

export type JointId =
  | 'pelvis' | 'spine' | 'chest' | 'neck' | 'head'
  | 'lShoulder' | 'lElbow' | 'lWrist' | 'rShoulder' | 'rElbow' | 'rWrist'
  | 'lHip' | 'lKnee' | 'lAnkle' | 'rHip' | 'rKnee' | 'rAnkle';

export type PartKind = 'body' | 'joint' | 'head' | 'accent';

export interface Rig {
  root: THREE.Group;
  joints: Record<JointId, THREE.Group>;
  parts: THREE.Mesh[];
  muscles: MuscleShell[];
  /** Points sampled on the torso surface (local to their joint) for accurate floor contact. */
  torsoSamples: { joint: JointId; p: THREE.Vector3 }[];
  kit: 'human' | 'robot';
}

export interface MuscleShell {
  mesh: THREE.Mesh;
  region: Region;
  side: 'l' | 'r' | 'c';
}

const V2 = (x: number, y: number) => new THREE.Vector2(x, y);

/** Smooth tapered limb with rounded ends, hanging from y=0 down to y=-len. */
function limbGeo(len: number, r0: number, r1: number, bulge = 0.1, bulgeAt = 0.3, seg = 28) {
  const pts: THREE.Vector2[] = [];
  const capN = 7;
  for (let i = 0; i <= capN; i++) {
    const a = (i / capN) * (Math.PI / 2);
    pts.push(V2(Math.sin(a) * r0 + 1e-4, Math.cos(a) * r0 * 0.9));
  }
  const N = 18;
  for (let i = 1; i < N; i++) {
    const t = i / N;
    let r = r0 + (r1 - r0) * t;
    r *= 1 + bulge * Math.exp(-((t - bulgeAt) ** 2) / 0.035);
    pts.push(V2(r, -t * len));
  }
  for (let i = 0; i <= capN; i++) {
    const a = (i / capN) * (Math.PI / 2);
    pts.push(V2(Math.cos(a) * r1 + 1e-4, -len - Math.sin(a) * r1 * 0.9));
  }
  return new THREE.LatheGeometry(pts, seg);
}

/** Lathe from an explicit radius profile (y from top to bottom), closed at both ends. */
function profileGeo(profile: [number, number][], seg = 36) {
  const pts: THREE.Vector2[] = profile.map(([r, y]) => V2(Math.max(r, 1e-4), y));
  return new THREE.LatheGeometry(pts, seg);
}

// Torso profiles: [radius, y]. Scaled in Z later for an elliptical cross-section.
const CHEST_PROFILE: [number, number][] = [
  [0.0, -0.02], [0.08, -0.015], [0.118, 0.0], [0.128, 0.05], [0.142, 0.1], [0.152, 0.15],
  [0.152, 0.19], [0.142, 0.225], [0.12, 0.25], [0.085, 0.268], [0.05, 0.276], [0.0, 0.28],
];
const ABDOMEN_PROFILE: [number, number][] = [
  [0.0, -0.03], [0.09, -0.025], [0.118, 0.0], [0.116, 0.06], [0.112, 0.11], [0.118, 0.16], [0.1, 0.19], [0.0, 0.2],
];
const PELVIS_PROFILE: [number, number][] = [
  [0.0, 0.07], [0.1, 0.066], [0.128, 0.04], [0.142, 0.0], [0.142, -0.04], [0.125, -0.075], [0.09, -0.1], [0.0, -0.11],
];
const CHEST_ZS = 0.66;
const ABD_ZS = 0.7;
const PELVIS_ZS = 0.72;

function group(name: string, parent?: THREE.Object3D, pos?: [number, number, number]) {
  const g = new THREE.Group();
  g.name = name;
  if (pos) g.position.set(...pos);
  parent?.add(g);
  return g;
}

export function buildRig(kit: 'human' | 'robot' = 'human'): Rig {
  const root = group('root');
  const parts: THREE.Mesh[] = [];
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, kind: PartKind, opts: {
    pos?: [number, number, number]; rot?: [number, number, number]; scale?: [number, number, number]; regions?: Region[];
  } = {}) => {
    const m = new THREE.Mesh(geo);
    m.userData.kind = kind;
    m.userData.regions = opts.regions ?? [];
    if (opts.pos) m.position.set(...opts.pos);
    if (opts.rot) m.rotation.set(...opts.rot);
    if (opts.scale) m.scale.set(...opts.scale);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    parts.push(m);
    return m;
  };

  const pelvis = group('pelvis', root);
  const spine = group('spine', pelvis, [0, DIM.spineY, 0]);
  const chest = group('chest', spine, [0, DIM.abdomen, 0]);
  const neck = group('neck', chest, [0, DIM.chest, -0.005]);
  const head = group('head', neck, [0, DIM.neck, 0.005]);
  const lShoulder = group('lShoulder', chest, [DIM.shoulderX, DIM.shoulderY, -0.005]);
  const rShoulder = group('rShoulder', chest, [-DIM.shoulderX, DIM.shoulderY, -0.005]);
  const lElbow = group('lElbow', lShoulder, [0, -DIM.upperArm, 0]);
  const rElbow = group('rElbow', rShoulder, [0, -DIM.upperArm, 0]);
  const lWrist = group('lWrist', lElbow, [0, -DIM.forearm, 0]);
  const rWrist = group('rWrist', rElbow, [0, -DIM.forearm, 0]);
  const lHip = group('lHip', pelvis, [DIM.hipX, DIM.hipY, 0]);
  const rHip = group('rHip', pelvis, [-DIM.hipX, DIM.hipY, 0]);
  const lKnee = group('lKnee', lHip, [0, -DIM.thigh, 0]);
  const rKnee = group('rKnee', rHip, [0, -DIM.thigh, 0]);
  const lAnkle = group('lAnkle', lKnee, [0, -DIM.shin, 0]);
  const rAnkle = group('rAnkle', rKnee, [0, -DIM.shin, 0]);

  const joints: Record<JointId, THREE.Group> = {
    pelvis, spine, chest, neck, head, lShoulder, lElbow, lWrist, rShoulder, rElbow, rWrist,
    lHip, lKnee, lAnkle, rHip, rKnee, rAnkle,
  };

  if (kit === 'human') {
    add(pelvis, profileGeo(PELVIS_PROFILE), 'body', { pos: [0, 0.0, -0.005], scale: [1, 1, PELVIS_ZS], regions: ['glutes', 'hipFlexors'] });
    add(spine, profileGeo(ABDOMEN_PROFILE), 'body', { scale: [1, 1, ABD_ZS], regions: ['core', 'obliques', 'lowerBack'] });
    add(chest, profileGeo(CHEST_PROFILE), 'body', { scale: [1, 1, CHEST_ZS], regions: ['chest', 'upperBack'] });
    add(neck, new THREE.CylinderGeometry(0.043, 0.05, 0.12, 20), 'body', { pos: [0, 0.035, 0], regions: ['neck'] });
    const headGeo = new THREE.SphereGeometry(1, 40, 28);
    add(head, headGeo, 'head', { pos: [0, 0.105, 0.012], scale: [0.09, 0.114, 0.1] });
    // jaw / chin volume and a soft nose so the facing direction reads at a glance
    add(head, new THREE.SphereGeometry(1, 24, 16), 'head', { pos: [0, 0.055, 0.04], scale: [0.068, 0.06, 0.07] });
    add(head, new THREE.SphereGeometry(1, 16, 12), 'head', { pos: [0, 0.095, 0.104], scale: [0.014, 0.022, 0.016] });
    for (const [side, sh, el, wr] of [[1, lShoulder, lElbow, lWrist], [-1, rShoulder, rElbow, rWrist]] as const) {
      void side;
      add(sh, new THREE.SphereGeometry(0.056, 24, 18), 'joint', { regions: ['shoulders'] });
      add(sh, limbGeo(DIM.upperArm, 0.05, 0.037, 0.12, 0.35), 'body', { regions: ['biceps', 'triceps'] });
      add(el, new THREE.SphereGeometry(0.037, 20, 14), 'joint');
      add(el, limbGeo(DIM.forearm, 0.039, 0.027, 0.12, 0.25), 'body', { regions: ['forearms'] });
      // mitt-shaped hand
      add(wr, new THREE.SphereGeometry(1, 20, 14), 'body', { pos: [0, -0.068, 0.0], scale: [0.036, 0.07, 0.019] });
      add(wr, new THREE.SphereGeometry(1, 14, 10), 'body', { pos: [side * 0.03, -0.04, 0.012], rot: [0.3, 0, side * 0.5], scale: [0.012, 0.03, 0.012] });
    }
    for (const [hip, knee, ankle] of [[lHip, lKnee, lAnkle], [rHip, rKnee, rAnkle]] as const) {
      add(hip, limbGeo(DIM.thigh, 0.078, 0.05, 0.08, 0.28), 'body', { regions: ['quads', 'hamstrings', 'adductors'] });
      add(knee, new THREE.SphereGeometry(0.05, 20, 14), 'joint');
      add(knee, limbGeo(DIM.shin, 0.052, 0.032, 0.14, 0.26), 'body', { regions: ['calves'] });
      add(ankle, new THREE.SphereGeometry(0.034, 16, 12), 'joint');
      const foot = new THREE.CapsuleGeometry(0.036, 0.17, 8, 18);
      add(ankle, foot, 'body', { pos: [0, -0.045, 0.06], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.78] });
    }
  } else {
    // Robot kit: rounded boxes, cylindrical joints, a visor.
    const box = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r);
    add(pelvis, box(0.27, 0.15, 0.19, 0.04), 'body', { pos: [0, -0.02, 0], regions: ['glutes', 'hipFlexors'] });
    add(spine, box(0.2, 0.16, 0.15, 0.03), 'joint', { pos: [0, 0.08, 0], regions: ['core', 'obliques', 'lowerBack'] });
    add(chest, box(0.33, 0.26, 0.2, 0.05), 'body', { pos: [0, 0.14, 0], regions: ['chest', 'upperBack'] });
    add(chest, box(0.16, 0.08, 0.02, 0.01), 'accent', { pos: [0, 0.17, 0.1] });
    add(neck, new THREE.CylinderGeometry(0.035, 0.035, 0.1, 16), 'joint', { pos: [0, 0.03, 0], regions: ['neck'] });
    add(head, box(0.17, 0.2, 0.19, 0.05), 'head', { pos: [0, 0.1, 0.01] });
    add(head, box(0.14, 0.05, 0.02, 0.01), 'accent', { pos: [0, 0.115, 0.105] });
    for (const [sh, el, wr] of [[lShoulder, lElbow, lWrist], [rShoulder, rElbow, rWrist]] as const) {
      add(sh, new THREE.SphereGeometry(0.06, 20, 14), 'joint', { regions: ['shoulders'] });
      add(sh, box(0.075, DIM.upperArm - 0.06, 0.075, 0.025), 'body', { pos: [0, -DIM.upperArm / 2, 0], regions: ['biceps', 'triceps'] });
      add(el, new THREE.CylinderGeometry(0.035, 0.035, 0.08, 16), 'joint', { rot: [0, 0, Math.PI / 2] });
      add(el, box(0.062, DIM.forearm - 0.05, 0.062, 0.02), 'body', { pos: [0, -DIM.forearm / 2, 0], regions: ['forearms'] });
      add(wr, box(0.07, 0.11, 0.035, 0.015), 'joint', { pos: [0, -0.065, 0] });
    }
    for (const [hip, knee, ankle] of [[lHip, lKnee, lAnkle], [rHip, rKnee, rAnkle]] as const) {
      add(hip, new THREE.SphereGeometry(0.06, 20, 14), 'joint');
      add(hip, box(0.11, DIM.thigh - 0.07, 0.11, 0.03), 'body', { pos: [0, -DIM.thigh / 2, 0], regions: ['quads', 'hamstrings', 'adductors'] });
      add(knee, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 16), 'joint', { rot: [0, 0, Math.PI / 2] });
      add(knee, box(0.085, DIM.shin - 0.06, 0.085, 0.025), 'body', { pos: [0, -DIM.shin / 2, 0], regions: ['calves'] });
      add(ankle, box(0.09, 0.06, 0.24, 0.02), 'body', { pos: [0, -0.045, 0.06] });
    }
  }

  // Muscle shells: hidden glow volumes that light up for the muscles an exercise trains.
  const muscles: MuscleShell[] = [];
  const shellGeo = new THREE.SphereGeometry(1, 28, 20);
  const shell = (parent: THREE.Object3D, region: Region, side: 'l' | 'r' | 'c', pos: [number, number, number], scale: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
    const m = new THREE.Mesh(shellGeo);
    m.position.set(...pos);
    m.scale.set(...scale);
    m.rotation.set(...rot);
    m.visible = false;
    m.renderOrder = 2;
    parent.add(m);
    muscles.push({ mesh: m, region, side });
  };
  for (const s of [1, -1] as const) {
    const side = s === 1 ? 'l' : 'r';
    const sh = s === 1 ? lShoulder : rShoulder;
    const el = s === 1 ? lElbow : rElbow;
    const hp = s === 1 ? lHip : rHip;
    const kn = s === 1 ? lKnee : rKnee;
    shell(chest, 'chest', side, [s * 0.072, 0.16, 0.078], [0.074, 0.058, 0.035], [0, 0, s * -0.15]);
    shell(chest, 'upperBack', side, [s * 0.088, 0.11, -0.07], [0.066, 0.12, 0.035], [0, 0, s * 0.2]);
    shell(chest, 'upperBack', side, [s * 0.06, 0.225, -0.06], [0.07, 0.045, 0.035], [0, 0, s * -0.3]);
    shell(spine, 'obliques', side, [s * 0.1, 0.08, 0.035], [0.028, 0.095, 0.06]);
    shell(spine, 'lowerBack', side, [s * 0.035, 0.09, -0.075], [0.03, 0.11, 0.025]);
    shell(pelvis, 'glutes', side, [s * 0.068, -0.03, -0.08], [0.078, 0.082, 0.055]);
    shell(pelvis, 'hipFlexors', side, [s * 0.07, 0.0, 0.085], [0.04, 0.05, 0.025], [0, 0, s * 0.4]);
    shell(sh, 'shoulders', side, [s * 0.006, -0.02, 0], [0.066, 0.078, 0.066]);
    shell(sh, 'biceps', side, [0, -0.15, 0.03], [0.036, 0.09, 0.03]);
    shell(sh, 'triceps', side, [0, -0.14, -0.03], [0.037, 0.1, 0.031]);
    shell(el, 'forearms', side, [0, -0.08, 0], [0.038, 0.09, 0.036]);
    shell(hp, 'quads', side, [0, -0.2, 0.04], [0.068, 0.17, 0.05]);
    shell(hp, 'hamstrings', side, [0, -0.22, -0.042], [0.06, 0.16, 0.045]);
    shell(hp, 'adductors', side, [s * -0.045, -0.14, 0], [0.032, 0.12, 0.045]);
    shell(kn, 'calves', side, [0, -0.11, -0.032], [0.045, 0.1, 0.04]);
  }
  shell(spine, 'core', 'c', [0, 0.095, 0.075], [0.078, 0.12, 0.035]);
  shell(neck, 'neck', 'c', [0, 0.04, 0], [0.056, 0.07, 0.056]);

  // Torso surface samples for floor contact.
  const torsoSamples: { joint: JointId; p: THREE.Vector3 }[] = [];
  const ring = (joint: JointId, profile: [number, number][], zs: number, ys: number[], offset = 0) => {
    for (const y of ys) {
      let r = 0;
      for (let i = 0; i < profile.length - 1; i++) {
        const [r0, y0] = profile[i];
        const [r1, y1] = profile[i + 1];
        if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) {
          const t = (y - y0) / (y1 - y0 || 1);
          r = r0 + (r1 - r0) * t;
        }
      }
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        torsoSamples.push({ joint, p: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r * zs + offset) });
      }
    }
  };
  ring('chest', CHEST_PROFILE, CHEST_ZS, [0.05, 0.12, 0.19, 0.24]);
  ring('spine', ABDOMEN_PROFILE, ABD_ZS, [0.03, 0.1, 0.16]);
  ring('pelvis', PELVIS_PROFILE, PELVIS_ZS, [0.03, -0.02, -0.06, -0.09], -0.005);
  for (const p of [[0, 0.22, 0], [0, -0.005, 0], [0.09, 0.105, 0], [-0.09, 0.105, 0], [0, 0.105, 0.1], [0, 0.105, -0.088], [0, 0.04, 0.09]] as [number, number, number][]) {
    torsoSamples.push({ joint: 'head', p: new THREE.Vector3(...p) });
  }

  return { root, joints, parts, muscles, torsoSamples, kit };
}
