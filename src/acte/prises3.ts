// Les prises du fond de la mine : des mains cousues, des visages retournés, et deux personnes assises au bord de l'eau.
import * as THREE from 'three';
import type { Pose } from './allures';
import { DEBOUT, jouerPoses } from './allures';
import type { Couseuse } from './couseuse';
import { EAU } from './grottes';
import { solActe } from './plan';
import { Prises2 } from './prises2';
import type { Ronde, Une } from './ronde';
import { doux, instants, lisse, mel, V, type P3 } from './scene';
import type { Soeur } from './soeur';

const TENU: Pose = { y: 1.0, torse: [-0.2], tete: [-0.35], ed: [-0.4, 0, -1.25], cd: [-0.5], eg: [-0.4, 0, 1.25], cg: [-0.5], hd: [0.15, 0, -0.2], gd: [0.4], hg: [-0.1, 0, 0.2], gg: [0.5] };
const ASSIS: Pose = { y: 0.2, bassin: [-0.1], torse: [0.24], tete: [0.12], hd: [-1.5, 0, -0.1], gd: [1.25], hg: [-1.45, 0, 0.12], gg: [1.1], ed: [-0.35, 0, -0.12], cd: [-0.7], eg: [-0.35, 0, 0.12], cg: [-0.7] };
export class Prises3 extends Prises2 {
  // ================================================================ LA COUSEUSE
  /** `g` : où est sa gueule ; `m` : où sont ses mains, et celle qui tient l'aiguille. */
  private corpsC(C: Couseuse, g: P3, m: (P3 | null)[], dt: number, penche = 0) { const p = this.pt(g[0] + 0.56, g[1]); p.y = solActe(p.x, p.z); C.tenir(p, this.pt(0, g[1] * 0.4), dt, m.map((q) => q && this.pt(...q)), penche, (g[2] + this.P.y - p.y) / 1.5 - 1.02); }
  /** Elle te prend, et elle commence à coudre. */
  saisieC(C: Couseuse, blesser: () => void) {
    const { r } = this; this.poser(C.p); const R = this.recul(2.2), i1 = instants([[0, () => { this.bruit('saisit', 1.3); this.coup(1.4, 0.4); r.son.couper(0.05); }], [0.22, () => { this.bruit('claque', 1); this.coup(0.7, -0.3); }], [0.5, () => { this.bruit('gargouille', 1.2, 0.7); }]]);
    const pts = [0.16, 0.44, 0.72], i2 = instants(pts.map((t, i): [number, () => void] => [t, () => { this.bruit('plante', 1.2, 1.3); this.bruit('dechire', 0.7, 1.4); this.coup(0.9, i % 2 ? 0.3 : -0.3); r.gicler(i % 2 ? 1 : -1, 0.7); if (!i) r.son.blesse(2); this.sang([0.1, 0.18, 1.45], [0.2, 0.8, 0.5], 26, 0.7); this.fige = 0.04; }])), i3 = instants([[0.05, () => { this.bruit('effort', 1.3); }], [0.2, () => { this.bruit('crache', 1.1, 0.7); this.bruit('cri', 0.8, 0.6); this.sang([0.8, 0, 1.6], [-0.5, 0.2, 0.5], 60, 1.1); this.coup(1.5, 0.5); this.noir(0.05); }], [0.5, () => { this.bruit('poing', 1.1); this.coup(1.2); }]]);
    this.jouer([
      { duree: 1.35, debut: () => { this.nerf = 0.8; this.sale = 0.4; this.eclairer([-0.1, 0.6, 2.2], 2.6, '#ffc79a'); }, image: (k, s, dt) => { i1(s); const q = doux(Math.min(1, s / 1.2)); this.corpsC(C, [mel(1.5, 0.62, q), 0.08 * Math.sin(s * 7), mel(1.95, 1.62, q)], [[0.24, -0.34, 1.5], [0.2, 0.36, 1.42], [0.34, 0.12, 1.95], [mel(0.9, 0.5, k), 0.7, 2.4]], dt, 0.2); this.vue([-0.12 * q, 0, 1.62], [1.4, 0.04 * Math.sin(s * 9), 1.7], mel(70, 60, k), 0.12 * Math.sin(s * 6), true); } },
      { duree: 0.95, debut: () => { this.nerf = 1; this.sale = 0.8; this.peine = 0.9; this.eclairer([0.3, 1.3, 2.4], 4.4, '#ffc79a'); }, image: (_k, s, dt) => { i2(s); const n = pts.findIndex((t) => s < t + 0.1), t = n < 0 ? 0.9 : pts[n], a = 1 - Math.min(1, Math.abs(s - t) / 0.14); this.corpsB(0, 0, [[0, TENU]], s, dt); this.corpsC(C, [0.75, 0, 1.72], [[0.1, -0.5, 1.45], [0.1, 0.52, 1.4], [0.16, -0.2, 1.05], [mel(0.42, 0.14, a), mel(0.62, 0.24, a), mel(2.25, 1.52, a)]], dt, 0.22); this.vue([-0.5, 2.0, 1.75], [0.35, 0, 1.5], 46, 0.1, false); } },
      { duree: 0.8, debut: () => { this.peine = 0; this.B.groupe.visible = false; }, image: (k, s, dt) => { i3(s); const v = lisse(s, 0.2, 0.6); this.corpsC(C, [mel(0.7, 2.6, v), 0.3 * v, mel(1.6, 2.2, v)], [[0.3, -0.5, 1.4 + v], [0.3, 0.5, 1.4 + v], null, null], dt, -0.35 * v); this.vue([-R * v, 0, mel(1.6, 0.7, v)], [2, 0, 1.7], 66, 0.5 * (1 - v), true); r.paupieres(0.6 + 0.4 * k); } },
    ], () => { C.mains.fill(null); C.monte = 0; this.rendre(-R, this.pt(2, 0)); blesser(); });
  }
  /** Elle avait besoin d'un morceau. Elle garde tout. */
  mortC(C: Couseuse, fin: () => void) {
    const { r } = this; this.poser(C.p); let h = 0; const i1 = instants([[0, () => { this.bruit('saisit', 1.4); this.coup(1.6, 0.4); r.son.couper(0.05); }], [0.4, () => this.bruit('etrangle', 1)]]), i2 = instants([[0.1, () => this.bruit('gargouille', 1.3, 0.65)], [0.9, () => { this.bruit('craque', 1.2); this.coup(0.7); }], [1.35, () => { this.bruit('dechire', 1.4, 0.8); this.bruit('brise', 1.1); r.son.blesse(3); this.coup(1.5, 0.3); this.sang([0, 0.7, 1.9], [0.1, 1, 0.6], 80, 1.3); this.gore.tache(this.pt(0.1, 0.5), 1.1, true); }]]), i3 = instants([[0.3, () => { this.bruit('happe', 1.5, 0.8); this.coup(1.4); r.gicler(1, 1); r.gicler(-1, 1); }], ...[0.7, 1.05, 1.4, 1.75, 2.1].map((t): [number, () => void] => [t, () => { this.bruit('plante', 0.9, 1.5); this.bruit('serre', 0.7, 1.6); this.coup(0.4); }]), [2.35, () => { r.paupieres(0); }]]);
    this.jouer([
      { duree: 1.0, debut: () => { this.nerf = 0.9; this.eclairer([-0.1, 0.6, 2.2], 2.6, '#ffc79a'); }, image: (k, s, dt) => { i1(s); const q = doux(k); this.corpsC(C, [mel(1.6, 0.8, q), 0, mel(2, 1.66, q)], [[0.24, -0.34, 1.5], [0.2, 0.36, 1.42], [0.3, 0.1, 1.95], [0.6, 0.7, 2.4]], dt, 0.2); this.vue([-0.12 * q, 0, 1.62], [1.4, 0, 1.7], 66, 0.1 * Math.sin(s * 7), true); } },
      { duree: 2.0, debut: () => { this.peine = 1; this.sale = 0.5; this.eclairer([-0.6, 1.4, 2.8], 6, '#ffc79a'); }, image: (k, s, dt) => { i2(s); h = 0.75 * doux(Math.min(1, s / 1.2)); const e = 0.35 * lisse(s, 0.7, 1.4); this.corpsB(0, 0, [[0, TENU], [1.3, { ...TENU, ed: [-0.1, 0, -1.6], cd: [-0.05], eg: [-0.1, 0, 1.6], cg: [-0.05], hd: [0.1, 0, -0.55], hg: [0.1, 0, 0.55], gd: [0.1], gg: [0.1], tete: [-0.7] }]], s, dt); this.B.groupe.position.y += h; this.habit.suivre(this.B); this.corpsC(C, [0.7, 0, 1.75 + h * 0.75], [[0.02, -0.72 - e, 1.4 + h], [0.02, 0.72 + e, 1.4 + h], [0.05, 0.1, 0.9 + h], [0.35, 0.35, 2.6 + h]], dt, 0.1); this.vue([mel(-1.9, -1.5, k), mel(1.9, 1.5, k), mel(1.0, 1.25, k)], [0.3, 0, 1.45 + h * 0.8], 52, 0.06); } },
      { duree: 2.8, debut: () => { this.peine = 0; this.B.groupe.visible = false; this.sale = 1; this.nerf = 1; this.eclairer([-0.2, 0.3, 2.6], 2.4, '#ff9a7a'); }, image: (k, s, dt) => { i3(s); const q = lisse(s, 0, 0.32); this.corpsC(C, [mel(0.9, 0.24, q), 0.03 * Math.sin(s * 15), 2.36], [[0.1, -0.4, 2.2], [0.1, 0.4, 2.2], [0.3, 0.1, 2.9], [0.15, 0.25 * Math.sin(s * 9), 2.5]], dt, 0.02); if (s < 2.3) r.paupieres(1 - 0.75 * lisse(s, 0.5, 2.3)); this.vue([0, 0, 2.32], [1, 0.05 * Math.sin(s * 11), 2.34], mel(74, 92, k), 0.7 * lisse(s, 0.3, 2.3), true); } },
    ], () => { C.mains.fill(null); C.monte = 0; fin(); });
  }

  // ================================================================ LA RONDE
  private uneR(Q: Ronde, u: Une, av: number, co: number, y = 0, roulis = 0) { const p = this.pt(av, co); u.groupe.visible = true; u.groupe.position.copy(p).setY(p.y + y); u.groupe.rotation.set(0, Math.atan2(-this.e.x, -this.e.z) + (co ? -Math.atan2(co * this.c, av) : 0), roulis); const y_ = u.groupe.rotation.y, q = 1.62 * Math.sin(roulis); u.groupe.position.x += Math.cos(y_) * q; u.groupe.position.z -= Math.sin(y_) * q; void Q; }
  /** Un visage tourné du mauvais côté, contre le tien. */
  saisieR(Q: Ronde, u: Une, blesser: () => void) {
    const { r } = this; this.poser(u.p); const R = this.recul(1.8), autres = Q.l.filter((w) => w.la && w !== u).slice(0, 2), i1 = instants([[0, () => { this.bruit('masque', 1.3, 0.8); this.bruit('saisit', 1); this.coup(1.3); r.son.couper(0.05); }], [0.7, () => { this.noir(0.08); this.bruit('tourne', 1, 1.2); this.coup(0.5); }], [1.25, () => { this.noir(0.08); this.bruit('tourne', 1.1, 1.0); this.coup(0.7); }], [1.6, () => { this.bruit('fele', 1.2); r.son.blesse(2); r.retro.negatif = 0.05; this.coup(1.4, 0.4); r.gicler(1, 0.6); }]]), i2 = instants([[0, () => { this.bruit('effort', 1.2); this.bruit('poing', 1.1); this.coup(1.2); }], [0.12, () => { this.eclats([0.6, 0, 1.5], 60, '#8f897c'); this.bruit('brise', 0.9); }]]);
    this.jouer([
      { duree: 1.9, debut: () => { this.nerf = 0.4; this.sale = 0.4; this.eclairer([0, 0.5, 1.9], 1.9, '#d8dde8'); }, image: (k, s) => { i1(s); const q = s < 0.7 ? 0 : s < 1.25 ? 1 : 2; this.uneR(Q, u, [0.7, 0.54, 0.44][q], [0, 0.05, -0.03][q], 0, [0, 0.16, -0.24][q]); autres.forEach((w, i) => this.uneR(Q, w, 1.25 - 0.2 * q, (i ? -1 : 1) * (0.95 - 0.18 * q))); this.vue([0, 0, 1.62], [0.6, 0, 1.62], mel(62, 50, k), 0.05 * (q - 1), true); } },
      { duree: 0.62, image: (k, s) => { i2(s); const v = lisse(s, 0, 0.42); this.uneR(Q, u, 0.6 + 1.6 * v, 0, 0, 0.3 * v); this.vue([-R * v, 0, mel(1.6, 1.2, v)], [2, 0, 1.5], 66, 0.3 * (1 - v), true); r.paupieres(0.6 + 0.4 * k); } },
    ], () => { this.rendre(-R, this.pt(2, 0)); blesser(); });
  }
  /** Elles se redonnent la main. Tu es au milieu. */
  mortR(Q: Ronde, u: Une, fin: () => void) {
    const { r } = this; this.poser(u.p); const l = [u, ...Q.l.filter((w) => w !== u)], pas = [0, 0.7, 1.3, 1.8, 2.2, 2.5], i1 = instants([...pas.map((t, i): [number, () => void] => [t, () => { this.noir(0.09); this.bruit('tourne', 1, 1.2 - i * 0.08); this.bruit(i % 2 ? 'souffle' : 'masque', 0.9); this.coup(0.4 + 0.15 * i); }]), [2.9, () => { r.son.blesse(3); this.bruit('fele', 1.4, 0.8); r.retro.negatif = 0.08; }]]), i2 = instants([[0, () => { r.son.couper(0.2); this.bruit('choeur', 0.8); }], [1.7, () => this.bruit('brise', 1)], [2.6, () => r.paupieres(0)]]);
    const STATUE: Pose = { ...DEBOUT, torse: [0.1], tete: [0.35], ed: [-1.2, 0, -0.35], cd: [-1.3], eg: [-1.2, 0, 0.35], cg: [-1.3] };
    this.jouer([
      { duree: 3.1, debut: () => { this.nerf = 0.6; this.eclairer([0, 0.5, 1.95], 1.8, '#d8dde8'); }, image: (k, s) => { i1(s); const n = pas.filter((t) => s >= t).length; l.forEach((w, i) => { const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.52, d = 1.15 - 0.13 * n; this.uneR(Q, w, Math.cos(a) * d, Math.sin(a) * d * 1.1, 0, n > i ? (i % 2 ? 0.12 : -0.12) : 0); }); this.vue([0, 0, 1.6], [1, 0, 1.62], mel(74, 48, k), 0.18 * Math.sin(n * 1.7), true); r.joueur.arme.petrifier(k); } },
      { duree: 2.9, debut: () => { this.nerf = 0.15; this.eclairer([0.2, 0.1, 3.4], 7, '#cfd6e6'); }, image: (k, s, dt) => { i2(s); this.corpsB(0, 0, [[0, STATUE]], 0, dt * 0.02); l.forEach((w, i) => { const a = (i / 6) * 2 * Math.PI + 0.12 * k; this.uneR(Q, w, Math.cos(a) * 1.25, Math.sin(a) * 1.25); w.groupe.rotation.y = Math.atan2(this.P.x - w.groupe.position.x, this.P.z - w.groupe.position.z) + 0; }); this.vue([mel(-2.6, -3.2, k), mel(1.1, 1.5, k), mel(2.5, 2.9, k)], [0, 0, 1.2], 46, 0.04, true); } },
    ], () => { r.joueur.arme.petrifier(0); fin(); });
  }

  // ================================================================ AU BORD DE L'EAU
  /** Deux personnes assises. L'eau n'en montre qu'une, et ce n'est pas la bonne. */
  bord(E: Soeur, a: THREE.Vector3, vers: THREE.Vector3, eau: { value: number }, dire: (m: string, d: number) => void, fin: () => void) {
    const { r, T } = this; r.joueur.p.x = a.x; r.joueur.p.z = a.z; this.poser(vers); const i1 = instants([[1.2, () => dire('« Elle est où, maman ? »', 3)], [5.0, () => dire('« Tu t’en souviens plus. »', 3)]]), i2 = instants([[0.8, () => dire('« C’est pas grave. Moi aussi, j’oublie des choses. »', 4)], [5.2, () => dire('« Pas toi. »', 2.4)]]), i3 = instants([[1.5, () => { this.bruit('frisson', 1); }], [3.05, () => { this.bruit('surgit', 0.9); r.sursaut(0.4); this.coup(0.5); }]]); 
    const assis = (dt: number, tete = 0) => { this.corpsB(0, -0.36, [[0, { ...ASSIS, tete: [0.12, tete] }]], 0, dt); const p = this.pt(0.12, 0.42); E.p.x = p.x; E.p.z = p.z; E.but = null; E.siege = 0.02; E.cap = Math.atan2(this.e.x, this.e.z); E.face = E.cap; if (E.geste !== 'assise') E.faire('assise'); E.avancer(dt); };
    this.jouer([
      { duree: 8.0, debut: () => { this.nerf = 0.12; this.sale = 0; E.plante = true; E.haut = 0.16; this.eclairer([-0.9, 0.9, 1.5], 2.2, '#ffc890'); }, image: (k, s, dt) => { i1(s); assis(dt, s > 2 && s < 6 ? -0.4 : 0); E.regard = s > 1 && s < 4.4 ? this.pt(0.1, -0.36, 1.0) : this.pt(6, 0.4, -0.2); this.vue([mel(-3.0, -2.3, k), mel(0.7, 0.3, k), mel(1.5, 1.15, k)], [2.6, 0.06, 0.95], mel(50, 44, k), 0, true); } },
      { duree: 7.4, debut: () => { this.eclairer([1.3, -0.3, 1.2], 1.5, '#ffc890'); }, image: (k, s, dt) => { i2(s); assis(dt, -0.5); E.regard = s > 5 ? this.pt(0.1, -0.36, 0.95) : this.pt(3, 0.2, -0.5); this.vue([mel(2.0, 1.7, k), mel(0.5, 0.36, k), 0.78], [0.05, mel(0.02, 0.16, k), 0.66], mel(38, 32, k), 0.02, true); } },
      { duree: 5.0, debut: () => { this.eclairer([1.6, -0.2, 1.3], 2.2, '#cfe0ff'); this.sale = 0.1; }, image: (k, s, dt) => { i3(s); assis(dt); const p = this.pt(0, -0.36), g = T.habit.groupe; T.passer('pose'); T.p.copy(p); T.cap = Math.atan2(this.e.x, this.e.z); T.yeux(s < 1.5 ? 0 : 3.4); g.scale.y = Math.abs(g.scale.y); this.poserT({ ...ASSIS, tete: [0.12 - 0.62 * lisse(s, 3.0, 3.12), 0] }, dt); g.position.y = 2 * EAU - g.position.y; g.scale.y *= -1; g.updateMatrixWorld(true); eau.value = lisse(s, 0, 1.4); if (s > 1.2) r.joueur.arme.eclairer(p.clone().addScaledVector(this.e, 1.3).setY(EAU - 0.5), 5, '#bcd0ff'); this.vue([mel(4.6, 3.6, k), mel(0.3, -0.1, k), mel(0.9, 0.7, k)], [0, mel(0.05, -0.32, k), mel(0.0, -1.5, k)], mel(46, 32, k), 0.02, true); } },
    ], () => { eau.value = 0; const g = T.habit.groupe; g.scale.y = Math.abs(g.scale.y); T.vider(); E.plante = false; E.haut = 0; E.faire('rien'); this.rendre(-1.5, E.p); fin(); });
  }
  private poserT(p: Pose, dt: number) { const T = this.T; jouerPoses(T.s, [[0, p]], 0); T.habit.dt = dt; T.rafraichir(); }
}
