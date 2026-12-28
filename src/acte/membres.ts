// Deux os et un point à atteindre : ce qui fait marcher la Couseuse, et bouger les mains du géant.
import * as THREE from 'three';
const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion();
/** Où passe le coude, pour aller de `s` à `t` avec deux os de longueur `l1` et `l2`, en se pliant vers `h`. Rapproche `t` s'il est trop loin. */
export function plier(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, h: THREE.Vector3, e = new THREE.Vector3()) {
  a.copy(t).sub(s); let d = a.length() || 1e-4; const m = (l1 + l2) * 0.995; if (d > m) { a.multiplyScalar(m / d); d = m; t.copy(s).add(a); } a.divideScalar(d); const x = Math.max(-l1, Math.min(l1, (l1 * l1 - l2 * l2 + d * d) / (2 * d))), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); b.copy(h).addScaledVector(a, -h.dot(a)); if (b.lengthSq() < 1e-6) b.set(0, 1, 0); b.normalize(); return e.copy(s).addScaledVector(a, x).addScaledVector(b, y);
}
/** Tourne `r` (direction au repos) vers `v`. */
export function pointer(o: THREE.Object3D, r: THREE.Vector3, v: THREE.Vector3, avant?: THREE.Quaternion) { c.copy(r); if (avant) c.applyQuaternion(avant); o.quaternion.setFromUnitVectors(c.normalize(), a.copy(v).normalize()); if (avant) o.quaternion.multiply(q.copy(avant)); return o.quaternion; }
/** De l'eau plate, de `a` à `b`. */
export const part = (v: number, x: number, y: number) => Math.min(1, Math.max(0, (v - x) / (y - x)));
