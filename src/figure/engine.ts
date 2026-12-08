import * as THREE from 'three';
import { DIM, type JointId, type Rig } from './rig';
import { sample, type Anim, type FullPose, type IkChain, type Sample } from './pose';

const D = THREE.MathUtils.DEG2RAD;
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const qa = new THREE.Quaternion();
const qb = new THREE.Quaternion();
const qc = new THREE.Quaternion();
const qd = new THREE.Quaternion();
const v1 = new THREE.Vector3();
const v2 = new THREE.Vector3();
const v3 = new THREE.Vector3();
const m4 = new THREE.Matrix4();

/** q = Ry(horiz) · Rx(-flex) · Rz(abd) · Ry(rot) — rot about the long axis first, then abduct, flex, sweep. */
function limbQuat(out: THREE.Quaternion, flex: number, abd: number, horiz: number, rot: number, side: 1 | -1) {
  qa.setFromAxisAngle(Y, side * horiz * D);
  qb.setFromAxisAngle(X, -flex * D);
  qc.setFromAxisAngle(Z, side * abd * D);
  qd.setFromAxisAngle(Y, side * rot * D);
  return out.copy(qa).multiply(qb).multiply(qc).multiply(qd);
}

function trunkQuat(out: THREE.Quaternion, flex: number, side: number, twist: number) {
  qa.setFromAxisAngle(Y, twist * D);
  qb.setFromAxisAngle(X, flex * D);
  qc.setFromAxisAngle(Z, side * D);
  return out.copy(qa).multiply(qb).multiply(qc);
}

export const STAND_Y = DIM.thigh + DIM.shin + DIM.ankleH - DIM.hipY;

export function applyFK(rig: Rig, p: FullPose, breath = 0) {
  const j = rig.joints;
  rig.root.position.set(p.x, STAND_Y, p.z);
  qa.setFromAxisAngle(Y, p.yaw * D);
  qb.setFromAxisAngle(X, p.pitch * D);
  qc.setFromAxisAngle(Z, p.roll * D);
  qd.setFromAxisAngle(Y, p.twist * D);
  rig.root.quaternion.copy(qa).multiply(qb).multiply(qc).multiply(qd);
  trunkQuat(j.spine.quaternion, p.spineFlex + breath * 0.6, p.spineSide, p.spineTwist);
  trunkQuat(j.chest.quaternion, p.chestFlex - breath * 1.2, p.chestSide, p.chestTwist);
  trunkQuat(j.neck.quaternion, p.neckFlex * 0.5 + breath * 0.5, p.neckSide * 0.5, p.neckTwist * 0.5);
  trunkQuat(j.head.quaternion, p.neckFlex * 0.5, p.neckSide * 0.5, p.neckTwist * 0.5);
  limbQuat(j.lShoulder.quaternion, p.lShFlex, p.lShAbd + breath * 1.5, p.lShHoriz, p.lShRot, 1);
  limbQuat(j.rShoulder.quaternion, p.rShFlex, p.rShAbd + breath * 1.5, p.rShHoriz, p.rShRot, -1);
  j.lElbow.quaternion.setFromAxisAngle(X, -p.lElbow * D);
  j.rElbow.quaternion.setFromAxisAngle(X, -p.rElbow * D);
  j.lWrist.quaternion.setFromAxisAngle(X, -p.lWrist * D);
  j.rWrist.quaternion.setFromAxisAngle(X, -p.rWrist * D);
  limbQuat(j.lHip.quaternion, p.lHipFlex, p.lHipAbd, 0, p.lHipRot, 1);
  limbQuat(j.rHip.quaternion, p.rHipFlex, p.rHipAbd, 0, p.rHipRot, -1);
  j.lKnee.quaternion.setFromAxisAngle(X, p.lKnee * D);
  j.rKnee.quaternion.setFromAxisAngle(X, p.rKnee * D);
  j.lAnkle.quaternion.setFromAxisAngle(X, -p.lAnkle * D);
  j.rAnkle.quaternion.setFromAxisAngle(X, -p.rAnkle * D);
  rig.root.updateMatrixWorld(true);
}

const wp = (o: THREE.Object3D, local: THREE.Vector3, out: THREE.Vector3) => out.copy(local).applyMatrix4(o.matrixWorld);
const L = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// Capsules: [joint, from(local), to(local), radius]
type Cap = [JointId, THREE.Vector3, THREE.Vector3, number, IkChain | null];
const CAPSULES: Cap[] = [
  ['lShoulder', L(0, 0, 0), L(0, -DIM.upperArm, 0), 0.046, 'lHand'],
  ['rShoulder', L(0, 0, 0), L(0, -DIM.upperArm, 0), 0.046, 'rHand'],
  ['lElbow', L(0, 0, 0), L(0, -DIM.forearm, 0), 0.034, 'lHand'],
  ['rElbow', L(0, 0, 0), L(0, -DIM.forearm, 0), 0.034, 'rHand'],
  ['lWrist', L(0, -0.02, 0), L(0, -0.12, 0), 0.02, 'lHand'],
  ['rWrist', L(0, -0.02, 0), L(0, -0.12, 0), 0.02, 'rHand'],
  ['lHip', L(0, -0.05, 0), L(0, -DIM.thigh, 0), 0.06, 'lFoot'],
  ['rHip', L(0, -0.05, 0), L(0, -DIM.thigh, 0), 0.06, 'rFoot'],
  ['lKnee', L(0, 0, 0), L(0, -DIM.shin, 0), 0.044, 'lFoot'],
  ['rKnee', L(0, 0, 0), L(0, -DIM.shin, 0), 0.044, 'rFoot'],
  ['lAnkle', L(0, -0.045, -0.035), L(0, -0.045, 0.175), 0.03, 'lFoot'],
  ['rAnkle', L(0, -0.045, -0.035), L(0, -0.045, 0.175), 0.03, 'rFoot'],
];

/** Lowest world Y of the body, skipping chains that are IK-driven (their contacts come from plants). */
export function lowestY(rig: Rig, skip: Set<IkChain>) {
  let min = Infinity;
  for (const s of rig.torsoSamples) {
    wp(rig.joints[s.joint], s.p, v1);
    if (v1.y < min) min = v1.y;
  }
  for (const [jid, a, b, r, chain] of CAPSULES) {
    if (chain && skip.has(chain)) continue;
    const o = rig.joints[jid];
    wp(o, a, v1);
    wp(o, b, v2);
    const y = Math.min(v1.y, v2.y) - r;
    if (y < min) min = y;
  }
  return min;
}

export function anchorPoint(rig: Rig, anchor: string, out: THREE.Vector3) {
  const j = rig.joints;
  switch (anchor) {
    case 'feet': return out.copy(j.lAnkle.getWorldPosition(v1)).add(j.rAnkle.getWorldPosition(v2)).multiplyScalar(0.5);
    case 'lFoot': return j.lAnkle.getWorldPosition(out);
    case 'rFoot': return j.rAnkle.getWorldPosition(out);
    case 'toes': {
      wp(j.lAnkle, L(0, -0.06, 0.18), v1);
      wp(j.rAnkle, L(0, -0.06, 0.18), v2);
      return out.copy(v1).add(v2).multiplyScalar(0.5);
    }
    case 'hands': return out.copy(j.lWrist.getWorldPosition(v1)).add(j.rWrist.getWorldPosition(v2)).multiplyScalar(0.5);
    case 'head': return j.head.getWorldPosition(out);
    default: return j.pelvis.getWorldPosition(out);
  }
}

interface Plant {
  pos: THREE.Vector3;
  quat: THREE.Quaternion;
}
export interface Ref {
  rootY: number;
  anchor: THREE.Vector3;
  plants: Record<IkChain, Plant>;
}

const CHAINS: Record<IkChain, { a: JointId; b: JointId; c: JointId; l1: number; l2: number; sign: 1 | -1 }> = {
  lHand: { a: 'lShoulder', b: 'lElbow', c: 'lWrist', l1: DIM.upperArm, l2: DIM.forearm, sign: 1 },
  rHand: { a: 'rShoulder', b: 'rElbow', c: 'rWrist', l1: DIM.upperArm, l2: DIM.forearm, sign: 1 },
  lFoot: { a: 'lHip', b: 'lKnee', c: 'lAnkle', l1: DIM.thigh, l2: DIM.shin, sign: -1 },
  rFoot: { a: 'rHip', b: 'rKnee', c: 'rAnkle', l1: DIM.thigh, l2: DIM.shin, sign: -1 },
};

function setWorldQuat(o: THREE.Object3D, q: THREE.Quaternion) {
  o.parent!.getWorldQuaternion(qa);
  o.quaternion.copy(qa.invert().multiply(q));
  o.updateMatrixWorld(true);
}

function solveChain(rig: Rig, chain: IkChain, target: Plant, w: number) {
  const c = CHAINS[chain];
  const A = rig.joints[c.a];
  const B = rig.joints[c.b];
  const C = rig.joints[c.c];
  const fkA = A.quaternion.clone();
  const fkB = B.quaternion.clone();
  const fkC = C.quaternion.clone();

  const S = A.getWorldPosition(new THREE.Vector3());
  const T = target.pos.clone();
  const d = v1.subVectors(T, S);
  let dist = d.length();
  const maxR = c.l1 + c.l2 - 1e-4;
  const minR = Math.abs(c.l1 - c.l2) + 1e-3;
  dist = Math.min(maxR, Math.max(minR, dist));
  const dn = d.normalize().clone();
  // Pole: where the middle joint should point. Elbows drift back toward the hips and slightly out;
  // knees point along the body's forward axis.
  const pole = new THREE.Vector3();
  if (c.sign === 1) {
    rig.joints.chest.getWorldQuaternion(qb);
    pole.set(chain === 'lHand' ? 0.35 : -0.35, -1, -0.15).applyQuaternion(qb);
  } else {
    rig.joints.pelvis.getWorldQuaternion(qb);
    pole.set(chain === 'lFoot' ? 0.12 : -0.12, 0, 1).applyQuaternion(qb);
  }
  pole.addScaledVector(dn, -pole.dot(dn));
  if (pole.lengthSq() < 1e-6) pole.set(0, 1, 0);
  pole.normalize();
  const cosA = (c.l1 * c.l1 + dist * dist - c.l2 * c.l2) / (2 * c.l1 * dist);
  const ang = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const E = S.clone().addScaledVector(dn, Math.cos(ang) * c.l1).addScaledVector(pole, Math.sin(ang) * c.l1);
  const Tr = S.clone().addScaledVector(dn, dist);

  // Upper bone basis: +Y points back up the bone, +Z toward where the lower bone bends (sign-adjusted).
  const yAx = v2.subVectors(S, E).normalize().clone();
  const low = v3.subVectors(Tr, E);
  const zAx = low.clone().addScaledVector(yAx, -low.dot(yAx));
  if (zAx.lengthSq() < 1e-8) zAx.copy(pole).multiplyScalar(-1);
  zAx.normalize().multiplyScalar(c.sign);
  const xAx = new THREE.Vector3().crossVectors(yAx, zAx).normalize();
  zAx.crossVectors(xAx, yAx).normalize();
  m4.makeBasis(xAx, yAx, zAx);
  const qWorld = new THREE.Quaternion().setFromRotationMatrix(m4);
  setWorldQuat(A, qWorld);
  const bend = Math.acos(Math.min(1, Math.max(-1, yAx.clone().negate().dot(low.clone().normalize()))));
  B.quaternion.setFromAxisAngle(X, -c.sign * bend);
  B.updateMatrixWorld(true);
  setWorldQuat(C, target.quat);

  if (w < 0.999) {
    A.quaternion.copy(fkA.slerp(A.quaternion, w));
    B.quaternion.copy(fkB.slerp(B.quaternion, w));
    C.quaternion.copy(fkC.slerp(C.quaternion, w));
    A.updateMatrixWorld(true);
  }
}

/**
 * Drives a rig from an Anim. Caches a reference frame (ground height, anchor, planted hands/feet).
 */
export class Animator {
  private ref: Ref | null = null;
  private refs = new Map<boolean, Ref>();
  private eff = false;
  constructor(public rig: Rig, public anim: Anim) {}

  setAnim(anim: Anim) {
    this.anim = anim;
    this.refs.clear();
    this.ref = null;
  }

  /** Reference frame (ground, anchor, plants) for the given effective mirror state. */
  getRef(mirrored = false): Ref {
    let r = this.refs.get(mirrored);
    if (!r) {
      r = this.buildRef(mirrored);
      this.refs.set(mirrored, r);
    }
    return r;
  }

  private anchorName() {
    const a = this.anim.anchor ?? 'none';
    if (!this.eff) return a;
    return a === 'lFoot' ? 'rFoot' : a === 'rFoot' ? 'lFoot' : a;
  }

  private place(s: Sample, breath: number, useRef: boolean) {
    const rig = this.rig;
    const a = this.anim;
    applyFK(rig, s.pose, breath);
    const skip = new Set<IkChain>();
    if (useRef) for (const k of Object.keys(s.ik) as IkChain[]) if (s.ik[k] > 0.5) skip.add(k);
    if (a.ground === 'ref' && this.ref && useRef) {
      rig.root.position.y = this.ref.rootY + s.pose.y;
    } else if (a.ground !== 'none') {
      rig.root.position.y += -lowestY(rig, skip) + s.pose.y;
    }
    rig.root.updateMatrixWorld(true);
    if (a.anchor && a.anchor !== 'none' && useRef && this.ref) {
      anchorPoint(rig, this.anchorName(), v1);
      rig.root.position.x += this.ref.anchor.x - v1.x + s.pose.x;
      rig.root.position.z += this.ref.anchor.z - v1.z + s.pose.z;
      rig.root.updateMatrixWorld(true);
    }
  }

  private buildRef(mirrored: boolean): Ref {
    const a = this.anim;
    const key = a.keys[Math.min(a.plantAt ?? 0, a.keys.length - 1)];
    const u = a.alternate ? key.t / 2 : key.t;
    // sample() applies the alternate-mirroring itself, so pass the *base* mirror for the first half.
    const prevEff = this.eff;
    this.eff = mirrored;
    const s = sample(a, u, a.alternate ? mirrored : mirrored);
    this.ref = null;
    this.place(s, 0, false);
    const j = this.rig.joints;
    const plant = (jid: JointId, hand: boolean): Plant => {
      const pos = j[jid].getWorldPosition(new THREE.Vector3());
      // Hands that end up close to the floor are pressed flat onto it.
      if (hand && pos.y < 0.12 && !a.props?.some((p) => p.at === 'hands')) pos.y = 0.024;
      return { pos, quat: j[jid].getWorldQuaternion(new THREE.Quaternion()) };
    };
    const ref: Ref = {
      rootY: this.rig.root.position.y,
      anchor: anchorPoint(this.rig, this.anchorName(), new THREE.Vector3()).clone(),
      plants: { lHand: plant('lWrist', true), rHand: plant('rWrist', true), lFoot: plant('lAnkle', false), rFoot: plant('rAnkle', false) },
    };
    this.eff = prevEff;
    return ref;
  }

  /** Pose the rig at cycle phase u. `mirrored` flips the whole anim (for one-sided moves done on the other side). */
  update(u: number, mirrored = false, breath = 0) {
    const uu = ((u % 1) + 1) % 1;
    const eff = mirrored !== (!!this.anim.alternate && uu >= 0.5);
    this.eff = eff;
    this.ref = this.getRef(eff);
    this.eff = eff;
    const s = sample(this.anim, uu, mirrored);
    this.place(s, breath, true);
    for (const chain of ['lHand', 'rHand', 'lFoot', 'rFoot'] as IkChain[]) {
      const w = s.ik[chain];
      if (w > 0.001) solveChain(this.rig, chain, this.ref.plants[chain], Math.min(1, w));
    }
    this.rig.root.updateMatrixWorld(true);
  }
}
