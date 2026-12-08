import * as THREE from 'three';
import { World, frameCamera, type Look } from './figure/stage';
import { EXERCISES } from './data/exercises';

const params = new URLSearchParams(location.search);
const only = params.get('ids')?.split(',');
const phases = (params.get('phases') ?? '0,0.25,0.5').split(',').map(Number);
const avatar = (params.get('avatar') ?? 'clay') as Look['avatar'];
const az = params.get('az');
document.body.style.setProperty('--cols', params.get('cols') ?? '4');
const look: Look = { avatar, tone: '', accent: '#ff5b3a', accent2: '#ffb199', mat: '#3d5a80', ink: '#111', shadow: 0.25 };
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const W = Number(params.get("w") ?? 260), H = W;
renderer.setSize(W, H, false);
const list = EXERCISES.filter((e) => !only || only.includes(e.id));
const world = new World(renderer, look, list[0].anim);
const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
const g = document.getElementById('g')!;
for (const ex of list) {
  const card = document.createElement('div');
  card.className = 'c';
  card.innerHTML = `<b>${ex.id}</b><div class="row"></div>`;
  g.appendChild(card);
  world.setAnim(ex.anim);
  world.setHighlight(ex.primary, ex.secondary);
  const box = world.extent();
  const v = ex.anim.view ?? { az: 25, el: 8 };
  frameCamera(cam, box, az ? Number(az) : v.az, v.el ?? 8, v.dist ?? 1);
  for (const u of phases) {
    for (const mir of [false]) {
      world.pose(u, mir, 1.2);
      renderer.render(world.scene, cam);
      const img = new Image();
      img.src = renderer.domElement.toDataURL('image/png');
      card.querySelector('.row')!.appendChild(img);
    }
  }
}
document.title = 'done';
