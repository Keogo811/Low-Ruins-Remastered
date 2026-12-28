// Là où il est passé : un trou dans le mur, des pierres par terre.
import * as THREE from 'three';
import { surface } from './matieres';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 3, NP = 64;
export class Breches {
  readonly groupe = new THREE.Group(); private l: { g: THREE.Group; p: THREE.InstancedMesh }[] = []; private i = 0;
  constructor() {
    const noir = new THREE.MeshBasicMaterial({ color: '#020203', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), roc = surface('pierre', '#8a857c', { e: 0.9, f: 1.2 }), geo = new THREE.IcosahedronGeometry(1, 1), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.72 + 0.28 * Math.abs(Math.sin(Math.round(q.getX(i) * 7) * 3.1 + Math.round(q.getY(i) * 7) * 5.3 + Math.round(q.getZ(i) * 7) * 1.7)); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * 0.7, q.getZ(i) * k * 0.85); } geo.computeVertexNormals();
    for (let k = 0; k < N; k++) {
      const g = new THREE.Group(), bord: THREE.Vector2[] = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283, r = 0.86 + 0.28 * Math.random(); bord.push(new THREE.Vector2(Math.cos(a) * 0.72 * r, 1.18 + Math.sin(a) * 1.2 * r)); } const f = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(bord)), noir); f.position.z = 0.02; g.add(f);
      const p = new THREE.InstancedMesh(geo, roc, NP), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), e = new THREE.Euler(), h = () => Math.random() - 0.5; p.castShadow = p.receiveShadow = true; for (let i = 0; i < NP; i++) { const r = i < 30 ? 0.07 + Math.random() * 0.1 : 0.03 + Math.random() ** 2 * 0.16; let o: THREE.Vector3; if (i < 30) { const b = bord[i % 22]; o = V(b.x * 1.04 + h() * 0.08, b.y + h() * 0.08, 0.02 + Math.random() * 0.07); } else { const d = Math.random() ** 0.7 * 1.9; o = V(h() * (1.2 + d * 0.7), r * 0.4, 0.15 + d); } p.setMatrixAt(i, M.compose(o, Q.setFromEuler(e.set(h() * 6, h() * 6, h() * 6)), V(r, r, r))); } g.add(p); g.visible = false; this.groupe.add(g); this.l.push({ g, p });
    }
  }
  /** `p` : au pied du mur ; `n` : vers la pièce. */
  percer(p: THREE.Vector3, n: THREE.Vector3) { const { g } = this.l[this.i++ % N]; g.position.copy(p); g.rotation.y = Math.atan2(n.x, n.z); g.visible = true; }
  vider() { for (const { g } of this.l) g.visible = false; }
}
