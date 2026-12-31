// Le Sonneur. Il n'y voit rien. Il frappe sa cloche, et le fer lui raconte qui le touche.
import * as THREE from 'three';
import CORPS from '../../modeles/sonneur.gz';
import type { Chemins } from './chemins';
import { solActe } from './plan';
import { lire, peau } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep;
export type EtatS = 'absent' | 'rode' | 'leve' | 'va' | 'tate' | 'tenu';
export class Sonneur {
  readonly groupe = new THREE.Group(); private corps = new THREE.Group(); etat: EtatS = 'absent'; e = 0; p = V(); cap = 0; points: THREE.Vector3[] = []; private i = 0; /** L'onde : où elle est née, jusqu'où elle est allée. */ readonly onde = { p: V(), r: -1, k: 0 }; vite = 9; private repos = 5; readonly but = V(); private dir = V(); private t = { value: 0 }; private phase = 0; private choc = 9; /** Temps entre deux coups. */ cadence = 8; course = 5.4;
  ev: { chaine(p: THREE.Vector3): void; sonne(p: THREE.Vector3): void; pas(p: THREE.Vector3, court: boolean): void; part(): void; prend(): void; perd(): void } = { chaine() {}, sonne() {}, pas() {}, part() {}, prend() {}, perd() {} };
  constructor() { this.groupe.add(this.corps); this.groupe.visible = false; void lire(CORPS).then((g) => { const o = new THREE.Mesh(g, peau({ vit: this.t })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.corps.add(o); }); }
  get la() { return this.etat !== 'absent'; } get monte() { return this.etat === 'leve'; }
  passer(e: EtatS) { this.etat = e; this.e = 0; this.groupe.visible = e !== 'absent'; }
  vider() { this.passer('absent'); this.onde.r = -1; }
  poser(p: THREE.Vector3, points: THREE.Vector3[]) { this.p.copy(p); this.p.y = solActe(p.x, p.z); this.points = points; this.i = 0; this.passer('rode'); this.repos = 2.5; this.placer(); }
  /** Quelque chose a touché le fer, là. */ entendre(p: THREE.Vector3) { if (!this.la || this.etat === 'tenu') return; this.but.copy(p); if (this.etat !== 'va') { this.passer('va'); this.ev.part(); } }
  /** Sonner tout de suite. */ sonner() { this.passer('leve'); this.ev.chaine(this.p); }
  private placer() { this.groupe.position.copy(this.p); this.groupe.rotation.y = this.cap; }
  avancer(dt: number, j: THREE.Vector3 | null, c: Chemins) {
    this.t.value += dt; const o = this.onde; if (o.r >= 0) { o.r += this.vite * dt; o.k = 1 - lisse(o.r, 18, 32); if (o.r > 32) o.r = -1; } if (!this.la) return; this.e += dt; this.choc += dt; let v = 0;
    const aller = (b: THREE.Vector3, w: number) => { v = w; const ok = c.aller(this.p, b, w, dt, this.dir), a = Math.atan2(this.dir.x, this.dir.z) - this.cap; this.cap += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * (w > 3 ? 7 : 3)); return ok; };
    if (this.etat === 'rode') { this.repos -= dt; const q = this.points[this.i]; if (q && (!aller(q, 1.05) || Math.hypot(q.x - this.p.x, q.z - this.p.z) < 0.7)) this.i = (this.i + 1) % this.points.length; if (this.repos < 0) this.sonner(); }
    else if (this.etat === 'leve') { if (this.e > 1.55 && this.choc > 1.6) { this.choc = 0; o.p.copy(this.p); o.r = 0.2; o.k = 1; this.ev.sonne(this.p); } if (this.e > 3) { this.repos = this.cadence * (0.8 + 0.4 * Math.random()); this.passer('rode'); } }
    else if (this.etat === 'va') { const ok = aller(this.but, this.e < 0.5 ? 0.4 : this.course); if (j && Math.hypot(j.x - this.p.x, j.z - this.p.z) < 1.55 && this.e > 0.5) { this.passer('tenu'); this.ev.prend(); return; } if (!ok || Math.hypot(this.but.x - this.p.x, this.but.z - this.p.z) < 1.0 || this.e > 9) this.passer('tate'); }
    else if (this.etat === 'tate') { this.cap += Math.sin(this.e * 2.2) * dt * 1.6; if (j && Math.hypot(j.x - this.p.x, j.z - this.p.z) < 1.25) { this.passer('tenu'); this.ev.prend(); return; } if (this.e > 3.4) { this.ev.perd(); this.repos = 2.2; this.passer('rode'); } }
    this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 10); const a0 = Math.floor(this.phase); this.phase += v * dt * (v > 3 ? 0.42 : 0.62); if (Math.floor(this.phase) !== a0) this.ev.pas(this.p, v > 3); this.placer();
    // un corps lourd : il tombe d'un pied sur l'autre ; quand il frappe, tout vibre
    const w = this.phase * Math.PI, k = Math.min(1, v), leve = this.etat === 'leve' ? lisse(this.e, 0, 1.3) * (1 - lisse(this.e, 1.5, 1.62)) : 0, vib = Math.exp(-this.choc * 1.6) * 0.03, C = this.corps; C.rotation.set(0.05 * k + (v > 3 ? 0.24 : 0) - 0.2 * leve + 0.16 * lisse(this.e, 1.5, 1.6) * (this.etat === 'leve' ? 1 - lisse(this.e, 1.7, 2.6) : 0), 0.09 * Math.sin(w) * k, 0.085 * Math.sin(w) * k + vib * Math.sin(this.choc * 58)); C.position.set(vib * Math.sin(this.choc * 71), 0.07 * Math.abs(Math.cos(w)) * k + 0.05 * leve, 0); if (this.etat === 'tate') { C.rotation.x += 0.22 + 0.1 * Math.sin(this.e * 3.1); C.rotation.z += 0.12 * Math.sin(this.e * 2.3); }
  }
}
