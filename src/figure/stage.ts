import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildRig, type Rig } from './rig';
import { AVATAR_BY_ID, makeMaterials, muscleMaterial, type AvatarId, type AvatarMaterials } from './avatars';
import { Animator } from './engine';
import type { Anim, PropSpec } from './pose';
import { REGIONS, type Region } from '../data/regions';

export interface Look {
  avatar: AvatarId;
  tone: string;
  accent: string;
  accent2: string;
  mat: string;
  ink: string;
  shadow: number;
}

function contactTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(0.45, 'rgba(0,0,0,0.18)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Everything in the 3D world except the renderer: lights, floor, props, figure. Shared by live stages and the thumbnail painter. */
export class World {
  scene = new THREE.Scene();
  rig!: Rig;
  mats!: AvatarMaterials;
  animator!: Animator;
  private muscleMats: THREE.ShaderMaterial[] = [];
  private floorShadow: THREE.Mesh;
  private contact: THREE.Mesh;
  private mat: THREE.Mesh;
  private matMat = new THREE.MeshStandardMaterial({ color: '#888', roughness: 0.95 });
  private props = new THREE.Group();
  private propMat = new THREE.MeshStandardMaterial({ color: '#d9d4cc', roughness: 0.9 });
  private key: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private hemi: THREE.HemisphereLight;
  look: Look;
  primary = new Set<Region>();
  secondary = new Set<Region>();
  anim: Anim;

  constructor(renderer: THREE.WebGLRenderer, look: Look, anim: Anim) {
    this.look = look;
    this.anim = anim;
    const pm = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pm.dispose();

    this.hemi = new THREE.HemisphereLight('#ffffff', '#6b5a50', 0.9);
    this.scene.add(this.hemi);
    this.key = new THREE.DirectionalLight('#fff6ec', 2.4);
    this.key.position.set(1.6, 3.4, 2.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.camera.left = -1.6;
    this.key.shadow.camera.right = 1.6;
    this.key.shadow.camera.top = 2.2;
    this.key.shadow.camera.bottom = -1.2;
    this.key.shadow.camera.near = 0.5;
    this.key.shadow.camera.far = 8;
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 6;
    this.scene.add(this.key);
    this.rim = new THREE.DirectionalLight('#ffffff', 1.6);
    this.rim.position.set(-2.2, 2.2, -2.6);
    this.scene.add(this.rim);
    const fill = new THREE.DirectionalLight('#dfe8ff', 0.55);
    fill.position.set(-2, 1.2, 2.2);
    this.scene.add(fill);

    this.floorShadow = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.22 }));
    this.floorShadow.rotation.x = -Math.PI / 2;
    this.floorShadow.receiveShadow = true;
    this.scene.add(this.floorShadow);
    this.contact = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false, opacity: 0.55 }));
    this.contact.rotation.x = -Math.PI / 2;
    this.contact.position.y = 0.0015;
    this.scene.add(this.contact);
    this.mat = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.008, 1.86, 2, 0.004), this.matMat);
    this.mat.position.y = -0.003;
    this.mat.receiveShadow = true;
    this.scene.add(this.mat);
    this.scene.add(this.props);
    this.buildFigure();
    this.setAnim(anim);
  }

  buildFigure() {
    if (this.rig) {
      this.scene.remove(this.rig.root);
      this.rig.root.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      this.mats.dispose();
      this.muscleMats.forEach((m) => m.dispose());
    }
    const def = AVATAR_BY_ID[this.look.avatar] ?? AVATAR_BY_ID.clay;
    this.rig = buildRig(def.kit);
    const tone = def.toned ? this.look.tone || def.defaultTone : def.defaultTone;
    this.mats = makeMaterials(def.id, tone, this.look.accent);
    const ghost = def.id === 'hologram';
    for (const m of this.rig.parts) {
      m.material = this.mats.forKind(m.userData.kind);
      m.castShadow = !ghost;
    }
    this.muscleMats = [muscleMaterial(this.look.accent), muscleMaterial(this.look.accent2)];
    for (const s of this.rig.muscles) s.mesh.material = this.muscleMats[0];
    this.scene.add(this.rig.root);
    if (this.animator) this.animator.rig = this.rig;
    else this.animator = new Animator(this.rig, this.anim);
    this.animator.setAnim(this.anim);
    this.applyHighlight();
  }

  setLook(look: Look) {
    const rebuild = look.avatar !== this.look.avatar || look.tone !== this.look.tone || look.accent !== this.look.accent || look.accent2 !== this.look.accent2;
    this.look = look;
    this.matMat.color.set(look.mat);
    (this.floorShadow.material as THREE.ShadowMaterial).opacity = look.shadow;
    (this.contact.material as THREE.MeshBasicMaterial).opacity = look.shadow * 2.4;
    this.rim.color.set(look.accent).lerp(new THREE.Color('#ffffff'), 0.55);
    if (rebuild) this.buildFigure();
  }

  private blend: { start: number; dur: number; q: [THREE.Object3D, THREE.Quaternion][]; root: THREE.Vector3 } | null = null;

  /** Switch animation. With `blendMs`, the figure flows from its current pose into the new movement instead of jumping. */
  setAnim(anim: Anim, blendMs = 0) {
    if (blendMs > 0 && this.rig) {
      const q: [THREE.Object3D, THREE.Quaternion][] = [[this.rig.root, this.rig.root.quaternion.clone()]];
      for (const j of Object.values(this.rig.joints)) q.push([j, j.quaternion.clone()]);
      this.blend = { start: performance.now(), dur: blendMs, q, root: this.rig.root.position.clone() };
    } else this.blend = null;
    this.anim = anim;
    this.animator.setAnim(anim);
    this.buildProps(anim.props ?? []);
  }

  private applyBlend() {
    const b = this.blend;
    if (!b) return;
    const k = Math.min(1, (performance.now() - b.start) / b.dur);
    if (k >= 1) {
      this.blend = null;
      return;
    }
    const e = k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
    const tmp = new THREE.Quaternion();
    for (const [o, q0] of b.q) {
      tmp.copy(o.quaternion);
      o.quaternion.slerpQuaternions(q0, tmp, e);
    }
    this.rig.root.position.lerpVectors(b.root, this.rig.root.position.clone(), e);
    this.rig.root.updateMatrixWorld(true);
  }

  private buildProps(props: PropSpec[]) {
    this.props.clear();
    this.mat.visible = !props.some((p) => p.kind === 'chair' || p.kind === 'step');
    for (const p of props) {
      const g = new THREE.Group();
      let px = p.x ?? 0;
      let pz = p.z;
      let seatH = p.kind === 'step' ? 0.3 : 0.46;
      if (p.at === 'hands') {
        const ref = this.animator.getRef(false);
        const hx = (ref.plants.lHand.pos.x + ref.plants.rHand.pos.x) / 2;
        const hy = (ref.plants.lHand.pos.y + ref.plants.rHand.pos.y) / 2;
        const hz = (ref.plants.lHand.pos.z + ref.plants.rHand.pos.z) / 2;
        px = hx;
        if (p.kind === 'wall') pz = hz + 0.035 + p.z;
        else {
          seatH = Math.max(0.2, hy - 0.035);
          pz = hz - 0.19 + p.z;
        }
      }
      if (p.kind === 'wall') {
        const wall = new THREE.Mesh(new RoundedBoxGeometry(1.3, 2.1, 0.06, 2, 0.01), this.propMat);
        wall.userData.noFrame = true;
        wall.position.set(0, 1.05, p.at === 'hands' ? 0.04 : -0.04);
        wall.receiveShadow = true;
        g.add(wall);
      } else {
        const h = seatH;
        const seat = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.05, 0.42, 2, 0.015), this.propMat);
        seat.position.y = h - 0.025;
        seat.castShadow = seat.receiveShadow = true;
        g.add(seat);
        if (p.kind === 'step') {
          const body = new THREE.Mesh(new RoundedBoxGeometry(0.5, h - 0.05, 0.42, 2, 0.015), this.propMat);
          body.position.y = (h - 0.05) / 2;
          body.castShadow = body.receiveShadow = true;
          g.add(body);
        } else {
          for (const [x, z] of [[-0.21, -0.17], [0.21, -0.17], [-0.21, 0.17], [0.21, 0.17]]) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, h - 0.05, 10), this.propMat);
            leg.position.set(x, (h - 0.05) / 2, z);
            leg.castShadow = true;
            g.add(leg);
          }
        }
      }
      g.position.set(p.kind === 'wall' ? 0 : px, 0, pz);
      g.rotation.y = ((p.rot ?? 0) * Math.PI) / 180;
      this.props.add(g);
    }
  }

  setHighlight(primary: Region[], secondary: Region[] = []) {
    this.primary = new Set(primary);
    this.secondary = new Set(secondary.filter((r) => !this.primary.has(r)));
    this.applyHighlight();
  }

  private applyHighlight() {
    for (const s of this.rig.muscles) {
      const p = this.primary.has(s.region);
      const q = this.secondary.has(s.region);
      s.mesh.visible = p || q;
      s.mesh.material = this.muscleMats[p ? 0 : 1];
    }
  }

  /** Pose the figure. */
  pose(u: number, mirrored: boolean, t: number, intensity = 1) {
    const breath = this.anim.hold ? Math.sin(t * 1.4) : Math.sin(t * 1.4) * 0.35;
    this.animator.update(u, mirrored, breath);
    this.applyBlend();
    this.mats.tick(t);
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    this.muscleMats[0].uniforms.opacity.value = (0.5 + 0.3 * pulse) * intensity;
    this.muscleMats[1].uniforms.opacity.value = 0.3 * intensity;
    const p = this.rig.joints.pelvis.getWorldPosition(new THREE.Vector3());
    this.contact.position.x = p.x;
    this.contact.position.z = p.z;
  }

  /** Union bounding box of the figure across the cycle — for framing. */
  extent(): THREE.Box3 {
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      for (const mir of this.anim.alternate ? [false] : [false]) {
        this.animator.update(i / steps, mir, 0);
        for (const j of Object.values(this.rig.joints)) box.expandByPoint(j.getWorldPosition(v));
      }
    }
    box.expandByScalar(0.14);
    box.max.y += 0.08;
    box.min.y = Math.min(box.min.y, 0);
    this.props.traverse((c) => {
      if (c instanceof THREE.Mesh && !c.userData.noFrame) box.expandByObject(c);
    });
    // Lay the mat along the body's long axis.
    const size = box.getSize(new THREE.Vector3());
    this.mat.rotation.y = size.x > size.z * 1.25 ? Math.PI / 2 : 0;
    const c = box.getCenter(new THREE.Vector3());
    this.mat.position.x = this.mat.rotation.y ? c.x : 0;
    this.mat.position.z = this.mat.rotation.y ? 0 : c.z * 0.6;
    return box;
  }

  dispose() {
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
      }
    });
    this.mats.dispose();
    this.muscleMats.forEach((m) => m.dispose());
    this.scene.environment?.dispose();
  }
}

export function frameCamera(cam: THREE.PerspectiveCamera, box: THREE.Box3, az: number, el: number, zoom = 1, aspect = cam.aspect) {
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const azR = (az * Math.PI) / 180;
  const elR = (el * Math.PI) / 180;
  // horizontal extent as seen from this azimuth
  const hw = (Math.abs(Math.cos(azR)) * size.x + Math.abs(Math.sin(azR)) * size.z) / 2;
  const hd = (Math.abs(Math.sin(azR)) * size.x + Math.abs(Math.cos(azR)) * size.z) / 2;
  const hh = (size.y / 2) * Math.cos(elR) + hd * Math.sin(elR);
  const t = Math.tan(((cam.fov / 2) * Math.PI) / 180);
  const dist = (Math.max(hh / t, hw / (t * aspect)) + hd) * 1.04 / zoom;
  const dir = new THREE.Vector3(Math.sin(azR) * Math.cos(elR), Math.sin(elR), Math.cos(azR) * Math.cos(elR));
  cam.position.copy(center).addScaledVector(dir, dist);
  cam.lookAt(center);
  cam.updateProjectionMatrix();
  return center;
}

export interface StageOpts {
  interactive?: boolean;
  hotspots?: boolean;
  autoRotate?: boolean;
  zoom?: number;
}

export interface HotspotHandlers {
  onPick: (r: Region) => void;
  active?: Region | null;
  label?: (r: Region) => string;
}

/** A live, interactive 3D stage bound to a DOM container. */
export class Stage {
  renderer: THREE.WebGLRenderer;
  camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  world: World;
  controls?: OrbitControls;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private visible = true;
  private clockStart = performance.now();
  private pausedAt: number | null = null;
  private offset = 0;
  tempo = 1;
  mirrored = false;
  intensity = 1;
  /** External clock in seconds; when set the stage follows it (used by the workout player). */
  clock: (() => number) | null = null;
  private hot: { el: HTMLButtonElement; region: Region }[] = [];
  private hotWrap?: HTMLDivElement;
  private hotHandlers?: HotspotHandlers;
  private target = new THREE.Vector3();
  private framed = false;

  constructor(public container: HTMLElement, look: Look, anim: Anim, public opts: StageOpts = {}) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.VSMShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.className = 'stage-canvas';
    container.appendChild(this.renderer.domElement);
    this.world = new World(this.renderer, look, anim);
    if (opts.interactive) {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enablePan = false;
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.minDistance = 1.2;
      this.controls.maxDistance = 9;
      this.controls.maxPolarAngle = Math.PI * 0.53;
      this.controls.autoRotate = !!opts.autoRotate;
      this.controls.autoRotateSpeed = 0.6;
    }
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.io = new IntersectionObserver((e) => (this.visible = e[0]?.isIntersecting ?? true));
    this.io.observe(container);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  get time() {
    if (this.clock) return this.clock();
    const now = this.pausedAt ?? performance.now();
    return (now - this.clockStart) / 1000 + this.offset;
  }

  setPlaying(p: boolean) {
    if (p && this.pausedAt !== null) {
      this.clockStart += performance.now() - this.pausedAt;
      this.pausedAt = null;
    } else if (!p && this.pausedAt === null) this.pausedAt = performance.now();
  }

  restart() {
    this.clockStart = performance.now();
    this.offset = 0;
    if (this.pausedAt !== null) this.pausedAt = performance.now();
  }

  setLook(look: Look) {
    this.world.setLook(look);
  }

  /** `smooth`: blend the pose and glide the camera, like a cut in a filmed class. */
  setAnim(anim: Anim, reframe = true, smooth = false) {
    this.world.setAnim(anim, smooth ? 650 : 0);
    if (reframe) this.frameView(smooth);
  }

  private glide: { start: number; dur: number; s0: THREE.Spherical; s1: THREE.Spherical; c0: THREE.Vector3; c1: THREE.Vector3 } | null = null;

  frameView(smooth = false) {
    const v = this.world.anim.view ?? { az: 25, el: 8 };
    const p0 = this.camera.position.clone();
    const c0 = this.target.clone();
    const box = this.world.extent();
    this.target.copy(frameCamera(this.camera, box, v.az, v.el ?? 8, (v.dist ?? 1) * (this.opts.zoom ?? 1)));
    if (smooth && this.framed) {
      const s0 = new THREE.Spherical().setFromVector3(p0.clone().sub(c0));
      const s1 = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.target));
      if (s1.theta - s0.theta > Math.PI) s0.theta += Math.PI * 2;
      if (s0.theta - s1.theta > Math.PI) s1.theta += Math.PI * 2;
      this.glide = { start: performance.now(), dur: 1100, s0, s1, c0, c1: this.target.clone() };
      this.camera.position.copy(p0);
      this.camera.lookAt(c0);
    } else this.glide = null;
    if (this.controls) {
      this.controls.target.copy(this.glide ? c0 : this.target);
      this.controls.update();
    }
    this.framed = true;
  }

  private stepGlide() {
    const g = this.glide;
    if (!g) return;
    const k = Math.min(1, (performance.now() - g.start) / g.dur);
    const e = 1 - (1 - k) ** 3;
    const s = new THREE.Spherical(g.s0.radius + (g.s1.radius - g.s0.radius) * e, g.s0.phi + (g.s1.phi - g.s0.phi) * e, g.s0.theta + (g.s1.theta - g.s0.theta) * e);
    const c = g.c0.clone().lerp(g.c1, e);
    this.camera.position.setFromSpherical(s).add(c);
    this.camera.lookAt(c);
    if (this.controls) this.controls.target.copy(c);
    if (k >= 1) this.glide = null;
  }

  resize() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.frameView();
  }

  enableHotspots(h: HotspotHandlers) {
    this.hotHandlers = h;
    if (!this.hotWrap) {
      this.hotWrap = document.createElement('div');
      this.hotWrap.className = 'hotspots';
      this.container.appendChild(this.hotWrap);
      for (const r of REGIONS) {
        const el = document.createElement('button');
        el.className = 'hotspot';
        el.type = 'button';
        el.innerHTML = `<span class="hs-dot"></span><span class="hs-label"></span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.hotHandlers?.onPick(r.id);
        });
        el.addEventListener('pointerenter', () => this.world.setHighlight([r.id]));
        el.addEventListener('pointerleave', () => this.world.setHighlight(this.hotHandlers?.active ? [this.hotHandlers.active] : []));
        el.addEventListener('focus', () => this.world.setHighlight([r.id]));
        el.addEventListener('blur', () => this.world.setHighlight(this.hotHandlers?.active ? [this.hotHandlers.active] : []));
        this.hotWrap.appendChild(el);
        this.hot.push({ el, region: r.id });
      }
    }
    for (const { el, region } of this.hot) {
      const name = h.label ? h.label(region) : REGIONS.find((x) => x.id === region)!.name;
      el.querySelector('.hs-label')!.textContent = name;
      el.setAttribute('aria-label', `Show ${name} exercises`);
      el.classList.toggle('active', h.active === region);
    }
    this.world.setHighlight(h.active ? [h.active] : []);
  }

  private updateHotspots() {
    if (!this.hotWrap) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const camPos = this.camera.position;
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const q = new THREE.Quaternion();
    for (const { el, region } of this.hot) {
      const info = REGIONS.find((x) => x.id === region)!;
      const j = this.world.rig.joints[info.hotspot.joint as keyof typeof this.world.rig.joints];
      p.set(...info.hotspot.p).applyMatrix4(j.matrixWorld);
      j.getWorldQuaternion(q);
      n.set(...info.hotspot.n).applyQuaternion(q);
      const facing = n.dot(camPos.clone().sub(p).normalize());
      const s = p.clone().project(this.camera);
      const x = (s.x * 0.5 + 0.5) * w;
      const y = (-s.y * 0.5 + 0.5) * h;
      el.style.transform = `translate(${x}px, ${y}px)`;
      const vis = facing > -0.05;
      el.classList.toggle('hidden', !vis);
      el.tabIndex = vis ? 0 : -1;
      el.classList.toggle('left', x > w * 0.5);
    }
  }

  private frame() {
    if (!this.visible || document.hidden) return;
    const t = this.time;
    const cyc = this.world.anim.cycle / this.tempo;
    const u = (t / cyc) % 1;
    this.world.pose(u, this.mirrored, t, this.intensity);
    if (!this.framed) this.frameView();
    this.stepGlide();
    this.controls?.update();
    this.renderer.render(this.world.scene, this.camera);
    this.updateHotspots();
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    this.ro.disconnect();
    this.io.disconnect();
    this.controls?.dispose();
    this.world.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.hotWrap?.remove();
  }
}

/** One shared offscreen renderer that paints poster thumbnails of exercises. */
class Painter {
  private renderer?: THREE.WebGLRenderer;
  private world?: World;
  private cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  private queue: { key: string; run: () => void }[] = [];
  private busy = false;
  cache = new Map<string, string>();
  private pending = new Map<string, Promise<string>>();

  paint(key: string, anim: Anim, look: Look, u: number, w = 360, h = 360, highlight: Region[] = [], urgent = true): Promise<string> {
    const hit = this.cache.get(key);
    if (hit) return Promise.resolve(hit);
    const pending = this.pending.get(key);
    if (pending) return pending;
    const promise = new Promise<string>((resolve) => {
      this.queue[urgent ? 'unshift' : 'push']({
        key,
        run: () => {
          try {
            if (!this.renderer) {
              this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
              this.renderer.shadowMap.enabled = true;
              this.renderer.shadowMap.type = THREE.VSMShadowMap;
              this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
              this.renderer.outputColorSpace = THREE.SRGBColorSpace;
              this.world = new World(this.renderer, look, anim);
            }
            const r = this.renderer;
            const world = this.world!;
            r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            r.setSize(w, h, false);
            world.setLook(look);
            world.setAnim(anim);
            world.setHighlight(highlight);
            this.cam.aspect = w / h;
            const v = anim.view ?? { az: 25, el: 8 };
            const box = world.extent();
            frameCamera(this.cam, box, v.az, v.el ?? 8, (v.dist ?? 1) * 1.02);
            world.pose(u, false, 1.2, 0.9);
            r.render(world.scene, this.cam);
            let url = r.domElement.toDataURL('image/webp', 0.86);
            if (!url.startsWith('data:image/webp')) url = r.domElement.toDataURL('image/png');
            this.cache.set(key, url);
            this.pending.delete(key);
            resolve(url);
          } catch {
            this.pending.delete(key);
            resolve('');
          }
        },
      });
      this.pump();
    });
    this.pending.set(key, promise);
    return promise;
  }

  private pump() {
    if (this.busy) return;
    const job = this.queue.shift();
    if (!job) return;
    this.busy = true;
    const go = () => {
      job.run();
      this.busy = false;
      this.pump();
    };
    if ('requestIdleCallback' in window) (window as Window & { requestIdleCallback: (f: () => void, o?: object) => void }).requestIdleCallback(go, { timeout: 120 });
    else setTimeout(go, 16);
  }

  clear() {
    this.cache.clear();
  }
}

export const painter = new Painter();
