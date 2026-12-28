// La Ronde, défaite : six sœurs qui se sont lâché les mains. Elles n'avancent que dans le noir.
import * as THREE from 'three';
import CORPS from '../../modeles/ronde.gz';
import { solActe } from './plan';
import { lire, peau } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export interface Une { groupe: THREE.Group; p: THREE.Vector3; cap: number; /** On la voit. */ vue: number; /** Elle a reculé, ou elle attend. */ repos: number; glisse: number; la: boolean }
export class Ronde {
  readonly groupe = new THREE.Group(); l: Une[] = []; /** Où est le visage de chacune, à elle. */ tetes: THREE.Vector3[] = []; private t = { value: 0 };
  ev: { racle(p: THREE.Vector3): void; prend(u: Une): void; figee(p: THREE.Vector3): void } = { racle() {}, prend() {}, figee() {} };
  constructor() {
    this.groupe.visible = false; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); this.groupe.add(g); this.l.push({ groupe: g, p: V(), cap: 0, vue: 0, repos: 0, glisse: 0, la: false }); this.tetes.push(V(0, 1.62, 0.1)); }
    void lire(CORPS).then((g) => { // on la coupe en six parts, et chaque part devient quelqu'un
      const P = g.attributes.position, C = g.attributes.color, ix = g.index!, ang = (i: number) => Math.atan2(P.getX(i), P.getZ(i)); const h = new Float32Array(360); for (let i = 0; i < P.count; i++) if (P.getY(i) > 1.35) h[Math.floor(((ang(i) + Math.PI) / (2 * Math.PI)) * 359.99)]++; let a0 = 0, m = -1; for (let q = 0; q < 60; q++) { let s = 0; for (let k = 0; k < 6; k++) for (let d = -8; d <= 8; d++) s += h[(q + k * 60 + d + 360) % 360]; if (s > m) { m = s; a0 = q; } }
      const base = (a0 / 180) * Math.PI - Math.PI, part = (i: number) => (Math.round((ang(i) - base) / (Math.PI / 3)) + 12) % 6, l: number[][] = [[], [], [], [], [], []]; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), k = part(a); l[k].push(a, ix.getX(i + 1), ix.getX(i + 2)); } const mat = peau({ vit: this.t });
      l.forEach((t, k) => { const w = base + (k * Math.PI) / 3, map = new Map<number, number>(), p: number[] = [], c: number[] = [], id: number[] = []; let r = 0, nr = 0; for (const i of t) if (P.getY(i) > 1.2) { r += Math.hypot(P.getX(i), P.getZ(i)); nr++; } r /= nr || 1; const cs = Math.cos(-w), sn = Math.sin(-w); for (const i of t) { let j = map.get(i); if (j === undefined) { map.set(i, j = map.size); const x = P.getX(i) - Math.sin(w) * r, z = P.getZ(i) - Math.cos(w) * r; p.push(x * cs + z * sn, P.getY(i), -x * sn + z * cs); c.push(C.getX(i), C.getY(i), C.getZ(i), C.getW(i)); } id.push(j); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); q.setIndex(id); q.computeVertexNormals(); const o = new THREE.Mesh(q, mat); o.castShadow = o.receiveShadow = true; this.l[k].groupe.add(o); });
    });
  }
  get la() { return this.groupe.visible; }
  vider() { this.groupe.visible = false; for (const u of this.l) { u.la = false; u.groupe.visible = false; u.repos = 0; } }
  poser(i: number, p: THREE.Vector3, vers: THREE.Vector3) { const u = this.l[i]; this.groupe.visible = true; u.p.copy(p); u.p.y = solActe(p.x, p.z); u.cap = Math.atan2(vers.x - p.x, vers.z - p.z); u.la = true; u.vue = 0; u.repos = 1 + Math.random() * 3; this.placer(u); }
  placer(u: Une) { u.groupe.visible = u.la; u.groupe.position.copy(u.p); u.groupe.rotation.set(0, u.cap, 0); }
  /** `eclairee` : le faisceau est dessus. `v` : vitesse dans le noir. */
  avancer(dt: number, j: THREE.Vector3, eclairee: (p: THREE.Vector3) => boolean, v: number) {
    this.t.value += dt; for (const u of this.l) { if (!u.la) continue; const x = j.x - u.p.x, z = j.z - u.p.z, d = Math.hypot(x, z) || 1, vue = eclairee(u.p); if (vue) { if (u.vue <= 0) this.ev.figee(u.p); u.vue = Math.min(1.2, u.vue + dt); } else u.vue = Math.max(0, u.vue - dt * 4); u.repos -= dt; if (vue || u.repos > 0) continue;
      let ex = x / d, ez = z / d; for (const w of this.l) { if (w === u || !w.la) continue; const a = u.p.x - w.p.x, b = u.p.z - w.p.z, e = Math.hypot(a, b) || 1; if (e < 1.5) { ex += (a / e) * (1.5 - e); ez += (b / e) * (1.5 - e); } } u.p.x += ex * v * dt; u.p.z += ez * v * dt; u.p.y = solActe(u.p.x, u.p.z); u.cap += tour(Math.atan2(x, z) - u.cap) * Math.min(1, dt * 5); u.glisse += v * dt; if (u.glisse > 0.85) { u.glisse = 0; this.ev.racle(u.p); } this.placer(u); if (d < 1.15) { this.ev.prend(u); return; } }
  }
}
