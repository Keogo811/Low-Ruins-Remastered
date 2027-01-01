// La petite sœur. Rien n'est enregistré : elle marche, s'assoit, regarde, attend, et chaque geste se fond dans le suivant.
// Elle ne touche à rien. Rien ne la touche. Aucun miroir ne la montre.
import * as THREE from 'three';
import { Personnage } from '../perso';
import { atteindre, cadence, flotte, foulee, type Pose } from './allures';
import { decor, surface } from './matieres';
import { Habit } from './modeles';
import { solActe } from './plan';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, borne = THREE.MathUtils.clamp, tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Elle vient d'un autre dessin : on lui retire ses couleurs neuves, on la couvre de la même poussière que le reste. */
export const terne = (n: string, c: THREE.Color) => {
  if (/lueur/.test(n)) return undefined; const g = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, rouge = c.r > 0.2 && c.g < c.r * 0.12, peau = /peau|joue|levre|bouche|ombre_p|^v\d|reflet/.test(n), poil = /cheveux/.test(n), k = rouge ? 0.34 : peau ? 0.5 : poil ? 0.8 : 0.66, m = rouge ? 0.46 : peau ? 0.46 : poil ? 0.27 : 0.46, q = new THREE.Color(c.r + (g - c.r) * k, c.g + (g - c.g) * k, c.b + (g * 0.94 - c.b) * k).multiplyScalar(m);
  const o = surface(/cuir|gomme|caout/.test(n) ? 'pierre' : peau ? 'platre' : 'toile', '#ffffff', { corps: true, e: peau ? 1.4 : poil ? 5 : 3.4, f: peau ? 0.16 : poil ? 0.5 : 0.9, rugueux: peau ? 0.62 : poil ? 0.6 : 0.96, c: peau ? 0.35 : 0.8, deux: true, boue: peau || poil ? undefined : [-0.86, 0.72], poudre: peau ? undefined : poil ? 0.25 : 0.45 }); o.color.copy(q); return o;
};
export type Geste = 'rien' | 'assise' | 'accroupie' | 'blottie' | 'oreilles' | 'chut' | 'salut' | 'main' | 'montre' | 'yeux' | 'timide' | 'tourne' | 'prend' | 'touche' | 'suspend';
const TAILLE = 0.78, OS = ['bassin', 'torse', 'tete', 'ed', 'cd', 'md', 'eg', 'cg', 'mg', 'hd', 'gd', 'pd', 'hg', 'gg', 'pg'] as const, D2: Record<string, string> = {};
/** Ce que chaque geste fait du corps. `s` : depuis quand ; `t` : l'heure ; `h` : hauteur du siège. */
const GESTES: Record<Geste, (s: number, t: number, h: number) => Pose> = {
  rien: () => ({}), suspend: () => ({}),
  // les pieds ne touchent pas terre : ils se balancent, jamais tout à fait ensemble
  assise: (_s, t, h) => { const a = 0.34 * Math.sin(t * 2.1) * (0.6 + 0.4 * Math.sin(t * 0.31)), b = 0.34 * Math.sin(t * 2.1 + 2.6) * (0.6 + 0.4 * Math.sin(t * 0.31)); return { y: (h + 0.09) / TAILLE, bassin: [-0.03], torse: [0.13 + 0.03 * Math.sin(t * 0.7), 0, 0.04 * Math.sin(t * 1.05)], hd: [-1.52, 0, -0.07], gd: [1.22 + a], hg: [-1.52, 0, 0.07], gg: [1.22 + b], pd: [0.25], pg: [0.25], ed: [0.12, 0, -0.2], cd: [-0.22], eg: [0.12, 0, 0.2], cg: [-0.22] }; },
  accroupie: (_s, t) => ({ y: 0.4, bassin: [0.25], torse: [0.5 + 0.02 * Math.sin(t * 1.4)], hd: [-2.15, 0, -0.18], gd: [2.42], pd: [-0.42], hg: [-2.15, 0, 0.18], gg: [2.42], pg: [-0.42], ed: [-1.0, 0, 0.12], cd: [-1.2], eg: [-1.0, 0, -0.12], cg: [-1.2] }),
  blottie: (_s, t) => { const p = 0.03 * Math.sin(t * 6.1) * (0.5 + 0.5 * Math.sin(t * 0.9)); return { y: 0.17, bassin: [-0.12], torse: [0.5 + p, 0, p], tete: [0.6], hd: [-2.25, 0, -0.05], gd: [2.36], pd: [-0.1], hg: [-2.25, 0, 0.05], gg: [2.36], pg: [-0.1], ed: [-1.2, 0, 0.3], cd: [-1.15], eg: [-1.2, 0, -0.3], cg: [-1.15] }; },
  oreilles: (_s, t) => ({ y: 0.88, torse: [0.34 + 0.02 * Math.sin(t * 7), 0, 0], tete: [0.42], hd: [-0.5], gd: [0.72], pd: [-0.2], hg: [-0.42], gg: [0.66], pg: [-0.22] }),
  chut: () => ({ torse: [0.16], hd: [-0.25], gd: [0.4], hg: [-0.2], gg: [0.36] }),
  salut: (s) => ({ eg: [-2.5, 0, 0.5 + 0.34 * Math.sin(s * 9)], cg: [-0.35 - 0.2 * Math.sin(s * 9 + 0.7)], torse: [0, 0, 0.06 * Math.sin(s * 4.5)] }),
  main: (_s, t) => ({ eg: [-1.2 + 0.03 * Math.sin(t * 1.9), 0, 0.02], cg: [-0.22], mg: [-0.25], torse: [0.1, -0.12] }),
  montre: () => ({ torse: [0.04, 0.12] }),
  yeux: (_s, t) => ({ torse: [0.24, 0, 0.02 * Math.sin(t * 1.2)], tete: [0.32] }),
  // les mains derrière le dos, le bout du pied qui dessine
  timide: (_s, t) => ({ ed: [0.52, 0, 0.16], cd: [-0.55], eg: [0.52, 0, -0.16], cg: [-0.55], torse: [-0.05, 0.16 * Math.sin(t * 1.1)], hg: [0.12 + 0.1 * Math.sin(t * 1.7), 0, 0.1 + 0.07 * Math.cos(t * 1.7)], gg: [0.42], pg: [0.4] }),
  tourne: (_s, t) => ({ ed: [-0.15, 0, -1.35], cd: [-0.15], eg: [-0.15, 0, 1.35], cg: [-0.15], torse: [-0.1], tete: [-0.2, 0, 0.12 * Math.sin(t * 3)] }),
  touche: () => ({ torse: [0.16, -0.14] }),
  prend: () => ({ y: 0.5, bassin: [0.3], torse: [0.62], hd: [-1.95, 0, -0.12], gd: [2.1], pd: [-0.3], hg: [-1.7, 0, 0.12], gg: [2.2], pg: [-0.5], eg: [-0.8, 0, 0], cg: [-1.0] }),
};
void D2;
export class Soeur {
  readonly habit = new Habit('soeur', false, terne); readonly s = new Personnage('nu'); readonly groupe = new THREE.Group(); p = V(); cap = 0; v = 0; /** Là où elle va. */ but: THREE.Vector3 | null = null; /** À quelle vitesse elle voudrait aller. */ allure = 1.25; la = false; /** Ce qu'elle regarde. */ regard: THREE.Vector3 | null = null; /** Ce qu'elle montre, ou touche. */ cible = V(); /** Hauteur de ce sur quoi elle est assise. */ siege = 0.5; /** Vers où elle se tourne à l'arrêt. */ face: number | null = null; /** Elle marche les bras écartés, un pied devant l'autre. */ equilibre = 0; /** Elle sautille. */ sautille = 0; /** Au-dessus du sol : un rail, une barque. */ haut = 0; /** Elle se baisse, comme toi. */ bas = 0; /** Elle tremble, 0 à 1. */ peur = 0; geste: Geste = 'rien'; private depuis = 9; private avant: Geste = 'rien'; private w = 1; private poids: number[] = []; private t = Math.random() * 60; private phase = 0; private oeil = V(); private eq = 0; private sa = 0; private ba = 0; private porte = 1;
  /** Elle a planté sa torche à côté d'elle : ses deux mains sont libres. */ plante = false; readonly torche = new THREE.Group(); flamme: THREE.Object3D | null = null; /** D'où vient sa lumière. */ feu = V(); /** Elle la tient, ou l'a posée. */ aTorche = true; private poseT = V(); /** Où elle plante sa torche, quand le sol bouge. */ socle: THREE.Vector3 | null = null; surPas: (p: THREE.Vector3) => void = () => {}; private main0: THREE.Group;
  constructor(flamme?: THREE.Object3D) {
    this.habit.k = TAILLE; this.habit.poing(0, 0.85); this.habit.poing(1, 0.3); this.groupe.add(this.habit.groupe, this.torche); this.main0 = this.habit.prise(0); const b = new THREE.MeshStandardMaterial(); void b; const T = (r0: number, r1: number, h: number, y: number, c: string) => { const g = new THREE.CylinderGeometry(r0, r1, h, 10), n = g.attributes.position.count, a = new Float32Array(n * 4), q = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b, 1], i * 4); g.setAttribute('color', new THREE.BufferAttribute(a, 4)); const o = new THREE.Mesh(g, decor('bois', true)); o.position.y = y; o.castShadow = false; this.torche.add(o); }; T(0.017, 0.013, 0.42, 0.09, '#5d4632'); T(0.031, 0.022, 0.11, 0.31, '#1d1510'); if (flamme) { this.flamme = flamme; flamme.position.set(0, 0.33, 0); flamme.scale.setScalar(0.2); this.torche.add(flamme); } this.groupe.visible = false;
  }
  private teints: [THREE.MeshStandardMaterial, THREE.Color][] | null = null; private gris_ = 0;
  /** Elle est restée trop longtemps avec elles : 1, c'est de la pierre. */ gris(k: number) { if (k === this.gris_) return; this.gris_ = k; if (!this.teints) { const s = new Set<THREE.MeshStandardMaterial>(); this.habit.groupe.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.color) s.add(m); }); this.teints = [...s].map((m) => [m, m.color.clone()]); } const g = new THREE.Color('#8f897e'); for (const [m, c] of this.teints) m.color.copy(c).lerp(g, k); }
  poser(p: THREE.Vector3, vers?: THREE.Vector3) { this.p.copy(p); this.p.y = solActe(p.x, p.z); if (vers) this.cap = Math.atan2(vers.x - p.x, vers.z - p.z); this.la = true; this.v = 0; this.but = null; this.poids = []; this.w = 1; this.groupe.visible = true; }
  vider() { this.gris(0); this.la = false; this.groupe.visible = false; this.but = null; this.geste = this.avant = 'rien'; this.peur = 0; this.face = null; }
  faire(g: Geste, cible?: THREE.Vector3) { if (cible) this.cible.copy(cible); if (g === this.geste) return; this.avant = this.geste; this.geste = g; this.w = 0; this.depuis = 0; }
  aller(p: THREE.Vector3, allure = 1.25) { this.but = (this.but ?? V()).copy(p); this.allure = allure; }
  get arrivee() { return !this.but; } /** Sa tête. */ tete(v = V()) { return this.habit.os('head').getWorldPosition(v); }
  avancer(dt: number) {
    if (!this.la) return; this.t += dt; this.depuis += dt; const t = this.t, S = this.s, bouge = this.geste === 'rien' || this.geste === 'main' || this.geste === 'montre' || this.geste === 'chut' || this.geste === 'salut';
    // ---- le pas : elle prend le temps de partir, elle ralentit avant d'arriver, elle ne tourne pas d'un bloc
    let vb = 0; if (this.but) { const x = this.but.x - this.p.x, z = this.but.z - this.p.z, l = Math.hypot(x, z); if (l < 0.14) { this.but = null; } else if (bouge && this.w > 0.45) { const w = tour(Math.atan2(x, z) - this.cap); vb = Math.min(this.allure, 0.35 + l * 1.7) * (Math.abs(w) > 1.2 ? 0.15 : 1); this.cap += w * Math.min(1, dt * (this.allure > 2.5 ? 7 : 4)); } } else if (this.face !== null) this.cap += tour(this.face - this.cap) * Math.min(1, dt * 3);
    if (this.geste === 'tourne') this.cap += dt * 4.4 * lisse(this.w, 0.2, 1); this.v += (vb - this.v) * Math.min(1, dt * (vb > this.v ? 3.4 : 6)); if (this.v > 0.02 && this.but) { this.p.x += Math.sin(this.cap) * this.v * dt; this.p.z += Math.cos(this.cap) * this.v * dt; } this.p.y += (Math.max(-99, solActe(this.p.x, this.p.z)) + this.haut - this.p.y) * Math.min(1, dt * 12);
    const co = lisse(this.v, 2.1, 3.1), a = Math.min(1, this.v / 0.85), k = (x: number, b: number, q: number) => x + (b - x) * Math.min(1, dt * q); this.eq = k(this.eq, this.equilibre * Math.min(1, a + 0.3), 3); this.sa = k(this.sa, this.sautille * a * (1 - co), 4); this.ba = k(this.ba, this.bas * (1 - co), 5); const av = Math.floor(this.phase * 2 + 0.1); this.phase += this.v * cadence(Math.max(0.5, this.v), TAILLE) * dt; if (Math.floor(this.phase * 2 + 0.1) !== av && this.v > 0.3) this.surPas(this.p);
    foulee(S, { phase: this.phase, a, course: co, bras: 0.8 + 0.3 * co, coude: 18 + 40 * co, penche: 0.04 + 0.16 * co, hanche: 1.3, t });
    { // immobile, son poids passe d'une jambe à l'autre
      const n = t * 0.62, im = 1 - a, q = Math.sin(n) * im; S.bassin.position.x += 0.02 * q; S.bassin.rotation.z += 0.055 * q; S.torse.rotation.z -= 0.06 * q; S.torse.rotation.y += 0.06 * Math.sin(n * 0.6) * im; S.tete.rotation.z += 0.05 * Math.sin(n * 0.9) + 0.06 * q; const g = q > 0 ? 0 : 1; S.genoux[g].rotation.x += 0.18 * Math.abs(q); S.hanches[g].rotation.x -= 0.1 * Math.abs(q);
      if (this.sa > 0.01) { const h = Math.abs(Math.sin(this.phase * 6.283)), z = this.sa; S.bassin.position.y += 0.11 * h * z; for (const i of [0, 1]) { const f = Math.max(0, Math.sin(this.phase * 6.283 + i * Math.PI)); S.hanches[i].rotation.x -= 0.55 * f * z; S.genoux[i].rotation.x += 0.75 * f * z; } S.epaules[1].rotation.x += 0.4 * Math.sin(this.phase * 6.283) * z; }
      if (this.eq > 0.01) { const z = this.eq, w = 0.16 * flotte(t * 1.9, 3) * z; S.epaules[1].rotation.set(-0.1 * z, 0, (1.25 + w) * z); S.coudes[1].rotation.x = -0.2; S.epaules[0].rotation.set(-0.3 * z, 0, (-1.1 + w) * z); S.torse.rotation.z += w * 0.9; S.bassin.rotation.z -= w * 0.5; S.tete.rotation.z -= w * 0.6; for (const i of [0, 1]) S.hanches[i].rotation.z += (i ? -0.07 : 0.07) * z; }
      if (this.ba > 0.01) { const z = this.ba; S.bassin.position.y -= 0.2 * z; S.torse.rotation.x += 0.4 * z; for (const i of [0, 1]) { S.hanches[i].rotation.x -= 0.62 * z; S.genoux[i].rotation.x += 0.98 * z; S.pieds[i].rotation.x -= 0.3 * z; } S.tete.rotation.x -= 0.3 * z; } }
    // ---- la torche : le bras plié, la flamme loin du visage
    const tient = this.aTorche && !this.plante && this.geste !== 'oreilles' && this.geste !== 'yeux' && this.geste !== 'blottie' && this.geste !== 'tourne' ? 1 : 0; this.porte += (tient - this.porte) * Math.min(1, dt * 5); if (this.aTorche && this.porte > 0.02 && this.eq < 0.5) { const z = this.porte * (1 - this.eq * 2); this.vers(S.epaules[0], -0.62 + 0.05 * Math.sin(this.phase * 6.283) * a, 0.1, -0.3, z); this.vers(S.coudes[0], -1.35, 0, 0, z); }
    // ---- le geste, par-dessus : il arrive, il s'en va, il ne coupe rien
    this.w = Math.min(1, this.w + dt * (this.geste === 'oreilles' || this.geste === 'blottie' ? 3.2 : this.geste === 'assise' || this.avant === 'assise' ? 1.5 : 2.3)); const w = this.w * this.w * (3 - 2 * this.w); if (w < 1) this.poserGeste(this.avant, 1 - w); this.poserGeste(this.geste, w);
    if (this.peur > 0.01) { const f = this.peur; S.torse.rotation.x += 0.03 * Math.sin(t * 23) * f; S.tete.rotation.z += 0.025 * Math.sin(t * 27) * f; for (const i of [0, 1]) S.epaules[i].rotation.x += 0.03 * Math.sin(t * 25 + i) * f; }
    // ---- le regard : les yeux d'abord, les épaules un peu, jamais d'un coup
    S.groupe.position.copy(this.p); S.groupe.rotation.set(0, this.cap, 0); const cache = this.geste === 'blottie' || this.geste === 'oreilles' || this.geste === 'yeux' ? 1 - w : this.avant === 'blottie' || this.avant === 'yeux' ? w : 1;
    { const L = this.regard ? this.regard : this.p.clone().add(V(Math.sin(this.cap) * 5, 1.2, Math.cos(this.cap) * 5)); if (this.oeil.lengthSq() < 1) this.oeil.copy(L); this.oeil.lerp(L, 1 - Math.exp(-dt * 5)); const h = this.p.clone().add(V(0, 1.18 * (S.bassin.position.y / 0.95), 0)), y = borne(tour(Math.atan2(this.oeil.x - h.x, this.oeil.z - h.z) - this.cap), -1.5, 1.5), x = borne(-Math.atan2(this.oeil.y - h.y, Math.hypot(this.oeil.x - h.x, this.oeil.z - h.z)), -0.75, 0.6); this.yaw += (y - this.yaw) * Math.min(1, dt * 7); this.pit += (x - this.pit) * Math.min(1, dt * 7); S.torse.rotation.y += this.yaw * 0.24 * cache * (1 - co); S.tete.rotation.y += this.yaw * 0.7 * cache; S.tete.rotation.x += (this.pit - S.torse.rotation.x * 0.7) * cache; S.tete.rotation.z += -0.12 * this.yaw * cache; }
    this.articuler(dt); this.habit.dt = dt; this.habit.suivre(S); this.mains(this.avant, 1 - w); this.mains(this.geste, w); this.placerTorche(dt);
  }
  private yaw = 0; private pit = 0;
  /** Sa bouche : un trait sur un visage qui ne bouge pas. Quand elle parle, le trait s'ouvre. */ private bouche: THREE.Mesh | null = null; private dit = 0; private ouv = 0; private syl = 0;
  parler(s: number) { this.dit = s; }
  private articuler(dt: number) {
    if (!this.bouche) { const g = new THREE.CircleGeometry(1, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, -0.35 * p.getY(i) * 0 - 0.32 * (1 - p.getX(i) ** 2)); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4a1f1b', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide })); o.visible = false; this.habit.os('head').add(o); this.bouche = o; }
    this.dit -= dt; this.syl -= dt; if (this.syl < 0) { this.syl = 0.075 + Math.random() * 0.075; this.but_ = this.dit > 0 ? (Math.random() < 0.22 ? 0 : 0.35 + 0.65 * Math.random()) : 0; } this.ouv += (this.but_ - this.ouv) * Math.min(1, dt * 26); const o = this.bouche; o.visible = this.ouv > 0.06; o.position.set(BOUCHE[0], BOUCHE[1], BOUCHE[2]); o.rotation.x = BOUCHE[3]; o.scale.set(0.021 - 0.005 * this.ouv, 0.004 + 0.018 * this.ouv, 1);
  }
  private but_ = 0;
  private vers(o: THREE.Object3D, x: number, y: number, z: number, k: number) { o.quaternion.slerp(Q.setFromEuler(E.set(x, y, z)), k); }
  private poserGeste(g: Geste, k: number) { if (k <= 0 || g === 'rien') return; const S = this.s, q = GESTES[g](this.depuis, this.t, this.siege) as Record<string, number | number[]>, J: Record<string, THREE.Object3D> = { bassin: S.bassin, torse: S.torse, tete: S.tete, ed: S.epaules[0], cd: S.coudes[0], md: S.mains[0], eg: S.epaules[1], cg: S.coudes[1], mg: S.mains[1], hd: S.hanches[0], gd: S.genoux[0], pd: S.pieds[0], hg: S.hanches[1], gg: S.genoux[1], pg: S.pieds[1] }; for (const n of OS) { const v = q[n] as number[] | undefined; if (!v) continue; const torche = this.aTorche && !this.plante && this.porte > 0.4 && (n === 'ed' || n === 'cd') && g !== 'salut'; if (torche) continue; this.vers(J[n], v[0], v[1] ?? 0, v[2] ?? 0, k); } if (q.y !== undefined) S.bassin.position.y += ((q.y as number) - S.bassin.position.y) * k; }
  /** Les mains qui vont quelque part vraiment. */
  private mains(g: Geste, k: number) {
    if (k <= 0.01) return; const T = this.habit.os('head'), r = V(Math.cos(this.cap), 0, -Math.sin(this.cap)), f = V(Math.sin(this.cap), 0, Math.cos(this.cap)), ici = (d: number, a: number, h: number) => T.getWorldPosition(V()).addScaledVector(r, d).addScaledVector(f, a).add(V(0, h, 0)); // x positif du monde : sa gauche
    if (g === 'oreilles') { this.main(0, ici(-0.105, 0.02, 0.05), k, V(0, 0.2, 0).addScaledVector(r, -1)); this.main(1, ici(0.105, 0.02, 0.05), k, V(0, 0.2, 0).addScaledVector(r, 1)); } else if (g === 'yeux') { this.main(0, ici(-0.045, 0.12, 0.05), k, r.clone().negate()); this.main(1, ici(0.045, 0.12, 0.05), k, r.clone()); }
    else if (g === 'chut') this.main(1, ici(0.015, 0.13, -0.005), k, V(0, -1, 0).addScaledVector(r, 0.6)); else if (g === 'montre') { const S = this.habit.os('upperarm01_' + this.habit.gauche.slice(-1)).getWorldPosition(V()); this.main(1, S.add(this.cible.clone().sub(S).normalize().multiplyScalar(0.6)), k, V(0, -1, 0)); } else if (g === 'prend' || g === 'touche') this.main(1, this.cible, k, V(0, g === 'touche' ? -1 : -0.2, 0).addScaledVector(r, g === 'touche' ? 0.4 : 1)); else if (g === 'main') { /* la pose suffit */ }
  }
  private main(i: 0 | 1, ou: THREE.Vector3, k: number, coude: THREE.Vector3) { const H = this.habit, n = (i ? H.gauche : H.droite).slice(-1), w = (o: string) => H.os(`${o}_${n}`).getWorldPosition(V()), S = w('upperarm01'), E_ = w('lowerarm01'), W = w('wrist'); atteindre(this.s, i, S, [S.distanceTo(E_), E_.distanceTo(W)], ou, 0.06, coude, Math.min(1, k)); H.suivre(this.s); }
  private placerTorche(dt: number) {
    const o = this.torche; o.visible = this.aTorche; if (!this.aTorche) return; const m = this.main0; m.updateWorldMatrix(true, false); const P = m.getWorldPosition(V()), q = m.getWorldQuaternion(new THREE.Quaternion()), av = V(0, 0, 1).applyQuaternion(q); void av; const haut = V(Math.sin(this.cap) * 0.22, 1, Math.cos(this.cap) * 0.22).normalize(), Qh = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), haut); P.addScaledVector(V(0, -1, 0).applyQuaternion(q), 0.055);
    // posée : elle la plante à côté d'elle
    const cote = V(-Math.cos(this.cap) * 0.42, 0, Math.sin(this.cap) * 0.42).addScaledVector(V(Math.sin(this.cap), 0, Math.cos(this.cap)), 0.12).add(this.p); cote.y = this.p.y + 0.13; if (this.socle) this.poseT.copy(this.socle); else if (this.porte > 0.98) this.poseT.copy(cote); const k = lisse(this.porte, 0.1, 0.9); o.position.lerpVectors(this.poseT, P, k); o.quaternion.copy(Qh).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0.1)), 1 - k); this.feu.copy(o.position).addScaledVector(V(0, 1, 0).applyQuaternion(o.quaternion), 0.42); void dt;
    if (this.flamme) this.flamme.scale.set(0.2, 0.2 * (1 + 0.08 * Math.sin(this.t * 13)), 0.2);
  }
}
/** Où est sa bouche, sur l'os de la tête : x, y, z, bascule. */ export const BOUCHE = [0, 0.006, 0.1235, 0.45];
const Q = new THREE.Quaternion(), E = new THREE.Euler();
