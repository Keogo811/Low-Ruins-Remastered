// L'Appât : neuf mètres de corps, une gueule, et au bout de la queue quelqu'un qu'on connaît. Le corps se plie le long d'une courbe.
import * as THREE from 'three';
import CORPS from '../../modeles/appat.gz';
import { lire, peau, tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, NB = 34, LONG = 9, DEVANT = 0;
export class Appat {
  readonly groupe = new THREE.Group(); /** La gueule : 0 fermée, 1 grande ouverte. */ gueule = 0.5; private os: THREE.Bone[] = []; private doigts: THREE.Bone[] = []; private t = 0; pret = false;
  constructor() {
    for (let i = 0; i < NB; i++) { const b = new THREE.Bone(); b.position.z = DEVANT - (i / (NB - 1)) * LONG; this.os.push(b); } for (let j = 0; j < 6; j++) { const a = (j / 6) * 6.283 + 0.52, b = new THREE.Bone(); b.position.set(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.03); b.userData.a = a; this.os[0].add(b); this.doigts.push(b); }
    const tous = [...this.os, ...this.doigts]; for (const b of this.os) b.updateMatrixWorld(true); const sk = new THREE.Skeleton(tous); void lire(CORPS).then((g) => { const o = tenir(g, peau(), tous, (_i, p) => { if (p.z > 0.02) { const d = Math.hypot(p.x, p.y); if (d < 0.075) return [0, 0, 0]; const a = Math.atan2(p.y, p.x), j = ((Math.round((a - 0.52) / 1.0472) % 6) + 6) % 6; return [0, NB + j, lisse(p.z, 0.02, 0.13) * lisse(d, 0.075, 0.13)]; } const u = Math.min(NB - 1.001, (-p.z / LONG) * (NB - 1)), k = Math.max(0, Math.floor(u)); return [k, k + 1, lisse(u - k, 0, 1)]; }); for (const b of this.os) o.add(b); o.bind(sk, new THREE.Matrix4()); this.groupe.add(o); this.pret = true; });
  }
  /** Où passe le corps : de la gueule à la queue, dans le repère du groupe. */
  plier(l: THREE.Vector3[], dt: number, t0?: THREE.Vector3) {
    this.t += dt; const c = new THREE.CatmullRomCurve3(l, false, 'centripetal'), ou = V(), tg = V(), hx = V(), y = V(), M = new THREE.Matrix4(), avant = V(0, 1, 0);
    for (let i = 0; i < NB; i++) { const s = i / (NB - 1); c.getPointAt(s, ou); c.getTangentAt(s, tg); if (!i && t0) tg.copy(t0).negate(); tg.negate(); y.copy(avant).addScaledVector(tg, -avant.dot(tg)); if (y.lengthSq() < 1e-4) y.set(0, 0, 1); y.normalize(); if (i) avant.copy(y).lerp(V(0, 1, 0), 0.12).normalize(); hx.crossVectors(y, tg); M.makeBasis(hx, y, tg); const b = this.os[i]; b.position.copy(ou); b.quaternion.setFromRotationMatrix(M); // les flancs se serrent, un anneau après l'autre
      const k = 1 + 0.05 * Math.sin(this.t * 2.2 - i * 0.55); b.scale.set(k, k, 1); if (i) b.rotateZ(0.07 * Math.sin(this.t * 1.7 - i * 0.8)); }
    for (const d of this.doigts) { const a = d.userData.a as number, k = (this.gueule - 0.5) * 1.5 + 0.1 * Math.sin(this.t * 5 + a * 3); d.quaternion.setFromAxisAngle(V(-Math.sin(a), Math.cos(a), 0), k); }
  }
  /** Sa gueule, dans le monde. */ bouche(v = V()) { return this.os[0].localToWorld(v.set(0, 0, 0.18)); }
}
