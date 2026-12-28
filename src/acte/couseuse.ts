// La Couseuse. Elle ne voit rien, elle n'entend rien : elle a des fils partout, et des mains au bout de chacun. On touche un fil, elle vient.
import * as THREE from 'three';
import CORPS from '../../modeles/couseuse.gz';
import { part, plier, pointer } from './membres';
import { solActe } from './plan';
import { lire, peau, tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Épaule, coude, poignet de chaque bras, au repos. Les neuf premiers portent, le dixième coud, le onzième cherche. */
const BRAS: [number, number, number][][] = [[[0.19, 1.076, 0.192], [0.556, 1.578, 0.562], [0.901, 0.205, 0.95]], [[0.233, 1.047, 0.137], [0.703, 1.695, 0.413], [1.045, 0.205, 0.652]], [[0.263, 1.053, -0.06], [0.785, 1.7, -0.179], [1.185, 0.205, -0.268]], [[0.164, 1.06, -0.214], [0.464, 1.691, -0.607], [0.76, 0.205, -0.937]], [[0.006, 1.068, -0.27], [0.019, 1.681, -0.796], [0.03, 0.205, -1.21]], [[-0.179, 1.051, -0.202], [-0.526, 1.659, -0.592], [-0.842, 0.205, -0.928]], [[-0.264, 1.05, -0.055], [-0.768, 1.615, -0.159], [-1.158, 0.205, -0.246]], [[-0.228, 1.083, 0.145], [-0.657, 1.64, 0.417], [-1.107, 0.205, 0.655]], [[-0.197, 1.041, 0.184], [-0.574, 1.755, 0.535], [-0.946, 0.205, 0.813]], [[0.13, 1.27, 0.12], [0.3, 1.76, 0.22], [0.16, 2.16, 0.52]], [[-0.2, 1.16, 0.22], [-0.46, 1.44, 0.55], [-0.3, 1.16, 0.98]]];
const E = 1.5, CORPS0 = V(0, 1.04, 0), MARCHE = 9;
export type EtatC = 'absent' | /** Elle coud. */ 'coud' | /** Un fil a bougé. */ 'va' | /** Elle cherche, des mains. */ 'palpe' | 'rentre' | 'prend' | /** Elle ne passe pas par là. Ses bras, si. */ 'coince' | 'tenue';
interface Patte { pied: THREE.Vector3; de: THREE.Vector3; vers: THREE.Vector3; k: number }
export class Couseuse {
  readonly groupe = new THREE.Group(); p = V(); cap = 0; etat: EtatC = 'absent'; e = 0; /** Hauteur du corps, en plus. */ monte = 0; /** Au plafond, à cette hauteur. */ haut: number | null = null; /** Son pas, quand rien ne presse. */ pas0 = 1.3; /** Là où ça a vibré. */ but = V(); /** Là où elle coud. */ nid = V(); /** Ce que ses mains du devant cherchent. */ mains: (THREE.Vector3 | null)[] = [null, null, null, null]; private v = 0; private pencher = 0; private pattes: Patte[] = BRAS.map(() => ({ pied: V(), de: V(), vers: V(), k: 1 })); private os: THREE.Bone[] = []; private t = 0; private t_ = { value: 0 }; private L = BRAS.map((l) => l.map((q) => V(...q))); private vite = V(); private roulis = 0;
  ev: { pas(p: THREE.Vector3): void; cri(p: THREE.Vector3): void; palpe(p: THREE.Vector3): void; prend(): void; arrive(p: THREE.Vector3): void } = { pas() {}, cri() {}, palpe() {}, prend() {}, arrive() {} };
  constructor() {
    this.groupe.scale.setScalar(E); this.groupe.visible = false; for (let i = 0; i < 23; i++) { const b = new THREE.Bone(); if (i) { const [S, C] = this.L[(i - 1) >> 1]; b.position.copy(i % 2 ? S : C); } else b.position.copy(CORPS0); this.os.push(b); }
    const g = new THREE.Group(); g.add(...this.os); g.updateMatrixWorld(true); const sk = new THREE.Skeleton(this.os);
    void lire(CORPS).then((q) => { const l = q.userData.os as Uint8Array, o = tenir(q, peau({ vit: this.t_ }), this.os, (i, p) => { const k = l[i]; if (!k) return [0, 0, 0]; const m = (k - 1) >> 1, [S, C] = this.L[m], haut = k % 2 === 1, dc = p.distanceTo(C), ds = p.distanceTo(S); if (dc < 0.12) return [haut ? k : k - 1, haut ? k + 1 : k, haut ? 0.5 * (1 - dc / 0.12) : 1 - 0.5 * (1 - dc / 0.12)]; if (haut && ds < 0.16) return [k, 0, 0.75 * (1 - ds / 0.16)]; return [k, 0, 0]; }); o.bind(sk, new THREE.Matrix4()); this.groupe.add(...this.os, o); });
  }
  get la() { return this.etat !== 'absent'; } get cherche() { return this.etat === 'va' || this.etat === 'palpe'; }
  passer(e: EtatC) { this.etat = e; this.e = 0; this.groupe.visible = e !== 'absent'; }
  vider() { this.haut = null; this.pas0 = 1.3; this.passer('absent'); this.mains.fill(null); this.monte = 0; }
  /** Le centre de sa gueule. */ gueule(v = V()) { return this.groupe.localToWorld(v.copy(CORPS0).add(V(0, -0.02, 0.36)).applyMatrix4(M.copy(this.os[0].matrix).multiply(M2.makeTranslation(-CORPS0.x, -CORPS0.y, -CORPS0.z)))); }
  private repos(i: number, v = V()) { const W = this.L[i][2], c = Math.cos(this.cap), s = Math.sin(this.cap), x = W.x * E * 1.12 * (this.haut === null ? 1 : -1), z = W.z * E * 1.12; v.set(this.p.x + x * c + z * s, 0, this.p.z - x * s + z * c); v.y = this.sol(v.x, v.z); return v; }
  private sol(x: number, z: number) { return this.haut ?? solActe(x, z); }
  poser(p: THREE.Vector3, vers: THREE.Vector3, e: EtatC = 'coud', haut: number | null = null) { this.haut = haut; this.p.copy(p); this.p.y = this.sol(p.x, p.z); this.cap = Math.atan2(vers.x - p.x, vers.z - p.z); this.v = 0; this.pattes.forEach((q, i) => { this.repos(i, q.pied); q.k = 1; }); this.passer(e); this.figer(); }
  /** Un fil a tremblé, là. */ sentir(p: THREE.Vector3) { if (this.etat === 'absent' || this.etat === 'prend' || this.etat === 'coince' || this.etat === 'tenue') return; const deja = this.etat === 'va'; this.but.copy(p); this.passer('va'); if (!deja) this.ev.cri(this.p); }
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) { if (!this.la) return -1; const c = this.p.clone().setY(this.p.y + 1.04 * E).sub(o), l = c.dot(d); return l > 0 && l < max + 0.6 && c.lengthSq() - l * l < 0.4 ? l : -1; }
  /** `j` : où il est ; `fait` : à quel point il se fait sentir, en mètres. */
  avancer(dt: number, j: THREE.Vector3, fait: number, libre: (p: THREE.Vector3) => boolean) {
    if (!this.la) return; this.t += dt; this.t_.value += dt; this.e += dt; const D = Math.hypot(j.x - this.p.x, j.z - this.p.z); let v = 0, vers = this.cap;
    if (this.etat === 'coud') { const a = this.t * 1.7; this.mains[3] = this.monde(9, V(0.16 + 0.22 * Math.sin(a), 1.95 + 0.25 * Math.cos(a), 0.7 + 0.12 * Math.sin(a * 2))); } else if (this.etat !== 'tenue' && this.etat !== 'prend') this.mains[3] = null;
    if (this.etat === 'va' || this.etat === 'rentre') { const b = this.etat === 'va' ? this.but : this.nid, x = b.x - this.p.x, z = b.z - this.p.z, d = Math.hypot(x, z); vers = Math.atan2(x, z); v = this.etat === 'va' ? (this.e < 0.35 ? 0 : Math.min(5.6, 1.6 + d * 1.8)) : this.pas0; if (d < (this.etat === 'va' ? 1.35 : 0.3)) { if (this.etat === 'va') { this.passer('palpe'); this.ev.arrive(this.p); } else this.passer('coud'); v = 0; } }
    if (this.etat === 'palpe') { const s = this.e; vers = this.cap + 0.9 * Math.sin(s * 1.5) * dt; for (const [k, i] of [[0, 0], [1, 8], [2, 10]] as const) { const a = s * (3.1 + k) + k * 2.1, r = 1.5 + 0.5 * Math.sin(s * 1.3 + k), w = this.cap + (k === 0 ? 0.6 : k === 1 ? -0.6 : 0) + 0.5 * Math.sin(a * 0.7), q = V(this.p.x + Math.sin(w) * r, 0, this.p.z + Math.cos(w) * r); q.y = solActe(q.x, q.z) + 0.12 + 0.35 * Math.abs(Math.sin(a)); this.mains[k] = q; void i; if (Math.floor(a / Math.PI) !== Math.floor((a - dt * (3.1 + k)) / Math.PI)) this.ev.palpe(q); } if (s > 4.2) { this.mains.fill(null); this.passer('rentre'); } } else if (this.etat !== 'coince' && this.etat !== 'tenue' && this.etat !== 'prend') { this.mains[0] = this.mains[1] = this.mains[2] = null; }
    if ((this.etat === 'palpe' && D < 2.1 + fait * 0.5) || (this.etat === 'va' && D < 1.7 + fait * 0.3) || ((this.etat === 'coud' || this.etat === 'rentre') && D < 1.4 + fait * 0.5)) { this.passer('prend'); this.ev.prend(); return; }
    if (this.etat === 'coince' || this.etat === 'tenue' || this.etat === 'prend') v = this.v * 0.9;
    this.v += (v - this.v) * Math.min(1, dt * 5); const w = tour(vers - this.cap); if (v > 0.05 || this.etat === 'palpe') this.cap += w * Math.min(1, dt * (this.etat === 'va' ? 5 : 2.2)); this.vite.set(Math.sin(vers), 0, Math.cos(vers)); if (this.v > 0.02 && this.etat !== 'prend' && this.etat !== 'tenue' && this.etat !== 'coince') { const q = this.p.clone().addScaledVector(this.vite, this.v * dt * Math.max(0.25, Math.cos(w))); if (libre(q)) this.p.copy(q); } this.p.y += (this.sol(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 6);
    this.pencher += (Math.min(0.22, this.v * 0.05) + (this.etat === 'palpe' ? 0.3 : this.etat === 'coud' ? -0.18 : 0) - this.pencher) * Math.min(1, dt * 4); this.marcher(dt); this.figer();
  }
  /** Ses pattes : chacune reste où elle est posée, tant qu'elle peut. */
  marcher(dt: number) {
    const n = this.pattes.filter((q) => q.k < 1).length; let libres = Math.max(0, (this.v > 2 ? 5 : 3) - n); const pas = 0.3 * E + 0.05 * this.v, q0 = V(); const ordre = this.pattes.slice(0, MARCHE).map((q, i) => ({ q, i, d: Math.hypot(q.pied.x - this.repos(i, q0).x, q.pied.z - q0.z) })).filter((o) => o.q.k >= 1 && o.d > pas).sort((x, y) => y.d - x.d);
    for (const o of ordre) { if (!libres) break; const vois = [this.pattes[(o.i + 1) % MARCHE], this.pattes[(o.i + MARCHE - 1) % MARCHE]]; if (o.d < pas * 2.2 && vois.some((v) => v.k < 0.6)) continue; libres--; o.q.k = 0; o.q.de.copy(o.q.pied); this.repos(o.i, o.q.vers).addScaledVector(this.vite, Math.min(0.75, this.v * 0.17)); o.q.vers.y = this.sol(o.q.vers.x, o.q.vers.z); }
    for (const q of this.pattes) if (q.k < 1) { q.k = Math.min(1, q.k + dt * (3.4 + this.v * 1.3)); q.pied.lerpVectors(q.de, q.vers, lisse(q.k, 0, 1)); q.pied.y += Math.sin(q.k * Math.PI) * (this.haut === null ? 0.42 : -0.42); if (q.k === 1) this.ev.pas(q.pied); }
  }
  /** Un point de son corps, dans le monde. */ private monde(_i: number, v: THREE.Vector3) { this.groupe.updateMatrixWorld(true); return this.groupe.localToWorld(v); }
  /** Pose tout le monde : le corps, puis chaque bras vers son point. */
  figer() {
    const g = this.groupe, B = this.os[0], t = this.t, h = 0.045 * Math.sin(t * 1.3) + this.monte; g.position.copy(this.p); g.rotation.set(0, this.cap, this.haut === null ? 0 : Math.PI, 'YXZ'); g.updateMatrixWorld(true); this.roulis += (0.06 * Math.sin(t * 0.8) + 0.03 * Math.sin(t * 9) * Math.min(1, this.v) - this.roulis) * 0.2; B.position.set(CORPS0.x, CORPS0.y + h, CORPS0.z + 0.05 * Math.min(1, this.v)); B.rotation.set(this.pencher + 0.03 * Math.sin(t * 1.9), 0.05 * Math.sin(t * 0.61), this.roulis); B.updateMatrix(); M.copy(B.matrix).multiply(M2.makeTranslation(-CORPS0.x, -CORPS0.y, -CORPS0.z));
    this.L.forEach(([S, C, W], i) => {
      const s = S.clone().applyMatrix4(M), but = i === 0 ? this.mains[0] : i === 8 ? this.mains[1] : i === 10 ? this.mains[2] : i === 9 ? this.mains[3] : null, l1 = C.distanceTo(S), l2 = W.distanceTo(C); let w: THREE.Vector3; if (but) w = g.worldToLocal(but.clone()); else if (i < MARCHE) { w = g.worldToLocal(this.pattes[i].pied.clone()); w.y += 0.205; } else { w = W.clone().applyMatrix4(M); w.x += 0.05 * Math.sin(t * 1.1 + i); w.y += 0.06 * Math.sin(t * 1.7 + i * 2); w.z += 0.05 * Math.sin(t * 1.4 + i); }
      const dehors = V(W.x - S.x, i < MARCHE ? 1.5 : 0.5, W.z - S.z), c = plier(s, w, l1, l2, dehors), a = this.os[1 + 2 * i], b = this.os[2 + 2 * i]; a.position.copy(s); pointer(a, C.clone().sub(S), c.clone().sub(s), B.quaternion); b.position.copy(c); pointer(b, W.clone().sub(C), w.clone().sub(c), a.quaternion);
    });
  }
  /** Portée par une scène : elle est là, tournée par là, et ses mains vont où l'on dit. */
  tenir(p: THREE.Vector3, vers: THREE.Vector3, dt: number, mains: (THREE.Vector3 | null)[], penche = 0, monte = 0) { this.t += dt; this.t_.value += dt; const l = this.p.distanceTo(p), loin = l > 2; this.v = loin ? 0 : l / Math.max(dt, 0.001); if (l > 0.001) this.vite.copy(p).sub(this.p).setY(0).normalize(); this.p.copy(p); this.cap = Math.atan2(vers.x - p.x, vers.z - p.z); this.monte = monte; this.pencher = penche; if (loin) this.pattes.forEach((q, i) => { this.repos(i, q.pied); q.k = 1; }); this.mains = mains; this.marcher(dt); this.figer(); void part; }
}
const M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
