// L'accueil, quand on lui a tenu la main jusqu'au bout : plus de mer noire, plus d'œil. Le premier matin, et eux deux dedans.
import * as THREE from 'three';
import { ZA } from './plan';
import type { Arc1 } from '../arc1';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, D = 18;
export class Matinee {
  private s = 0; private q = 0; private voile!: THREE.Mesh; private vol: THREE.InstancedMesh | null = null; private O = new THREE.Object3D(); private vent = 0;
  constructor(private a: Arc1) {}
  private batir() {
    document.body.classList.add('matin');
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.16, 1, 0, 0.05], 3)); this.vol = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#3b211a', side: THREE.DoubleSide, fog: false }), 22); this.vol.frustumCulled = false; this.a.r.scene.add(this.vol);
    this.voile = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: '#1a0e0a', transparent: true, depthTest: false, depthWrite: false, fog: false })); this.voile.position.z = -0.3; this.voile.renderOrder = 90; this.a.r.cam.add(this.voile);
  }
  avancer(dt: number, t: number, lampe: THREE.SpotLight, vise: THREE.Vector2 | null): number {
    if (!this.vol) this.batir(); const { a } = this, { r } = a, c = r.cam, C = a.mine.large.arc5, J = r.joueur; this.s += dt; if (this.s > D) { this.s = 0; this.q = (this.q + 1) % 3; }
    lampe.intensity = 0; J.range = true; J.arme.groupe.visible = false; const sol = C.desert(0.96); a.elle.aTorche = false; a.elle.la = true;
    // elle regarde la main qui bouge
    const vers = vise ? V(vise.x, vise.y, 0.5).unproject(c).sub(c.position).normalize().multiplyScalar(14).add(c.position) : null; a.prises.matinee(this.q, this.s, dt, a.elle, sol, vers);
    // des oiseaux. Il y en a donc encore
    const V_ = this.vol!, O = this.O; for (let i = 0; i < 11; i++) { const k = ((t * 0.021 + 0.1) % 1) * 190 - 95, r_ = Math.abs(i - 5), x = sol.x - 20 + k * 0.8 - r_ * 1.3, y = sol.y + 24 + 2 * Math.sin(t * 0.2) + 0.4 * Math.sin(i * 7 + t), z = ZA - 92 - 85 + (i - 5) * 1.5, b = 0.55 * Math.sin(t * 7 + i * 1.7); for (const w of [0, 1]) { O.position.set(x, y, z); O.rotation.set(0, Math.PI / 2 * (w ? 1 : -1), b, 'YXZ'); O.scale.set(1.0, 1, 1.5); O.updateMatrix(); V_.setMatrixAt(i * 2 + w, O.matrix); } } V_.instanceMatrix.needsUpdate = true;
    // le sable que le vent emporte
    this.vent -= dt; if (this.vent < 0) { this.vent = 0.12; const p = c.position.clone().add(V((Math.random() - 0.5) * 14, 0, -3 - Math.random() * 14)); p.y = sol.y + Math.random() * 0.7; r.part.jet(p, { n: 2, couleur: '#ffd9a0', taille: 0.05, vie: 3.5, vitesse: 1.1, etale: 0.4, dir: V(1, 0.12, -0.3), poids: -0.03, frein: 0.1, eclat: 1.2 }); }
    (this.voile.material as THREE.MeshBasicMaterial).opacity = Math.max(1 - lisse(this.s, 0, 1.6), lisse(this.s, D - 1.4, D)); return 0;
  }
  fermer(lampe: THREE.SpotLight) {
    if (!this.vol) return; const { a } = this, { r } = a; r.scene.remove(this.vol); r.cam.remove(this.voile); this.vol = null; const C = a.mine.large.arc5; C.ailleurs = -2; if (C.soleil_) C.soleil_.visible = false; a.elle.vider(); a.elle.haut = 0; r.cine.heros.groupe.visible = false; r.cam.fov = 75; r.ciel.approcher(1); r.ciel.fermer(0); r.ciel.saigner(0); r.ciel.groupe.visible = true; r.scene.background = null; lampe.angle = 0.56; lampe.distance = 46; lampe.target.position.set(0, -0.4, -12); r.joueur.range = false; r.joueur.arme.groupe.visible = true;
  }
}
