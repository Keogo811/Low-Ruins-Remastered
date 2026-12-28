// Le plateau : où sont les corps, qui tient la caméra, d'où vient la lumière. Les prises et les luttes s'y jouent.
// Repère d'une scène : `av` vers le monstre, `co` vers la droite de Brother, `h` depuis le sol. Brother est en (0, 0).
import * as THREE from 'three';
import type { Regie } from '../arc1';
import type { Plan } from '../cine';
import { atteindre, courbe, flotte, jouerPoses, peiner, type Pose } from './allures';
import type { Gore } from './gore';
import type { Habit } from './modeles';
import { solActe } from './plan';
import type { Serein } from './serein';
import type { Treizieme } from './treizieme';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, doux = (k: number) => THREE.MathUtils.smootherstep(k, 0, 1), mel = THREE.MathUtils.lerp;
export type P3 = [number, number, number]; export type Os = Record<string, number | P3>; export type Cles = [number, Pose][]; export type ClesOs = [number, Os][];
/** Un instant qui ne passe qu'une fois. */
export const instants = (l: [number, () => void][]) => { let i = 0; const q = [...l].sort((a, b) => a[0] - b[0]); return (s: number) => { while (i < q.length && s >= q[i][0]) q[i++][1](); }; };

export class Scene {
  protected P = V(); protected e = V(0, 0, -1); protected u = V(1, 0, 0); protected c = 1; protected choc_ = 0; protected roule = 0; protected lumiere: { p: THREE.Vector3; i: number; c: string } | null = null; protected d0 = 1.5;
  constructor(protected r: Regie, protected gore: Gore, protected T: Treizieme, protected habit: Habit, protected lame: THREE.Group, protected pierreT: (k: number) => void) {}
  protected get B() { return this.r.cine.heros; }
  // ---------------------------------------------------------------- l'espace
  /** Un point de la scène. */
  pt(av: number, co = 0, h = 0) { const p = this.P.clone().addScaledVector(this.e, av).addScaledVector(this.u, co * this.c); p.y = this.P.y + h; return p; }
  protected poser(m: THREE.Vector3) {
    const J = this.r.joueur; this.P.copy(J.p); this.P.y = solActe(J.p.x, J.p.z); this.e.set(m.x - J.p.x, 0, m.z - J.p.z); this.d0 = this.e.length(); if (this.d0 < 0.05) this.e.copy(this.r.regard); this.e.normalize(); this.u.set(-this.e.z, 0, this.e.x); this.c = 1; this.choc_ = 0; this.roule = 0;
    const libre = (s: number) => { this.c = s; for (const d of [1.7, 1.3, 0.9]) if (!this.r.couvert(this.pt(0.3, 0, 1.2), this.pt(0.3, d, 1.2))) return d; return 0; }, a = libre(1), b = libre(-1); this.c = a >= b ? 1 : -1; J.vise = false; J.pris = true; this.lame.visible = false; this.r.cine.arme.visible = false;
  }
  /** Jusqu'où l'on peut être projeté en arrière. */
  protected recul(max = 2.4) { for (let d = max; d > 0.3; d -= 0.3) if (!this.r.couvert(this.pt(0, 0, 0.7), this.pt(-d - 0.35, 0, 0.7))) return d; return 0.25; }
  /** Quelqu'un tient cette caméra, et il a peur lui aussi : elle respire, elle arrive en retard, elle cadre mal. 0 : posée ; 1 : elle lutte. */
  protected nerf = 0.6; /** L'objectif souffre, 0 à 1. */ protected sale = 0.35; /** Les corps forcent, 0 à 1. */ protected peine = 0; protected t = 0; private visee: THREE.Vector3 | null = null; private dt = 0.016; private noir_ = 0;
  /** Elle ne traverse pas les murs. */
  protected vue(a: P3, b: P3, f: number, roulis = 0, fixe = false) {
    const c = this.r.cam, o = this.pt(...a), m = this.pt(...b), n = this.nerf, t = this.t; if (!fixe) for (let k = 0; k < 6 && this.r.couvert(m, o); k++) o.lerp(m, 0.17);
    if (!this.visee) this.visee = m.clone(); else this.visee.lerp(m, 1 - Math.exp(-this.dt * (24 - 13 * n))); m.copy(this.visee); const L = o.distanceTo(m); // le regard court après la scène
    o.x += flotte(t * 2.3, 0) * 0.028 * n; o.y += flotte(t * 2.9, 1) * 0.034 * n; o.z += flotte(t * 2.1, 2) * 0.028 * n; m.x += flotte(t * 5.1, 3) * 0.035 * n * L; m.y += flotte(t * 6.3, 4) * 0.032 * n * L; m.z += flotte(t * 5.6, 5) * 0.035 * n * L;
    const s = this.choc_ ** 2; o.x += (Math.random() - 0.5) * 0.12 * s; o.y += (Math.random() - 0.5) * 0.12 * s; o.z += (Math.random() - 0.5) * 0.12 * s; const y = solActe(o.x, o.z) + 0.07; if (o.y < y) o.y = y; c.position.copy(o); c.lookAt(m); c.rotation.z += roulis * this.c + this.roule + flotte(t * 3.1, 6) * 0.055 * n + (Math.random() - 0.5) * 0.07 * s; c.fov = f * (1 + 0.035 * n * flotte(t * 1.9, 7)) - 5 * s; c.updateProjectionMatrix();
  }
  /** Coupe franche : le noir, le temps de quelques images. */ protected noir(d = 0.07) { this.noir_ = d; }
  protected coup(f = 1, r = 0) { this.choc_ = Math.max(this.choc_, f); this.roule += r; }
  protected finImage(dt: number) { this.choc_ = Math.max(0, this.choc_ - dt * 2.9); this.roule *= Math.exp(-dt * 7); }
  /** La lumière de la scène : une seule, de côté, pour que les visages aient du relief. */
  protected eclairer(p: P3 | null, i = 3, c = '#f0d3b4') { this.lumiere = p && { p: this.pt(...p), i, c }; if (!p) this.r.joueur.arme.eclairer(null); }
  protected corpsT(av: number, co: number, l: Cles, s: number, dt: number, y = 0, tourne = 0) { const T = this.T, p = this.pt(av, co); T.p.copy(p); T.p.y = this.P.y + y; T.cap = Math.atan2(-this.e.x, -this.e.z) + tourne * this.c; jouerPoses(T.s, l, s); peiner(T.s, this.t, this.peine * 0.8, 5); T.habit.dt = dt; T.rafraichir(); }
  protected corpsB(av: number, co: number, l: Cles, s: number, dt: number, tourne = 0) { const b = this.B, p = this.pt(av, co); b.groupe.visible = true; b.groupe.position.copy(p); b.groupe.rotation.set(0, Math.atan2(this.e.x, this.e.z) + tourne * this.c, 0); jouerPoses(b, l, s); peiner(b, this.t, this.peine); this.habit.dt = dt; }
  protected corpsS(S: Serein, av: number, co: number, l: ClesOs, s: number, tourne = 0, face?: { ou: P3; r?: number; m?: number; vers?: P3 }) {
    const acc: Record<string, [number, number[]][]> = {}; for (const [t, q] of l) for (const [k, v] of Object.entries(q)) (acc[k] ??= []).push([t, typeof v === 'number' ? [v, 0, 0] : v]); const o: Record<string, P3> = {}; let h = 0; const p = this.peine, w = (f: number, g: number) => flotte(this.t * f, g) * p;
    for (const [k, c] of Object.entries(acc)) { const v = courbe(c, s) as P3; if (k === 'y') h = v[0]; else o[k] = v; } if (p > 0) { const q = (k: string, x: number, y: number, z: number) => { if (o[k]) o[k] = [o[k][0] + x, o[k][1] + y, o[k][2] + z]; }; q('torse', 0.12 * w(8, 1), 0.2 * w(6, 2), 0.12 * w(7, 3)); q('cou', 0.16 * w(12, 4), 0.2 * w(10, 5), 0.2 * w(9, 6)); q('machoire', 0.24 * w(17, 7), 0, 0); for (const [i, k] of ['brasG', 'brasD', 'avantG', 'avantD', 'mainG', 'mainD'].entries()) q(k, 0.14 * w(11 + i, 8 + i), 0.08 * w(9 + i, 14 + i), 0.12 * w(10 + i, 20 + i)); }
    S.figer(this.pt(av, co), Math.atan2(-this.e.x, -this.e.z) + tourne * this.c, o, h); if (face) S.approcher(this.pt(...face.ou), face.vers ? this.pt(...face.vers) : this.r.cam.position, face.r ?? 0, face.m ?? 0);
  }
  /** Où est vraiment son masque, dans le repère de la scène. */
  protected teteT(): P3 { const h = this.T.habit.os('head').getWorldPosition(V()).sub(this.P); return [h.dot(this.e), h.dot(this.u) * this.c, h.y + 0.06]; }
  protected vers(a: P3, b: P3, k: number): P3 { return [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)]; }
  /** Une main va exactement là. `c` : à qui ; `i` : 0 droite, 1 gauche ; `l` : jusqu'à la pointe de la lame. */
  protected main(c: 'B' | 'T', i: 0 | 1, ou: P3 | THREE.Vector3, k: number, lame = false, coude: P3 = [-0.2, 0.7, -0.7]) {
    if (k <= 0) return; const H = c === 'B' ? this.habit : this.T.habit, p = c === 'B' ? this.B : this.T.s, n = (i ? H.gauche : H.droite).slice(-1), w = (o: string) => H.os(`${o}_${n}`).getWorldPosition(V()); H.suivre(p); const S = w('upperarm01'), E = w('lowerarm01'), W = w('wrist'), s = (c === 'B' ? 1 : -1) * (i ? -1 : 1), h = this.e.clone().multiplyScalar(coude[0] * (c === 'B' ? 1 : -1)).addScaledVector(this.u, coude[1] * s); h.y = coude[2];
    atteindre(p, i, S, [S.distanceTo(E), E.distanceTo(W)], Array.isArray(ou) ? this.pt(...ou) : ou, lame ? 0.3 * H.k : 0.08 * H.k, h, Math.min(1, k)); H.suivre(p);
  }
  /** Les mains du Serein se referment là. `c` : de quel côté de Brother, 1 à sa droite, -1 à sa gauche. */
  protected griffe(S: Serein, c: 1 | -1, ou: P3 | THREE.Vector3, k = 1, coude = 0.5) {
    if (k <= 0) return; const os = S.c.os, w = (n: string) => os[n].getWorldPosition(V()); S.groupe.updateWorldMatrix(true, true); const cote = w('brasG').sub(this.P).dot(this.u) * this.c * c > w('brasD').sub(this.P).dot(this.u) * this.c * c ? 'G' : 'D', b = os['bras' + cote], a = os['avant' + cote], m = os['main' + cote], A = a.position.length(), B = m.position.length() + 0.12, P = w('bras' + cote), but = Array.isArray(ou) ? this.pt(...ou) : ou.clone(), d = but.sub(P), D = Math.min(A + B - 0.01, Math.max(Math.abs(A - B) + 0.05, d.length())); d.normalize();
    const x = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - x * x)), n = this.u.clone().multiplyScalar(c * this.c * coude); n.y = 1 - coude; n.addScaledVector(d, -n.dot(d)).normalize(); const E = d.clone().multiplyScalar(x).addScaledVector(n, h), F = d.clone().multiplyScalar(D).sub(E).normalize(); E.normalize();
    const pose = (o: THREE.Bone, r: THREE.Vector3, v: THREE.Vector3) => { const q = new THREE.Quaternion().setFromUnitVectors(r.clone().normalize(), v), i = o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert(); o.quaternion.slerp(i.multiply(q), k); o.updateWorldMatrix(false, true); }; pose(b, a.position, E); pose(a, m.position, F);
  }
  /** Le choc s'arrête une fraction de seconde, sur l'image du contact. */ protected fige = 0;
  protected bruit(n: string, g = 1, v = 1) { this.r.son.acte(n, g, v, 0.06); }
  protected sang(p: P3, d: P3, n: number, f = 1, large = 0.45) { const v = this.e.clone().multiplyScalar(d[0]).addScaledVector(this.u, d[1] * this.c); v.y = d[2]; this.gore.gicler(this.pt(...p), v, n, f, large); }
  protected etincelles(p: P3, n = 30) { this.r.part.jet(this.pt(...p), { n, couleur: '#ffce8a', taille: 0.012, vie: 0.35, vitesse: 3.6, etale: 1, poids: 7, eclat: 3 }); }
  protected eclats(p: P3, n = 40, c = '#6d685e') { const o = this.pt(...p); this.gore.eclater(o, V(0, 0.6, 0), n, c === '#e4dfd2' || c === '#cfc8b8' ? '#a39d8f' : c, c === '#6b5b4a' ? 0.02 : 0.028); this.r.part.jet(o, { n: Math.round(n / 2), couleur: c, taille: 0.012, vie: 1.1, vitesse: 2.4, etale: 0.9, poids: 5, eclat: 0.35 }); }
  /** Joue une scène, puis rend la main. */
  protected jouer(l: Plan[], fin: () => void) {
    const { r } = this, J = r.joueur, A = r.retro.acte; this.nerf = 0.6; this.sale = 0.35; this.peine = 0; this.t = Math.random() * 40; this.noir_ = 0; const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'); let vu = false; r.changer('cine');
    r.cine.jouer(l.map((p) => ({ ...p, debut: () => { this.visee = null; vu = false; p.debut?.(); }, image: (k: number, s: number, dt: number) => {
      this.dt = dt; this.t += dt; if (this.fige > 0) { r.retro.gel = this.fige; this.fige = 0; } p.image(k, s, dt); this.finImage(dt); const L = this.lumiere; if (L) J.arme.eclairer(L.p, L.i * 1.55 * (0.86 + 0.16 * flotte(this.t * 9, 0) + Math.random() * 0.12) * (Math.random() < 0.025 * this.nerf ? 0.25 : 1), L.c); A.sale = 0.5 * this.sale + 0.22 * this.choc_; this.noir_ -= dt; A.coupe = this.noir_ > 0 ? 0 : 1;
      q1.copy(r.cam.quaternion); if (vu) { e.setFromQuaternion(q0.invert().multiply(q1)); this.file.set(THREE.MathUtils.clamp(-e.y * 0.3, -0.03, 0.03), THREE.MathUtils.clamp(e.x * 0.3, -0.03, 0.03)); } else this.file.set(0, 0); q0.copy(q1); vu = true; } })), () => { this.eclairer(null); this.lame.visible = false; A.sale = 0; A.coupe = 1; this.file.set(0, 0); J.pris = false; r.paupieres(1); this.B.groupe.visible = false; fin(); });
  }
  /** Le filé de l'image, pendant une scène. */ readonly file = new THREE.Vector2();
  /** Le regard au réveil d'une scène. */
  protected rendre(av: number, vers: THREE.Vector3) { const J = this.r.joueur, p = this.pt(av); J.p.x = p.x; J.p.z = p.z; J.p.y = solActe(p.x, p.z); J.stopper(); J.lacet = Math.atan2(J.p.x - vers.x, J.p.z - vers.z); J.tangage = 0; J.accroupi = false; J.touches.clear(); this.r.changer('jeu'); }
  protected armer() { this.lame.visible = true; }
  /** Le couteau dans sa main. */
  protected tenir(c: 'garde' | 'bas' | 'estoc') { this.lame.position.set(0, -0.088, 0.012); this.lame.rotation.set(c === 'bas' ? -2.15 : c === 'estoc' ? 2.95 : 2.35, 0, 0); }
}
