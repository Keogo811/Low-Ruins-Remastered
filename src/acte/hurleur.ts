// Le Hurleur. Il a crié si fort que sa poitrine s'est ouverte. Il ne voit presque rien : il aspire, et puis il crie.
import * as THREE from 'three';
import CRIEUR from '../../modeles/crieur.gz';
import { flotte } from './allures';
import type { Chemins } from './chemins';
import { Marbre, type A3 } from './marbre';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, mel = THREE.MathUtils.lerp, borne = THREE.MathUtils.clamp;
type Ligne = [string, string | null, number, number, number, number];
const cote = (s: number, c: string): Ligne[] => [['e' + c, 'torse', s * 0.36, 2.47, -0.12, 0.13], ['c' + c, 'e' + c, s * 0.92, 2.4 + 0.05 * s, -0.6, 0.1], ['m' + c, 'c' + c, s * (1.08 + 0.03 * s), 0.215, 0.52 - 0.14 * s, 0.08], ['h' + c, 'bassin', s * 0.105, 1.27, -0.08, 0.1], ['g' + c, 'h' + c, s * 0.235, 0.735, 0.235, 0.08], ['p' + c, 'g' + c, s * 0.2, 0.118, -0.1 - 0.1 * s, 0.05], ['cote' + c, 'torse', s * 0.33, 2.03, 0.14, 0]];
const g = cote(1, 'g'), d = cote(-1, 'd');
const TABLE: Ligne[] = [['bassin', null, 0, 1.3, -0.1, 0], ['torse', 'bassin', 0, 1.46, -0.14, 0.2], ['cou', 'torse', 0, 2.58, -0.13, 0.12], ['cou2', 'cou', 0.04, 2.93, 0.06, 0.1], ['tete', 'cou2', 0.13, 2.82, 0.36, 0.07], d[0], d[1], d[2], g[0], g[1], g[2], d[3], d[4], d[5], g[3], g[4], g[5], d[6], g[6], ['tripes', 'bassin', 0, 1.56, 0.1, 0.18]];
const ORDRE = ['bassin', 'torse', 'cou', 'cou2', 'tete', 'ed', 'cd', 'md', 'eg', 'cg', 'mg', 'hd', 'gd', 'pd', 'hg', 'gg', 'pg', 'coted', 'coteg', 'tripes'];
const PAR = new Map(TABLE.map((t) => [t[0], t] as const));
export type EtatH = 'absent' | 'pose' | 'marche' | 'inspire' | 'crie' | 'touche' | 'court';
export const INSPIRE = 2.5, CRIE = 1.5;
export class Hurleur extends Marbre {
  etat: EtatH = 'absent'; e = 0; but: THREE.Vector3 | null = null; /** Vitesse voulue. */ allure = 1.1; v = 0; /** Ses côtes : -1 fermées, 1 ouvertes. */ ouvert = 0; pv = 0; /** Penché pour passer dessous. */ bas = 0; private tic = 1; private ticA = 0; /** Ce qu'une scène ajoute à la pose, os par os. */ plus: Partial<Record<string, A3>> | null = null; /** Une scène tient ses côtes. */ cotes: number | null = null; /** Où il regarde, avec son masque. */ vers: THREE.Vector3 | null = null;
  private dir_ = V(); surPas: (main: boolean) => void = () => {}; surEtat: (e: EtatH) => void = () => {}; craque: () => void = () => {};
  constructor() { super(CRIEUR, ORDRE.map((n) => PAR.get(n)!), 'bassin', 1, { e: 2.2 }); }
  passer(e: EtatH) { this.etat = e; this.e = 0; this.la = this.groupe.visible = e !== 'absent'; this.surEtat(e); }
  placer(p: THREE.Vector3, vers: THREE.Vector3, e: EtatH = 'pose') { this.poser(p, vers); this.v = 0; this.but = null; this.passer(e); this.ancrer(); this.pose(1 / 60, 1); }
  /** Dans une scène : là, tourné par là, à cet instant de cet état. */ tenirH(p: THREE.Vector3, cap: number, dt: number, etat: EtatH, e: number, cotes: number | null = null, plus: Hurleur['plus'] = null, k = 1) { this.p.copy(p); this.cap = cap; this.la = this.groupe.visible = true; this.etat = etat; this.e = e; this.cotes = cotes; this.plus = plus; this.pose(dt, k); }
  vider() { super.vider(); this.cotes = this.plus = this.rampe = this.long = null; this.mains = [null, null]; this.libre = false; this.tremble = 0; this.avant.x = 1e9; this.etat = 'absent'; this.but = null; }
  get agit() { return this.etat === 'inspire' || this.etat === 'crie' || this.etat === 'touche'; }
  /** Le trou, dans le monde. */ gueule(v = V()) { return this.os.torse.localToWorld(v.set(0, 0.56, 0.3)); }
  avancer(dt: number, chemins: Chemins | null) {
    if (!this.la) return; this.e += dt; let v = 0; if (this.etat === 'inspire' && this.e > INSPIRE) this.passer('crie'); else if (this.etat === 'crie' && this.e > CRIE) this.passer('marche'); else if (this.etat === 'touche' && this.e > 2.6) this.passer('marche');
    if ((this.etat === 'marche' || this.etat === 'court') && this.but) { const l = Math.hypot(this.but.x - this.p.x, this.but.z - this.p.z); let dir: THREE.Vector3 | null = null; if (chemins && l > 1.2) { const q = this.dir_; if (chemins.aller(this.p, this.but, 0, dt, q)) dir = q; } const a = dir ?? V(this.but.x - this.p.x, 0, this.but.z - this.p.z).normalize(); if (l > 0.3) { v = this.allure; this.tourner(Math.atan2(a.x, a.z), dt * (this.etat === 'court' ? 5 : 2.6)); const c = this.cap; this.p.x += Math.sin(c) * this.v * dt; this.p.z += Math.cos(c) * this.v * dt; } }
    this.v += (v - this.v) * Math.min(1, dt * 3); this.pose(dt, Math.min(1, dt * (this.etat === 'crie' || this.etat === 'touche' ? 16 : 7)));
  }
  // ---------------------------------------------------------------- sa marche : quatre appuis, et rien qui glisse
  /** Mains et pieds : où c'est posé, d'où ça part, où ça va. */ private appuis = [0, 1, 2, 3].map((i) => ({ main: i < 2, z: i % 2 ? 1 : -1, p: V(), a: V(), b: V(), t: -1, T: 0.5, h: 0 })); private avant = V(1e9); private vit = V(); private creux = 0; private creuxV = 0; private roule = 0; private r_ = 0;
  /** À quatre pattes : 0 debout, 1 au sol. Rien : selon ce qu'il fait. */ rampe: number | null = null; /** Une scène tient ses mains, la droite puis la gauche. */ mains: [THREE.Vector3 | null, THREE.Vector3 | null] = [null, null]; /** Une scène le soulève ou l'abat : plus d'appuis. */ libre = false; /** Son cou s'allonge : où est le masque, et de combien on y croit. */ long: { p: THREE.Vector3; k: number; r?: number } | null = null; tremble = 0;
  private repos_(q: (typeof this.appuis)[number], v = V()) { const R = this.r_, c = Math.cos(this.cap), s = Math.sin(this.cap), x = q.z * (q.main ? mel(1.08, 1.32, R) : mel(0.24, 0.5, R)), z = q.main ? mel(0.55, 1.15, R) : mel(-0.12, -0.72, R); return v.set(this.p.x + c * x + s * z, this.p.y + (q.main ? 0.215 : 0.118), this.p.z - s * x + c * z); }
  /** Il vient d'apparaître là : tout est posé. */ ancrer() { this.avant.copy(this.p); this.vit.set(0, 0, 0); for (const q of this.appuis) { this.repos_(q, q.p); q.t = -1; q.h = 0; } }
  private marcher(dt: number) {
    if (dt <= 0) return; if (this.avant.distanceToSquared(this.p) > 2.2) this.ancrer(); this.vit.lerp(this.p.clone().sub(this.avant).divideScalar(dt), Math.min(1, dt * 9)); this.avant.copy(this.p); const v = Math.min(7, this.vit.length()), A = this.appuis, o = V(); let mainLevee = A[0].t >= 0 || A[1].t >= 0, piedLeve = A[2].t >= 0 || A[3].t >= 0;
    // qui est le plus en retard part le premier ; jamais les deux mains, jamais les deux pieds
    const seuil = 0.16 + 0.2 * Math.min(v, 3), T = borne(0.66 - 0.12 * v, 0.2, 0.66); [...A].map((q) => ({ q, d: q.p.distanceTo(this.repos_(q, o)) })).sort((x, y) => y.d - x.d).forEach(({ q, d }) => { if (q.t >= 0 || d < (q.main ? seuil : seuil * 0.8) || (q.main ? mainLevee : piedLeve)) return; if (v < 2.2 && mainLevee && !q.main && A[q.z > 0 ? 1 : 0].t >= 0) return; q.t = 0; q.T = T * (q.main ? 1 : 0.8); q.a.copy(q.p); if (q.main) mainLevee = true; else piedLeve = true; });
    for (const q of A) { if (q.t < 0) { q.h = 0; continue; } q.t += dt / q.T; this.repos_(q, q.b).addScaledVector(this.vit, q.T * 0.55); const k = borne(q.t, 0, 1); if (k >= 1) { q.p.copy(q.b); q.t = -1; q.h = 0; this.creuxV -= q.main ? 0.5 + 0.12 * v : 0.2; if (q.main) this.roule += q.z * 0.05; this.surPas(q.main); continue; }
      // elle part vite, elle flotte, elle cherche, et elle tombe
      const w = lisse(k, 0, v > 2 ? 0.95 : 0.78), h = (q.main ? 0.34 : 0.16) * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.62)), 0.8); q.p.lerpVectors(q.a, q.b, w); q.p.y = q.b.y + h; if (q.main && v < 2) { q.p.x += 0.035 * Math.sin(k * 21 + q.z) * (1 - k); q.p.z += 0.03 * Math.sin(k * 17) * (1 - k); } q.h = h; }
    this.creuxV += (-this.creux * 130 - this.creuxV * 13) * dt; this.creux = borne(this.creux + this.creuxV * dt, -0.16, 0.1); this.roule *= 1 - Math.min(1, dt * 4);
  }
  /** Deux os vont chercher un point. */
  private membre(n: [string, string, string], but: THREE.Vector3, pli: THREE.Vector3, plat = 0) {
    const [b, a, m] = n.map((x) => this.os[x]), A = a.position.length(), B = m.position.length(), P = b.getWorldPosition(V()), d = but.clone().sub(P), D = borne(d.length(), Math.abs(A - B) + 0.04, A + B - 0.01); d.normalize(); const x = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - x * x)), N = pli.clone().addScaledVector(d, -pli.dot(d)).normalize(), E = d.clone().multiplyScalar(x).addScaledVector(N, h), F = d.clone().multiplyScalar(D).sub(E).normalize(); E.normalize();
    const W = new THREE.Quaternion(), vise = (o: THREE.Bone, r: THREE.Vector3, v: THREE.Vector3) => { o.parent!.getWorldQuaternion(W); const q = new THREE.Quaternion().setFromUnitVectors(r.clone().normalize().applyQuaternion(W), v); o.quaternion.copy(W.clone().invert().multiply(q).multiply(W)); o.updateMatrixWorld(true); }; vise(b, a.position, E); vise(a, m.position, F); m.parent!.getWorldQuaternion(W); m.quaternion.copy(W.invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(plat, this.cap, 0, 'YXZ')))); m.updateMatrixWorld(true);
  }
  pose(dt: number, k: number) {
    const t = (this.av += dt), E = this.etat, e = this.e, co = E === 'court' ? 1 : 0; if ((this.tic -= dt) < 0) { this.tic = 0.35 + Math.random() * 1.9; this.ticA = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 1.5; if (this.ticA) this.craque(); }
    const I = E === 'inspire' ? lisse(e, 0, 1.1) : 0, C = E === 'crie' ? lisse(e, 0, 0.12) * (1 - lisse(e, CRIE - 0.35, CRIE)) : 0, X = E === 'touche' ? lisse(e, 0, 0.15) * (1 - lisse(e, 1.9, 2.6)) : 0, tr = (f: number, a: number) => Math.sin(t * f) * a * (C + 0.35 * I + X * 0.5 + this.tremble);
    // debout pour crier, au sol pour courir
    const R0 = this.rampe ?? (co ? 1 : E === 'marche' ? 0.42 + 0.12 * flotte(t * 0.3, 6) : 0); this.r_ += (R0 * (1 - Math.max(I, C)) - this.r_) * Math.min(1, k >= 1 ? 1 : dt * (I ? 2.6 : 3.2)); const R = this.r_; if (!this.libre) this.marcher(k >= 1 && dt <= 1 / 50 && this.avant.x > 1e8 ? 0 : dt); if (this.avant.x > 1e8) this.ancrer();
    const A = this.appuis, lat = (A[0].h - A[1].h) * 0.75 + this.roule, tors = (A[1].t >= 0 ? A[1].t : 0) - (A[0].t >= 0 ? A[0].t : 0), v = Math.min(1, this.vit.length() / 2), l: Partial<Record<string, A3>> = {};
    l.bassin = [0.05 + 0.72 * R + 0.5 * this.bas, 0.1 * tors * v, -0.16 * lat + 0.02 * flotte(t * 0.7, 1)];
    l.torse = [0.08 + 0.3 * R - 0.26 * I + 0.2 * C - 0.42 * X + 0.5 * this.bas + 0.02 * Math.sin(t * 1.9) - 0.5 * this.creux, 0.16 * tors * v + 0.3 * X * Math.sin(t * 7), -0.22 * lat + 0.05 * flotte(t * 0.5, 2) + tr(39, 0.03)];
    l.cou = [-0.05 - 0.62 * R - 0.55 * I - 1.1 * C - 0.5 * X - 0.7 * this.bas + 0.6 * this.creux, 0.16 * flotte(t * 0.45, 3) + tr(31, 0.12), 0.35 * lat + this.ticA * 0.3 * (1 - C) + tr(43, 0.1)]; l.cou2 = [0.1 - 0.3 * R - 0.35 * I - 0.5 * C, 0.25 * flotte(t * 0.6, 4), this.ticA * 0.35 * (1 - C)]; l.tete = [0.1 - 0.15 * R - 0.3 * C - 0.1 * I, 0.25 * flotte(t * 0.8, 5) + tr(37, 0.3), this.ticA * (1 - C) + tr(29, 0.3)];
    const but = C > 0 ? 1.25 * C : I > 0 ? -0.5 * I : X > 0 ? -0.2 : co ? 0.7 + 0.3 * Math.sin(t * 9) : 0.16 + 0.12 * Math.sin(t * 1.9); this.ouvert += ((this.cotes ?? but) - this.ouvert) * Math.min(1, dt * (C ? 30 : 6)); l.coted = [0, -0.62 * this.ouvert + tr(51, 0.05), 0]; l.coteg = [0, 0.62 * this.ouvert + tr(47, 0.05), 0]; l.tripes = [-0.9 * R + 0.5 * this.creux + 0.12 * Math.sin(t * 3.1) * v + 0.05 * Math.sin(t * 1.3) + 0.25 * I - 0.3 * C, 0, 0.5 * lat + 0.06 * Math.sin(t * 2.3)];
    if (this.libre) { l.ed = [0.1, 0, 0.1]; l.eg = [0.1, 0, -0.1]; l.hd = [-0.2]; l.hg = [0.1]; l.gd = [0.4]; l.gg = [0.5]; }
    if (this.plus) for (const [n, q] of Object.entries(this.plus)) { const o = l[n] ?? [0, 0, 0]; l[n] = [o[0] + q![0], (o[1] ?? 0) + (q![1] ?? 0), (o[2] ?? 0) + (q![2] ?? 0)]; }
    this.mettre(l, this.libre ? 0 : -0.5 * R + this.creux - 0.35 * this.bas + 0.02 * Math.sin(t * 1.9) + 0.05 * I + 0.07 * C, k); this.rendre();
    const c = this.cap, loc = (x: number, y: number, z: number) => V(Math.cos(c) * x + Math.sin(c) * z, y, -Math.sin(c) * x + Math.cos(c) * z); if (!this.libre) for (const q of A) { const u = q.z < 0 ? 'd' : 'g'; if (q.main) { const w = this.mains[q.z < 0 ? 0 : 1]; this.membre(['e' + u, 'c' + u, 'm' + u], w ?? (C > 0.5 ? q.p.clone().add(loc(q.z * 0.1, 0, 0)) : q.p), loc(q.z * 0.55, 1.1, -0.9), w ? -1.1 : 1.1 * q.h); } else this.membre(['h' + u, 'g' + u, 'p' + u], q.p, loc(q.z * (0.3 + 0.9 * R), 0.3 + 0.5 * R, 1), 1.5 * q.h); }
    else for (const [i, u] of [[0, 'd'], [1, 'g']] as const) { const w = this.mains[i]; if (w) this.membre(['e' + u, 'c' + u, 'm' + u], w, loc((i ? 1 : -1) * 0.55, 1.1, -0.9), -1.1); }
    const L = this.long; if (L && L.k > 0) this.etirer(L.p, L.k, L.r ?? 0); else { this.os.cou2.position.copy(this.r0('cou2')); this.os.tete.position.copy(this.r0('tete')); this.groupe.updateMatrixWorld(true); } if (this.vers && !C) this.viser_(this.vers, (L ? 1 : 0.75 * (1 - I))); if (L) { this.os.tete.rotateZ((L.r ?? 0) * L.k); this.os.tete.rotateX(-0.55 * L.k); this.os.tete.updateMatrixWorld(true); }
  }
  private repos0 = new Map<string, THREE.Vector3>(); private r0(n: string) { let v = this.repos0.get(n); if (!v) this.repos0.set(n, (v = this.os[n].position.clone())); return v; }
  /** Le cou s'allonge jusque-là, en passant par en haut. */
  private etirer(p: THREE.Vector3, k: number, _r: number) { const { cou, cou2, tete } = this.os, a = this.r0('cou2'), b = this.r0('tete'); cou2.position.copy(a); tete.position.copy(b); cou.updateMatrixWorld(true); const C = cou.getWorldPosition(V()), T = tete.getWorldPosition(V()).lerp(p, k), m = C.clone().lerp(T, 0.5); m.y = Math.max(C.y, T.y) + 0.1 * k; const M = cou2.getWorldPosition(V()).lerp(m, k); cou2.position.copy(cou.worldToLocal(M)); cou2.updateMatrixWorld(true); tete.position.copy(cou2.worldToLocal(T)); tete.updateMatrixWorld(true); }
  /** Le masque se tourne vers quelqu'un. */ private viser_(p: THREE.Vector3, k: number) { const T = this.os.tete, o = T.getWorldPosition(V()), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, o, V(0, 1, 0))), w = T.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q); T.quaternion.slerp(w, k); T.updateMatrixWorld(true); }
  /** Une balle. Dans la gorge ouverte, elle compte. Rend la distance et l'endroit : 1 la gueule, 0 le reste. */
  viser(o: THREE.Vector3, r: THREE.Vector3, max: number): [number, number] { if (!this.la) return [-1, 0]; const [m, n] = this.toucheA(o, r, max, [['torse', 0.34, 0.6, 0.2], ['torse', 0.34, 0.95, 0.1], ['torse', 0.3, 0.25, 0.1], ['tete', 0.22, 0, 0.2], ['cd', 0.14, -0.6, 0.3], ['cg', 0.14, -0.6, 0.3]]); return [m, n >= 0 && n < 3 ? 1 : 0]; }
}
