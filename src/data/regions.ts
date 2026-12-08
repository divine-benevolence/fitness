export type Region =
  | 'neck' | 'shoulders' | 'chest' | 'upperBack' | 'lowerBack' | 'biceps' | 'triceps' | 'forearms'
  | 'core' | 'obliques' | 'glutes' | 'hipFlexors' | 'quads' | 'hamstrings' | 'adductors' | 'calves';

export interface RegionInfo {
  id: Region;
  name: string;
  anatomy: string;
  group: BodyGroup;
  /** Hotspot anchor: joint + local offset + outward normal, used to place clickable dots on the 3D figure. */
  hotspot: { joint: string; p: [number, number, number]; n: [number, number, number] };
}

export type BodyGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'glutes' | 'legs';

export const REGIONS: RegionInfo[] = [
  { id: 'neck', name: 'Neck', anatomy: 'Sternocleidomastoid, upper trapezius, deep neck flexors', group: 'shoulders', hotspot: { joint: 'neck', p: [0, 0.04, 0.05], n: [0, 0, 1] } },
  { id: 'shoulders', name: 'Shoulders', anatomy: 'Deltoids (front, side, rear), rotator cuff', group: 'shoulders', hotspot: { joint: 'lShoulder', p: [0.03, 0.0, 0.02], n: [0.6, 0.3, 0.7] } },
  { id: 'chest', name: 'Chest', anatomy: 'Pectoralis major & minor, serratus anterior', group: 'chest', hotspot: { joint: 'chest', p: [-0.07, 0.16, 0.11], n: [0, 0, 1] } },
  { id: 'upperBack', name: 'Upper back', anatomy: 'Latissimus dorsi, rhomboids, middle & lower trapezius', group: 'back', hotspot: { joint: 'chest', p: [0.07, 0.13, -0.1], n: [0, 0, -1] } },
  { id: 'lowerBack', name: 'Lower back', anatomy: 'Erector spinae, multifidus, quadratus lumborum', group: 'back', hotspot: { joint: 'spine', p: [0, 0.09, -0.1], n: [0, 0, -1] } },
  { id: 'biceps', name: 'Biceps', anatomy: 'Biceps brachii, brachialis', group: 'arms', hotspot: { joint: 'rShoulder', p: [0, -0.15, 0.06], n: [0, 0, 1] } },
  { id: 'triceps', name: 'Triceps', anatomy: 'Triceps brachii (long, lateral, medial heads)', group: 'arms', hotspot: { joint: 'lShoulder', p: [0, -0.14, -0.06], n: [0, 0, -1] } },
  { id: 'forearms', name: 'Forearms', anatomy: 'Wrist flexors & extensors, brachioradialis, grip', group: 'arms', hotspot: { joint: 'lElbow', p: [0.0, -0.08, 0.04], n: [0, 0, 1] } },
  { id: 'core', name: 'Abs', anatomy: 'Rectus abdominis, transverse abdominis', group: 'core', hotspot: { joint: 'spine', p: [0, 0.09, 0.11], n: [0, 0, 1] } },
  { id: 'obliques', name: 'Obliques', anatomy: 'Internal & external obliques', group: 'core', hotspot: { joint: 'spine', p: [0.12, 0.07, 0.05], n: [1, 0, 0.4] } },
  { id: 'glutes', name: 'Glutes', anatomy: 'Gluteus maximus, medius & minimus', group: 'glutes', hotspot: { joint: 'pelvis', p: [-0.07, -0.03, -0.13], n: [0, 0, -1] } },
  { id: 'hipFlexors', name: 'Hip flexors', anatomy: 'Iliopsoas, rectus femoris, sartorius', group: 'legs', hotspot: { joint: 'pelvis', p: [0.08, 0.0, 0.1], n: [0, 0, 1] } },
  { id: 'quads', name: 'Quads', anatomy: 'Quadriceps femoris (4 heads)', group: 'legs', hotspot: { joint: 'rHip', p: [0, -0.2, 0.09], n: [0, 0, 1] } },
  { id: 'hamstrings', name: 'Hamstrings', anatomy: 'Biceps femoris, semitendinosus, semimembranosus', group: 'legs', hotspot: { joint: 'lHip', p: [0, -0.22, -0.08], n: [0, 0, -1] } },
  { id: 'adductors', name: 'Inner thighs', anatomy: 'Adductor longus, brevis & magnus, gracilis', group: 'legs', hotspot: { joint: 'lHip', p: [-0.06, -0.13, 0.02], n: [-0.3, 0, 1] } },
  { id: 'calves', name: 'Calves', anatomy: 'Gastrocnemius, soleus', group: 'legs', hotspot: { joint: 'rKnee', p: [0, -0.11, -0.07], n: [0, 0, -1] } },
];

export const REGION_BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<Region, RegionInfo>;

export const BODY_GROUPS: { id: BodyGroup; name: string; blurb: string; regions: Region[] }[] = [
  { id: 'chest', name: 'Chest', blurb: 'Pressing power and posture up front.', regions: ['chest'] },
  { id: 'back', name: 'Back', blurb: 'The scaffolding that keeps you tall.', regions: ['upperBack', 'lowerBack'] },
  { id: 'shoulders', name: 'Shoulders & neck', blurb: 'Mobile, stable, pain-free reach.', regions: ['shoulders', 'neck'] },
  { id: 'arms', name: 'Arms', blurb: 'Triceps, biceps and grip.', regions: ['biceps', 'triceps', 'forearms'] },
  { id: 'core', name: 'Core', blurb: 'Anti-rotation, anti-extension, breath.', regions: ['core', 'obliques'] },
  { id: 'glutes', name: 'Glutes & hips', blurb: 'The engine room of every stride.', regions: ['glutes', 'hipFlexors'] },
  { id: 'legs', name: 'Legs', blurb: 'Quads, hamstrings, inner thighs, calves.', regions: ['quads', 'hamstrings', 'adductors', 'calves'] },
];
