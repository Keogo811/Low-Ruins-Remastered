// Comment un corps marche, court, et prend une pose. Les angles viennent de vraies foulées, mesurées en laboratoire.
import * as THREE from 'three';
import type { Personnage } from '../perso';

type Piste = [number, number][];
const D = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Lit une courbe fermée sur elle-même, sans angle. */
function lire(l: Piste, t: number) { t -= Math.floor(t); const n = l.length; let i = 0; while (i < n - 1 && l[i + 1][0] <= t) i++; const P = (k: number): [number, number] => { const q = ((k % n) + n) % n; return [l[q][0] + Math.floor(k / n), l[q][1]]; }, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), h = c[0] - b[0], u = (t - b[0]) / h, m0 = ((c[1] - a[1]) / (c[0] - a[0])) * h, m1 = ((d[1] - b[1]) / (d[0] - b[0])) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[1] + (u3 - u2) * m1; }
const MARCHE = { h: [[0, 27], [0.12, 23], [0.3, 6], [0.5, -9], [0.6, -5], [0.74, 19], [0.86, 30]] as Piste, g: [[0, 5], [0.14, 17], [0.38, 5], [0.5, 13], [0.6, 36], [0.72, 60], [0.85, 32], [0.95, 5]] as Piste, p: [[0, 0], [0.07, -6], [0.3, 6], [0.45, 11], [0.55, -3], [0.63, -17], [0.76, -2], [0.88, 2]] as Piste };
const COURSE = { h: [[0, 38], [0.14, 28], [0.36, -12], [0.48, -8], [0.7, 38], [0.86, 52]] as Piste, g: [[0, 16], [0.14, 42], [0.34, 16], [0.48, 52], [0.64, 108], [0.8, 74], [0.94, 20]] as Piste, p: [[0, 4], [0.14, 22], [0.34, -22], [0.48, -12], [0.7, 4], [0.86, 6]] as Piste };
export interface Foulee { /** En cycles : un cycle, deux pas. */ phase: number; /** 0 à 1 : l'ampleur. */ a: number; /** 0 marche, 1 course. */ course?: number; /** Balancement des bras. */ bras?: number; /** Coudes pliés, en degrés. */ coude?: number; /** Le corps penche vers l'avant. */ penche?: number; /** Le bassin roule. */ hanche?: number; t: number }
/** Combien de cycles par mètre, pour un corps de taille `k`. */
export const cadence = (v: number, k = 1) => 1 / ((v > 2.6 ? 1.5 + 0.24 * v : 0.72 + 0.5 * v) * k);
export function foulee(p: Personnage, f: Foulee) {
  const c = f.course ?? 0, a = f.a, m = (k: 'h' | 'g' | 'p', t: number) => (lire(MARCHE[k], t) * (1 - c) + lire(COURSE[k], t) * c) * D, s1 = Math.sin(f.phase * 6.283), c1 = Math.cos(f.phase * 6.283), s2 = Math.sin(f.phase * 12.566), souffle = Math.sin(f.t * 1.5); let bas = 0;
  for (const i of [0, 1]) { const t = f.phase + i * 0.5, h = m('h', t) * a, g = Math.max(0.03, m('g', t) * a + 0.05 * (1 - a)), q = m('p', t) * a; p.hanches[i].rotation.set(-h - 0.02, 0, (i ? 1 : -1) * 0.025); p.genoux[i].rotation.set(g, 0, 0); p.pieds[i].rotation.set(h - g - q + 0.02 * (1 - a), 0, 0); if (c < 0.5) p.pieds[i].rotation.x = THREE.MathUtils.clamp(p.pieds[i].rotation.x, -0.5, 0.75); bas = Math.max(bas, 0.43 * Math.cos(h) + 0.42 * Math.cos(h - g)); }
  // les épaules tournent à l'inverse du bassin : c'est ce qui rend un corps vivant
  const k = (f.bras ?? 1) * a, hy = (f.hanche ?? 1) * a, pe = f.penche ?? 0; p.bassin.position.set(c1 * 0.022 * hy * (1 - c), 0.1 + bas + c * 0.035 * Math.abs(s2) * a - (1 - a) * 0.002 * souffle, 0); p.bassin.rotation.set(pe * 0.35, -c1 * 0.12 * hy, s1 * 0.05 * hy);
  p.torse.rotation.set(pe * 0.65 + 0.012 * souffle + 0.02 * s2 * a, c1 * 0.24 * hy, -s1 * 0.045 * hy); p.tete.rotation.set(-pe * 0.7 - 0.012 * souffle, -c1 * 0.1 * hy, 0.012 * s1 * a);
  for (const i of [0, 1]) { const b = (i ? 1 : -1) * Math.cos(f.phase * 6.283 - 0.25), co = (f.coude ?? 14) * D; p.epaules[i].rotation.set(b * (0.34 + 0.42 * c) * k + 0.05 - 0.01 * souffle, 0, (i ? 1 : -1) * (0.07 + 0.05 * c)); p.coudes[i].rotation.set(-co - Math.max(0, -b) * (0.3 + 0.5 * c) * k, 0, 0); p.mains[i].rotation.set(-0.08 * b * k, 0, 0); }
}

// ------------------------------------------------------------------ les poses de la mise en scène
type A = [number, number?, number?];
/** Des angles, os par os. d : droite, g : gauche. `y` : hauteur du bassin ; `x`, `z` : où il se tient. */
export interface Pose { y?: number; x?: number; z?: number; bassin?: A; torse?: A; tete?: A; ed?: A; cd?: A; md?: A; eg?: A; cg?: A; mg?: A; hd?: A; gd?: A; pd?: A; hg?: A; gg?: A; pg?: A }
const OS = (p: Personnage) => ({ bassin: p.bassin, torse: p.torse, tete: p.tete, ed: p.epaules[0], cd: p.coudes[0], md: p.mains[0], eg: p.epaules[1], cg: p.coudes[1], mg: p.mains[1], hd: p.hanches[0], gd: p.genoux[0], pd: p.pieds[0], hg: p.hanches[1], gg: p.genoux[1], pg: p.pieds[1] });
export const DEBOUT: Pose = { y: 0.95, bassin: [0.02], torse: [0.05], tete: [0], ed: [0.05, 0, -0.1], cd: [-0.3], eg: [0.05, 0, 0.1], cg: [-0.3], hd: [-0.12, 0, -0.06], gd: [0.2], pd: [-0.08], hg: [0.1, 0, 0.06], gg: [0.12], pg: [-0.2] };
/** Passe par chaque valeur sans s'y arrêter, et sans la dépasser : le geste ne marque un temps que là où il change de sens. */
export function courbe(c: [number, number[]][], s: number): number[] {
  const n = c.length - 1; if (s <= c[0][0]) return c[0][1]; if (s >= c[n][0]) return c[n][1]; let i = 0; while (i < n - 1 && c[i + 1][0] <= s) i++;
  const h = Math.max(1e-4, c[i + 1][0] - c[i][0]), u = Math.min(1, (s - c[i][0]) / h), u2 = u * u, u3 = u2 * u; return c[i][1].map((a, j) => {
    const pente = (k: number) => (k < 0 || k >= n || c[k][0] < 0 ? 0 : (c[k + 1][1][j] - c[k][1][j]) / Math.max(1e-4, c[k + 1][0] - c[k][0])), d0 = pente(i - 1), d = pente(i), d1 = pente(i + 1), m = (x: number, y: number) => (x * y <= 0 ? 0 : (2 * x * y) / (x + y)), b = c[i + 1][1][j];
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m(d0, d) + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * m(d, d1); });
}
/** Joue une suite de poses ; ce qu'une pose ne dit pas ne change pas. */
export function jouerPoses(p: Personnage, l: [number, Pose][], s: number) {
  const o = OS(p) as Record<string, THREE.Object3D>, acc: Record<string, [number, number[]][]> = {}; const note = (t: number, q: Pose) => { for (const [k, v] of Object.entries(q)) (acc[k] ??= []).push([t, typeof v === 'number' ? [v] : [v[0], v[1] ?? 0, v[2] ?? 0]]); }; note(-1, DEBOUT); note(-1, { x: 0, z: 0, md: [0], mg: [0] }); for (const [t, q] of l) note(t, q);
  p.bassin.position.set(courbe(acc.x, s)[0], courbe(acc.y, s)[0], courbe(acc.z, s)[0]); for (const k of Object.keys(o)) { const [x, y, z] = courbe(acc[k], s); o[k].rotation.set(x, y, z); }
}
/** Un bruit lent, sans période qu'on puisse sentir. */
export const flotte = (t: number, g: number) => (Math.sin(t * 1.0 + g * 1.7) + Math.sin(t * 1.618 + g * 2.9) * 0.7 + Math.sin(t * 2.71 + g * 4.3) * 0.45) / 2.15;
/** Un corps qui force : tout tremble, les épaules pompent, la tête lutte. `k` : 0 à 1. */
export function peiner(p: Personnage, t: number, k: number, g = 0) {
  if (k <= 0) return; const v = (f: number, q: number) => flotte(t * f, g + q); p.torse.rotation.x += (0.07 * v(9, 0) + 0.06 * Math.sin(t * 7.4)) * k; p.torse.rotation.y += 0.11 * v(5, 1) * k; p.torse.rotation.z += 0.07 * v(6, 2) * k; p.bassin.rotation.y += 0.06 * v(4, 3) * k; p.bassin.position.x += 0.02 * v(4.4, 4) * k; p.bassin.position.y += 0.014 * v(8, 5) * k; p.tete.rotation.x += 0.09 * v(11, 6) * k; p.tete.rotation.y += 0.12 * v(7, 7) * k; p.tete.rotation.z += 0.08 * v(8, 8) * k;
  for (const i of [0, 1]) { p.epaules[i].rotation.x += 0.05 * v(17, 9 + i) * k; p.epaules[i].rotation.z += 0.04 * v(13, 11 + i) * k; p.coudes[i].rotation.x += 0.05 * v(19, 13 + i) * k; p.genoux[i].rotation.x += 0.05 * v(6, 15 + i) * k; }
}
/** Le bras va chercher un point. `i` : 0 droit, 1 gauche ; `l` : ce que la main tient dépasse d'autant ; `coude` : vers où il pointe. */
export function atteindre(p: Personnage, i: 0 | 1, epaule: THREE.Vector3, L: [number, number], cible: THREE.Vector3, l: number, coude: THREE.Vector3, k = 1) {
  const d = cible.clone().sub(epaule), A = L[0], B = L[1] + l, D = Math.min(A + B - 0.004, Math.max(Math.abs(A - B) + 0.03, d.length())); d.normalize(); const x = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - x * x)), n = coude.clone().addScaledVector(d, -coude.dot(d)).normalize(), c = d.clone().multiplyScalar(x).addScaledVector(n, h), d1 = c.clone().normalize(), d2 = d.clone().multiplyScalar(D).sub(c).normalize();
  const Y = d1.clone().negate(), Z = d2.clone().addScaledVector(d1, -d2.dot(d1)); if (Z.lengthSq() < 1e-5) Z.copy(n).negate(); Z.normalize(); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(Y, Z), Y, Z)), e = p.epaules[i], w = e.parent!.getWorldQuaternion(new THREE.Quaternion()).invert(); e.quaternion.slerp(w.multiply(q), k); p.coudes[i].rotation.set(p.coudes[i].rotation.x + (-Math.acos(THREE.MathUtils.clamp(d1.dot(d2), -1, 1)) - p.coudes[i].rotation.x) * k, p.coudes[i].rotation.y * (1 - k), p.coudes[i].rotation.z * (1 - k));
}
/** Tourne la tête, et rien d'autre, vers un point. */
export function regarder(p: Personnage, b: THREE.Vector3, k = 1, max = 1.1) { p.groupe.updateWorldMatrix(true, true); const l = p.tete.parent!.worldToLocal(b.clone()).sub(p.tete.position), y = THREE.MathUtils.clamp(Math.atan2(l.x, l.z), -max, max), x = THREE.MathUtils.clamp(-Math.atan2(l.y - 0.08, Math.hypot(l.x, l.z)), -0.8, 0.8); p.tete.rotation.x += (x - p.tete.rotation.x) * k; p.tete.rotation.y += (y - p.tete.rotation.y) * k; }
