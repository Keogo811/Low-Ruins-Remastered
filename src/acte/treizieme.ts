// Le Treizième, ton Clone. Ton uniforme, en pierre ; sous la pierre, de la chair. Il se bat comme toi, sans rien qui le retienne.
import * as THREE from 'three';
import { Personnage } from '../perso';
import { atteindre, cadence, DEBOUT, foulee, jouerPoses, regarder, type Pose } from './allures';
import type { Chemins } from './chemins';
import { couteau } from './couteau';
import { surface } from './matieres';
import { Habit } from './modeles';
import { solActe } from './plan';

export type EtatT = 'absent' | 'pose' | 'ronde' | 'chasse' | 'arme' | 'rate' | 'inspecte' | 'saisit' | 'sonne' | 'marche' | /** Il entre là où il n'y a pas de porte. */ 'surgit';
export type Entree = 'toit' | 'vitre' | 'mur';
/** Comment il court en ce moment. On ne doit jamais pouvoir prendre son rythme. */
type Allure = 'course' | 'rue' | 'marche' | 'arret';
/** Le joueur marche à 3,15 m/s et court à 6. */
export const TREIZE = { ronde: 1.25, marche: 1.7, course: 5.05, rue: 7.7, sonne: 4.5, balles: 3, degats: 4, vue: 17, entend: 11, /** Il lève la lame, puis il frappe. */ arme: 0.66, allonge: 2.25 };
export interface VuT { t: number; j: THREE.Vector3; yeux: number; cache: boolean; /** Devant la place prise. */ devant: THREE.Vector3 | null; /** Il s'est trahi. */ trahi: boolean; /** Mètres à la ronde. */ bruit: number; lampe: boolean; accroupi: boolean; /** On le regarde. */ regarde: boolean; /** Il traverse l'instant. */ elan: boolean; chemins: Chemins; couvert(a: THREE.Vector3, b: THREE.Vector3): boolean }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep;

/** Un seul coup, de très haut, avec tout le poids. */
const COUP: [number, Pose][] = [[0, DEBOUT], [0.42, { y: 0.97, torse: [-0.24, 0.6], tete: [-0.1, -0.4], ed: [-2.75, 0, -0.35], cd: [-1.3], eg: [-1.0, 0, 0.2], cg: [-0.7], hg: [-0.45], gg: [0.3], hd: [0.15], gd: [0.15] }], [0.54, { torse: [-0.3, 0.7], ed: [-2.9, 0, -0.35] }], [0.66, { y: 0.78, torse: [0.95, -0.4], tete: [-0.4, 0.2], ed: [-1.05, 0.1, 0.15], cd: [-0.08], eg: [-0.2, 0, 0.5], cg: [-0.9], hg: [-1.0], gg: [1.2], hd: [0.35], gd: [0.5] }], [1.25, { y: 0.79, torse: [0.9, -0.38], ed: [-1.02, 0.1, 0.15] }], [1.6, { torse: [0.35, 0.2], ed: [-0.5, 0, -0.2], cd: [-0.7], y: 0.88 }], [2.2, DEBOUT]];

export class Treizieme {
  readonly s = new Personnage('nu'); readonly habit: Habit; p = V(); etat: EtatT = 'absent'; e = 0; cap = 0; /** Où il l'a vu, ou entendu, pour la dernière fois. */ su = V(); points: THREE.Vector3[] = []; /** À quel point il l'a repéré, 0 à 1. */ alerte = 0; /** Il ne quitte jamais la trace. */ acharne = false; /** Une statue parmi d'autres, qui attend qu'on passe. */ tapi = false; /** Depuis combien de temps il court après lui. */ poursuite = 0;
  /** Combien de fois de suite on l'a paré. */ pares = 0;
  /** Un bruit à aller voir, une seule fois. */ private appel: THREE.Vector3 | null = null;
  private i = 0; private balles = 0; private attente = 0; private dir = V(); private a = V(); private b = V(); private fait = false; private perdu = 0; private but = V(); private fin: () => void = () => {}; private v = 0; private allure = 0; private phase = 0; private rue = 0; private rage = -1; private coups = 0; private long = TREIZE.sonne; private feinte = false; private mode: Allure = 'course'; private tm = 0; private avantMode: Allure = 'course'; private bond: { k: Entree; a: THREE.Vector3; b: THREE.Vector3; t0: number; d: number; n: number } | null = null;
  ev: { pas(d: number, course: boolean): void; vu(): void; perd(): void; /** Il lève la lame. */ arme(): void; /** Son coup n'a rien trouvé. */ rate(): void; saisie(): void; touche(p: THREE.Vector3): void; tombe(): void; penche(): void; repart(): void; /** Il frappe la pierre, faute de mieux. */ cogne(fort: boolean): void; /** Son allure change. */ allure(a: Allure): void; /** Il allait partir. */ visage(): void; /** La lame passe à travers le drap, à côté de ta tête ; puis elle ressort. */ perce(sort: boolean): void; entre(k: Entree, quand: 'avant' | 'choc' | 'sol', p: THREE.Vector3): void } = { pas() {}, vu() {}, perd() {}, arme() {}, rate() {}, saisie() {}, touche() {}, tombe() {}, penche() {}, repart() {}, cogne() {}, allure() {}, visage() {}, perce() {}, entre() {} };
  readonly lame = couteau(true); private poing!: THREE.Group;
  constructor() {
    // les gants, les bras et le ventre ont trempé dans quelque chose
    const S: Record<string, number> = { cuir: 0.72, gomme: 0.4, drap: 0.3, gilet: 0.44, plaque: 0.34, capote: 0.34, poche: 0.32, sangle: 0.3, acier: 0.3, casque: 0.2 };
    this.habit = new Habit('brother', true, (n) => (/lueur/.test(n) ? undefined : surface('pierre', /cuir|gomme/.test(n) ? '#4d4941' : /capote|drap/.test(n) ? '#5b574f' : '#68645b', { corps: true, e: 2.4, f: 1.25, deux: true, sang: S[n] ?? 0.26 })));
    this.habit.k = 1.14; this.habit.desarmer(); this.habit.poing(0, 1); this.habit.poing(1, 0.42); this.poing = this.habit.prise(0); this.poing.add(this.lame); this.tenir(false); this.habit.groupe.visible = false; this.yeux(0);
  }
  /** Lame vers l'avant, ou pointe en bas pour frapper d'en haut. */
  tenir(bas: boolean) { this.lame.position.set(0, -0.088, 0.012); this.lame.rotation.set(bas ? -2.15 : 2.35, 0, 0); }
  get la() { return this.etat !== 'absent'; } get traque() { return this.etat === 'chasse' || this.etat === 'arme' || this.etat === 'rate' || this.etat === 'surgit' || this.etat === 'inspecte' || this.etat === 'saisit' || this.etat === 'sonne'; } /** Il marche, ou il ne bouge plus : c'est le moment d'avoir peur. */ get calme() { return this.etat === 'chasse' && (this.mode === 'marche' || this.mode === 'arret'); } get court() { return this.allure > 3.4; }
  /** Son coup part : c'est maintenant qu'on peut le parer. */ get parable() { return this.etat === 'arme' && this.e > 0.14; }
  yeux(k: number) { for (const m of this.habit.lueurs) m.emissiveIntensity = k; }
  passer(e: EtatT) { this.etat = e; this.e = 0; this.fait = false; this.tapi = false; this.rage = -1; this.habit.groupe.visible = e !== 'absent'; if (e !== 'arme') this.tenir(false); }
  vider() { this.passer('absent'); this.alerte = 0; this.acharne = false; this.poursuite = 0; this.allure = 0; }
  private placer(p: THREE.Vector3, vers: THREE.Vector3) { this.p.copy(p); this.p.y = solActe(p.x, p.z); this.cap = Math.atan2(vers.x - p.x, vers.z - p.z); this.alerte = 0; this.balles = 0; this.allure = 0; this.poursuite = 0; }
  /** Une statue comme les autres, sauf l'uniforme. */
  poser(p: THREE.Vector3, vers: THREE.Vector3, tend = false) { this.placer(p, vers); this.passer('pose'); this.yeux(0); foulee(this.s, { phase: 0.1, a: 0.15, t: 0 }); if (tend) this.s.tendreMain(1); this.s.tete.rotation.y = 0.1; this.suivre(); }
  /** Il se fige sur ton chemin, l'arme basse, et il attend. */
  tapir(p: THREE.Vector3, vers: THREE.Vector3) { this.poser(p, vers); this.tapi = true; }
  ronde(p: THREE.Vector3, points: THREE.Vector3[]) { if (this.etat === 'absent' || this.etat === 'pose') this.placer(p, points[0]); this.points = points; this.i = 0; this.appel = null; this.attente = 0; this.yeux(1.6); this.passer('ronde'); }
  chasser(p: THREE.Vector3 | null, j: THREE.Vector3) { if (p) this.placer(p, j); this.su.copy(j); this.perdu = 0; this.rue = -0.75; this.regler('course', 1.2 + Math.random()); this.yeux(2.6); this.passer('chasse'); this.ev.vu(); }
  private regler(m: Allure, d: number) { if (m !== this.mode) { this.avantMode = this.mode; this.mode = m; this.ev.allure(m); } this.tm = d; this.yeux(m === 'arret' ? 0 : m === 'rue' ? 6 : 2.6); }
  /** Jamais deux fois la même chose. Quand il ralentit, c'est qu'il va se jeter. */
  private changer(d: number) { const a = Math.random, calme = this.mode === 'marche' || this.mode === 'arret'; if (calme) { this.regler('rue', 0.8 + a() * 0.7); return; } const l: [Allure, number][] = [['course', this.mode === 'course' ? 0 : 4], ['rue', this.mode === 'rue' ? 0 : d > 3 ? 3.4 : 1], ['marche', this.poursuite > 3 && this.avantMode !== 'marche' ? 1.5 : 0], ['arret', this.poursuite > 4 && this.avantMode !== 'arret' ? 1.3 : 0]]; let q = a() * l.reduce((s, x) => s + x[1], 0), m: Allure = 'course'; for (const [k, w] of l) { if ((q -= w) < 0) { m = k; break; } } this.regler(m, m === 'course' ? 1.1 + a() * 2.4 : m === 'rue' ? 0.7 + a() * 0.75 : m === 'marche' ? 0.8 + a() * 1.2 : 0.35 + a() * 0.55); }
  /** Il tombe du toit, il traverse la vitre, il traverse le mur. `a` : d'où ; `b` : où il touche le sol. */
  surgir(k: Entree, a: THREE.Vector3, b: THREE.Vector3, j: THREE.Vector3, attente = k === 'toit' ? 0.95 : 0) { this.placer(b, j); this.su.copy(j); this.perdu = 0; this.passer('surgit'); this.e = -attente; this.habit.groupe.visible = false; this.bond = { k, a: a.clone(), b: this.p.clone(), t0: k === 'toit' ? 0.6 : k === 'vitre' ? 0.52 : 0.42, d: k === 'toit' ? 0.62 : k === 'vitre' ? 0.34 : 0.1, n: 0 }; this.yeux(5); this.p.copy(a); this.ev.entre(k, 'avant', b); }
  /** Il va là, sans rien regarder. */
  marcher(p: THREE.Vector3 | null, but: THREE.Vector3, v: number, fin: () => void = () => {}) { if (p) this.placer(p, but); this.but.copy(but); this.v = v; this.fin = fin; this.yeux(1.8); this.passer('marche'); }
  /** Il entend quelque chose. */
  alerter(p: THREE.Vector3) { if (this.etat !== 'ronde') return; this.appel = p.clone(); this.attente = 0; this.rage = -1; }
  /** À genoux pour un moment. */
  sonner(s: number) { this.passer('sonne'); this.long = s; this.balles = 0; }
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) { if (!this.la) return -1; let m = -1; for (const [h, r] of [[1.95, 0.22], [1.5, 0.36], [1.04, 0.32], [0.5, 0.27]]) { this.a.copy(this.p).add(this.b.set(0, h, 0)).sub(o); const l = this.a.dot(d); if (l < 0 || l > max + 0.4 || this.a.lengthSq() - l * l > r * r) continue; if (m < 0 || l < m) m = l; } return m; }
  toucher(p: THREE.Vector3, n = 1) { this.ev.touche(p); if (this.tapi) { this.passer('arme'); this.ev.arme(); return; } if (this.etat === 'pose' || this.etat === 'marche') return; this.balles += n; if (this.balles >= TREIZE.balles && this.etat !== 'sonne' && this.etat !== 'saisit') { this.sonner(TREIZE.sonne); this.ev.tombe(); } }
  private aller(b: THREE.Vector3, v: number, dt: number, c: VuT) { const ok = c.chemins.aller(this.p, b, v, dt, this.dir); this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 10); this.tourner(Math.atan2(this.dir.x, this.dir.z), dt * (v > 3 ? 7 : 4.5)); return ok; }
  private tourner(a: number, k: number) { const w = a - this.cap; this.cap += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, k); }
  avancer(dt: number, c: VuT) {
    if (this.etat === 'absent') return; this.e += dt; const dx = c.j.x - this.p.x, dz = c.j.z - this.p.z, d = Math.hypot(dx, dz) || 1, vers = Math.atan2(dx, dz); let v = 0, bas = 0, pen = 0;
    if (this.etat === 'pose') { if (!this.tapi) return; if (!c.cache && (d < 2.3 || (d < 3.4 && !c.regarde))) { this.yeux(3); this.passer('arme'); this.ev.arme(); } else return; }
    // voir : devant lui, sans mur entre deux ; la lampe porte loin, le corps baissé se perd
    this.a.set(this.p.x, this.p.y + 1.75, this.p.z); this.b.set(c.j.x, c.j.y + c.yeux, c.j.z); const devant = (dx * Math.sin(this.cap) + dz * Math.cos(this.cap)) / d, portee = TREIZE.vue * (c.lampe ? 1.3 : 0.8) * (c.accroupi ? 0.55 : 1), libre = d < portee && !c.couvert(this.a, this.b), voit = !c.cache && libre && (devant > 0.3 || d < 1.6), entend = !c.cache && d < c.bruit;
    if (this.etat === 'ronde') {
      if (voit) this.alerte = Math.min(1, this.alerte + dt * (d < 5 ? 2.2 : 0.75) * (c.accroupi ? 0.6 : 1)); else this.alerte = Math.max(0, this.alerte - dt * 0.25); if (entend && this.e > 0.5) { this.e = 0; this.alerter(c.j); }
      if (this.alerte >= 1) { this.chasser(null, c.j); } else if (this.alerte > 0.25 && voit) { this.rage = -1; this.tourner(vers, dt * 1.6); }
      else if (this.rage >= 0) { this.rage += dt; if (this.coups === 0 && this.rage > 0.66) { this.coups = 1; this.ev.cogne(true); } if (this.rage > 2.3) { this.rage = -1; this.attente = 0.9; } }
      else if (this.attente > 0) { this.attente -= dt; this.cap += Math.sin(this.e * 0.9) * dt * 0.7; } else { const q = this.appel ?? this.points[this.i]; if (!q || Math.hypot(q.x - this.p.x, q.z - this.p.z) < 0.7 || !this.aller(q, v = TREIZE.ronde, dt, c)) { if (this.appel) { this.appel = null; this.attente = 3; } else { this.i = (this.i + 1) % Math.max(1, this.points.length); if (Math.random() < 0.3) { this.rage = 0; this.coups = 0; } else this.attente = 1.2 + Math.random() * 1.8; } v = 0; } }
    } else if (this.etat === 'chasse') {
      if (voit || entend || (this.acharne && !c.cache)) { this.su.copy(c.j); this.perdu = 0; } else this.perdu += dt; this.poursuite += dt; this.rue += dt; // il se fige, puis il se rue ; il souffle, il repart
      if (c.cache) { this.passer('inspecte'); this.su.copy(c.devant ?? c.j); }
      else if (d < TREIZE.allonge && Math.abs(c.j.y - this.p.y) < 1.6 && !c.elan && this.rue > -0.3) { this.passer('arme'); this.feinte = Math.random() < 0.3; this.ev.arme(); }
      else if (this.rue < 0) this.tourner(vers, dt * 6); else { if ((this.tm -= dt) < 0) this.changer(d); const m = this.mode; v = m === 'arret' ? 0 : m === 'rue' ? TREIZE.rue : m === 'marche' ? TREIZE.marche : TREIZE.course * (c.regarde ? 0.94 : 1.07); if (v) this.aller(this.su, v, dt, c); else this.tourner(vers, dt * 8); if (this.perdu > 3 && Math.hypot(this.su.x - this.p.x, this.su.z - this.p.z) < 1.2) { this.alerte = 0; this.yeux(1.6); this.passer('ronde'); this.rage = 0; this.coups = 0; this.poursuite = 0; this.ev.perd(); } }
    } else if (this.etat === 'arme') { // la lame monte, puis tombe
      const T = TREIZE.arme + (this.feinte ? 0.2 : 0); this.tourner(vers, dt * 9); if (this.e < T && d > 1.05) { const w = Math.min(dt * (this.e < T - 0.25 ? 1.5 : 4.6), d - 1.0); c.chemins.aller(this.p, c.j, w / Math.max(dt, 0.001), dt, this.dir); }
      if (this.e >= T) { if (!c.cache && !c.elan && d < 1.75 && Math.abs(c.j.y - this.p.y) < 1.6) { this.passer('saisit'); this.pares = 0; this.ev.saisie(); } else { this.passer('rate'); this.ev.rate(); } }
    } else if (this.etat === 'rate') { if (this.e > 0.95) { this.passer('chasse'); this.rue = 0; this.regler('rue', 0.6 + Math.random() * 0.4); } }
    else if (this.etat === 'inspecte') { // il vient devant la place, et il compte
      const q = c.devant ?? this.su, r = Math.hypot(q.x - this.p.x, q.z - this.p.z); if (!c.cache) { this.chasser(null, c.j); this.rue = 0; }
      else if (r > 0.32 && !this.fait && this.e < 22) this.aller(q, v = r > 4 ? TREIZE.course * 0.8 : TREIZE.ronde * 1.25, dt, c); else { // il se penche ; il va partir ; il ne part pas
        if (!this.fait) { this.fait = true; this.e = 0; this.coups = 0; this.ev.penche(); } this.tourner(vers, dt * 3); const e = this.e; pen = lisse(e, 0.3, 1.9) * (1 - lisse(e, 6.7, 7.4)); if (this.coups === 0 && e > 4.35) { this.coups = 1; this.ev.visage(); this.yeux(7); } if (this.coups === 1 && e > 5.45) { this.coups = 2; this.ev.perce(false); this.yeux(3); } if (this.coups === 2 && e > 6.25) { this.coups = 3; this.ev.perce(true); }
        if (c.trahi && e > 0.8 && e < 6) { this.passer('saisit'); this.ev.saisie(); } else if (e > 7.6) { this.alerte = 0; this.yeux(1.6); this.poursuite = 0; this.ev.repart(); if (this.etat === 'inspecte') { this.passer('ronde'); this.attente = 0.4; } } }
    } else if (this.etat === 'surgit') { const b = this.bond!, t = this.e / b.t0; if (this.e >= 0) { if (b.n === 0) { b.n = 1; this.habit.groupe.visible = true; if (b.k !== 'toit') this.ev.entre(b.k, 'choc', b.a); } const q = Math.min(1, t); this.p.lerpVectors(b.a, b.b, q); if (b.k === 'toit') this.p.y = b.b.y + (b.a.y - b.b.y) * (1 - q * q); else if (b.k === 'vitre') this.p.y = b.a.y + (b.b.y - b.a.y) * q * q + 0.5 * Math.sin(q * 3.14) * (1 - q * 0.6); if (t >= 1 && b.n === 1) { b.n = 2; if (b.k === 'toit') this.ev.entre('toit', 'choc', b.b); else this.ev.entre(b.k, 'sol', b.b); } this.tourner(t < 1 && b.k !== 'toit' ? Math.atan2(b.b.x - b.a.x, b.b.z - b.a.z) : vers, dt * 9); if (this.e > b.t0 + b.d) { this.bond = null; this.passer('chasse'); this.rue = 0; this.poursuite = 0; this.su.copy(c.j); this.regler('rue', 0.9 + Math.random() * 0.5); this.ev.vu(); } }
    } else if (this.etat === 'saisit') { this.tourner(vers, dt * 10); if (this.e > 6) this.sonner(1.5); } // la mise en scène prend le relais
    else if (this.etat === 'sonne') { bas = Math.min(1, this.e * 3.2) * (1 - lisse(this.e, this.long - 1.1, this.long)); if (this.e > this.long) { this.chasser(null, c.j); this.rue = -0.2; } }
    else if (this.etat === 'marche') { this.aller(this.but, v = this.v, dt, c); if (Math.hypot(this.but.x - this.p.x, this.but.z - this.p.z) < 0.4) { const f = this.fin; this.fin = () => {}; f(); } }
    this.bouger(dt, c, v, bas, pen, d, vers);
  }
  /** La pose du moment. Tout part du poids : les hanches d'abord, la lame en dernier. */
  private bouger(dt: number, c: VuT, v: number, bas: number, pen: number, d: number, vers: number) {
    const S = this.s, e = this.e, L = (a: number, b: number) => lisse(e, a, b); this.allure += (v - this.allure) * Math.min(1, dt * 9); const x = this.allure, co = lisse(x, 2.6, 4.2), av = Math.floor(this.phase * 2 + 0.1); this.phase += x * cadence(Math.max(0.6, x), 1.14) * dt; if (Math.floor(this.phase * 2 + 0.1) !== av && x > 0.4) this.ev.pas(d, co > 0.5);
    // au pas : rien ne bouge que les jambes, et la tête ne vous lâche pas. À la course : tout le corps se jette
    const ru = this.etat === 'chasse' ? lisse(x, 5.4, 7.2) : 0; foulee(S, { phase: this.phase, a: Math.min(1, x / 0.9) * (0.88 + co * 0.12), course: co, bras: 0.16 + co * 1.2, coude: 9 + co * 72, penche: 0.03 + co * 0.36 + ru * 0.34, hanche: 0.32 + co * 0.8, t: c.t }); S.epaules[0].rotation.z -= 0.08 + 0.1 * co; S.epaules[1].rotation.z += 0.08 + 0.1 * co; if (co > 0.3) { S.epaules[0].rotation.x += 0.35 * co; S.torse.rotation.z += 0.07 * co * Math.sin(this.phase * 6.283); S.torse.rotation.y += 0.1 * co; }
    if (co < 0.5) { const l = 1 - co * 2; S.tete.rotation.x *= 1 - l; S.tete.rotation.z *= 1 - l; S.torse.rotation.x += 0.05 * l; S.epaules[1].rotation.x *= 1 - 0.6 * l; }
    const R = (o: THREE.Object3D, k: number, a: number, b = 0, g = 0) => { o.rotation.x += (a - o.rotation.x) * k; o.rotation.y += (b - o.rotation.y) * k; o.rotation.z += (g - o.rotation.z) * k; };
    if (this.etat === 'chasse' && this.rue < 0) { const k = lisse(this.rue, -0.75, -0.5) * (1 - lisse(this.rue, -0.12, 0)); R(S.torse, k, 0.3, 0.15); R(S.epaules[0], k, 0.35, 0, -0.62); R(S.epaules[1], k, 0.3, 0, 0.62); R(S.coudes[0], k, -0.75); R(S.coudes[1], k, -0.75); S.bassin.position.y -= 0.09 * k; } // tout son corps se serre
    if (this.etat === 'arme' || this.etat === 'rate') { const r = this.etat === 'rate', T = TREIZE.arme + (this.feinte ? 0.2 : 0), a = r ? 1 : L(0, 0.24), b = r ? 1 : L(T - 0.13, T), z = r ? L(0.45, 0.95) : 0, q = 1 - z; S.torse.rotation.set((-0.22 * a + 0.88 * b) * q, (0.62 * a - 1.15 * b) * q, 0); S.bassin.rotation.set(0.14 * b * q, (0.3 * a - 0.55 * b) * q, 0); R(S.epaules[0], a * q, -2.5 + 1.75 * b, 0.1, -0.5 + 0.75 * b); R(S.coudes[0], a * q, -1.35 + 1.15 * b); R(S.epaules[1], a * q, -1.15 - 0.2 * b, 0, 0.3); R(S.coudes[1], a * q, -0.75); R(S.hanches[1], a * q, -0.45 - 0.35 * b); R(S.genoux[1], a * q, 0.35 + 0.35 * b); R(S.hanches[0], a * q, 0.25 + 0.2 * b); S.bassin.position.y -= (0.06 * a + 0.12 * b) * q; }
    if (this.etat === 'ronde' && this.rage >= 0) jouerPoses(S, COUP, this.rage);
    if (this.etat === 'surgit' && this.bond) { const b = this.bond, t = e / b.t0, air = b.k === 'mur' ? 0 : lisse(t, 0, 0.3) * (1 - lisse(t, 0.85, 1)), sol = b.k === 'mur' ? 0 : lisse(t, 0.9, 1.02) * (1 - lisse(e, b.t0 + b.d * 0.7, b.t0 + b.d + 0.1)); if (b.k === 'mur') { S.torse.rotation.x += 0.4; R(S.epaules[1], 1, -1.9, 0, 0.1); R(S.coudes[1], 1, -1.3); } R(S.hanches[0], air, -1.5); R(S.genoux[0], air, 1.7); R(S.hanches[1], air, -0.5); R(S.genoux[1], air, 1.3); R(S.epaules[0], air, 0.7, 0, -0.9); R(S.epaules[1], air, -2.3, 0, 0.8); R(S.torse, air, 0.35); R(S.hanches[0], sol, -1.7); R(S.genoux[0], sol, 1.9); R(S.hanches[1], sol, -0.1); R(S.genoux[1], sol, 1.75); S.torse.rotation.x += (0.85 - S.torse.rotation.x) * sol; R(S.epaules[1], sol, -1.45, 0, 0.1); R(S.coudes[1], sol, -0.05); R(S.epaules[0], sol, 0.5, 0, -0.8); S.bassin.position.y += (0.42 - S.bassin.position.y) * sol; }
    if (this.etat === 'inspecte' && this.fait) { const part = L(3.3, 4.0) * (1 - L(4.33, 4.4)), snap = L(4.33, 4.4) * (1 - L(5.1, 5.5)), a = L(5.05, 5.32), b = L(5.37, 5.45), z = L(6.3, 7.2), q = 1 - z; S.torse.rotation.x += (0.5 + 0.1 * snap) * pen; S.torse.rotation.y += (0.45 * a - 0.8 * b) * q; S.bassin.position.y -= 0.16 * pen; R(S.hanches[0], pen * 0.7, -0.55); R(S.genoux[0], pen * 0.7, 0.75); R(S.hanches[1], pen * 0.7, 0.1); R(S.genoux[1], pen * 0.7, 0.45); R(S.epaules[1], pen, -0.7, 0, 0.35); R(S.coudes[1], pen, -0.9); R(S.epaules[0], a * q, -1.7, 0.1, -0.5 + 0.4 * b); R(S.coudes[0], a * q, -2.0 + 1.85 * b); S.tete.rotation.set(-0.42 * pen, 0.9 * part + 0.02 * Math.sin(e * 41) * snap, (0.55 * L(1.7, 3.1) * (1 - L(3.3, 3.8)) - 0.3 * snap) * pen); }
    if (bas > 0) { S.torse.rotation.x += 0.7 * bas; S.bassin.position.y += (0.53 - S.bassin.position.y) * bas; R(S.hanches[0], bas, -1.35); R(S.genoux[0], bas, 1.45); R(S.hanches[1], bas, -0.05); R(S.genoux[1], bas, 1.45); R(S.epaules[0], bas, -0.55, 0, -0.1); R(S.epaules[1], bas, -1.9, 0, 0.25); R(S.coudes[1], bas, -1.9); S.tete.rotation.x += 0.4 * bas; }
    this.suivre(dt); if (this.etat === 'inspecte' && pen > 0.02) { // son visage vient jusqu'au drap : le corps suit comme il peut
      const H = this.habit.os('head').getWorldPosition(this.a), m = L(0.3, 1.9), z = L(6.5, 7.3), D = (0.62 - 0.12 * L(1.9, 3.1) + 0.2 * L(3.3, 4.0) * (1 - L(4.33, 4.4)) - 0.16 * L(4.33, 4.4) + 0.12 * L(5.1, 5.45)) , ux = (this.p.x - c.j.x) / (d || 1), uz = (this.p.z - c.j.z) / (d || 1), g = this.s.groupe.position, k = m * (1 - z); g.x += (c.j.x + ux * D - H.x) * k; g.z += (c.j.z + uz * D - H.z) * k; g.y += (c.j.y + c.yeux - 0.02 - H.y - 0.07) * k; this.habit.suivre(S);
      const w = L(5.28, 5.45) * (1 - L(6.25, 6.9)); if (w > 0) this.bras(this.b.set(c.j.x - ux * (0.5 * L(5.32, 5.45) - 0.35) + uz * 0.2, c.j.y + c.yeux + 0.04, c.j.z - uz * (0.5 * L(5.32, 5.45) - 0.35) - ux * 0.2), w, c);
    } if (this.traque && bas < 0.3 && this.etat !== 'inspecte' && this.etat !== 'surgit') { regarder(S, this.b.set(c.j.x, c.j.y + c.yeux, c.j.z), 0.9); S.tete.rotation.z = 0.16 * Math.sin(c.t * 1.3) + (Math.sin(c.t * 17) > 0.93 ? 0.2 : 0); this.habit.suivre(S); } void vers;
  }
  /** Sa lame va exactement là. */
  private bras(ou: THREE.Vector3, k: number, c: VuT) { if (k <= 0) return; const H = this.habit, n = H.droite.slice(-1), w = (o: string) => H.os(`${o}_${n}`).getWorldPosition(V()), S = w('upperarm01'), E = w('lowerarm01'), W = w('wrist'), h = V(c.j.z - this.p.z, 0.4, -(c.j.x - this.p.x)).normalize(); atteindre(this.s, 0, S, [S.distanceTo(E), E.distanceTo(W)], ou, 0.32 * H.k, h, Math.min(1, k)); H.suivre(this.s); }
  private suivre(dt = 0) { this.s.groupe.position.copy(this.p); this.s.groupe.rotation.y = this.cap; this.habit.dt = dt; this.habit.suivre(this.s); }
  /** Après avoir touché à la pose à la main. */
  rafraichir() { this.suivre(); }
}
