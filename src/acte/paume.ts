// Une main grande comme une pièce. Elle s'ouvre, elle se ferme, et il y a un bras derrière.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surface } from './matieres';
import { mainFP } from './modeles';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Paume {
  readonly groupe = new THREE.Group(); private o: THREE.Mesh;
  constructor(taille = 24) {
    const faire = (p: 'ouverte' | 'griffe') => { const l: THREE.BufferGeometry[] = []; mainFP('R', p).g.traverse((q) => { const m = q as THREE.Mesh; if (!m.isMesh) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); g.computeVertexNormals(); l.push(g); }); return l; };
    // le bras : il n'en finit pas, et il n'est pas droit
    const bras = new THREE.CylinderGeometry(0.036, 0.085, 2.1, 22, 46, true).rotateX(-Math.PI / 2).translate(0.03, -0.03, 1.16), P = bras.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i), a = Math.atan2(P.getY(i) + 0.03, P.getX(i) - 0.03), r = 1 + 0.16 * Math.sin(z * 9 + 1) + 0.07 * Math.sin(a * 5 + z * 7) + 0.05 * Math.sin(a * 9 - z * 23); P.setXY(i, 0.03 + (P.getX(i) - 0.03) * r + 0.05 * Math.sin(z * 2.2), -0.03 + (P.getY(i) + 0.03) * r); }
    bras.computeVertexNormals(); const b = bras.toNonIndexed(); b.deleteAttribute('uv'); const A = mergeGeometries([...faire('ouverte'), b])!, B = mergeGeometries([...faire('griffe'), b])!; A.morphAttributes.position = [B.attributes.position]; A.morphAttributes.normal = [B.attributes.normal];
    this.o = new THREE.Mesh(A, surface('pierre', '#8d8276', { corps: true, e: 9, f: 1.2, rugueux: 0.75, deux: true })); this.o.updateMorphTargets(); this.o.frustumCulled = false; this.o.castShadow = this.o.receiveShadow = true; this.groupe.add(this.o); this.groupe.scale.setScalar(taille); this.groupe.visible = false;
  }
  /** 0 ouverte, 1 fermée. */ fermer(k: number) { this.o.morphTargetInfluences![0] = k; }
  /** Les doigts vers `av`, la paume vers `bas`. */
  poser(p: THREE.Vector3, av: THREE.Vector3, bas: THREE.Vector3) { const z = av.clone().normalize().negate(), x = bas.clone().normalize().negate(); x.addScaledVector(z, -x.dot(z)).normalize(); this.groupe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); this.groupe.position.copy(p); }
}
