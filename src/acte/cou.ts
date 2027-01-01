// Le Cou cassé : une image. Elle n'a pas d'épaisseur, pas de dos ; elle te fait toujours face. Elle ne supporte pas qu'on ne soit pas comme elle.
import * as THREE from 'three';
import { Dessin } from './encre';
import { solActe } from './plan';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export interface VuC { j: THREE.Vector3; cam: THREE.Vector3; /** De combien il penche la tête, 0 à 1. */ pench: number; libre(p: THREE.Vector3): boolean; treve: boolean }
export const COU = { /** À partir d'où l'on est comme elle. */ seuil: 0.72, /** Secondes entre deux sauts. */ rythme: 0.62, saut: 1.15, portee: 1.35, /** Ce qu'elle laisse pour changer de tête avec elle. */ delai: 1.25 };
export class Cou {
  readonly dessin = new Dessin(); readonly p = V(); la = false; /** Sa tête, droite. Il faut alors l'avoir droite aussi. */ droit = false; /** Depuis qu'elle a changé. */ depuis = 9; private tic = 0; /** Elle te laisse passer. */ contente = false; /** Combien de fois elle s'est approchée. */ pas = 0; fixe = false;
  ev: { saute(): void; change(): void; calme(): void } = { saute() {}, change() {}, calme() {} };
  get groupe() { return this.dessin.groupe; }
  constructor() { this.groupe.visible = false; }
  poser(p: THREE.Vector3, droit = false) { this.p.copy(p); this.p.y = solActe(p.x, p.z); this.la = this.groupe.visible = true; this.droit = droit; this.depuis = 9; this.tic = 0.9; this.contente = false; this.pas = 0; this.fixe = false; this.dessin.force = droit ? 3 : -1; this.groupe.position.copy(this.p); }
  vider() { this.la = this.groupe.visible = false; }
  /** Elle change de tête. Ça s'entend, avant que ça compte. */
  changer(droit = !this.droit) { if (droit === this.droit) return; this.droit = droit; this.depuis = 0; this.dessin.claquer(); this.ev.change(); }
  /** Vrai : elle l'a. */
  avancer(dt: number, c: VuC) {
    if (!this.la) return false; this.depuis += dt; const q = this.depuis; this.dessin.force = q < 0.5 ? (Math.floor(q * 18) % 2 ? 3 : 4) : this.droit ? 3 : this.contente ? 4 : -1; this.groupe.position.copy(this.p); this.dessin.avancer(dt, c.cam); if (q < 0.5) this.groupe.position.x += 0.03 * Math.sin(q * 90); if (this.fixe) return false;
    const comme = this.droit ? c.pench < 1 - COU.seuil : c.pench > COU.seuil, d = Math.hypot(c.j.x - this.p.x, c.j.z - this.p.z); if (comme) { if (!this.contente) { this.contente = true; this.ev.calme(); } this.tic = Math.max(this.tic, 0.5); return false; } this.contente = false; if (q < COU.delai || c.treve) return false;
    if ((this.tic -= dt) < 0) { this.tic = COU.rythme * (d > 7 ? 0.8 : 1); if (d <= COU.portee) return true; const k = Math.min(COU.saut, d - 1.0), n = this.p.clone().add(V(((c.j.x - this.p.x) / d) * k, 0, ((c.j.z - this.p.z) / d) * k)); if (c.libre(n)) this.p.copy(n); this.p.y = solActe(this.p.x, this.p.z); this.pas++; this.dessin.claquer(); this.ev.saute(); }
    return false;
  }
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) { if (!this.la) return -1; for (const [h, r] of [[2.2, 0.3], [1.5, 0.34], [0.8, 0.34]]) { const a = V(this.p.x, this.p.y + h, this.p.z).sub(o), l = a.dot(d); if (l > 0 && l < max && a.lengthSq() - l * l < r * r) return l; } return -1; }
}
