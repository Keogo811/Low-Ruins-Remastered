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
  etat: EtatH = 'absent'; e = 0; but: THREE.Vector3 | null = null; /** Vitesse voulue. */ allure = 1.1; v = 0; phase = 0; private pas_ = 0; /** Ses côtes : -1 fermées, 1 ouvertes. */ ouvert = 0; pv = 0; /** Penché pour passer dessous. */ bas = 0; private tic = 1; private ticA = 0; /** Ce qu'une scène ajoute à la pose, os par os. */ plus: Partial<Record<string, A3>> | null = null; /** Une scène tient ses côtes. */ cotes: number | null = null; /** Où il regarde, avec son masque. */ vers: THREE.Vector3 | null = null;
  private dir_ = V(); surPas: (main: boolean) => void = () => {}; surEtat: (e: EtatH) => void = () => {}; craque: () => void = () => {};
  constructor() { super(CRIEUR, ORDRE.map((n) => PAR.get(n)!), 'bassin', 1, { e: 2.2 }); }
  passer(e: EtatH) { this.etat = e; this.e = 0; this.la = this.groupe.visible = e !== 'absent'; this.surEtat(e); }
  placer(p: THREE.Vector3, vers: THREE.Vector3, e: EtatH = 'pose') { this.poser(p, vers); this.v = 0; this.but = null; this.passer(e); this.pose(1 / 60, 1); }
  /** Dans une scène : là, tourné par là, à cet instant de cet état. */ tenirH(p: THREE.Vector3, cap: number, dt: number, etat: EtatH, e: number, cotes: number | null = null, plus: Hurleur['plus'] = null, k = 1) { this.p.copy(p); this.cap = cap; this.la = this.groupe.visible = true; this.etat = etat; this.e = e; this.cotes = cotes; this.plus = plus; this.pose(dt, k); }
  vider() { super.vider(); this.cotes = this.plus = null; this.etat = 'absent'; this.but = null; }
  get agit() { return this.etat === 'inspire' || this.etat === 'crie' || this.etat === 'touche'; }
  /** Le trou, dans le monde. */ gueule(v = V()) { return this.os.torse.localToWorld(v.set(0, 0.56, 0.3)); }
  avancer(dt: number, chemins: Chemins | null) {
    if (!this.la) return; this.e += dt; let v = 0; if (this.etat === 'inspire' && this.e > INSPIRE) this.passer('crie'); else if (this.etat === 'crie' && this.e > CRIE) this.passer('marche'); else if (this.etat === 'touche' && this.e > 2.6) this.passer('marche');
    if ((this.etat === 'marche' || this.etat === 'court') && this.but) { const l = Math.hypot(this.but.x - this.p.x, this.but.z - this.p.z); let dir: THREE.Vector3 | null = null; if (chemins && l > 1.2) { const q = this.dir_; if (chemins.aller(this.p, this.but, 0, dt, q)) dir = q; } const a = dir ?? V(this.but.x - this.p.x, 0, this.but.z - this.p.z).normalize(); if (l > 0.3) { v = this.allure; this.tourner(Math.atan2(a.x, a.z), dt * (this.etat === 'court' ? 5 : 2.6)); const c = this.cap; this.p.x += Math.sin(c) * this.v * dt; this.p.z += Math.cos(c) * this.v * dt; } }
    this.v += (v - this.v) * Math.min(1, dt * 3); this.pose(dt, Math.min(1, dt * (this.etat === 'crie' || this.etat === 'touche' ? 16 : 7)));
  }
  pose(dt: number, k: number) {
    const t = (this.av += dt), E = this.etat, e = this.e, co = E === 'court' ? 1 : 0, m = borne(this.v / 1.1, 0, 1); this.phase += (this.v * dt) / (co ? 2.9 : 1.9); const w = this.phase * 6.283, q = Math.floor(this.phase * 4); if (q !== this.pas_) { this.pas_ = q; if (m > 0.15) this.surPas(q % 2 === 0); }
    if ((this.tic -= dt) < 0) { this.tic = 0.35 + Math.random() * 1.9; this.ticA = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 1.3; if (this.ticA) this.craque(); }
    const I = E === 'inspire' ? lisse(e, 0, 1.6) : 0, C = E === 'crie' ? lisse(e, 0, 0.12) * (1 - lisse(e, CRIE - 0.35, CRIE)) : 0, X = E === 'touche' ? lisse(e, 0, 0.15) * (1 - lisse(e, 1.9, 2.6)) : 0, tr = (f: number, a: number) => Math.sin(t * f) * a * (C + 0.35 * I + X * 0.5);
    const l: Partial<Record<string, A3>> = {}, s = Math.sin(w), c = Math.cos(w), am = co ? 0.5 : 0.24, lm = co ? 0.85 : 0.5;
    l.bassin = [0.05 + 0.34 * co * m + 0.5 * this.bas, 0.07 * s * m, 0.05 * c * m + 0.02 * flotte(t * 0.7, 1)];
    l.torse = [0.08 - 0.2 * I + 0.16 * C - 0.42 * X + 0.14 * co * m + 0.5 * this.bas + 0.015 * Math.sin(t * 1.9), -0.1 * s * m + 0.3 * X * Math.sin(t * 7), 0.05 * flotte(t * 0.5, 2) + tr(39, 0.03)];
    l.cou = [-0.05 - 0.5 * I - 1.1 * C - 0.5 * X - 0.3 * co - 0.7 * this.bas, 0.12 * flotte(t * 0.45, 3) + tr(31, 0.12), this.ticA * 0.3 * (1 - C) + tr(43, 0.1)]; l.cou2 = [0.1 - 0.35 * I - 0.5 * C, 0.2 * flotte(t * 0.6, 4), this.ticA * 0.35 * (1 - C)]; l.tete = [0.1 - 0.3 * C - 0.1 * I, 0.25 * flotte(t * 0.8, 5) + tr(37, 0.3), this.ticA * (1 - C) + tr(29, 0.3)];
    const avance = (o: number) => Math.sin(w + o), leve = (o: number) => Math.max(0, Math.cos(w + o)); for (const [u, o, z] of [['d', 0, -1], ['g', Math.PI, 1]] as const) {
      l['e' + u] = [-(am * avance(o)) * m - 0.32 * co * m - 0.16 * I - 0.3 * C + 0.3 * X, z * 0.1 * I, z * (0.04 * leve(o) * m + 0.16 * C - 0.1 * I)]; l['c' + u] = [-0.3 * leve(o) * m - 0.1 * co - 0.1 * C + 0.25 * X, 0, 0]; l['m' + u] = [0.35 * leve(o) * m + 0.1 * I, 0, 0];
      const a = o + Math.PI; l['h' + u] = [-(lm * avance(a)) * m - 0.1 * co, 0, 0]; l['g' + u] = [0.75 * leve(a) * m + 0.12 * I, 0, 0]; l['p' + u] = [0.15 * avance(a) * m, 0, 0];
    }
    const but = C > 0 ? 1.15 * C : I > 0 ? -0.5 * I : X > 0 ? -0.2 : 0.16 + 0.12 * Math.sin(t * 1.9); this.ouvert += ((this.cotes ?? but) - this.ouvert) * Math.min(1, dt * (C ? 30 : 6)); l.coted = [0, -0.62 * this.ouvert + tr(51, 0.05), 0]; l.coteg = [0, 0.62 * this.ouvert + tr(47, 0.05), 0]; l.tripes = [0.18 * Math.sin(w * 2 + 0.6) * m + 0.05 * Math.sin(t * 1.3) + 0.25 * I - 0.3 * C, 0, 0.1 * Math.sin(w) * m];
    if (this.plus) for (const [n, q] of Object.entries(this.plus)) { const o = l[n] ?? [0, 0, 0]; l[n] = [o[0] + q![0], (o[1] ?? 0) + (q![1] ?? 0), (o[2] ?? 0) + (q![2] ?? 0)]; }
    this.mettre(l, -0.05 * Math.abs(c) * m - 0.35 * this.bas + 0.02 * Math.sin(t * 1.9) - 0.06 * I, k); this.rendre(); if (this.vers && !C) this.viser_(this.vers, 0.75 * (1 - I));
  }
  /** Le masque se tourne vers quelqu'un. */ private viser_(p: THREE.Vector3, k: number) { const T = this.os.tete, o = T.getWorldPosition(V()), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p, o, V(0, 1, 0))), w = T.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q); T.quaternion.slerp(w, k); T.updateMatrixWorld(true); }
  /** Une balle. Dans la gorge ouverte, elle compte. Rend la distance et l'endroit : 1 la gueule, 0 le reste. */
  viser(o: THREE.Vector3, r: THREE.Vector3, max: number): [number, number] { if (!this.la) return [-1, 0]; const [m, n] = this.toucheA(o, r, max, [['torse', 0.34, 0.6, 0.2], ['torse', 0.34, 0.95, 0.1], ['torse', 0.3, 0.25, 0.1], ['tete', 0.22, 0, 0.2], ['cd', 0.14, -0.6, 0.3], ['cg', 0.14, -0.6, 0.3]]); return [m, n >= 0 && n < 3 ? 1 : 0]; }
}
void mel;
