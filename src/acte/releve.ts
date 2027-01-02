// Les Relevés. Des statues comme les autres, jusqu'à ce qu'elles tombent. Ici, ce qui tombe se relève : le film repasse à l'envers, et ils reviennent.
import * as THREE from 'three';
import type { Chemins } from './chemins';
import { surface } from './matieres';
import { statues, type Pose } from './modeles';
import { solActe } from './plan';
import { tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, borne = THREE.MathUtils.clamp;
const ID = ['bassin', 'torse', 'tete', 'ed', 'cd', 'md', 'eg', 'cg', 'mg', 'hd', 'gd', 'pd', 'hg', 'gg', 'pg'] as const; type Os = (typeof ID)[number]; export type OsR = Os;
const PAR: Record<Os, Os | null> = { bassin: null, torse: 'bassin', tete: 'torse', ed: 'torse', cd: 'ed', md: 'cd', eg: 'torse', cg: 'eg', mg: 'cg', hd: 'bassin', gd: 'hd', pd: 'gd', hg: 'bassin', gg: 'hg', pg: 'gg' };
const LIEU = (k: number): Record<Os, [number, number, number]> => ({ bassin: [0, 1.0, 0], torse: [0, 1.14, 0], tete: [0, 1.58, 0.01], ed: [-0.205 * k, 1.5, 0], cd: [-0.235 * k, 1.2, -0.02], md: [-0.2 * k, 1.0, 0.2], eg: [0.205 * k, 1.5, 0], cg: [0.235 * k, 1.2, -0.02], mg: [0.2 * k, 1.0, 0.2], hd: [-0.1 * k, 0.97, 0], gd: [-0.15 * k, 0.52, 0.02], pd: [-0.19 * k, 0.09, -0.02], hg: [0.1 * k, 0.97, 0], gg: [0.15 * k, 0.52, 0.02], pg: [0.19 * k, 0.09, -0.02] });
export type Modele = 'debout' | 'elle' | 'manchot' | 'tete_vide' | 'garde';
const FAITS = new Map<Modele, { g: THREE.BufferGeometry; poids: (i: number, p: THREE.Vector3) => [number, number, number] }>();
const seg = (p: THREE.Vector3, a: number[], b: number[]) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = borne(((p.x - a[0]) * dx + (p.y - a[1]) * dy + (p.z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return [Math.hypot(p.x - a[0] - dx * t, p.y - a[1] - dy * t, p.z - a[2] - dz * t), t]; };
/** À quel os tient chaque point : le bras s'il est contre le bras, la jambe sous la jupe, sinon le tronc. */
/** Ôte les triangles qui soudent un bras au corps : sans ça, la pierre s'étire en voile dès qu'il bouge. */
function couper(g0: THREE.BufferGeometry, poids: (i: number, p: THREE.Vector3) => [number, number, number], sans = false) {
  const g = g0.clone(), P = g.attributes.position, X = g.index!, v = V(), rang: number[] = [], h: number[] = [], r: number[] = [];
  for (let i = 0; i < P.count; i++) { const [x, y, k] = poids(i, v.fromBufferAttribute(P, i)), n = ID[k > 0.5 ? y : x]; rang.push(/^[cm][dg]$/.test(n) ? 2 : /^e[dg]$/.test(n) ? 1 : 0); h.push(v.y); }
  for (let i = 0; i < X.count; i += 3) { const t = [X.getX(i), X.getX(i + 1), X.getX(i + 2)], q = t.map((j) => rang[j]), a = Math.min(...q), b = Math.max(...q); if (sans && t.some((j) => P.getZ(j) > 0.44)) continue; if (a === 0 && (b === 2 || (b === 1 && Math.min(...t.map((j) => h[j])) < 1.24))) continue; r.push(...t); }
  // et les éclats que la coupe laisse flotter
  const pere = new Map<string, string>(), nom = (i: number) => `${Math.round(P.getX(i) * 800)},${Math.round(P.getY(i) * 800)},${Math.round(P.getZ(i) * 800)}`, chef = (c: string): string => { let q = c; while ((pere.get(q) ?? q) !== q) q = pere.get(q)!; pere.set(c, q); return q; }, nb = new Map<string, number>();
  for (let i = 0; i < r.length; i += 3) for (const j of [1, 2]) pere.set(chef(nom(r[i + j])), chef(nom(r[i])));
  for (let i = 0; i < r.length; i += 3) { const c = chef(nom(r[i])); nb.set(c, (nb.get(c) ?? 0) + 1); }
  const garde: number[] = []; for (let i = 0; i < r.length; i += 3) { const n = nb.get(chef(nom(r[i])))!; if (n > 45 || h[r[i]] > 1.55) garde.push(r[i], r[i + 1], r[i + 2]); }
  g.setIndex(garde); return g;
}
function peser(m: Modele) {
  let q = FAITS.get(m); if (q) return q; const k = m === 'elle' || m === 'tete_vide' ? 0.84 : 1, L = LIEU(k), I = (o: Os) => ID.indexOf(o), bout = 0.075;
  // les habits sont des morceaux à part : ils ne suivent jamais un bras
  const geo = statues()[m as Pose], P = geo.attributes.position, X = geo.index!, pere = new Int32Array(P.count).map((_, i) => i), chef = (i: number): number => { while (pere[i] !== i) i = pere[i] = pere[pere[i]]; return i; }, vus = new Map<string, number>(), v = V(); for (let i = 0; i < P.count; i++) { const c = `${Math.round(P.getX(i) * 800)},${Math.round(P.getY(i) * 800)},${Math.round(P.getZ(i) * 800)}`, j = vus.get(c); if (j === undefined) vus.set(c, i); else pere[chef(i)] = chef(j); } for (let i = 0; i < X.count; i += 3) for (const j of [1, 2]) pere[chef(X.getX(i + j))] = chef(X.getX(i));
  const bo = new Map<number, THREE.Box3>(); for (let i = 0; i < P.count; i++) { const c = chef(i); let b = bo.get(c); if (!b) bo.set(c, b = new THREE.Box3()); b.expandByPoint(v.fromBufferAttribute(P, i)); } const habit = (i: number) => { const b = bo.get(chef(i))!; return b.max.x - b.min.x > 0.2 && b.min.y > 0.25 && b.max.y < 1.72 && !(m === 'garde' && b.max.x - b.min.x > 0.55 && b.min.y < 0.2); };
  const poids = (i_: number, p: THREE.Vector3): [number, number, number] => {
    const c = p.x < 0 ? 'd' : 'g', e = ('e' + c) as Os, co = ('c' + c) as Os, ma = ('m' + c) as Os, h = ('h' + c) as Os, g = ('g' + c) as Os, pi = ('p' + c) as Os;
    const hab = habit(i_); if (m === 'garde' && p.z > 0.44) return [I('md'), I('md'), 0]; if (!hab && p.y > 0.8 && p.y < 1.6 && !(m === 'garde' && p.z < -0.17)) { const [d0, t0] = seg(p, L[e], L[co]), [d1, t1] = seg(p, L[co], L[ma]), d2 = seg(p, L[ma], [L[ma][0] * 0.88, 0.9, 0.38])[0], r = m === 'garde' ? 0.095 : bout; if (d2 < 0.095 && d2 < d1 && d2 < d0) return [I(ma), I(co), 0.35 * (1 - lisse(p.z, 0.16, 0.26))]; if (d1 < r && d1 <= d0) return [I(co), I(e), 0.5 * (1 - lisse(t1, 0, 0.25))]; if (d0 < r && Math.abs(p.x) > 0.165 * k) return t0 < 0.3 ? [I(e), I('torse'), 0.5 * (1 - t0 / 0.3)] : [I(e), I(co), 0.5 * lisse(t0, 0.78, 1)]; }
    if (p.y > 1.5 && Math.abs(p.x) < 0.17) return [I('tete'), I('torse'), 1 - lisse(p.y, 1.53, 1.63)]; if (p.y > 1.02) return [I('torse'), I('bassin'), 1 - lisse(p.y, 1.02, 1.2)];
    const [dh] = seg(p, L[h], L[g]), [dg] = seg(p, L[g], L[pi]); if (p.y < 0.16) return [I(pi), I(g), 0.5 * lisse(p.y, 0.08, 0.16)]; if (p.y < 0.6 && dg < 0.12) return [I(g), I(h), 0.5 * lisse(p.y, 0.46, 0.6)]; // le reste est de la jupe : elle suit la cuisse, à regret
    return [I(h), I('bassin'), borne(0.12 + dh * 2.4 + 0.5 * lisse(p.y, 0.82, 1), 0, 0.94) * (1 - 0.35 * (1 - lisse(p.y, 0.5, 0.8)))];
  };
  FAITS.set(m, q = { g: couper(geo, poids, m === 'garde'), poids }); return q;
}
let peauM: THREE.MeshStandardMaterial | null = null;
export type EtatR = 'absent' | /** Une statue. */ 'statue' | /** Elle vient d'en haut. */ 'chute' | /** Une statue, tant qu'on la regarde. */ 'guette' | 'course' | 'frappe' | 'touche' | 'tombe' | /** À terre. */ 'mort' | /** Le film repasse à l'envers. */ 'reprend' | /** Tenu par une scène. */ 'pose';
export const RELEVE = { vie: 4, /** Dans ton dos. */ pas: 3.5, course: 5.0, degats: 3, /** Secondes à terre. */ repos: 7 };
export interface VuR { j: THREE.Vector3; regard: THREE.Vector3; chemins: Chemins; treve: boolean; /** Une torche, tout près : il reste où il est. */ tenu(r: Releve): boolean; /** On le regarde. */ vu(r: Releve): boolean; t: number }
const N = 15 * 3 + 1, PASF = 1 / 24, LONG = 96;
type Image_ = { x: number; y: number; z: number; c: number; q: Float32Array };
export class Releve {
  readonly groupe = new THREE.Group(); readonly os = {} as Record<Os, THREE.Bone>; p = V(); cap = 0; etat: EtatR = 'absent'; e = 0; pv = RELEVE.vie; /** Combien de fois il est revenu. */ fois = 0; /** Celui-là ne revient plus. */ fini = false; /** Sa façon de tomber. */ sorte = 0; repos = RELEVE.repos; /** Celui qui vient de tomber du ciel : il a droit à une fois de plus. */ premier = false; /** Il ne joue plus : il court, sans s'arrêter. */ rage = false; /** Il l'a pris dans le dos. */ dansLeDos = false; /** Depuis combien de temps on le fixe ; et jusqu'où il le supporte. */ private fixe = 0; private seuil = 4; private etaitVu = false; private pres = 0; /** Il a repris là où il est tombé : pas de chemin à refaire. */ surPlace = false; vif = 1;
  private q = new Float32Array(N); private film: Image_[] = []; private tic = 0; private phase = Math.random(); private dir = V(); private saut = 1 + Math.random() * 2; private recule = 0; private frappe_ = false; private av = Math.random() * 9; private recul = V(); private de = 0; private vy = 0; private a = V(); private ri = 0; private pas_ = 0;
  ev: { pas(): void; tombe(): void; reprend(d: number): void; voix(): void; leve(): void; saute(): void; craque(): void; souffle(): void; surpris(): void } = { pas() {}, tombe() {}, reprend() {}, voix() {}, leve() {}, saute() {}, craque() {}, souffle() {}, surpris() {} };
  constructor(readonly modele: Modele) {
    const m = peser(modele), L = LIEU(modele === 'elle' || modele === 'tete_vide' ? 0.84 : 1); for (const n of ID) this.os[n] = new THREE.Bone(); for (const n of ID) { const q = PAR[n], r = q ? L[q] : [0, 0, 0]; this.os[n].position.set(L[n][0] - r[0], L[n][1] - r[1], L[n][2] - r[2]); if (q) this.os[q].add(this.os[n]); }
    peauM ??= surface('pierre', '#8f897e', { corps: true, e: 1.6, f: 0.9, rugueux: 0.8, deux: true }); this.os.bassin.updateMatrixWorld(true); const o = tenir(m.g, peauM, ID.map((n) => this.os[n]), m.poids); if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.add(this.os.bassin); o.bind(new THREE.Skeleton(ID.map((n) => this.os[n])), new THREE.Matrix4()); this.groupe.add(o); this.groupe.visible = false; this.q[45] = 1;
  }
  get la() { return this.etat !== 'absent'; } /** Il peut faire du mal. */ get vivant() { return this.etat === 'guette' || this.etat === 'course' || this.etat === 'frappe' || this.etat === 'touche'; } /** Son bras part : c'est maintenant. */ get parable() { return this.etat === 'frappe' && this.e < 0.55; } get aTerre() { return this.etat === 'mort'; }
  passer(e: EtatR) { this.etat = e; this.e = 0; this.frappe_ = false; }
  vider() { this.passer('absent'); this.groupe.visible = false; this.fini = false; this.film = []; }
  poser(p: THREE.Vector3, vers: THREE.Vector3 | number, e: EtatR = 'statue', y?: number) { this.p.copy(p); this.p.y = y ?? solActe(p.x, p.z); this.cap = typeof vers === 'number' ? vers : Math.atan2(vers.x - p.x, vers.z - p.z); this.pv = RELEVE.vie; this.fois = 0; this.fini = false; this.film = []; this.recul.set(0, 0, 0); this.recule = 0; this.repos = RELEVE.repos; this.surPlace = false; this.vif = 1; this.rage = false; this.fixe = this.pres = 0; this.etaitVu = false; this.seuil = 3 + Math.random() * 2.6; this.refaire(); this.groupe.visible = true; this.passer(e); if (e === 'statue') this.q.fill(0); this.q[45] = 1; if (e === 'mort') { this.sorte = Math.floor(Math.random() * 3); this.debout(); } this.rendre(); }
  /** Il tombe de `h` mètres. */ lacher(p: THREE.Vector3, h: number, cap: number) { this.poser(p, cap, 'chute'); this.p.y = solActe(p.x, p.z) + h; this.de = h; this.vy = 0; this.sorte = 1; this.film = []; this.surPlace = true; this.rendre(); }
  tete(v = V()) { return this.os.tete.localToWorld(v.set(0, 0.12, 0.03)); }
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) { if (!this.vivant && this.etat !== 'statue') return -1; let m = -1; this.zone = 0; for (const [n, r, y, z] of [['tete', 0.17, 0.12, 1], ['torse', 0.25, 0.2, 0], ['bassin', 0.22, 0, 0], ['hd', 0.13, -0.2, 0], ['hg', 0.13, -0.2, 0], ['gd', 0.1, -0.2, 0], ['gg', 0.1, -0.2, 0]] as [Os, number, number, number][]) { this.os[n].localToWorld(this.a.set(0, y, 0)).sub(o); const l = this.a.dot(d); if (l < 0 || l > max + 0.3 || this.a.lengthSq() - l * l > r * r) continue; if (m < 0 || l < m) { m = l; this.zone = z; } } return m; }
  /** Depuis quand il ne trouve plus son chemin. */ private coince = 0; private cran = 0; private zone = 0;
  toucher(degats: number, d: THREE.Vector3) { if (this.etat === 'statue' || this.etat === 'guette') this.passer('course'); this.pv -= degats * (this.zone ? 2.2 : 1); this.recul.set(d.x, 0, d.z).multiplyScalar(1.1); if (this.pv <= 0) { this.sorte = this.zone ? 0 : Math.random() < 0.6 ? 0 : 2; this.recul.multiplyScalar(1.7); this.passer('tombe'); } else if (this.etat !== 'frappe') this.passer('touche'); }
  bousculer(d: THREE.Vector3) { this.recul.set(d.x, 0, d.z).multiplyScalar(5.5); this.passer('touche'); this.e = -0.55; }

  // ---------------------------------------------------------------- les poses
  private m(n: Os, x: number, y = 0, z = 0) { const i = ID.indexOf(n) * 3; this.q[i] = x; this.q[i + 1] = y; this.q[i + 2] = z; }
  /** La hauteur du bassin, le pied le plus bas à terre. */ private assise() { let b = 0; for (const [h, g] of [[9, 10], [12, 13]]) { const a = this.q[h * 3], k = this.q[g * 3]; b = Math.max(b, 0.45 * Math.cos(a) + 0.43 * Math.cos(a + k)); } this.q[45] = (0.12 + b) / 1.0; }
  private marcher(v: number) {
    const w = this.phase * 6.283, c = lisse(v, 2.4, 4), t = this.av, sp = Math.sin(t * 2.3) * Math.sin(t * 0.71) > 0.62 ? 1 : 0; for (const [h, g, p, d, k] of [['hd', 'gd', 'pd', 0, 1], ['hg', 'gg', 'pg', Math.PI, 0.55 + 0.45 * c]] as [Os, Os, Os, number, number][]) { const s = Math.sin(w + d), a = -s * (0.42 + 0.34 * c) * k - 0.05, q = Math.max(0, Math.cos(w + d)) * (0.75 + 0.7 * c) * k + 0.08; this.m(h, a, 0, 0); this.m(g, q); this.m(p, -a - q + 0.1); }
    // le tronc arrive en retard, comme tiré par la ceinture
    this.m('bassin', -0.1 + 0.34 * c, 0.14 * Math.sin(w), 0.07 * Math.cos(w)); this.m('torse', -0.2 + 0.42 * c + 0.05 * Math.sin(w * 2), -0.22 * Math.sin(w), 0.1 * Math.sin(w + 0.6)); this.m('tete', 0.34 - 0.7 * c, 0.3 * Math.sin(t * 0.6), 0.42 * (1 - c) + sp * 0.35 + 0.1 * Math.sin(w)); this.m('ed', 0.12 - 0.95 * c + 0.12 * Math.sin(w), 0, -0.06); this.m('eg', 0.12 - 0.7 * c - 0.12 * Math.sin(w), 0, 0.06); this.m('cd', 0.55 - 0.7 * c); this.m('cg', 0.55 - 0.8 * c); this.m('md', 0.4 * (1 - c)); this.m('mg', 0.4 * (1 - c)); this.assise();
  }
  private saisir(k: number) { this.m('torse', 0.42 * k, 0, 0); this.m('tete', -0.5 * k, 0, -0.5 * k); this.m('ed', -1.0 * k, 0.1, 0.16 * k); this.m('eg', -1.0 * k, -0.1, -0.16 * k); this.m('cd', -0.15 * k); this.m('cg', -0.15 * k); this.m('md', -0.3 * k); this.m('mg', -0.3 * k); }
  /** Du debout au sol. Trois façons. */
  private coucher(k: number) {
    const s = this.sorte, g = k * k, r = k > 0.92 ? 0.03 * Math.sin((k - 0.92) * 39) : 0, L = THREE.MathUtils.lerp; const a = this.q0 ?? this.q; const v = (n: Os, x: number, y = 0, z = 0) => { const i = ID.indexOf(n) * 3; this.q[i] = L(a[i], x, g); this.q[i + 1] = L(a[i + 1], y, g); this.q[i + 2] = L(a[i + 2], z, g); };
    if (s === 0) { v('bassin', -1.5, 0.1, 0.05); v('torse', 0.06, 0.12, 0.08); v('tete', 0.12, 0.9, 0); v('ed', -0.2, 0, -0.85); v('eg', -0.35, 0, 0.5); v('cd', 0.35); v('cg', 0.4); v('hd', -0.18, 0, -0.1); v('gd', 0.5); v('hg', 0.02, 0, 0.12); v('gg', 0.1); }
    else if (s === 1) { v('bassin', 1.52, 0, 0); v('torse', -0.05, 0.2, 0.1); v('tete', -0.2, -1.1, 0); v('ed', 0.5, 0, -1.2); v('eg', 0.7, 0, 0.4); v('cd', 0.6); v('cg', 0.2); v('hd', 0.05, 0, -0.25); v('gd', 0.9); v('hg', -0.05, 0, 0.1); v('gg', 0.15); }
    else { v('bassin', 1.0, 0.7, 0.6); v('torse', 0.6, 0.3, 0.3); v('tete', 0.5, 0.4, 0.5); v('ed', 0.2, 0, -0.4); v('eg', -0.3, 0, 0.2); v('cd', 0.1); v('cg', 0.1); v('hd', -1.5, 0, -0.2); v('gd', 2.3); v('hg', -0.9, 0, 0.3); v('gg', 2.0); }
    this.q[45] = L(a[45], s === 2 ? 0.24 : 0.14, g) + r;
  }
  /** Il n'est jamais tombé devant nous : on lui invente sa chute, pour pouvoir la rejouer. */
  private debout() { this.film = []; this.q0 = new Float32Array(N); this.q0[45] = 1; for (let i = 0; i <= 26; i++) { this.coucher(i / 26); this.film.push({ x: this.p.x, y: this.p.y, z: this.p.z, c: this.cap, q: this.q.slice() }); } }
  private q0: Float32Array | null = null;
  rendre() { const o = this.os; ID.forEach((n, i) => o[n].rotation.set(this.q[i * 3], this.q[i * 3 + 1], this.q[i * 3 + 2])); o.bassin.position.y = this.q[45]; this.groupe.position.copy(this.p); this.groupe.rotation.y = this.cap; }
  // ---------------------------------------------------------------- pour les scènes
  figer(p: THREE.Vector3, cap: number, o: Partial<Record<Os, [number, number?, number?]>>, y: number) { this.etat = 'pose'; this.groupe.visible = true; this.p.copy(p); this.cap = cap; this.q.fill(0); for (const [n, v] of Object.entries(o)) this.m(n as Os, v[0], v[1], v[2]); this.q[45] = y; this.rendre(); this.groupe.updateMatrixWorld(true); }
  /** Son visage, exactement là, tourné vers quelqu'un. */
  approcher(ou: THREE.Vector3, vers: THREE.Vector3, roulis = 0, menton = 0) { const t = this.os.tete, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(vers, ou, V(0, 1, 0))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(menton, 0, roulis))); this.groupe.updateMatrixWorld(true); t.quaternion.copy(t.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); t.updateMatrixWorld(true); this.groupe.position.add(ou.clone().sub(t.localToWorld(V(0, 0.16, 0.06)))); this.groupe.updateMatrixWorld(true); }
  /** Sa main va là. 0 : la droite. */
  tendre(i: 0 | 1, but: THREE.Vector3, k: number, coude: THREE.Vector3) {
    const [b, a, m] = (i ? ['eg', 'cg', 'mg'] : ['ed', 'cd', 'md']).map((n) => this.os[n as Os]), A = a.position.length(), B = m.position.length() + 0.1; this.groupe.updateMatrixWorld(true); const P = b.getWorldPosition(V()), d = but.clone().sub(P), D = Math.min(A + B - 0.01, Math.max(Math.abs(A - B) + 0.05, d.length())); d.normalize(); const x = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - x * x)), n = coude.clone().addScaledVector(d, -coude.dot(d)).normalize(), E = d.clone().multiplyScalar(x).addScaledVector(n, h), F = d.clone().multiplyScalar(D).sub(E).normalize(); E.normalize();
    const pose = (o: THREE.Bone, r: THREE.Vector3, v: THREE.Vector3) => { const q = new THREE.Quaternion().setFromUnitVectors(r.clone().normalize(), v), w = o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert(); o.quaternion.slerp(w.multiply(q), k); o.updateMatrixWorld(true); }; pose(b, a.position, E); pose(a, m.position, F);
  }
  casser(n: Os) { this.os[n].scale.setScalar(0.001); } private refaire() { for (const n of ID) this.os[n].scale.setScalar(1); }
  /** Après une scène : il est par terre, là. `revient` : il n'en a pas fini. */
  terre(p: THREE.Vector3, revient: boolean) { const f = this.fois; this.p.copy(p); this.p.y = solActe(p.x, p.z); this.sorte = 0; this.passer('mort'); this.debout(); this.rendre(); this.fois = f; this.repos = RELEVE.repos; if (!revient || f >= 1) this.fini = true; }
  /** Une pose donnée, pour une scène. */ mettre(l: Partial<Record<Os, [number, number?, number?]>>, y = 1) { this.q.fill(0); for (const [n, v] of Object.entries(l)) this.m(n as Os, v[0], v[1], v[2]); this.q[45] = y; this.rendre(); }

  // ---------------------------------------------------------------- à chaque image
  /** Rend les dégâts portés. */
  /** Il l'a vu : il ne bouge plus. */ gele = false;
  avancer(dt: number, c: VuR) {
    if (this.gele) { this.groupe.visible = true; return 0; }
    const E = this.etat; if (E === 'absent' || E === 'pose') return 0; this.e += dt; this.av += dt; const dx = c.j.x - this.p.x, dz = c.j.z - this.p.z, d = Math.hypot(dx, dz) || 1; let r = 0;
    if (E === 'statue') return 0;
    if (E === 'reprend') { this.ri -= (dt / PASF) * 1.75; const i = Math.max(0, Math.floor(this.ri)), f = this.film[i]; if (f) { this.p.set(f.x, f.y, f.z); this.cap = f.c; this.q.set(f.q); this.rendre(); } if (this.ri <= 0) { this.film = []; this.refaire(); this.pv = RELEVE.vie; this.fois++; this.fixe = 0; this.seuil = 1.6 + Math.random(); this.saut = 0.5; if (this.surPlace && this.de > 0) { this.passer('chute'); this.de = 0; this.vy = 0; this.fois = 0; } else { this.surPlace = false; this.passer('guette'); } } return 0; }
    if (E === 'mort') { if (this.fini) return 0; if (this.fois >= 1 && !this.premier) { this.fini = true; return 0; } const vu_ = c.vu(this); if (c.tenu(this)) this.e = Math.min(this.e, this.repos * 0.45); if (this.e > this.repos && (this.premier || this.surPlace || !vu_ || this.e > this.repos + 8)) { this.premier = false; this.ri = this.film.length - 1; this.ev.reprend(this.film.length * PASF / 1.75); this.passer('reprend'); } return 0; }
    if (E === 'chute') { const y = solActe(this.p.x, this.p.z); this.vy -= 13 * dt; this.p.y += this.vy * dt; const w = this.av * 2.2; this.m('bassin', 0.9 + 0.3 * Math.sin(w), 0.4 * Math.sin(w * 0.7), 0.3); this.m('ed', -1.6 + 0.5 * Math.sin(w * 3), 0, -0.9); this.m('eg', -1.2 + 0.5 * Math.cos(w * 3.3), 0, 1.0); this.m('hd', -0.7 + 0.4 * Math.sin(w * 2.6)); this.m('hg', 0.3 + 0.4 * Math.cos(w * 2.1)); this.m('gd', 0.9); this.m('gg', 0.5); this.m('cd', -0.4); this.m('cg', -0.3); this.m('tete', 0.4, 0.5 * Math.sin(w * 2), 0); this.q[45] = 1; if (this.p.y <= y) { this.p.y = y; this.ev.tombe(); this.q0 = this.q.slice(); this.sorte = 1; this.coucher(1); this.passer('mort'); this.repos = 3.2; if (this.de === 0) { this.surPlace = false; this.debout(); this.repos = 2.6; } } this.filmer(dt); this.rendre(); return 0; }
    if (E === 'tombe') { if (this.e - dt <= 0) this.q0 = this.q.slice(); const k = Math.min(1, this.e / 0.62); this.p.addScaledVector(this.recul, dt); this.recul.multiplyScalar(Math.exp(-dt * 4)); this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 14); this.coucher(k); if (k >= 1) { this.ev.tombe(); this.passer('mort'); } this.filmer(dt); this.rendre(); return 0; }
    // ---- debout
    if (this.recul.lengthSq() > 0.02) { this.p.x += this.recul.x * dt; this.p.z += this.recul.z * dt; this.recul.multiplyScalar(Math.exp(-dt * 6)); }
    const vers = Math.atan2(dx, dz), tourne = (a: number, k: number) => { const w = a - this.cap; this.cap += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, k); };
    if (this.recule > 0) { // le film accroche : il repart d'un peu plus tôt, et il est plus près
      this.recule -= dt; const f = this.film[Math.max(0, this.film.length - 1 - Math.floor((0.17 - this.recule) / PASF) * 2)]; if (f) { this.q.set(f.q); this.p.set(f.x, f.y, f.z); this.cap = f.c; } if (this.recule <= 0) { c.chemins.aller(this.p, c.j, 1, Math.min(1.5, Math.max(0, d - 2.4)), this.dir); this.p.y = solActe(this.p.x, this.p.z); this.phase += 0.4; this.ev.saute(); } this.rendre(); return 0; }
    if (E === 'guette') { // tu regardes : il n'y a qu'une statue. Tu te retournes : elle est plus près
      if (c.vu(this)) { if (!this.etaitVu) { this.etaitVu = true; this.ev.pas(); if (d < 2.6) { this.seuil = Math.min(this.seuil, this.fixe + 0.55); this.ev.surpris(); } } this.fixe += dt * (d < 5 ? 1.5 : d < 10 ? 1 : 0.5); const t = this.seuil - this.fixe; if (t < 1.1) { const k = Math.floor(4 * (1 - Math.max(0, t) / 1.1)); this.m('tete', 0.15, 0, 0.3 * k); if (k !== this.cran) { this.cran = k; this.ev.craque(); } this.rendre(); } if (t <= 0 && !c.treve) { this.passer('course'); this.ev.voix(); } return 0; }
      this.etaitVu = false; this.cran = 0; this.fixe = Math.max(0, this.fixe - dt * 0.25); if (d > 1.55) { const v = Math.min(RELEVE.pas, d > 9 ? 3.9 : 2.9) * this.vif, ok = c.chemins.aller(this.p, c.j, v, dt, this.dir); if (ok) { this.coince = 0; tourne(Math.atan2(this.dir.x, this.dir.z), dt * 7); } else if ((this.coince += dt) > 1.2) { this.p.x += (dx / d) * v * dt; this.p.z += (dz / d) * v * dt; } this.phase += (v * dt) / 1.25; this.marcher(1.6); this.pres = 0; if (Math.floor(this.phase) !== this.pas_) { this.pas_ = Math.floor(this.phase); if (d < 7) this.ev.pas(); } }
      else { tourne(vers, dt * 8); this.pres += dt; if (this.pres - dt < 0.25 && this.pres >= 0.25) this.ev.souffle(); if (this.pres > 1.15 && !c.treve) { this.dansLeDos = true; this.pres = 0; r = RELEVE.degats; } }
      this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 12); this.filmer(dt); this.rendre(); return r; }
    if (E === 'touche') { this.m('torse', -0.5 * Math.exp(-Math.max(0, this.e) * 5), 0.5 * Math.exp(-Math.max(0, this.e) * 4), 0.2); if (this.e > 0.36) this.passer('course'); }
    else if (E === 'frappe') { tourne(vers, dt * 7); this.saisir(lisse(this.e, 0, 0.3) * (1 - lisse(this.e, 0.75, 1.0))); this.assise(); if (this.e < 0.5 && d > 1.0) { this.p.x += Math.sin(this.cap) * dt * 1.9; this.p.z += Math.cos(this.cap) * dt * 1.9; } if (!this.frappe_ && this.e > 0.56) { this.frappe_ = true; if (d < 1.75 && !c.treve && Math.abs(this.p.y - c.j.y) < 1) { this.dansLeDos = false; r = RELEVE.degats; } } if (this.e > 1.05) this.passer('course'); }
    else { const v = RELEVE.course * this.vif * lisse(this.e, 0.02, 0.45) + 0.05, ok = c.chemins.aller(this.p, c.j, v, dt, this.dir); this.phase += (v * dt) / 1.7; if (Math.floor(this.phase * 2) !== this.pas_) { this.pas_ = Math.floor(this.phase * 2); this.ev.pas(); } if (ok) { this.coince = 0; tourne(Math.atan2(this.dir.x, this.dir.z), dt * 9); } else { tourne(vers, dt * 3); if ((this.coince += dt) > 0.8 && d > 1.4) { this.p.x += (dx / d) * v * dt; this.p.z += (dz / d) * v * dt; } } this.marcher(Math.max(1, v));
      this.saut -= dt; if (this.saut < 0 && d > 4.5 && ok && this.film.length > 12) { this.saut = 1.1 + Math.random() * 1.6; this.recule = 0.17; } if (!this.rage && this.e > 4.2 && !c.vu(this)) { this.passer('guette'); this.fixe = 0; } if (d < 1.5 && Math.abs(this.p.y - c.j.y) < 1.2 && !c.treve) { this.passer('frappe'); this.ev.leve(); } }
    { const X = this.p.x - c.j.x, Z = this.p.z - c.j.z, D = Math.hypot(X, Z), m = this.etat === 'frappe' ? 0.98 : 1.12; if (D < m && D > 0.01) { this.p.x = c.j.x + (X / D) * m; this.p.z = c.j.z + (Z / D) * m; } }
    this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 12); this.filmer(dt); this.rendre(); return r;
  }
  private filmer(dt: number) { this.tic += dt; if (this.tic < PASF) return; this.tic = 0; this.film.push({ x: this.p.x, y: this.p.y, z: this.p.z, c: this.cap, q: this.q.slice() }); if (this.film.length > LONG) this.film.shift(); }
}
