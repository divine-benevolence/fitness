import type { Anim, Pose } from '../figure/pose';
import type { Region } from './regions';

export type Category = 'warmup' | 'strength' | 'core' | 'cardio' | 'stretch';

export interface Exercise {
  id: string;
  name: string;
  category: Category;
  primary: Region[];
  secondary: Region[];
  level: 1 | 2 | 3;
  mode: 'reps' | 'time';
  reps?: number;
  seconds?: number;
  /** One-sided: a set is done on the left, then the right. */
  sides?: boolean;
  equipment?: 'wall' | 'chair' | 'step';
  /** Metabolic equivalent, from the Compendium of Physical Activities (calisthenics / stretching codes). */
  met: number;
  summary: string;
  cues: string[];
  mistakes: string[];
  breathe: string;
  easier?: string;
  harder?: string;
  anim: Anim;
  /** Phase used for the poster thumbnail. */
  poster?: number;
}

export const CATEGORY_LABEL: Record<Category, string> = {
  warmup: 'Warm-up',
  strength: 'Strength',
  core: 'Core',
  cardio: 'Cardio',
  stretch: 'Stretch & cool-down',
};

// ---------- reusable postures ----------
const ARMS_FRONT: Pose = { shFlex: 90, elbow: 10 };
const HANDS_HIPS: Pose = { shAbd: 42, shFlex: -14, shRot: -55, elbow: 112 };
const HANDS_HEAD: Pose = { shAbd: 122, shHoriz: -18, shRot: 90, elbow: 150 };
const SUPINE: Pose = { pitch: -90, shAbd: 14, elbow: 4 };
const SUPINE_KNEES: Pose = { ...SUPINE, hipFlex: 48, knee: 96, ankle: -42 };
const PRONE: Pose = { pitch: 90, ankle: -70 };
const TABLE: Pose = { pitch: 84, hipFlex: 88, knee: 92, ankle: -88, shFlex: 84, elbow: 0, wrist: 84, neckFlex: -12, shAbd: 3 };
const PLANK: Pose = { pitch: 71, shFlex: 71, elbow: 0, wrist: 84, ankle: 2, neckFlex: -14, shAbd: 4, hipAbd: 3 };
const PLANK_LOW: Pose = { ...PLANK, pitch: 85, shFlex: 85 };
const FOREARM: Pose = { pitch: 80, shFlex: 80, elbow: 92, ankle: 0, neckFlex: -10, shAbd: 8, shHoriz: -6 };
const SQUAT: Pose = { pitch: 30, spineFlex: 4, chestFlex: -6, neckFlex: -18, hipFlex: 116, knee: 112, ankle: 26, hipAbd: 9, hipRot: 12, shFlex: 112, elbow: 14 };
const HANDS_FLOOR = { lHand: 1, rHand: 1 };
const FEET_PLANT = { lFoot: 1, rFoot: 1 };

const side = { az: 72, el: 10 };
const front = { az: 18, el: 8 };
const threeq = { az: 40, el: 10 };
const floorSide = { az: 80, el: 16 };

export const EXERCISES: Exercise[] = [
  // ======================= WARM-UP & MOBILITY =======================
  {
    id: 'march', name: 'March in place', category: 'warmup', primary: ['hipFlexors', 'quads'], secondary: ['calves', 'core'], level: 1,
    mode: 'time', seconds: 45, met: 3.5,
    summary: 'Gentle knee lifts with an easy arm swing to raise your heart rate and warm the hips.',
    cues: ['Stand tall, crown of the head reaching up', 'Lift each knee to about hip height', 'Swing the opposite arm forward', 'Land softly through the ball of the foot'],
    mistakes: ['Leaning back as the knee comes up', 'Shuffling instead of lifting'], breathe: 'Breathe naturally, in through the nose if you can.',
    harder: 'high-knees',
    anim: { cycle: 1.3, alternate: true, anchor: 'feet', view: front, keys: [
      { t: 0, pose: { lShFlex: -10, rShFlex: 10, elbow: 80 } },
      { t: 0.5, pose: { lHipFlex: 72, lKnee: 82, lAnkle: -10, rShFlex: 38, lShFlex: -24, elbow: 85 } },
    ] },
  },
  {
    id: 'arm-circles', name: 'Arm circles', category: 'warmup', primary: ['shoulders'], secondary: ['upperBack'], level: 1,
    mode: 'time', seconds: 40, met: 2.8,
    summary: 'Small-to-large circles with straight arms to wake up the shoulder joint and rotator cuff.',
    cues: ['Arms out at shoulder height, palms down', 'Draw controlled circles, growing bigger', 'Keep your ribs down and neck long', 'Halfway through, reverse direction'],
    mistakes: ['Shrugging the shoulders toward the ears', 'Arching the lower back'], breathe: 'Slow, steady breathing.',
    anim: { cycle: 1.6, view: front, keys: [
      { t: 0, pose: { shAbd: 104, shHoriz: 0, elbow: 4 }, ease: 'linear' },
      { t: 0.25, pose: { shAbd: 90, shHoriz: 16, elbow: 4 }, ease: 'linear' },
      { t: 0.5, pose: { shAbd: 76, shHoriz: 0, elbow: 4 }, ease: 'linear' },
      { t: 0.75, pose: { shAbd: 90, shHoriz: -16, elbow: 4 }, ease: 'linear' },
    ] },
  },
  {
    id: 'neck-rolls', name: 'Neck half-circles', category: 'warmup', primary: ['neck'], secondary: ['shoulders'], level: 1,
    mode: 'time', seconds: 40, met: 2.3,
    summary: 'Slow ear-to-shoulder arcs through the front to ease stiffness from screens and sleep.',
    cues: ['Drop one ear toward the shoulder', 'Roll the chin down across the chest', 'Arrive at the other shoulder and reverse', 'Keep shoulders relaxed and low'],
    mistakes: ['Rolling the head fully backwards', 'Rushing the movement'], breathe: 'Exhale as the chin passes the chest.',
    anim: { cycle: 6, view: front, keys: [
      { t: 0, pose: { neckSide: -34, neckFlex: 6 } },
      { t: 0.25, pose: { neckFlex: 38 } },
      { t: 0.5, pose: { neckSide: 34, neckFlex: 6 } },
      { t: 0.75, pose: { neckFlex: 38 } },
    ] },
  },
  {
    id: 'torso-twist', name: 'Standing torso twist', category: 'warmup', primary: ['obliques'], secondary: ['upperBack', 'lowerBack'], level: 1,
    mode: 'time', seconds: 40, met: 2.8,
    summary: 'Rotate through the ribcage with the hips facing forward to free up the spine.',
    cues: ['Feet hip-width, soft knees', 'Lift the arms to chest height, elbows bent', 'Turn the ribcage, not the hips', 'Let the eyes follow the turn'],
    mistakes: ['Swinging the hips with the torso', 'Using momentum to fling the arms'], breathe: 'Exhale into each turn.',
    anim: { cycle: 2.4, view: front, base: { shAbd: 78, shHoriz: -32, elbow: 100, hipAbd: 5 }, keys: [
      { t: 0, pose: { spineTwist: 22, chestTwist: 26, neckTwist: 18 } },
      { t: 0.5, pose: { spineTwist: -22, chestTwist: -26, neckTwist: -18 } },
    ] },
  },
  {
    id: 'hip-circles', name: 'Hip circles', category: 'warmup', primary: ['hipFlexors', 'lowerBack'], secondary: ['glutes', 'obliques'], level: 1,
    mode: 'time', seconds: 40, met: 2.8,
    summary: 'Hands on hips, draw wide circles with the pelvis to lubricate the hips and lower back.',
    cues: ['Feet a little wider than hips', 'Hands on hips, knees soft', 'Trace a big slow circle with the hips', 'Switch direction halfway'],
    mistakes: ['Moving the shoulders instead of the hips', 'Locking the knees'], breathe: 'Breathe slowly and evenly.',
    anim: { cycle: 3, view: threeq, base: { ...HANDS_HIPS, hipAbd: 8, knee: 8, hipFlex: 4, ankle: 4 }, keys: [
      { t: 0, pose: { x: 0.07, spineSide: 8, chestSide: 4 }, ease: 'linear' },
      { t: 0.25, pose: { z: 0.06, spineFlex: -8 }, ease: 'linear' },
      { t: 0.5, pose: { x: -0.07, spineSide: -8, chestSide: -4 }, ease: 'linear' },
      { t: 0.75, pose: { z: -0.06, spineFlex: 8 }, ease: 'linear' },
    ] },
  },
  {
    id: 'leg-swings', name: 'Leg swings', category: 'warmup', primary: ['hipFlexors', 'hamstrings'], secondary: ['glutes'], level: 1,
    mode: 'reps', reps: 12, sides: true, met: 3,
    summary: 'Pendulum swings that dynamically open the hip flexors and hamstrings before running or squatting.',
    cues: ['Hold a wall or chair for balance if you like', 'Swing the leg forward and back like a pendulum', 'Stay tall — the motion comes from the hip', 'Increase the range gradually'],
    mistakes: ['Rounding the back to swing higher', 'Kicking with force'], breathe: 'Breathe out on the forward swing.',
    anim: { cycle: 1.7, anchor: 'rFoot', view: side, base: { shAbd: 62, elbow: 10 }, keys: [
      { t: 0, pose: { lHipFlex: -26, lKnee: 12, lAnkle: -10, spineFlex: 6 } },
      { t: 0.5, pose: { lHipFlex: 64, lKnee: 6, lAnkle: 8, spineFlex: -4 } },
    ] },
  },
  {
    id: 'side-bend', name: 'Standing side bend', category: 'warmup', primary: ['obliques'], secondary: ['upperBack', 'lowerBack'], level: 1,
    mode: 'reps', reps: 10, met: 2.5,
    summary: 'Reach up and over to lengthen the side body — lats, obliques and quadratus lumborum.',
    cues: ['Feet hip-width, hips level', 'Reach one arm up and over your head', 'Bend sideways — not forward', 'Return to tall and switch'],
    mistakes: ['Collapsing forward', 'Lifting the opposite heel'], breathe: 'Exhale as you bend.',
    anim: { cycle: 4, alternate: true, view: front, base: { hipAbd: 5 }, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { lShAbd: 168, lElbow: 16, rShAbd: 12, spineSide: 14, chestSide: 16, neckSide: 6 } },
    ] },
  },
  {
    id: 'cat-cow', name: 'Cat–cow', category: 'warmup', primary: ['lowerBack', 'upperBack'], secondary: ['core', 'neck'], level: 1,
    mode: 'reps', reps: 8, met: 2.5,
    summary: 'Flowing spinal flexion and extension on hands and knees — the classic spine warm-up.',
    cues: ['Hands under shoulders, knees under hips', 'Inhale: drop the belly, lift the chest and gaze (cow)', 'Exhale: round the back, tuck the chin (cat)', 'Move one vertebra at a time'],
    mistakes: ['Only moving the neck', 'Shifting weight back onto the knees'], breathe: 'Inhale to cow, exhale to cat.',
    anim: { cycle: 5, ik: HANDS_FLOOR, view: floorSide, base: TABLE, keys: [
      { t: 0, pose: { spineFlex: -14, chestFlex: -10, neckFlex: -30 } },
      { t: 0.5, pose: { spineFlex: 18, chestFlex: 16, neckFlex: 34 } },
    ] },
  },
  {
    id: 'inchworm', name: 'Inchworm', category: 'warmup', primary: ['hamstrings', 'shoulders'], secondary: ['core', 'chest'], level: 2,
    mode: 'reps', reps: 6, met: 4,
    summary: 'Fold forward, walk the hands out to a plank and back — a full-body opener.',
    cues: ['From standing, fold and place hands on the floor', 'Walk the hands out to a high plank', 'Hold for a breath, then walk back', 'Roll up to standing'],
    mistakes: ['Letting the hips sag in the plank', 'Locking knees hard in the fold'], breathe: 'Exhale as you fold, breathe steadily as you walk.',
    easier: 'cat-cow',
    anim: { cycle: 6, anchor: 'toes', view: side, keys: [
      { t: 0, pose: {} },
      { t: 0.22, pose: { pitch: 92, hipFlex: 92, knee: 10, ankle: 10, spineFlex: 18, chestFlex: 14, shFlex: 128, wrist: 70, neckFlex: 20 } },
      { t: 0.5, pose: { ...PLANK } },
      { t: 0.62, pose: { ...PLANK } },
      { t: 0.85, pose: { pitch: 92, hipFlex: 92, knee: 10, ankle: 10, spineFlex: 18, chestFlex: 14, shFlex: 128, wrist: 70, neckFlex: 20 } },
    ] },
  },
  {
    id: 'jumping-jacks', name: 'Jumping jacks', category: 'cardio', primary: ['calves', 'shoulders'], secondary: ['glutes', 'adductors', 'quads'], level: 1,
    mode: 'time', seconds: 40, met: 7.7,
    summary: 'The classic full-body warm-up: jump the feet wide as the arms sweep overhead.',
    cues: ['Land softly on the balls of the feet', 'Arms sweep overhead as feet go wide', 'Keep a slight bend in the knees', 'Low-impact option: step one foot out at a time'],
    mistakes: ['Landing flat-footed and stiff-legged', 'Half arm swings'], breathe: 'Find a rhythm: in for two, out for two.',
    harder: 'burpee',
    anim: { cycle: 1.1, anchor: 'none', view: front, keys: [
      { t: 0, pose: { shAbd: 10, knee: 10, hipFlex: 6, ankle: 4 } },
      { t: 0.25, pose: { shAbd: 95, hipAbd: 8, y: 0.06, ankle: -22 } },
      { t: 0.5, pose: { shAbd: 168, elbow: 12, hipAbd: 15, knee: 10, hipFlex: 6, ankle: 4 } },
      { t: 0.75, pose: { shAbd: 95, hipAbd: 8, y: 0.06, ankle: -22 } },
    ] },
  },
  {
    id: 'high-knees', name: 'High knees', category: 'cardio', primary: ['hipFlexors', 'quads'], secondary: ['calves', 'core'], level: 2,
    mode: 'time', seconds: 30, met: 8,
    summary: 'Running on the spot, driving the knees to hip height with fast arms.',
    cues: ['Drive each knee up to hip height', 'Stay on the balls of your feet', 'Pump the arms, elbows at 90°', 'Brace the core and stay tall'],
    mistakes: ['Leaning back', 'Knees only reaching half height'], breathe: 'Quick, rhythmic breaths.',
    easier: 'march',
    anim: { cycle: 0.72, alternate: true, anchor: 'none', view: threeq, base: { elbow: 90 }, keys: [
      { t: 0, pose: { lShFlex: -28, rShFlex: 42, rHipFlex: 2, rAnkle: -12, lHipFlex: 18, lKnee: 30, y: 0.0 } },
      { t: 0.5, pose: { lHipFlex: 92, lKnee: 96, lAnkle: -18, rShFlex: 50, lShFlex: -36, rAnkle: -24, y: 0.05 } },
    ] },
  },
  {
    id: 'butt-kicks', name: 'Butt kicks', category: 'cardio', primary: ['hamstrings', 'calves'], secondary: ['quads'], level: 1,
    mode: 'time', seconds: 30, met: 7,
    summary: 'Jog on the spot flicking the heels up toward the glutes — warms the hamstrings and quads.',
    cues: ['Stay light on the balls of the feet', 'Flick each heel up behind you', 'Knees point down to the floor', 'Arms swing naturally'],
    mistakes: ['Leaning forward', 'Heavy landings'], breathe: 'Easy rhythmic breathing.',
    anim: { cycle: 0.72, alternate: true, anchor: 'none', view: side, base: { elbow: 85, pitch: 4 }, keys: [
      { t: 0, pose: { lShFlex: 30, rShFlex: -26, lKnee: 20 } },
      { t: 0.5, pose: { lHipFlex: -6, lKnee: 135, lAnkle: -30, lShFlex: -30, rShFlex: 34, y: 0.04, rAnkle: -18 } },
    ] },
  },

  // ======================= LOWER BODY =======================
  {
    id: 'squat', name: 'Bodyweight squat', category: 'strength', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'adductors', 'core'], level: 1,
    mode: 'reps', reps: 15, met: 5,
    summary: 'The king of lower-body moves: sit the hips back and down, then drive up through the whole foot.',
    cues: ['Feet shoulder-width, toes slightly out', 'Hips back and down as if sitting into a chair', 'Knees track over the toes', 'Chest proud, heels heavy', 'Stand up by pushing the floor away'],
    mistakes: ['Knees caving inward', 'Heels lifting', 'Rounding the lower back at the bottom'],
    breathe: 'Inhale on the way down, exhale as you stand.',
    easier: 'wall-sit', harder: 'jump-squat',
    anim: { cycle: 3, anchor: 'feet', view: threeq, base: { hipAbd: 9, hipRot: 12 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: SQUAT },
      { t: 0.55, pose: SQUAT },
    ] },
    poster: 0.5,
  },
  {
    id: 'jump-squat', name: 'Jump squat', category: 'cardio', primary: ['quads', 'glutes'], secondary: ['calves', 'hamstrings'], level: 2,
    mode: 'reps', reps: 10, met: 8,
    summary: 'An explosive squat that leaves the ground — builds power and spikes the heart rate.',
    cues: ['Squat to about parallel', 'Swing the arms and explode upward', 'Land softly, knees bending to absorb', 'Reset your posture each rep'],
    mistakes: ['Landing with straight legs', 'Knees collapsing in on landing'], breathe: 'Exhale on the jump.',
    easier: 'squat',
    anim: { cycle: 1.8, anchor: 'feet', view: threeq, base: { hipAbd: 8, hipRot: 10 }, keys: [
      { t: 0, pose: { knee: 10, hipFlex: 8, ankle: 4 } },
      { t: 0.32, pose: { ...SQUAT, shFlex: -30, elbow: 10 }, ease: 'out' },
      { t: 0.52, pose: { y: 0.24, ankle: -35, shFlex: 150, elbow: 10 }, ease: 'in' },
      { t: 0.7, pose: { pitch: 18, hipFlex: 60, knee: 60, ankle: 26, shFlex: 60, neckFlex: -10 } },
    ] },
    poster: 0.52,
  },
  {
    id: 'sumo-squat', name: 'Sumo squat', category: 'strength', primary: ['adductors', 'glutes'], secondary: ['quads', 'core'], level: 1,
    mode: 'reps', reps: 15, met: 5,
    summary: 'A wide-stance squat with toes turned out — targets the inner thighs and glutes.',
    cues: ['Stance wider than shoulders, toes out ~45°', 'Sink straight down, torso upright', 'Push the knees out over the toes', 'Squeeze the glutes to stand'],
    mistakes: ['Knees drifting inward', 'Tipping forward'], breathe: 'Inhale down, exhale up.',
    anim: { cycle: 3, anchor: 'feet', view: front, base: { hipAbd: 24, hipRot: 38, shFlex: 38, shHoriz: -34, elbow: 118 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { hipAbd: 44, hipFlex: 78, knee: 92, ankle: 16, hipRot: 30, pitch: 8 } },
      { t: 0.55, pose: { hipAbd: 44, hipFlex: 78, knee: 92, ankle: 16, hipRot: 30, pitch: 8 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'reverse-lunge', name: 'Reverse lunge', category: 'strength', primary: ['quads', 'glutes'], secondary: ['hamstrings', 'adductors', 'core'], level: 2,
    mode: 'reps', reps: 12, met: 4.5,
    summary: 'Step back and drop the back knee toward the floor — knee-friendly and great for balance.',
    cues: ['Step one foot back about two feet', 'Lower until both knees are near 90°', 'Front shin stays roughly vertical', 'Push through the front heel to return'],
    mistakes: ['Front knee collapsing inward', 'Short step that crowds the front knee'], breathe: 'Inhale as you lower, exhale to return.',
    easier: 'squat', harder: 'curtsy-lunge',
    anim: { cycle: 3.2, alternate: true, anchor: 'lFoot', view: side, base: HANDS_HIPS, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { lHipFlex: 84, lKnee: 88, lAnkle: 4, rHipFlex: -12, rKnee: 98, rAnkle: 30, pitch: 4 } },
      { t: 0.55, pose: { lHipFlex: 84, lKnee: 88, lAnkle: 4, rHipFlex: -12, rKnee: 98, rAnkle: 30, pitch: 4 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'curtsy-lunge', name: 'Curtsy lunge', category: 'strength', primary: ['glutes', 'adductors'], secondary: ['quads'], level: 2,
    mode: 'reps', reps: 12, met: 4.5,
    summary: 'A diagonal reverse lunge that crosses behind — lights up the outer glutes and inner thighs.',
    cues: ['Step one leg back and across', 'Keep hips facing forward', 'Lower with control', 'Drive through the front heel'],
    mistakes: ['Twisting the hips open', 'Front knee caving'], breathe: 'Inhale down, exhale up.',
    easier: 'reverse-lunge',
    anim: { cycle: 3.2, alternate: true, anchor: 'lFoot', view: front, base: { shFlex: 60, shHoriz: -30, elbow: 100 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { lHipFlex: 76, lKnee: 82, lAnkle: 6, rHipFlex: -6, rHipAbd: -22, rKnee: 92, rAnkle: 32, pitch: 6 } },
      { t: 0.55, pose: { lHipFlex: 76, lKnee: 82, lAnkle: 6, rHipFlex: -6, rHipAbd: -22, rKnee: 92, rAnkle: 32, pitch: 6 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'side-lunge', name: 'Side lunge', category: 'strength', primary: ['adductors', 'glutes'], secondary: ['quads', 'hamstrings'], level: 2,
    mode: 'reps', reps: 12, met: 4.5,
    summary: 'Shift into one hip while the other leg stays long — strength and mobility for the inner thigh.',
    cues: ['Start with a wide stance', 'Sit back into one hip, that knee bending', 'Other leg stays straight, foot flat', 'Push back to centre and switch'],
    mistakes: ['Knee shooting forward past the toes', 'Rounding the back'], breathe: 'Exhale as you push back to centre.',
    anim: { cycle: 3.4, alternate: true, ground: 'ref', ik: FEET_PLANT, view: front, base: { hipAbd: 28, shFlex: 85, shHoriz: -26, elbow: 80 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { x: 0.2, y: -0.24, pitch: 26, lHipFlex: 70, rHipFlex: 24, spineSide: 0 } },
      { t: 0.55, pose: { x: 0.2, y: -0.24, pitch: 26, lHipFlex: 70, rHipFlex: 24 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', category: 'strength', primary: ['glutes'], secondary: ['hamstrings', 'lowerBack', 'core'], level: 1,
    mode: 'reps', reps: 15, met: 3.5,
    summary: 'Lie on your back and drive the hips up — the simplest way to wake up sleepy glutes.',
    cues: ['Feet flat, hip-width, heels close to the glutes', 'Press through the heels to lift the hips', 'Form a straight line knees-hips-shoulders', 'Squeeze the glutes at the top, lower slowly'],
    mistakes: ['Arching the lower back at the top', 'Pushing through the toes'], breathe: 'Exhale as you lift.',
    harder: 'single-leg-bridge',
    anim: { cycle: 3, anchor: 'head', ik: FEET_PLANT, view: floorSide, base: SUPINE_KNEES, keys: [
      { t: 0, pose: {} },
      { t: 0.42, pose: { pitch: -118, hipFlex: 0, shFlex: -26 } },
      { t: 0.58, pose: { pitch: -118, hipFlex: 0, shFlex: -26 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'single-leg-bridge', name: 'Single-leg glute bridge', category: 'strength', primary: ['glutes'], secondary: ['hamstrings', 'core'], level: 2,
    mode: 'reps', reps: 10, sides: true, met: 3.8,
    summary: 'A bridge on one leg with the other extended — doubles the load and exposes imbalances.',
    cues: ['One foot planted, the other leg straight', 'Keep the hips level as you lift', 'Drive through the planted heel', 'Lower with control'],
    mistakes: ['Hips tilting to one side', 'Pushing from the lower back'], breathe: 'Exhale as you lift.',
    easier: 'glute-bridge',
    anim: { cycle: 3, anchor: 'head', ik: { rFoot: 1 }, view: floorSide, base: { ...SUPINE_KNEES, lHipFlex: 50, lKnee: 4, lAnkle: 0 }, keys: [
      { t: 0, pose: {} },
      { t: 0.42, pose: { pitch: -116, rHipFlex: 0, lHipFlex: 28, shFlex: -26 } },
      { t: 0.58, pose: { pitch: -116, rHipFlex: 0, lHipFlex: 28, shFlex: -26 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'wall-sit', name: 'Wall sit', category: 'strength', primary: ['quads'], secondary: ['glutes', 'calves'], level: 1,
    mode: 'time', seconds: 40, equipment: 'wall', met: 3.8,
    summary: 'Slide down a wall until the thighs are level and hold — burning, honest quad work.',
    cues: ['Back flat against the wall', 'Thighs parallel to the floor, knees at 90°', 'Knees over ankles, weight in the heels', 'Arms relaxed or crossed'],
    mistakes: ['Knees drifting past the toes', 'Hands pushing on the thighs'], breathe: 'Keep breathing — don’t hold your breath.',
    harder: 'squat',
    anim: { cycle: 4, hold: true, view: { az: 64, el: 8 }, props: [{ kind: 'wall', z: -0.13 }], keys: [
      { t: 0, pose: { hipFlex: 90, knee: 90, ankle: 0, hipAbd: 5, shAbd: 4, elbow: 6 } },
    ] },
  },
  {
    id: 'calf-raise', name: 'Calf raise', category: 'strength', primary: ['calves'], secondary: [], level: 1,
    mode: 'reps', reps: 20, met: 2.8,
    summary: 'Rise onto the balls of your feet and lower slowly — strong ankles, springy stride.',
    cues: ['Feet hip-width, weight even across the toes', 'Rise as high as you can', 'Pause at the top', 'Lower slowly for three counts'],
    mistakes: ['Rolling onto the outer edges', 'Bouncing at the bottom'], breathe: 'Exhale as you rise.',
    anim: { cycle: 2.6, anchor: 'toes', view: side, base: HANDS_HIPS, keys: [
      { t: 0, pose: {} },
      { t: 0.35, pose: { ankle: -38 } },
      { t: 0.55, pose: { ankle: -38 } },
    ] },
    poster: 0.45,
  },
  {
    id: 'step-up', name: 'Step-up', category: 'strength', primary: ['quads', 'glutes'], secondary: ['calves', 'hamstrings'], level: 2,
    mode: 'reps', reps: 10, sides: true, equipment: 'step', met: 5,
    summary: 'Step onto a sturdy step or stair and stand tall — a functional single-leg strength move.',
    cues: ['Whole foot on the step', 'Drive through the heel of the top foot', 'Stand fully, other knee lifting', 'Step down with control'],
    mistakes: ['Pushing off with the bottom foot', 'Knee caving inward'], breathe: 'Exhale stepping up.',
    anim: { cycle: 3, ground: 'none', view: side, props: [{ kind: 'step', z: 0.36 }], keys: [
      { t: 0, pose: { y: 0, z: 0 } },
      { t: 0.22, pose: { y: 0.0, z: 0, lHipFlex: 70, lKnee: 70, lAnkle: 0, pitch: 6 } },
      { t: 0.5, pose: { y: 0.3, z: 0.32, rHipFlex: 70, rKnee: 90, rAnkle: -10, pitch: 0 } },
      { t: 0.75, pose: { y: 0.0, z: 0, lHipFlex: 70, lKnee: 70, lAnkle: 0, pitch: 6 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'good-morning', name: 'Bodyweight good morning', category: 'strength', primary: ['hamstrings', 'lowerBack'], secondary: ['glutes'], level: 1,
    mode: 'reps', reps: 12, met: 3.5,
    summary: 'A hip hinge with hands behind the head — teaches the movement behind every deadlift.',
    cues: ['Hands lightly behind the head', 'Soft knees, push the hips straight back', 'Spine stays long and neutral', 'Squeeze the glutes to return'],
    mistakes: ['Rounding the back', 'Bending the knees into a squat'], breathe: 'Inhale as you hinge, exhale to rise.',
    anim: { cycle: 3, anchor: 'feet', view: side, base: { ...HANDS_HEAD, hipAbd: 5 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { pitch: 68, hipFlex: 82, knee: 16, ankle: 2, neckFlex: -20 } },
      { t: 0.55, pose: { pitch: 68, hipFlex: 82, knee: 16, ankle: 2, neckFlex: -20 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'donkey-kick', name: 'Donkey kick', category: 'strength', primary: ['glutes'], secondary: ['hamstrings', 'core'], level: 1,
    mode: 'reps', reps: 15, sides: true, met: 3.5,
    summary: 'From all fours, press one foot toward the ceiling, knee bent — isolated glute work.',
    cues: ['Hands under shoulders, knees under hips', 'Keep the knee bent at 90°', 'Press the sole of the foot to the ceiling', 'Don’t let the lower back arch'],
    mistakes: ['Swinging the leg', 'Rotating the hips open'], breathe: 'Exhale as you lift.',
    anim: { cycle: 2.2, ik: HANDS_FLOOR, view: floorSide, base: TABLE, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { lHipFlex: -8, lKnee: 92, lAnkle: 0 } },
      { t: 0.55, pose: { lHipFlex: -8, lKnee: 92, lAnkle: 0 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'fire-hydrant', name: 'Fire hydrant', category: 'strength', primary: ['glutes'], secondary: ['hipFlexors', 'core'], level: 1,
    mode: 'reps', reps: 15, sides: true, met: 3.5,
    summary: 'From all fours, lift the bent knee out to the side — targets the gluteus medius.',
    cues: ['Keep the knee bent at 90°', 'Lift the knee out to hip height', 'Keep the torso still and level', 'Lower with control'],
    mistakes: ['Shifting weight to the other side', 'Rushing the reps'], breathe: 'Exhale on the lift.',
    anim: { cycle: 2.2, ik: HANDS_FLOOR, view: { az: 150, el: 26 }, base: TABLE, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { lHipAbd: 52, lHipFlex: 92 } },
      { t: 0.55, pose: { lHipAbd: 52, lHipFlex: 92 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'clamshell', name: 'Clamshell', category: 'strength', primary: ['glutes'], secondary: ['hipFlexors'], level: 1,
    mode: 'reps', reps: 15, sides: true, met: 2.8,
    summary: 'Side-lying, open the top knee like a clam — small move, big glute medius payoff.',
    cues: ['Lie on your side, knees bent ~45°', 'Feet stay together', 'Open the top knee without rolling the hips back', 'Close slowly'],
    mistakes: ['Rolling the pelvis backward', 'Using momentum'], breathe: 'Exhale as the knee opens.',
    anim: { cycle: 2.4, view: { az: 8, el: 30 }, base: { roll: -90, hipFlex: 48, knee: 92, ankle: -20, lShAbd: 160, lElbow: 120, rShFlex: 50, rElbow: 60, neckSide: 22 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { rHipAbd: 40, rHipRot: 30 } },
      { t: 0.55, pose: { rHipAbd: 40, rHipRot: 30 } },
    ] },
    poster: 0.5,
  },

  // ======================= UPPER BODY =======================
  {
    id: 'push-up', name: 'Push-up', category: 'strength', primary: ['chest', 'triceps'], secondary: ['shoulders', 'core'], level: 2,
    mode: 'reps', reps: 10, met: 3.8,
    summary: 'The original upper-body builder — a moving plank that presses the floor away.',
    cues: ['Hands just wider than shoulders', 'Body in one straight line, glutes squeezed', 'Elbows angle back about 45°', 'Lower the chest close to the floor', 'Press the floor away to return'],
    mistakes: ['Hips sagging or piking', 'Elbows flaring straight out', 'Half reps'],
    breathe: 'Inhale down, exhale as you press.',
    easier: 'knee-push-up', harder: 'diamond-push-up',
    anim: { cycle: 2.6, ik: HANDS_FLOOR, anchor: 'toes', view: side, base: PLANK, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: PLANK_LOW },
      { t: 0.55, pose: PLANK_LOW },
    ] },
    poster: 0.5,
  },
  {
    id: 'knee-push-up', name: 'Knee push-up', category: 'strength', primary: ['chest', 'triceps'], secondary: ['shoulders', 'core'], level: 1,
    mode: 'reps', reps: 12, met: 3.5,
    summary: 'A push-up from the knees: the same pattern with less load — perfect to build up.',
    cues: ['Knees on the floor, feet lifted', 'Straight line from knees to head', 'Lower the chest between the hands', 'Press back up'],
    mistakes: ['Bending at the hips', 'Dropping the head'], breathe: 'Inhale down, exhale up.',
    easier: 'wall-push-up', harder: 'push-up',
    anim: { cycle: 2.6, ik: HANDS_FLOOR, view: side, base: { ...PLANK, pitch: 56, shFlex: 56, knee: 105, ankle: -30 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { pitch: 76, shFlex: 76 } },
      { t: 0.55, pose: { pitch: 76, shFlex: 76 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'wall-push-up', name: 'Wall push-up', category: 'strength', primary: ['chest'], secondary: ['triceps', 'shoulders'], level: 1,
    mode: 'reps', reps: 15, equipment: 'wall', met: 2.8,
    summary: 'Push-ups against a wall — the gentlest entry point, great for beginners and rehab.',
    cues: ['Stand an arm’s length from the wall', 'Hands on the wall at shoulder height', 'Keep the body straight as you lean in', 'Push back to start'],
    mistakes: ['Hips sticking out', 'Shrugging'], breathe: 'Inhale in, exhale out.',
    harder: 'knee-push-up',
    anim: { cycle: 2.4, ik: HANDS_FLOOR, anchor: 'feet', view: { az: 110, el: 8 }, props: [{ kind: 'wall', z: 0, at: 'hands' }], base: { pitch: 18, shFlex: 104, elbow: 0, wrist: 75, ankle: 18, shAbd: 4 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { pitch: 34, ankle: 34 } },
      { t: 0.55, pose: { pitch: 34, ankle: 34 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'wide-push-up', name: 'Wide push-up', category: 'strength', primary: ['chest'], secondary: ['shoulders', 'triceps', 'core'], level: 2,
    mode: 'reps', reps: 10, met: 3.8,
    summary: 'Hands wide to shift the emphasis onto the chest.',
    cues: ['Hands about 1.5× shoulder width', 'Fingers point forward or slightly out', 'Lower with control', 'Keep the core braced'],
    mistakes: ['Going so wide the shoulders hurt', 'Hips sagging'], breathe: 'Inhale down, exhale up.',
    easier: 'knee-push-up',
    anim: { cycle: 2.6, ik: HANDS_FLOOR, anchor: 'toes', view: { az: 35, el: 20 }, base: { ...PLANK, shAbd: 30 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { ...PLANK_LOW, shAbd: 30 } },
      { t: 0.55, pose: { ...PLANK_LOW, shAbd: 30 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'diamond-push-up', name: 'Diamond push-up', category: 'strength', primary: ['triceps'], secondary: ['chest', 'shoulders'], level: 3,
    mode: 'reps', reps: 8, met: 4,
    summary: 'Hands together under the chest — a demanding triceps builder.',
    cues: ['Thumbs and index fingers form a diamond', 'Elbows track back close to the body', 'Lower the chest to the hands', 'Press back up'],
    mistakes: ['Elbows flaring wide', 'Hips piking up'], breathe: 'Inhale down, exhale up.',
    easier: 'push-up',
    anim: { cycle: 2.8, ik: HANDS_FLOOR, anchor: 'toes', view: { az: 35, el: 20 }, base: { ...PLANK, shAbd: -12 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { ...PLANK_LOW, shAbd: -12 } },
      { t: 0.55, pose: { ...PLANK_LOW, shAbd: -12 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'pike-push-up', name: 'Pike push-up', category: 'strength', primary: ['shoulders'], secondary: ['triceps', 'upperBack'], level: 3,
    mode: 'reps', reps: 8, met: 4,
    summary: 'Hips high in an inverted V, lower the head toward the floor — a bodyweight overhead press.',
    cues: ['Walk the feet in until the hips are high', 'Head travels down between the hands', 'Elbows bend back, not out', 'Press back to the inverted V'],
    mistakes: ['Turning it into a regular push-up', 'Rounding the back'], breathe: 'Inhale down, exhale up.',
    easier: 'push-up',
    anim: { cycle: 2.8, ik: HANDS_FLOOR, anchor: 'toes', view: side, base: { pitch: 128, hipFlex: 112, knee: 4, ankle: 20, shFlex: 168, elbow: 0, wrist: 80, neckFlex: 12 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { pitch: 140, hipFlex: 118, ankle: 26, neckFlex: -10 } },
      { t: 0.55, pose: { pitch: 140, hipFlex: 118, ankle: 26, neckFlex: -10 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'chair-dip', name: 'Triceps dip', category: 'strength', primary: ['triceps'], secondary: ['chest', 'shoulders'], level: 2,
    mode: 'reps', reps: 12, equipment: 'chair', met: 3.8,
    summary: 'Hands on the edge of a sturdy chair behind you, lower and press — the go-to triceps move.',
    cues: ['Fingers forward, gripping the edge', 'Hips close to the chair', 'Bend the elbows straight back to ~90°', 'Press up without locking out hard'],
    mistakes: ['Elbows flaring sideways', 'Shoulders rolling forward at the bottom'], breathe: 'Inhale down, exhale up.',
    anim: { cycle: 2.6, ik: { lHand: 1, rHand: 1, lFoot: 1, rFoot: 1 }, ground: 'ref', view: side, props: [{ kind: 'chair', z: 0, at: 'hands' }], base: { hipFlex: 80, knee: 74, ankle: -6, shFlex: -24, shAbd: 10, elbow: 0, wrist: -80, neckFlex: -6 }, keys: [
      { t: 0, pose: { y: 0.24 } },
      { t: 0.45, pose: { y: 0.0, shFlex: -55, elbow: 80 } },
      { t: 0.55, pose: { y: 0.0, shFlex: -55, elbow: 80 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'shoulder-taps', name: 'Plank shoulder taps', category: 'core', primary: ['core', 'shoulders'], secondary: ['chest', 'obliques'], level: 2,
    mode: 'reps', reps: 16, met: 4,
    summary: 'In a high plank, tap each hand to the opposite shoulder without letting the hips sway.',
    cues: ['Feet a little wider for stability', 'Tap one shoulder, then the other', 'Keep the hips square to the floor', 'Move slowly — control is the point'],
    mistakes: ['Rocking the hips side to side', 'Rushing'], breathe: 'Breathe steadily with each tap.',
    easier: 'plank',
    anim: { cycle: 2, alternate: true, ik: HANDS_FLOOR, anchor: 'toes', view: { az: 28, el: 22 }, base: { ...PLANK, hipAbd: 9 }, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { rShFlex: 40, rShHoriz: -70, rShAbd: 10, rElbow: 128, rWrist: 0, roll: -4 }, ik: { rHand: 0 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'prone-y-raise', name: 'Prone Y raise', category: 'strength', primary: ['upperBack', 'shoulders'], secondary: ['lowerBack'], level: 1,
    mode: 'reps', reps: 12, met: 2.8,
    summary: 'Lying face down, lift the arms in a Y — a posture fix for desk-bound shoulders.',
    cues: ['Lie face down, arms overhead in a Y', 'Thumbs point up', 'Lift the arms by squeezing between the shoulder blades', 'Keep the neck long, gaze down'],
    mistakes: ['Craning the neck up', 'Shrugging'], breathe: 'Exhale as you lift.',
    anim: { cycle: 2.6, view: floorSide, base: { ...PRONE, shFlex: 168, shAbd: 26, elbow: 4 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { shFlex: 192, chestFlex: -10, neckFlex: -6 } },
      { t: 0.55, pose: { shFlex: 192, chestFlex: -10, neckFlex: -6 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'superman', name: 'Superman', category: 'strength', primary: ['lowerBack', 'glutes'], secondary: ['upperBack', 'hamstrings'], level: 1,
    mode: 'reps', reps: 12, met: 3,
    summary: 'Face down, lift arms, chest and legs together — strengthens the whole back chain.',
    cues: ['Arms extended overhead', 'Lift arms, chest and legs a few inches', 'Squeeze the glutes and pause', 'Lower slowly'],
    mistakes: ['Over-arching the neck', 'Jerking up'], breathe: 'Exhale as you lift.',
    anim: { cycle: 3, view: floorSide, base: { ...PRONE, shFlex: 172, shAbd: 10, elbow: 2 }, keys: [
      { t: 0, pose: {} },
      { t: 0.4, pose: { shFlex: 190, chestFlex: -14, spineFlex: -8, hipFlex: -14, neckFlex: -6 } },
      { t: 0.6, pose: { shFlex: 190, chestFlex: -14, spineFlex: -8, hipFlex: -14, neckFlex: -6 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'towel-curl', name: 'Towel curl', category: 'strength', primary: ['biceps'], secondary: ['forearms'], level: 1,
    mode: 'reps', reps: 10, sides: true, met: 2.8,
    summary: 'Loop a towel under one foot and curl against your own leg’s resistance — no weights needed.',
    cues: ['Stand on one leg or sit; loop a towel under the other foot', 'Hold the ends, elbows by your sides', 'Curl up while the leg pushes down gently', 'Lower slowly against the resistance'],
    mistakes: ['Letting the elbows drift forward', 'Leaning back'], breathe: 'Exhale as you curl.',
    anim: { cycle: 3, anchor: 'rFoot', view: threeq, base: { lHipFlex: 62, lKnee: 88, lAnkle: -10, shAbd: 4, shFlex: 8, shHoriz: -10, wrist: 10 }, keys: [
      { t: 0, pose: { elbow: 25, lHipFlex: 52, lKnee: 80 } },
      { t: 0.45, pose: { elbow: 135, lHipFlex: 72, lKnee: 100 } },
      { t: 0.55, pose: { elbow: 135, lHipFlex: 72, lKnee: 100 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'wrist-circles', name: 'Wrist flex & extend', category: 'warmup', primary: ['forearms'], secondary: [], level: 1,
    mode: 'time', seconds: 30, met: 2,
    summary: 'Arms forward, flex and extend the wrists — essential before push-ups and planks.',
    cues: ['Arms straight in front at shoulder height', 'Point fingers down, then up', 'Spread the fingers between reps', 'Keep the shoulders relaxed'],
    mistakes: ['Shrugging the shoulders'], breathe: 'Relaxed breathing.',
    anim: { cycle: 1.6, view: threeq, base: ARMS_FRONT, keys: [
      { t: 0, pose: { wrist: 55 } },
      { t: 0.5, pose: { wrist: -55 } },
    ] },
  },

  // ======================= CORE =======================
  {
    id: 'plank', name: 'Forearm plank', category: 'core', primary: ['core'], secondary: ['shoulders', 'glutes', 'obliques'], level: 1,
    mode: 'time', seconds: 30, met: 3.8,
    summary: 'Hold a straight line on your forearms — anti-extension strength for a resilient spine.',
    cues: ['Elbows under shoulders, forearms parallel', 'Squeeze glutes and thighs', 'Pull the belly button gently in', 'Neck long, eyes just ahead of the hands'],
    mistakes: ['Hips sagging', 'Hips piked high', 'Holding the breath'], breathe: 'Slow, steady breaths into the sides of the ribs.',
    easier: 'dead-bug', harder: 'shoulder-taps',
    anim: { cycle: 4, hold: true, view: side, keys: [{ t: 0, pose: FOREARM }] },
  },
  {
    id: 'side-plank', name: 'Side plank', category: 'core', primary: ['obliques'], secondary: ['core', 'shoulders', 'glutes'], level: 2,
    mode: 'time', seconds: 25, sides: true, met: 3.8,
    summary: 'Balance on one forearm and the side of the foot, body in a straight line — strengthens the lateral core.',
    cues: ['Elbow directly under the shoulder', 'Feet stacked, or staggered for balance', 'Lift the hips so the body is straight', 'Reach the top arm up'],
    mistakes: ['Hips dropping', 'Rolling forward'], breathe: 'Breathe into the top side of the ribs.',
    easier: 'plank',
    anim: { cycle: 4, hold: true, view: { az: 4, el: 8 }, keys: [
      { t: 0, pose: { roll: 70, rShAbd: 72, rElbow: 90, rShHoriz: 0, rShRot: -90, lShAbd: 160, lElbow: 4, neckSide: -18 } },
    ] },
  },
  {
    id: 'crunch', name: 'Crunch', category: 'core', primary: ['core'], secondary: ['obliques'], level: 1,
    mode: 'reps', reps: 15, met: 3.8,
    summary: 'Curl the shoulder blades off the floor — short, focused abdominal work.',
    cues: ['Knees bent, feet flat', 'Fingertips lightly behind the ears', 'Curl the ribs toward the pelvis', 'Lower slowly, keep tension'],
    mistakes: ['Pulling on the neck', 'Sitting all the way up with momentum'], breathe: 'Exhale as you curl up.',
    harder: 'bicycle-crunch',
    anim: { cycle: 2.4, anchor: 'pelvis', ik: FEET_PLANT, view: floorSide, base: { ...SUPINE_KNEES, ...HANDS_HEAD, shAbd: 118 }, keys: [
      { t: 0, pose: {} },
      { t: 0.45, pose: { spineFlex: 16, chestFlex: 26, neckFlex: 12 } },
      { t: 0.55, pose: { spineFlex: 16, chestFlex: 26, neckFlex: 12 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'bicycle-crunch', name: 'Bicycle crunch', category: 'core', primary: ['obliques', 'core'], secondary: ['hipFlexors'], level: 2,
    mode: 'reps', reps: 20, met: 4,
    summary: 'Elbow meets opposite knee as the legs pedal — one of the most effective oblique moves.',
    cues: ['Shoulders lifted, hands behind the head', 'Rotate the ribcage toward the bent knee', 'Extend the other leg long', 'Slow is harder than fast'],
    mistakes: ['Yanking the head', 'Only moving the elbows'], breathe: 'Exhale on each twist.',
    easier: 'crunch',
    anim: { cycle: 2.2, alternate: true, anchor: 'pelvis', view: { az: 50, el: 24 }, base: { ...SUPINE, ...HANDS_HEAD, shAbd: 118, spineFlex: 14, chestFlex: 22, neckFlex: 10, ankle: -20 }, keys: [
      { t: 0, pose: { hipFlex: 75, knee: 75 } },
      { t: 0.5, pose: { lHipFlex: 112, lKnee: 118, rHipFlex: 38, rKnee: 8, chestTwist: 30, spineTwist: 8 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'dead-bug', name: 'Dead bug', category: 'core', primary: ['core'], secondary: ['hipFlexors', 'obliques'], level: 1,
    mode: 'reps', reps: 12, met: 3,
    summary: 'Opposite arm and leg lower toward the floor while the back stays flat — deep core control.',
    cues: ['Arms to the ceiling, knees over hips at 90°', 'Press the lower back into the floor', 'Lower one arm and the opposite leg', 'Return and switch sides'],
    mistakes: ['Lower back arching off the floor', 'Moving too fast'], breathe: 'Exhale as the limbs lower.',
    harder: 'plank',
    anim: { cycle: 3.2, alternate: true, anchor: 'pelvis', view: { az: 60, el: 26 }, base: { ...SUPINE, shFlex: 90, shAbd: 4, hipFlex: 90, knee: 90, ankle: -10 }, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { rShFlex: 170, lHipFlex: 18, lKnee: 6 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'bird-dog', name: 'Bird dog', category: 'core', primary: ['lowerBack', 'core'], secondary: ['glutes', 'shoulders'], level: 1,
    mode: 'reps', reps: 12, met: 3,
    summary: 'From all fours, extend the opposite arm and leg — balance, stability and a happy lower back.',
    cues: ['Hands under shoulders, knees under hips', 'Reach one arm forward and the opposite leg back', 'Keep the hips level — imagine a glass of water on your back', 'Pause, return, switch'],
    mistakes: ['Lifting the leg too high and arching', 'Rotating the hips'], breathe: 'Exhale as you reach.',
    anim: { cycle: 3.4, alternate: true, ik: HANDS_FLOOR, view: floorSide, base: TABLE, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { rShFlex: 176, rElbow: 2, rWrist: 0, lHipFlex: -4, lKnee: 4, lAnkle: -40 }, ik: { rHand: 0 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'mountain-climber', name: 'Mountain climbers', category: 'cardio', primary: ['core', 'hipFlexors'], secondary: ['shoulders', 'quads'], level: 2,
    mode: 'time', seconds: 30, met: 8,
    summary: 'Drive the knees toward the chest from a high plank — core and cardio in one.',
    cues: ['Start in a strong high plank', 'Drive one knee toward the chest', 'Switch legs in a running rhythm', 'Keep the hips low and level'],
    mistakes: ['Hips bouncing up', 'Shoulders drifting behind the hands'], breathe: 'Quick, rhythmic breathing.',
    easier: 'plank',
    anim: { cycle: 0.9, alternate: true, ik: HANDS_FLOOR, view: side, base: PLANK, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { lHipFlex: 88, lKnee: 110, lAnkle: -10, pitch: 69 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'leg-raise', name: 'Lying leg raise', category: 'core', primary: ['core', 'hipFlexors'], secondary: [], level: 2,
    mode: 'reps', reps: 12, met: 3.8,
    summary: 'Lift straight legs to vertical and lower slowly — tough lower-ab control.',
    cues: ['Lie flat, hands by your sides or under the hips', 'Legs straight, lift to vertical', 'Lower slowly without touching the floor', 'Keep the lower back pressed down'],
    mistakes: ['Lower back arching', 'Dropping the legs fast'], breathe: 'Exhale as the legs lift.',
    easier: 'dead-bug',
    anim: { cycle: 3, anchor: 'head', view: floorSide, base: { ...SUPINE, ankle: -25 }, keys: [
      { t: 0, pose: { hipFlex: 10 } },
      { t: 0.45, pose: { hipFlex: 88 } },
      { t: 0.55, pose: { hipFlex: 88 } },
    ] },
    poster: 0.5,
  },
  {
    id: 'flutter-kicks', name: 'Flutter kicks', category: 'core', primary: ['core', 'hipFlexors'], secondary: ['quads'], level: 2,
    mode: 'time', seconds: 30, met: 3.8,
    summary: 'Small, quick alternating kicks with straight legs — lower-ab endurance.',
    cues: ['Lie flat, legs straight and hovering', 'Shoulders slightly lifted if comfortable', 'Kick small and fast, from the hips', 'Keep the lower back down'],
    mistakes: ['Big sloppy kicks', 'Back arching'], breathe: 'Short, steady breaths.',
    anim: { cycle: 0.8, alternate: true, anchor: 'head', view: floorSide, base: { ...SUPINE, chestFlex: 10, neckFlex: 10, ankle: -25 }, keys: [
      { t: 0, pose: { lHipFlex: 14, rHipFlex: 30 } },
      { t: 0.5, pose: { lHipFlex: 30, rHipFlex: 14 } },
    ] },
  },
  {
    id: 'russian-twist', name: 'Russian twist', category: 'core', primary: ['obliques'], secondary: ['core', 'hipFlexors'], level: 2,
    mode: 'reps', reps: 20, met: 3.8,
    summary: 'Lean back into a V and rotate side to side — rotational strength for the obliques.',
    cues: ['Sit tall, then lean back about 45°', 'Heels on the floor (or lifted for more challenge)', 'Rotate the ribcage, hands travelling side to side', 'Keep the chest open'],
    mistakes: ['Rounding the back', 'Only moving the arms'], breathe: 'Exhale on each turn.',
    anim: { cycle: 2, alternate: true, view: { az: 30, el: 18 }, base: { pitch: -40, hipFlex: 82, knee: 95, ankle: -10, shFlex: 46, shHoriz: -42, elbow: 78, neckFlex: 20 }, keys: [
      { t: 0, pose: {} },
      { t: 0.5, pose: { chestTwist: 34, spineTwist: 14, neckTwist: 10 } },
    ] },
    poster: 0.25,
  },
  {
    id: 'hollow-hold', name: 'Hollow hold', category: 'core', primary: ['core'], secondary: ['hipFlexors'], level: 3,
    mode: 'time', seconds: 20, met: 3.8,
    summary: 'A banana-shaped hold borrowed from gymnastics — total abdominal tension.',
    cues: ['Lower back glued to the floor', 'Arms overhead, legs long and low', 'Shoulders and legs hover', 'Bend the knees to make it easier'],
    mistakes: ['Lower back lifting', 'Neck straining'], breathe: 'Shallow, controlled breaths.',
    easier: 'dead-bug',
    anim: { cycle: 4, hold: true, anchor: 'pelvis', view: floorSide, keys: [
      { t: 0, pose: { ...SUPINE, chestFlex: 22, spineFlex: 8, neckFlex: 10, shFlex: 186, shAbd: 6, hipFlex: 24, ankle: -30 } },
    ] },
  },

  // ======================= FULL-BODY CARDIO =======================
  {
    id: 'burpee', name: 'Burpee', category: 'cardio', primary: ['quads', 'chest'], secondary: ['core', 'shoulders', 'glutes', 'calves'], level: 3,
    mode: 'reps', reps: 8, met: 8,
    summary: 'Squat, kick back to a plank, return and jump — the most honest full-body move there is.',
    cues: ['Squat and plant the hands', 'Jump or step the feet back to a plank', 'Jump or step the feet back in', 'Stand and jump with arms overhead'],
    mistakes: ['Hips sagging in the plank', 'Landing stiff-legged'], breathe: 'Exhale on the jump, find a rhythm.',
    easier: 'jumping-jacks',
    anim: { cycle: 3.6, plantAt: 2, view: side, keys: [
      { t: 0, pose: {}, ik: { lHand: 0, rHand: 0 } },
      { t: 0.17, pose: { pitch: 52, hipFlex: 140, knee: 125, ankle: 40, shFlex: 88, wrist: 70, neckFlex: -14, z: 0.15 }, ik: { lHand: 0.9, rHand: 0.9 } },
      { t: 0.33, pose: { ...PLANK, z: -0.42 }, ik: { lHand: 1, rHand: 1 } },
      { t: 0.48, pose: { ...PLANK, z: -0.42 }, ik: { lHand: 1, rHand: 1 } },
      { t: 0.64, pose: { pitch: 52, hipFlex: 140, knee: 125, ankle: 40, shFlex: 88, wrist: 70, neckFlex: -14, z: 0.15 }, ik: { lHand: 0.9, rHand: 0.9 } },
      { t: 0.82, pose: { y: 0.22, ankle: -35, shFlex: 170, elbow: 8 }, ik: { lHand: 0, rHand: 0 }, ease: 'in' },
    ] },
    poster: 0.4,
  },
  {
    id: 'plank-jacks', name: 'Plank jacks', category: 'cardio', primary: ['core', 'adductors'], secondary: ['shoulders', 'glutes'], level: 2,
    mode: 'time', seconds: 30, met: 7,
    summary: 'Jumping jacks with your feet while holding a high plank.',
    cues: ['Strong high plank', 'Hop the feet wide, then together', 'Hips stay level and low', 'Land softly on the balls of the feet'],
    mistakes: ['Hips bouncing', 'Wrists collapsing'], breathe: 'Rhythmic breathing.',
    anim: { cycle: 1, ik: HANDS_FLOOR, view: { az: 55, el: 26 }, base: PLANK, keys: [
      { t: 0, pose: { hipAbd: 3 } },
      { t: 0.25, pose: { hipAbd: 10, y: 0.04 } },
      { t: 0.5, pose: { hipAbd: 17 } },
      { t: 0.75, pose: { hipAbd: 10, y: 0.04 } },
    ] },
  },
  {
    id: 'skaters', name: 'Skaters', category: 'cardio', primary: ['glutes', 'quads'], secondary: ['adductors', 'calves', 'core'], level: 2,
    mode: 'time', seconds: 30, met: 7,
    summary: 'Bound side to side landing on one leg like a speed skater — power, balance and agility.',
    cues: ['Leap sideways onto one foot', 'Sweep the back leg behind', 'Swing the arms across the body', 'Land soft and controlled'],
    mistakes: ['Landing on a straight knee', 'Tiny hops with no lateral reach'], breathe: 'Exhale on each landing.',
    anim: { cycle: 1.6, alternate: true, view: front, keys: [
      { t: 0, pose: { x: 0.32, pitch: 28, rHipFlex: 58, rKnee: 58, rAnkle: 24, lHipFlex: 14, lHipAbd: -18, lKnee: 60, lAnkle: -20, rShFlex: 60, rShHoriz: -40, lShFlex: -30, elbow: 30, spineTwist: 0 } },
      { t: 0.25, pose: { x: 0, y: 0.1, pitch: 14, hipFlex: 20, knee: 25, ankle: -20, shFlex: 10, elbow: 30 } },
    ] },
  },

  // ======================= STRETCH / COOL-DOWN =======================
  {
    id: 'quad-stretch', name: 'Standing quad stretch', category: 'stretch', primary: ['quads'], secondary: ['hipFlexors'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Pull one heel toward the glute while standing tall — opens the front of the thigh.',
    cues: ['Hold a wall for balance if needed', 'Bend one knee, catch the ankle', 'Knees side by side, hips tucked under', 'Feel the stretch along the front of the thigh'],
    mistakes: ['Arching the lower back', 'Knee drifting forward'], breathe: 'Long exhales to relax into it.',
    anim: { cycle: 4, hold: true, anchor: 'rFoot', view: side, keys: [
      { t: 0, pose: { lHipFlex: -8, lKnee: 148, lAnkle: -30, lShFlex: -38, lElbow: 12, lShAbd: 8, rShAbd: 70, rElbow: 10 } },
    ] },
  },
  {
    id: 'forward-fold', name: 'Standing forward fold', category: 'stretch', primary: ['hamstrings'], secondary: ['lowerBack', 'calves'], level: 1,
    mode: 'time', seconds: 30, met: 2.3,
    summary: 'Hinge at the hips and let the upper body hang — releases the hamstrings and back.',
    cues: ['Feet hip-width, soft knees', 'Fold from the hips, not the waist', 'Let the head and arms hang heavy', 'Bend the knees as much as you need'],
    mistakes: ['Locking the knees', 'Forcing the range'], breathe: 'Exhale to soften deeper.',
    anim: { cycle: 5, hold: true, anchor: 'feet', view: side, keys: [
      { t: 0, pose: { pitch: 84, hipFlex: 84, knee: 6, ankle: 6, spineFlex: 14, chestFlex: 12, shFlex: 104, elbow: 10, neckFlex: 16 } },
    ] },
  },
  {
    id: 'childs-pose', name: 'Child’s pose', category: 'stretch', primary: ['lowerBack', 'upperBack'], secondary: ['glutes', 'shoulders'], level: 1,
    mode: 'time', seconds: 40, met: 2.3,
    summary: 'Sit back on the heels and reach forward — a restful stretch for the back and hips.',
    cues: ['Knees wide or together, big toes touching', 'Sit the hips back toward the heels', 'Walk the hands forward, forehead down', 'Let the breath widen the back'],
    mistakes: ['Holding tension in the shoulders'], breathe: 'Breathe slowly into the back of the ribs.',
    anim: { cycle: 5, hold: true, view: { az: 55, el: 22 }, keys: [
      { t: 0, pose: { pitch: 110, hipFlex: 172, knee: 152, ankle: -90, hipAbd: 10, spineFlex: 10, chestFlex: 6, shFlex: 214, shAbd: 12, elbow: 4, wrist: 0, neckFlex: 4 } },
    ] },
  },
  {
    id: 'cobra', name: 'Cobra stretch', category: 'stretch', primary: ['core'], secondary: ['hipFlexors', 'lowerBack'], level: 1,
    mode: 'time', seconds: 30, met: 2.3,
    summary: 'Lying face down, press the chest up — gently extends the spine and opens the abs.',
    cues: ['Hands under the shoulders', 'Press up only as far as is comfortable', 'Hips stay on the floor', 'Shoulders away from the ears'],
    mistakes: ['Shrugging', 'Cranking the neck back'], breathe: 'Inhale to lift, exhale to settle.',
    anim: { cycle: 5, hold: true, view: floorSide, keys: [
      { t: 0, pose: { ...PRONE, spineFlex: -26, chestFlex: -30, neckFlex: -10, shFlex: 24, shAbd: 12, elbow: 18, wrist: 70 } },
    ] },
  },
  {
    id: 'cross-body-shoulder', name: 'Cross-body shoulder stretch', category: 'stretch', primary: ['shoulders'], secondary: ['upperBack'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Draw one straight arm across the chest — releases the back of the shoulder.',
    cues: ['Bring one arm across at chest height', 'Hold it above the elbow with the other hand', 'Keep the shoulder down, away from the ear', 'Breathe and soften'],
    mistakes: ['Rotating the torso', 'Pulling on the elbow joint'], breathe: 'Slow exhales.',
    anim: { cycle: 4, hold: true, view: front, keys: [
      { t: 0, pose: { lShFlex: 90, lShHoriz: -52, lElbow: 6, rShFlex: 70, rShHoriz: -6, rElbow: 115, chestTwist: 4 } },
    ] },
  },
  {
    id: 'triceps-stretch', name: 'Overhead triceps stretch', category: 'stretch', primary: ['triceps'], secondary: ['shoulders', 'upperBack'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Reach one hand down the back with the elbow pointing up — lengthens the triceps and lats.',
    cues: ['Lift one arm, bend the elbow, hand between the shoulder blades', 'Use the other hand to ease the elbow back', 'Keep the head up, ribs down', 'Breathe into the stretch'],
    mistakes: ['Arching the lower back', 'Pushing the head forward'], breathe: 'Slow, easy breathing.',
    anim: { cycle: 4, hold: true, view: { az: 140, el: 10 }, keys: [
      { t: 0, pose: { lShFlex: 172, lShAbd: 10, lElbow: 150, lShRot: 10, rShFlex: 150, rShHoriz: -30, rElbow: 130 } },
    ] },
  },
  {
    id: 'chest-opener', name: 'Chest opener', category: 'stretch', primary: ['chest'], secondary: ['shoulders'], level: 1,
    mode: 'time', seconds: 30, met: 2.3,
    summary: 'Clasp the hands behind the back and lift — undoes hours of hunching.',
    cues: ['Interlace the fingers behind you', 'Straighten the arms and draw them down and back', 'Lift the chest, shoulders away from ears', 'Gaze forward or slightly up'],
    mistakes: ['Jutting the chin', 'Arching the lower back'], breathe: 'Deep inhales into the chest.',
    anim: { cycle: 4, hold: true, view: { az: 120, el: 8 }, keys: [
      { t: 0, pose: { shFlex: -42, shAbd: -6, shRot: 30, elbow: 4, chestFlex: -10, neckFlex: -8 } },
    ] },
  },
  {
    id: 'seated-forward-fold', name: 'Seated forward fold', category: 'stretch', primary: ['hamstrings'], secondary: ['lowerBack', 'calves'], level: 1,
    mode: 'time', seconds: 40, met: 2.3,
    summary: 'Sit with legs long and fold over them — a calm hamstring and back release.',
    cues: ['Sit tall with legs straight in front', 'Hinge forward from the hips', 'Reach toward the shins or feet', 'Bend the knees if the back rounds a lot'],
    mistakes: ['Yanking yourself forward', 'Rounding from the neck first'], breathe: 'Let each exhale fold you a little further.',
    anim: { cycle: 5, hold: true, view: side, keys: [
      { t: 0, pose: { pitch: 38, hipFlex: 128, knee: 4, ankle: 10, spineFlex: 14, chestFlex: 14, shFlex: 102, elbow: 6, neckFlex: 10 } },
    ] },
  },
  {
    id: 'butterfly', name: 'Butterfly stretch', category: 'stretch', primary: ['adductors'], secondary: ['hipFlexors', 'glutes'], level: 1,
    mode: 'time', seconds: 40, met: 2.3,
    summary: 'Soles together, knees falling open — eases the inner thighs and groin.',
    cues: ['Sit tall, soles of the feet together', 'Hold the feet, let the knees drop', 'Lengthen the spine, lean forward a little', 'Never push the knees down'],
    mistakes: ['Rounding the back', 'Bouncing the knees'], breathe: 'Slow, steady breaths.',
    anim: { cycle: 5, hold: true, view: { az: 12, el: 20 }, keys: [
      { t: 0, pose: { pitch: 10, hipFlex: 98, hipAbd: 58, hipRot: 30, knee: 132, ankle: -20, spineFlex: 6, shFlex: 46, shHoriz: -12, elbow: 24, neckFlex: 6 } },
    ] },
  },
  {
    id: 'hip-flexor-stretch', name: 'Kneeling hip flexor stretch', category: 'stretch', primary: ['hipFlexors'], secondary: ['quads'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'A half-kneeling lunge with the hips tucked — opens the front of the hip that sitting tightens.',
    cues: ['One knee down, other foot forward', 'Tuck the pelvis under and squeeze the back glute', 'Shift forward gently', 'Reach the same-side arm up to deepen'],
    mistakes: ['Arching the lower back', 'Front knee collapsing in'], breathe: 'Exhale as you shift forward.',
    anim: { cycle: 4, hold: true, view: side, keys: [
      { t: 0, pose: { lHipFlex: 86, lKnee: 84, lAnkle: 0, rHipFlex: -22, rKnee: 98, rAnkle: -70, pitch: -6, rShFlex: 172, lShAbd: 10, elbow: 6 } },
    ] },
  },
  {
    id: 'calf-stretch', name: 'Standing calf stretch', category: 'stretch', primary: ['calves'], secondary: ['hamstrings'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'A long back leg with the heel down — loosens the calves after running or jumping.',
    cues: ['Step one foot back, both toes forward', 'Press the back heel into the floor', 'Bend the front knee, lean in', 'Keep the back leg straight'],
    mistakes: ['Back heel lifting', 'Toes turned out'], breathe: 'Slow exhales.',
    anim: { cycle: 4, hold: true, view: side, keys: [
      { t: 0, pose: { lHipFlex: 34, lKnee: 34, lAnkle: 12, rHipFlex: -26, rKnee: 0, rAnkle: 22, pitch: 12, ...HANDS_HIPS } },
    ] },
  },
  {
    id: 'supine-twist', name: 'Supine spinal twist', category: 'stretch', primary: ['lowerBack', 'obliques'], secondary: ['glutes', 'chest'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Lying on your back, drop the bent knees to one side — a gentle, decompressing twist.',
    cues: ['Lie on your back, arms out in a T', 'Knees bent and together', 'Let the knees fall to one side', 'Turn the head the other way'],
    mistakes: ['Forcing the knees to the floor', 'Shoulders lifting'], breathe: 'Breathe into the belly.',
    anim: { cycle: 5, hold: true, view: { az: 30, el: 38 }, keys: [
      { t: 0, pose: { pitch: -90, twist: -58, spineTwist: 40, chestTwist: 18, hipFlex: 88, knee: 96, ankle: -30, shAbd: 88, elbow: 6, neckTwist: 26 } },
    ] },
  },
  {
    id: 'downward-dog', name: 'Downward-facing dog', category: 'stretch', primary: ['hamstrings', 'calves'], secondary: ['shoulders', 'upperBack'], level: 2,
    mode: 'time', seconds: 30, met: 2.5,
    summary: 'An inverted V that stretches the whole back line of the body while strengthening the shoulders.',
    cues: ['Hands shoulder-width, fingers spread', 'Push the hips up and back', 'Heels reach toward the floor', 'Knees can bend to keep the spine long'],
    mistakes: ['Rounding the back to get the heels down', 'Shrugging'], breathe: 'Slow, even breaths.',
    anim: { cycle: 5, hold: true, view: side, keys: [
      { t: 0, pose: { pitch: 132, hipFlex: 104, knee: 2, ankle: 30, shFlex: 176, elbow: 0, wrist: 78, neckFlex: 12 } },
    ] },
  },
  {
    id: 'knee-to-chest', name: 'Knees to chest', category: 'stretch', primary: ['lowerBack', 'glutes'], secondary: [], level: 1,
    mode: 'time', seconds: 30, met: 2.3,
    summary: 'Hug both knees in while lying on your back — releases the lower back after core work.',
    cues: ['Lie on your back', 'Draw both knees toward the chest', 'Hold behind the thighs or on the shins', 'Rock gently side to side if it feels good'],
    mistakes: ['Lifting the head and straining the neck'], breathe: 'Slow belly breathing.',
    anim: { cycle: 5, hold: true, view: floorSide, keys: [
      { t: 0, pose: { pitch: -90, hipFlex: 122, knee: 120, ankle: -20, shFlex: 82, shHoriz: -10, elbow: 96, neckFlex: 10, chestFlex: 6 } },
    ] },
  },
  {
    id: 'side-stretch', name: 'Overhead side stretch', category: 'stretch', primary: ['obliques', 'upperBack'], secondary: [], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Reach one arm long overhead and lean away — opens the lats and the side body.',
    cues: ['Stand tall, feet hip-width', 'Reach one arm up and over', 'Lengthen first, then bend', 'Keep both feet grounded'],
    mistakes: ['Collapsing forward', 'Holding the breath'], breathe: 'Breathe into the stretched side.',
    anim: { cycle: 4, hold: true, view: front, keys: [
      { t: 0, pose: { lShAbd: 170, lElbow: 14, spineSide: 14, chestSide: 16, neckSide: 6, hipAbd: 5, ...{ rShAbd: 42, rShFlex: -14, rShRot: -55, rElbow: 112 } } },
    ] },
  },
  {
    id: 'neck-stretch', name: 'Neck side stretch', category: 'stretch', primary: ['neck'], secondary: ['shoulders'], level: 1,
    mode: 'time', seconds: 30, sides: true, met: 2.3,
    summary: 'Tilt the ear toward the shoulder with a gentle assist — eases upper-trap tension.',
    cues: ['Sit or stand tall', 'Tilt one ear toward the shoulder', 'Rest the same-side hand lightly on the head', 'Let the opposite shoulder sink down'],
    mistakes: ['Pulling hard on the head', 'Lifting the shoulder up to meet the ear'], breathe: 'Long, slow exhales.',
    anim: { cycle: 4, hold: true, view: front, keys: [
      { t: 0, pose: { neckSide: -44, rShAbd: 150, rShHoriz: -26, rElbow: 140, rShRot: 60, lShAbd: 10 } },
    ] },
  },
];

export const EX_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e])) as Record<string, Exercise>;

/** Seconds for one counted rep (alternating moves count each side). */
export const repSeconds = (e: Exercise) => (e.anim.alternate ? e.anim.cycle / 2 : e.anim.cycle);

export function exercisesFor(region: Region) {
  return EXERCISES.filter((e) => e.primary.includes(region) || e.secondary.includes(region)).sort(
    (a, b) => Number(b.primary.includes(region)) - Number(a.primary.includes(region)) || a.level - b.level,
  );
}
