// Se soigner prend du temps, et deux mains. L'avant-bras devant les yeux, la bande qui tourne, et le nœud qu'on serre.
import * as THREE from 'three';
import { surface } from './matieres';
import { mainFP } from './modeles';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), S = THREE.MathUtils.smoothstep, L = THREE.MathUtils.lerp;
/** Combien de temps il est sans défense. */
export const SOIN = 3.1;
const TOURS = 3.4, N = 170, Z0 = 0.13, Z1 = 0.235;

export class Pansement {
  readonly groupe = new THREE.Group(); private bras = new THREE.Group(); private droite = new THREE.Group(); private bande: THREE.Mesh; private pan: THREE.Mesh; private rouleau: THREE.Mesh; private c = V(); private r = 0.05; private avant = 0;
  bruit: (n: string, g: number) => void = () => {};
  constructor() {
    const g = mainFP('L', 'poing').g, d = mainFP('R', 'pincee').g, l: THREE.Vector3[] = []; this.bras.add(g); this.droite.add(d); g.traverse((o) => { const p = (o as THREE.Mesh).geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) if (p.getZ(i) > Z0 - 0.02 && p.getZ(i) < Z1 + 0.02) l.push(V(p.getX(i), p.getY(i), 0)); });
    if (l.length) { for (const q of l) this.c.add(q); this.c.divideScalar(l.length); this.r = l.map((q) => q.distanceTo(this.c)).sort((a, b) => a - b)[Math.floor(l.length * 0.93)]; }
    // la bande : un ruban qui s'enroule en montant vers le coude
    const p: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { const q = this.point(i / N), e = 0.026 * (0.92 + 0.08 * Math.sin(i * 0.9)); p.push(q.x, q.y, q.z - e, q.x, q.y, q.z + e); if (i < N) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const toile = surface('toile', '#c4b898', { corps: true, e: 14, f: 1.1, rugueux: 0.98, deux: true, sang: 0.3 }); this.bande = new THREE.Mesh(geo, toile);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); q.setIndex([0, 1, 2, 1, 3, 2]); this.pan = new THREE.Mesh(q, toile); this.rouleau = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.052, 20).rotateX(Math.PI / 2), toile);
    const plaie = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: '#3d0405', roughness: 0.14 })); plaie.scale.set(0.02, 0.007, 0.038); plaie.position.copy(this.c).add(V(0, this.r * 0.97, (Z0 + Z1) / 2)); this.bras.add(this.bande, this.pan, this.rouleau, plaie); this.groupe.add(this.bras, this.droite); this.groupe.traverse((o) => { o.frustumCulled = false; (o as THREE.Mesh).receiveShadow = true; }); this.groupe.visible = false;
  }
  private point(u: number) { const a = Math.PI * 0.6 - u * TOURS * 6.283, r = this.r + 0.002 + u * 0.007; return V(this.c.x + Math.cos(a) * r, this.c.y + Math.sin(a) * r, L(Z0, Z1, u)); }
  /** `t` : secondes depuis le début ; hors du temps, il n'y a rien. */
  avancer(t: number) {
    const g = this.groupe; if (t < 0 || t >= SOIN) { g.visible = false; this.avant = 0; return; } g.visible = true;
    const monte = S(t, 0, 0.42) * (1 - S(t, 2.72, SOIN)), k = Math.min(1, Math.max(0, (t - 0.5) / 1.65)), u = k - Math.sin(k * TOURS * 6.283 * 2) / (TOURS * 6.283 * 2) * 0.55, tire = S(t, 2.2, 2.32) * (1 - S(t, 2.52, 2.7)), tr = Math.sin(t * 31) * 0.0016 * (1 + 3 * tire), w = Math.sin(u * TOURS * 6.283) * 0.012 * (k < 1 ? 1 : 0);
    this.bras.position.set(0.12 + w * 0.4 - 0.03 * tire, L(-0.52, -0.1, monte) + w * 0.5 + tr, -0.43 + 0.02 * tire); this.bras.rotation.set(0.32 + 0.5 * (1 - monte) - 0.06 * tire, -1.12, 0.12 + w * 2);
    (this.bande.geometry as THREE.BufferGeometry).setDrawRange(0, Math.floor(u * N) * 6); this.bande.visible = u > 0.004;
    // l'autre main tourne autour, puis tire
    const e = this.point(u), a = Math.PI * 0.6 - u * TOURS * 6.283, R = this.r + 0.075 + 0.02 * Math.sin(a * 2), ou = V(this.c.x + Math.cos(a - 0.7) * R, this.c.y + Math.sin(a - 0.7) * R, e.z + 0.012); ou.lerp(V(this.c.x - 0.02, this.c.y + this.r + 0.05, e.z - 0.03), S(t, 2.1, 2.24)); ou.y += 0.035 * tire;
    this.rouleau.position.copy(ou); this.rouleau.scale.set(1 - 0.6 * u, 1 - 0.6 * u, 1); this.rouleau.visible = this.pan.visible = t < 2.72; this.rouleau.rotation.z = a * 3; const P = this.pan.geometry.attributes.position as THREE.BufferAttribute; P.setXYZ(0, e.x, e.y, e.z - 0.025); P.setXYZ(1, e.x, e.y, e.z + 0.025); P.setXYZ(2, ou.x, ou.y, ou.z - 0.024); P.setXYZ(3, ou.x, ou.y, ou.z + 0.024); P.needsUpdate = true;
    this.bras.updateMatrix(); const m = ou.applyMatrix4(this.bras.matrix); this.droite.position.set(m.x + 0.06, m.y - 0.045 - 0.4 * (1 - monte), m.z + 0.075); this.droite.rotation.set(0.55 + 0.25 * Math.sin(a), 0.75 + 0.2 * Math.cos(a), 0.5 + 0.4 * Math.sin(a) + 0.5 * tire);
    const n = Math.floor(u * TOURS * 2 + 0.3); if (n > this.avant && k < 1) { this.avant = n; this.bruit('bande', 0.8); } if (t > 2.2 && this.avant < 90) { this.avant = 90; this.bruit('serre', 1.1); }
  }
}
