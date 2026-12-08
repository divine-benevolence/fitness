import * as THREE from 'three';
import type { PartKind } from './rig';

export type AvatarId = 'clay' | 'porcelain' | 'atelier' | 'chrome' | 'neon' | 'hologram' | 'shadow' | 'robot';

export interface AvatarDef {
  id: AvatarId;
  name: string;
  blurb: string;
  kit: 'human' | 'robot';
  /** Uses the person-chosen figure tone */
  toned?: boolean;
  defaultTone: string;
}

export const AVATARS: AvatarDef[] = [
  { id: 'clay', name: 'Clay', blurb: 'Soft matte sculpture. Calm and human.', kit: 'human', toned: true, defaultTone: '#c98f73' },
  { id: 'porcelain', name: 'Porcelain', blurb: 'Glazed and luminous, like a gallery piece.', kit: 'human', toned: true, defaultTone: '#f1ece6' },
  { id: 'atelier', name: 'Atelier', blurb: 'The wooden artist’s mannequin.', kit: 'human', toned: true, defaultTone: '#c08a55' },
  { id: 'chrome', name: 'Chrome', blurb: 'Liquid metal that mirrors the room.', kit: 'human', defaultTone: '#d8dde3' },
  { id: 'neon', name: 'Neon', blurb: 'A dark body outlined in light.', kit: 'human', defaultTone: '#141418' },
  { id: 'hologram', name: 'Hologram', blurb: 'Translucent, scan-lined, weightless.', kit: 'human', defaultTone: '#6fe6ff' },
  { id: 'shadow', name: 'Shadow', blurb: 'Pure silhouette with a rim of light.', kit: 'human', defaultTone: '#0d0d10' },
  { id: 'robot', name: 'Unit-7', blurb: 'A friendly training robot.', kit: 'robot', toned: true, defaultTone: '#e9edf2' },
];

export const AVATAR_BY_ID = Object.fromEntries(AVATARS.map((a) => [a.id, a])) as Record<AvatarId, AvatarDef>;

const fresnelVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying float vY;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vY = (modelMatrix * vec4(position,1.0)).y;
    gl_Position = projectionMatrix * mv;
  }`;
const fresnelFrag = /* glsl */ `
  uniform vec3 core; uniform vec3 rim; uniform float power; uniform float opacity; uniform float scan; uniform float time; uniform float coreAlpha;
  varying vec3 vN; varying vec3 vV; varying float vY;
  void main(){
    float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), power);
    vec3 c = mix(core, rim, f);
    float a = opacity * mix(coreAlpha, 1.0, f);
    if (scan > 0.0) { float s = 0.72 + 0.28 * sin(vY * 260.0 - time * 3.0); c *= s; a *= s; }
    gl_FragColor = vec4(c, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

export function fresnelMaterial(o: { core: string; rim: string; power?: number; opacity?: number; scan?: boolean; coreAlpha?: number; transparent?: boolean; additive?: boolean }) {
  return new THREE.ShaderMaterial({
    vertexShader: fresnelVert,
    fragmentShader: fresnelFrag,
    uniforms: {
      core: { value: new THREE.Color(o.core) },
      rim: { value: new THREE.Color(o.rim) },
      power: { value: o.power ?? 2.2 },
      opacity: { value: o.opacity ?? 1 },
      scan: { value: o.scan ? 1 : 0 },
      time: { value: 0 },
      coreAlpha: { value: o.coreAlpha ?? 1 },
    },
    transparent: o.transparent ?? false,
    depthWrite: !(o.transparent ?? false),
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

export interface AvatarMaterials {
  forKind(kind: PartKind): THREE.Material;
  /** Called every frame so animated materials can tick. */
  tick(t: number): void;
  dispose(): void;
}

const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l * k)));
  return c;
};

export function makeMaterials(id: AvatarId, tone: string, accent: string): AvatarMaterials {
  const mats: THREE.Material[] = [];
  const keep = <T extends THREE.Material>(m: T) => (mats.push(m), m);
  let body: THREE.Material;
  let joint: THREE.Material;
  let head: THREE.Material;
  let acc: THREE.Material;
  const animated: THREE.ShaderMaterial[] = [];
  switch (id) {
    case 'porcelain':
      body = keep(new THREE.MeshPhysicalMaterial({ color: tone, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') }));
      joint = keep(new THREE.MeshPhysicalMaterial({ color: shade(tone, 0.92), roughness: 0.25, clearcoat: 1 }));
      head = body;
      acc = keep(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.6 }));
      break;
    case 'atelier':
      body = keep(new THREE.MeshPhysicalMaterial({ color: tone, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 }));
      joint = keep(new THREE.MeshPhysicalMaterial({ color: shade(tone, 0.72), roughness: 0.5, clearcoat: 0.4 }));
      head = body;
      acc = joint;
      break;
    case 'chrome':
      body = keep(new THREE.MeshStandardMaterial({ color: tone, metalness: 1, roughness: 0.12 }));
      joint = keep(new THREE.MeshStandardMaterial({ color: accent, metalness: 1, roughness: 0.2 }));
      head = body;
      acc = joint;
      break;
    case 'neon': {
      const m = keep(fresnelMaterial({ core: '#0b0b10', rim: accent, power: 2.6 }));
      body = m; head = m;
      joint = keep(fresnelMaterial({ core: '#101018', rim: '#ffffff', power: 2.0 }));
      acc = joint;
      break;
    }
    case 'hologram': {
      const m = keep(fresnelMaterial({ core: tone, rim: '#ffffff', power: 1.6, opacity: 0.85, scan: true, coreAlpha: 0.12, transparent: true, additive: true }));
      animated.push(m);
      body = m; head = m; joint = m; acc = m;
      break;
    }
    case 'shadow': {
      const m = keep(fresnelMaterial({ core: tone, rim: shade(accent, 1.15).getStyle(), power: 3.4 }));
      body = m; head = m; joint = m; acc = m;
      break;
    }
    case 'robot':
      body = keep(new THREE.MeshPhysicalMaterial({ color: tone, roughness: 0.35, metalness: 0.1, clearcoat: 0.8 }));
      joint = keep(new THREE.MeshStandardMaterial({ color: '#2b2f36', roughness: 0.4, metalness: 0.7 }));
      head = body;
      acc = keep(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.6 }));
      break;
    case 'clay':
    default:
      body = keep(new THREE.MeshStandardMaterial({ color: tone, roughness: 0.82 }));
      joint = keep(new THREE.MeshStandardMaterial({ color: shade(tone, 0.9), roughness: 0.8 }));
      head = body;
      acc = joint;
  }
  return {
    forKind: (k) => (k === 'joint' ? joint : k === 'head' ? head : k === 'accent' ? acc : body),
    tick: (t) => {
      for (const m of animated) m.uniforms.time.value = t;
    },
    dispose: () => mats.forEach((m) => m.dispose()),
  };
}

export function muscleMaterial(color: string) {
  return new THREE.ShaderMaterial({
    vertexShader: fresnelVert,
    fragmentShader: /* glsl */ `
      uniform vec3 color; uniform float opacity;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float a = opacity * pow(1.0 - f, 0.8);
        gl_FragColor = vec4(color * (1.15 - 0.3 * f), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    uniforms: { color: { value: new THREE.Color(color) }, opacity: { value: 0 } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
}
