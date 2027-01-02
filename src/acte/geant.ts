// Le géant de pierre. Il joue. Il ne sait pas que nous sommes là, et il ne le saura jamais.
import * as THREE from 'three';
import CORPS from '../../modeles/geant.gz';
import { plier, pointer } from './membres';
import { lire, peau, tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
type Os = 'bassin' | 'torse' | 'tete' | 'ed' | 'cd' | 'md' | 'eg' | 'cg' | 'mg' | 'hd' | 'gd' | 'pd' | 'hg' | 'gg' | 'pg';
const REPOS: [Os, Os | null, number, number, number][] = [['bassin', null, 0, 1.064, 0.007], ['torse', 'bassin', 0, 1.218, -0.016], ['tete', 'torse', 0, 1.56, 0.015], ['ed', 'torse', -0.207, 1.535, 0.022], ['cd', 'ed', -0.194, 1.262, 0.022], ['md', 'cd', -0.199, 1.071, 0.217], ['eg', 'torse', 0.207, 1.535, 0.022], ['cg', 'eg', 0.194, 1.262, 0.022], ['mg', 'cg', 0.199, 1.071, 0.217], ['hd', 'bassin', -0.113, 1.058, -0.004], ['gd', 'hd', -0.153, 0.579, 0.032], ['pd', 'gd', -0.202, 0.092, 0.016], ['hg', 'bassin', 0.113, 1.058, -0.004], ['gg', 'hg', 0.153, 0.579, 0.032], ['pg', 'gg', 0.202, 0.092, 0.016]];
const ID: Os[] = ['bassin', 'torse', 'tete', 'ed', 'cd', 'md', 'eg', 'cg', 'mg', 'hd', 'gd', 'pd', 'hg', 'gg', 'pg'];
export const TAILLE_G = 17;
export class Geant {
  readonly groupe = new THREE.Group(); private os = {} as Record<Os, THREE.Bone>; private r = {} as Record<Os, THREE.Vector3>; /** Où vont ses mains, dans le monde. 0 : la droite. */ mains = [V(), V()]; private cur = [V(), V()]; /** Ce qu'il regarde. */ regard = V(); private vue = V(); private t = 0; private pret = false;
  constructor() {
    for (const [n, , x, y, z] of REPOS) { this.os[n] = new THREE.Bone(); this.r[n] = V(x, y, z); } for (const [n, p, x, y, z] of REPOS) { const q = p ? this.r[p] : V(); this.os[n].position.set(x - q.x, y - q.y, z - q.z); if (p) this.os[p].add(this.os[n]); }
    const l = ID.map((n) => this.os[n]); this.os.bassin.updateMatrixWorld(true); const sk = new THREE.Skeleton(l); this.groupe.scale.setScalar(TAILLE_G); const enf = new Map<Os, Os[]>(); for (const [n, p] of REPOS) if (p) enf.set(p, [...(enf.get(p) ?? []), n]); const par = Object.fromEntries(REPOS.map(([n, p]) => [n, p])) as Record<Os, Os | null>, R: Partial<Record<Os, number>> = { torse: 0.13, tete: 0.09, ed: 0.1, eg: 0.1, cd: 0.07, cg: 0.07, md: 0.05, mg: 0.05, hd: 0.13, hg: 0.13, gd: 0.09, gg: 0.09, pd: 0.07, pg: 0.07 };
    void lire(CORPS).then((g) => { const q = g.userData.os as Uint8Array, o = tenir(g, peau({ humide: false, e: 0.9, f: 1.3 }), l, (i, p) => { const n = ID[q[i]]; let m = n, k = 0; const pp = par[n]; if (pp) { const d = p.distanceTo(this.r[n]) / R[n]!; if (d < 1) { m = pp; k = 0.5 * (1 - d); } } for (const c of enf.get(n) ?? []) { const d = p.distanceTo(this.r[c]) / R[c]!; if (d < 1 && 0.5 * (1 - d) > k) { m = c; k = 0.5 * (1 - d); } } return [ID.indexOf(n), ID.indexOf(m), k]; }); o.add(this.os.bassin); o.bind(sk, new THREE.Matrix4()); this.groupe.add(o); this.pret = true; }); this.groupe.visible = false;
  }
  poser(p: THREE.Vector3, cap: number) { this.groupe.position.copy(p); this.groupe.rotation.y = cap; this.groupe.updateMatrixWorld(true); for (const i of [0, 1]) { this.mains[i].copy(this.groupe.localToWorld(V(i ? 0.3 : -0.3, 0.35, 0.45))); this.cur[i].copy(this.mains[i]); } }
  /** Où est la paume, vraiment. */ paume(i: number, v = V()) { return this.os[i ? 'mg' : 'md'].localToWorld(v.set(0, -0.085, 0.085)); }
  /** Debout, il marche. `phase` : un cycle, deux pas ; `pli` : il se penche ; `tient` : sa main tient quelque chose. */
  marcher(dt: number, phase: number, pli: number, tient = false) {
    if (!this.pret) return; const o = this.os, g = this.groupe, w = phase * 6.283; let b = 0; for (const [h, k, p, d] of [['hd', 'gd', 'pd', 0], ['hg', 'gg', 'pg', Math.PI]] as const) { const s = Math.sin(w + d), a = -0.42 * s - 0.08, q = Math.max(0, Math.cos(w + d)) * 0.8 + 0.1; o[h].rotation.set(a, 0, 0); o[k].rotation.set(q, 0, 0); o[p].rotation.set(-a - q, 0, 0); b = Math.max(b, 0.48 * Math.cos(a) + 0.49 * Math.cos(a + q)); }
    o.bassin.position.set(0.03 * Math.cos(w), b + 0.1, 0); o.bassin.rotation.set(0.45 * pli, -0.1 * Math.sin(w), 0.04 * Math.cos(w)); o.torse.rotation.set(0.1 + 0.8 * pli, 0.18 * Math.sin(w), 0); o.tete.rotation.set(0.25 - 0.5 * pli, 0, 0.12 * Math.sin(w * 0.5)); for (const [e, c, d] of [['ed', 'cd', 1], ['eg', 'cg', -1]] as const) { o[e].rotation.set(0.25 * d * Math.sin(w), 0, 0); o[c].rotation.set(0, 0, 0); }
    g.updateMatrixWorld(true); if (!tient) { for (const i of [0, 1]) { this.paume(i, this.mains[i]); this.cur[i].copy(this.mains[i]); } return; } this.cur[0].lerp(this.mains[0], 1 - Math.exp(-dt * 2.6)); const T = o.torse, inv = M.copy(T.matrixWorld).invert(), but = this.cur[0].clone().applyMatrix4(inv), s = o.ed.position.clone(), l1 = this.r.cd.distanceTo(this.r.ed), l2 = this.r.md.distanceTo(this.r.cd), q = plier(s, but, l1, l2, V(-0.9, -0.2, -0.5)); pointer(o.ed, this.r.cd.clone().sub(this.r.ed), q.clone().sub(s)); const d = but.clone().sub(q).applyQuaternion(o.ed.quaternion.clone().invert()); pointer(o.cd, this.r.md.clone().sub(this.r.cd), d); o.md.rotation.set(0.6, 0, 0); g.updateMatrixWorld(true);
  }
  /** Couché sur le ventre, le menton par terre. `f` : ses côtes ; `l` : il lève la tête. */
  dormir(p: THREE.Vector3, cap: number, f: number, l = 0) {
    if (!this.pret) return; const o = this.os, g = this.groupe; g.visible = true; g.position.copy(p); g.rotation.set(0, cap, 0); o.bassin.position.set(0, 0.14, 0); o.bassin.rotation.set(1.5, 0, 0); o.torse.rotation.set(-0.06 - 0.03 * f - 0.25 * l, 0.1, 0); o.tete.rotation.set(-1.12 - 0.3 * l, 0.14, 0.2 - 0.2 * l);
    o.ed.rotation.set(-0.5, 0, -0.55); o.cd.rotation.set(-1.9, 0, 0.3); o.md.rotation.set(0.2, 0, 0); o.eg.rotation.set(-0.3, 0, 0.35); o.cg.rotation.set(-0.4, 0, 0); o.mg.rotation.set(0.2, 0, 0); o.hd.rotation.set(0.1, 0, -0.25); o.gd.rotation.set(0.35, 0, 0); o.hg.rotation.set(-0.7, 0, 0.5); o.gg.rotation.set(1.3, 0, 0); o.pd.rotation.set(0.9, 0, 0); o.pg.rotation.set(0.7, 0, 0); g.updateMatrixWorld(true);
  }
  /** Où est son visage. */ visage(v = V()) { return this.os.tete.localToWorld(v.set(0, 0.09, 0.08)); }
  /** Assis en tailleur. Le poids de la pierre est dans le retard. */
  avancer(dt: number, vite = 2.2) {
    if (!this.pret) return; const t = (this.t += dt), o = this.os, g = this.groupe; for (const i of [0, 1]) this.cur[i].lerp(this.mains[i], 1 - Math.exp(-dt * vite)); this.vue.lerp(this.regard, 1 - Math.exp(-dt * 0.9));
    const m = g.worldToLocal(this.cur[0].clone()), m2 = g.worldToLocal(this.cur[1].clone()), av = Math.max(m.z, m2.z), cote = (Math.abs(m.z) > Math.abs(m2.z) ? m.x : m2.x) * 0.5; o.bassin.position.set(0, 0.17, 0); o.bassin.rotation.set(-0.12, 0, 0); o.torse.rotation.set(0.42 + 0.34 * Math.max(0, av - 0.45) + 0.02 * Math.sin(t * 0.5), 0.35 * cote, 0.02 * Math.sin(t * 0.37), 'YXZ');
    for (const [h, k, p, s] of [['hd', 'gd', 'pd', -1], ['hg', 'gg', 'pg', 1]] as const) { o[h].rotation.set(-1.38, s * 0.86, s * 0.1, 'YXZ'); o[k].rotation.set(2.28 + (s > 0 ? 0.1 : 0), 0, 0); o[p].rotation.set(0.5, 0, 0); }
    g.updateMatrixWorld(true); const T = o.torse, qi = new THREE.Quaternion(); for (const i of [0, 1]) { const [e, c, w] = i ? (['eg', 'cg', 'mg'] as const) : (['ed', 'cd', 'md'] as const), inv = M.copy(T.matrixWorld).invert(), but = this.cur[i].clone().applyMatrix4(inv), s = o[e].position.clone(), l1 = this.r[c].distanceTo(this.r[e]), l2 = this.r[w].distanceTo(this.r[c]), q = plier(s, but, l1, l2, V(i ? 0.9 : -0.9, -0.2, -0.5)); pointer(o[e], this.r[c].clone().sub(this.r[e]), q.clone().sub(s)); const d = but.clone().sub(q).applyQuaternion(qi.copy(o[e].quaternion).invert()); pointer(o[c], this.r[w].clone().sub(this.r[c]), d); o[w].rotation.set(0.15, 0, 0); }
    const v = T.worldToLocal(this.vue.clone()).sub(o.tete.position); o.tete.rotation.set(THREE.MathUtils.clamp(Math.atan2(-v.y, Math.hypot(v.x, v.z)), -0.5, 0.75), THREE.MathUtils.clamp(Math.atan2(v.x, v.z), -0.85, 0.85), 0.05 * Math.sin(t * 0.31), 'YXZ'); g.updateMatrixWorld(true);
  }
}
const M = new THREE.Matrix4();
