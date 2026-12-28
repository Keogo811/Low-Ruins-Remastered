// Le Vitrier : du cristal qui a pris forme d'homme, et qui ne reflète que le ciel. Il ne bouge que si tu bouges. À l'œil, il n'y a rien.
import * as THREE from 'three';
import CORPS from '../../modeles/vitrier.gz'; import VERRE from '../../modeles/vitrier_verre.gz';
import { Personnage } from '../perso';
import { cadence, foulee, jouerPoses, regarder, type Pose } from './allures';
import type { Chemins } from './chemins';
import { verre } from './encre';
import { solActe } from './plan';
import { lire, peau, tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep;
type Os = 'bassin' | 'torse' | 'tete' | 'ed' | 'cd' | 'md' | 'eg' | 'cg' | 'mg' | 'hd' | 'gd' | 'pd' | 'hg' | 'gg' | 'pg';
/** Où sont ses os au repos, et qui les porte. Vient de la sculpture. */
const REPOS: [Os, Os | null, number, number, number][] = [['bassin', null, 0, 1.284, 0.007], ['torse', 'bassin', 0, 1.469, -0.016], ['tete', 'torse', 0, 1.976, 0.016], ['ed', 'torse', -0.22, 1.849, 0.022], ['cd', 'ed', -0.205, 1.522, 0.022], ['md', 'cd', -0.211, 1.293, 0.221], ['eg', 'torse', 0.22, 1.849, 0.022], ['cg', 'eg', 0.205, 1.522, 0.022], ['mg', 'cg', 0.211, 1.293, 0.221], ['hd', 'bassin', -0.12, 1.277, -0.004], ['gd', 'hd', -0.162, 0.703, 0.032], ['pd', 'gd', -0.214, 0.118, 0.017], ['hg', 'bassin', 0.12, 1.277, -0.004], ['gg', 'hg', 0.162, 0.703, 0.032], ['pg', 'gg', 0.214, 0.118, 0.017]];
/** Ses arrêts. Il n'y a pas d'entre-deux. */
const ARRETS: Pose[] = [
  { torse: [0.18, 0.25], tete: [0.1, -0.3, 0.45], ed: [-1.5, 0, -0.25], cd: [-0.5], eg: [-0.35, 0, 0.35], cg: [-1.2] }, { torse: [0.34, -0.3], tete: [-0.1, 0.35, -0.35], ed: [-0.4, 0, -0.5], cd: [-1.5], eg: [-2.0, 0, 0.2], cg: [-0.35] },
  { torse: [0.45, 0], tete: [-0.35, 0, 0.9], ed: [-1.2, 0.2, -0.3], cd: [-0.9], eg: [-1.25, -0.2, 0.3], cg: [-0.8] }, { torse: [-0.1, 0.1], tete: [0.35, 0, -0.2], ed: [-0.1, 0, -0.9], cd: [-0.7], eg: [-0.1, 0, 0.9], cg: [-0.7] },
];
export type EtatV = 'absent' | 'dort' | 'suit' | 'prend' | 'brise';
export interface VuV { j: THREE.Vector3; /** Vitesse de Brother. */ v: number; regard: THREE.Vector3; chemins: Chemins; t: number; treve: boolean }
export class Vitrier {
  readonly groupe = new THREE.Group(); readonly s = new Personnage('nu'); p = V(); cap = 0; etat: EtatV = 'absent'; e = 0; /** Coups reçus. */ coups = 0; /** On l'a vu, une fois, dans l'éclat. */ connu = false; /** À quel point on le voit, 0 à 1. */ vu = 0; /** Secondes pendant lesquelles on sait encore où il est, après l'avoir vu dans l'éclat. */ memoire = 0;
  private os = {} as Record<Os, THREE.Bone>; private uVu = { value: 0 }; private uT = { value: 0 }; private uB = { value: 0 }; private phase = 0; private depuis = 0; private arret = 0; private dir = V(); private corps: THREE.Object3D[] = [];
  ev: { tinte(p: THREE.Vector3, d: number): void; prend(): void; touche(p: THREE.Vector3): void; brise(p: THREE.Vector3): void } = { tinte() {}, prend() {}, touche() {}, brise() {} };
  constructor() {
    const l = REPOS.map(([n]) => { const b = new THREE.Bone(); this.os[n] = b; return b; }); REPOS.forEach(([n, p, x, y, z]) => { const q = p && REPOS.find((o) => o[0] === p)!; this.os[n].position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0)); if (p) this.os[p].add(this.os[n]); }); this.groupe.visible = false; this.groupe.scale.setScalar(1.1);
    l[0].updateMatrixWorld(true); const sk = new THREE.Skeleton(l); const chair = this.cacher(peau(), true), cristal = this.cacher(verre(), false);
    void Promise.all([lire(CORPS), lire(VERRE)]).then(([a, b]) => { let premier = true; for (const [g, m] of [[a, chair], [b, cristal]] as const) { const q = g.userData.os as Uint8Array, o = tenir(g, m, l, (i) => [q[i], 0, 0]); if (premier) { o.add(l[0]); premier = false; } o.bind(sk, new THREE.Matrix4()); this.groupe.add(o); this.corps.push(o); } this.groupe.traverse((o) => { o.layers.mask = this.groupe.layers.mask; }); });
  }
  /** Il se fond dans ce qu'il y a derrière : il n'en reste qu'un bord, qui tremble. */
  private cacher(m: THREE.MeshStandardMaterial, chair: boolean) {
    const f = m.onBeforeCompile.bind(m), c = m.customProgramCacheKey(); m.transparent = true; m.onBeforeCompile = (s, r) => { f(s, r); s.uniforms.uVu = this.uVu; s.uniforms.uT = this.uT; s.uniforms.uB = this.uB; s.fragmentShader = 'uniform float uVu,uT,uB;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n{ float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6); float d=length(vViewPosition); float g=fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.98,78.2)))*43758.5); float bord=${chair ? '0.' : 'fr*fr*(.022+.02*sin(uT*1.7+d*3.))*smoothstep(1.2,3.5,d)'}; if(uVu<.985&&g>max(uVu,.0)+${chair ? '0.' : '.999'}) discard; gl_FragColor.a=max(uVu,bord); }`); }; m.customProgramCacheKey = () => c + '|cache' + chair; return m;
  }
  get la() { return this.etat !== 'absent' && this.etat !== 'brise'; } tete(v = V()) { return this.os.tete.getWorldPosition(v).add(V(0, 0.12, 0)); }
  passer(e: EtatV) { this.etat = e; this.e = 0; this.groupe.visible = e !== 'absent' && e !== 'brise'; }
  vider() { this.passer('absent'); this.coups = 0; }
  poser(p: THREE.Vector3, vers: THREE.Vector3, e: EtatV = 'dort') { this.p.copy(p); this.p.y = solActe(p.x, p.z); this.cap = Math.atan2(vers.x - p.x, vers.z - p.z); this.passer(e); this.arret = Math.floor(Math.random() * ARRETS.length); this.depuis = 0; this.figer(); }
  /** Repose le corps là où il est. */ poserLa() { this.figer(); }
  /** Dans l'éclat, il est tout entier. */ refleter(oui: boolean) { this.uVu.value = oui ? 1 : this.vu; const plein = oui || this.vu > 0.6; for (const o of this.corps) { o.castShadow = plein; ((o as THREE.Mesh).material as THREE.Material).depthWrite = plein; } }
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) { if (!this.la) return -1; let m = -1; for (const [h, r] of [[1.95, 0.2], [1.5, 0.34], [1.0, 0.3], [0.45, 0.26]]) { const a = this.p.clone().add(V(0, h, 0)).sub(o), l = a.dot(d); if (l < 0 || l > max + 0.4 || a.lengthSq() - l * l > r * r) continue; if (m < 0 || l < m) m = l; } return m; }
  toucher(p: THREE.Vector3, n = 1) { if (!this.la || this.etat === 'prend') return; this.connu = true; this.vu = 0.7; this.memoire = 6; this.coups += n; if (this.coups >= 4) { this.passer('brise'); this.ev.brise(p); } else { this.passer('suit'); this.ev.touche(p); } }
  avancer(dt: number, c: VuV) {
    this.uT.value = c.t; if (!this.la) return; this.e += dt; const dx = c.j.x - this.p.x, dz = c.j.z - this.p.z, d = Math.hypot(dx, dz) || 1; this.memoire = Math.max(0, this.memoire - dt); const but = this.etat === 'prend' ? 1 : this.connu ? (0.03 + 0.07 * lisse(c.v, 0.5, 3)) * lisse(this.memoire, 0, 3) : 0; this.vu += (but - this.vu) * Math.min(1, dt * (but > this.vu ? 5 : 0.8)); this.refleter(false);
    if (this.etat === 'suit' && !c.treve && c.v > 0.25) { // exactement tant que tu marches, et un peu plus vite que toi
      const v = Math.min(5.6, c.v * (d > 9 ? 1.45 : d > 3.2 ? 1.12 : 0.98)) * dt; c.chemins.aller(this.p, c.j, v / dt, dt, this.dir); this.p.y += (solActe(this.p.x, this.p.z) - this.p.y) * Math.min(1, dt * 10); this.phase += v * cadence(1.4, 1.1); this.depuis += v; const w = Math.atan2(dx, dz) - this.cap; this.cap += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 6);
      if (this.depuis > 0.62) { this.depuis = 0; let a = Math.floor(Math.random() * ARRETS.length); if (a === this.arret) a = (a + 1) % ARRETS.length; this.arret = a; this.ev.tinte(this.p, d); }
      this.figer(c.j); if (d < 1.12) { this.passer('prend'); this.ev.prend(); }
    }
  }
  /** Une pose, et c'est tout : il passe de l'une à l'autre sans qu'on voie comment. */
  private figer(vers?: THREE.Vector3) { const S = this.s; jouerPoses(S, [[0, ARRETS[this.arret]]], 0); const T = new Map([...S.epaules, ...S.coudes, S.torse, S.tete].map((o) => [o, o.rotation.clone()])); foulee(S, { phase: this.phase, a: 1, t: 0, penche: 0.1 }); T.forEach((r, o) => o.rotation.copy(r)); S.groupe.position.copy(this.p); S.groupe.rotation.y = this.cap; if (vers) regarder(S, vers.clone().setY(vers.y + 1.6), 0.85); this.suivre(); }
  /** Son visage, exactement là, tourné vers quelqu'un : le corps suit comme il peut. */
  approcher(ou: THREE.Vector3, vers: THREE.Vector3, roulis = 0) { const t = this.os.tete, g = this.groupe; g.updateMatrixWorld(true); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(vers, ou, V(0, 1, 0))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), roulis)); t.quaternion.copy(t.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); t.updateMatrixWorld(true); g.position.add(ou.clone().sub(t.localToWorld(V(0, 0.06, 0.1)))); g.updateMatrixWorld(true); }
  /** Prend la pose de son squelette. */
  suivre() {
    const S = this.s, o = this.os, g = this.groupe; g.position.copy(S.groupe.position); g.rotation.copy(S.groupe.rotation); const c = (n: Os, q: THREE.Object3D, k = 0) => { o[n].quaternion.copy(q.quaternion); if (k) o[n].quaternion.multiply(PLI.setFromAxisAngle(X, k)); }; const h = S.bassin.position; o.bassin.position.set(h.x * 1.2, 1.284 + (h.y - 0.95) * 1.32, 0.007 + h.z * 1.2);
    c('bassin', S.bassin); c('torse', S.torse); c('tete', S.tete); c('ed', S.epaules[0]); c('eg', S.epaules[1]); c('cd', S.coudes[0], 0.72); c('cg', S.coudes[1], 0.72); c('md', S.mains[0], -0.3); c('mg', S.mains[1], -0.3); c('hd', S.hanches[0]); c('hg', S.hanches[1]); c('gd', S.genoux[0]); c('gg', S.genoux[1]); c('pd', S.pieds[0]); c('pg', S.pieds[1]); g.updateMatrixWorld(true);
  }
}
const PLI = new THREE.Quaternion(), X = V(1, 0, 0);
