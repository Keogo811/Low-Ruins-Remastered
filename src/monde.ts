// Le sol, les murs, et ce qui coupe la vue. Le décor lui-même est dans acte/.
import * as THREE from 'three';
import { solActe } from './acte/plan';

/** Un hasard qui donne toujours la même suite. */
export function creerAlea(g: number) {
  return () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hauteur = solActe;
export interface Obstacle { x: number; z: number; bas: number; haut: number; r?: number; dx?: number; dz?: number; lacet?: number; /** Tissu : il cache, mais on passe. */ mou?: boolean }
export const DEPART = new THREE.Vector3(0, 0, 3000);

/** Le décor coupe-t-il la vue entre deux points ? */
export function masque(obstacles: Obstacle[], a: THREE.Vector3, b: THREE.Vector3) {
  const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz; if (L < 0.5) return false;
  for (const o of obstacles) {
    const t = o.r ?? Math.hypot(o.dx!, o.dz!), u = ((o.x - a.x) * dx + (o.z - a.z) * dz) / L; if (u < 0 || u > 1) continue;
    const px = a.x + dx * u - o.x, pz = a.z + dz * u - o.z, y = a.y + (b.y - a.y) * u; if (px * px + pz * pz > t * t || y > o.haut || y < o.bas) continue;
    if (o.r !== undefined) return true;
    const c = Math.cos(o.lacet!), s = Math.sin(o.lacet!), ax = a.x - o.x, az = a.z - o.z, lx = ax * c - az * s, lz = ax * s + az * c, vx = dx * c - dz * s, vz = dx * s + dz * c; let t0 = 0, t1 = 1;
    for (const [p, v, d] of [[lx, vx, o.dx!], [lz, vz, o.dz!]]) { if (Math.abs(v) < 1e-6) { if (Math.abs(p) > d) t0 = 2; continue; } const m = (-d - p) / v, n = (d - p) / v; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); }
    if (t0 < t1) return true;
  }
  return false;
}
