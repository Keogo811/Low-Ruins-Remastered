// L'accueil : une mer noire, des gens debout dedans, et une lampe au bout du curseur. Tout ce qu'elle n'éclaire pas s'approche.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { alleger } from '../sculpture';
import { DEBOUT, jouerPoses } from './allures';
import { surface } from './matieres';
import { statues } from './modeles';
import { houle, marin, MER, surMer, type Ocean } from './ocean';
import type { Treizieme } from './treizieme';
import type { Arc1 } from '../arc1';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, mel = THREE.MathUtils.lerp, hz = (i: number) => { const x = Math.sin(i * 71.3 + 2.9) * 43758.5453; return x - Math.floor(x); };
const N = 330, PRES = 60, /** À quelle distance ils sont, d'un éclair à l'autre. */ PAS = [1, 0.8, 0.6, 0.43, 0.29, 0.2, 0.2];
export class Veille {
  private pret = false; private T = 0; private pas = 0; private prochain = 1.1; private e = 0; private quand = 9; private corps!: THREE.InstancedMesh; private loin!: THREE.InstancedMesh; private trous!: THREE.InstancedMesh; private l: { x: number; z: number; d: number; r: number }[] = []; private O = new THREE.Object3D(); private rayon = V(0.2, 0, -1); private yeux = 0; readonly ou = surMer(700, 0);
  constructor(private a: Arc1, private o: Ocean, private stone: Treizieme) {}
  private batir() {
    const g = statues().debout, m = marin(surface('pierre', '#a09486', { corps: true, e: 1.1, f: 1.1, rugueux: 0.34 })), q = alleger(g, 0.05); if (!q.attributes.normal) q.computeVertexNormals(); this.corps = new THREE.InstancedMesh(g, m, PRES); this.loin = new THREE.InstancedMesh(q, m, N - PRES);
    const t = [[-0.035, 1.752, 0.146, 0.025, 0.021, 0.017], [0.035, 1.752, 0.146, 0.025, 0.021, 0.017], [0, 1.644, 0.138, 0.019, 0.036, 0.021]].map(([x, y, z, a, b, c]) => new THREE.SphereGeometry(1, 12, 9).scale(a, b, c).translate(x, y, z)); this.trous = new THREE.InstancedMesh(mergeGeometries(t), marin(new THREE.MeshBasicMaterial({ color: '#020000', fog: false })), N);
    for (let i = 0; i < N; i++) { const z = 7.5 + 62 * (i / N) ** 1.25, x = (hz(i * 3) - 0.5) * (9 + z * 2.1) + 1.5; this.l.push({ x, z, d: 1, r: (hz(i * 7) - 0.5) * 0.1 }); } for (const k of [this.corps, this.loin, this.trous]) { k.frustumCulled = false; k.castShadow = k !== this.trous; this.o.groupe.add(k); } this.pret = true;
  }
  /** `x`, `y` : le curseur, de -1 à 1, ou rien. Rend l'éclat du moment. */
  avancer(dt: number, t: number, lampe: THREE.SpotLight, vise: THREE.Vector2 | null): number {
    if (!this.pret) this.batir(); const { a, o, stone: S, ou } = this, { r } = a, c = r.cam, C = o.chose, D = r.retro.doux; this.T += dt; this.quand += dt;
    if (!o.groupe.visible) { o.groupe.visible = true; for (const w of o.baleines) w.g.visible = false; for (const m of o.mirages) m.k = 0; o.barque.visible = o.paquebot.visible = o.guetteur.visible = o.fond.visible = false; o.bras.visible = false; o.vitre.z = 0; o.arc.value = 0; o.plisser(0); r.joueur.replacer(ou.z, ou.x); r.joueur.arme.groupe.visible = false; S.poser(ou.clone(), c.position); S.passer('pose'); }
    r.joueur.range = true; const w = c.position.set(ou.x + 0.05 * Math.sin(t * 0.21), 1.62 + 0.05 * Math.sin(t * 0.43), ou.z), sec = this.quand < 0.5 ? (Math.random() - 0.5) * 0.012 : 0; c.rotation.set(0.115 + 0.008 * Math.sin(t * 0.31) + sec, -0.05 + 0.012 * Math.sin(t * 0.17), 0.012 * Math.sin(t * 0.23) + sec, 'YXZ'); c.fov = 58; c.updateProjectionMatrix(); c.updateMatrixWorld();
    // la lampe suit la main. Sans main, elle cherche toute seule
    const v = vise ? V(vise.x, vise.y, 0.5) : V(0.42 + 0.42 * Math.sin(t * 0.37), -0.12 + 0.2 * Math.sin(t * 0.53), 0.5), d = v.unproject(c).sub(w).normalize(); this.rayon.lerp(d, Math.min(1, dt * 5)).normalize(); lampe.target.position.copy(c.worldToLocal(w.clone().addScaledVector(this.rayon, 12))); lampe.angle = 0.3; lampe.distance = 90; lampe.intensity = (this.quand < 0.12 || Math.random() < 0.012 ? 6 : 62) * (this.quand > 0.9 && this.quand < 1.5 ? 0.15 : 1);
    // les éclairs. Chacun montre où ils en sont
    this.prochain -= dt; if (this.prochain < 0) { this.pas = this.pas >= 7 ? 0 : this.T < 3 ? 0 : this.pas + 1; if (this.pas === 7) r.plusTard(3.2, () => { if (!this.trous.visible) return; r.son.acte('respire13', 0.8, 0.6); }); this.prochain = this.pas === 7 ? 6.5 : this.pas === 6 ? 7 : 8 + 4 * Math.random(); this.quand = 0; r.son.acte('tonnerre', 0.35 + 0.05 * this.pas, 0.7 + 0.3 * Math.random()); if (this.pas > 2) r.son.acte('coeur', 0.5 + 0.08 * this.pas, 0.75); if (this.pas === 6) r.son.acte('gouffre', 0.8, 0.7); }
    const q = this.quand, e = this.e = (q < 2.2 ? Math.max(0, 1 - q / 2.2) ** 1.4 * (0.72 + 0.28 * Math.sin(q * 61)) * (q > 0.16 && q < 0.27 ? 0.15 : 1) : 0) * (D ? 0.5 : 1), vu = e > 0.05, fini = this.pas === 7;
    r.ciel.groupe.visible = vu; const f = r.scene.fog as THREE.FogExp2; f.color.set('#0a0203').lerp(new THREE.Color('#7a1c16'), 0.75 * e); f.density = mel(0.021, 0.0052, Math.min(1, e * 2.4)); r.scene.background = vu ? null : f.color; r.ciel.teinter(f.color, true); r.ciel.saigner(1); r.hemi.color.set('#c26a5e'); r.hemi.groundColor.set('#3a0d0a'); r.hemi.intensity = 0.05 + 2.6 * e; r.soleil.color.set('#ffd2bd'); r.soleil.intensity = 5.4 * e; r.part.brume(f.color, f.density);
    MER.a.value = 0.13; MER.l.value.y = 0; MER.fc.value.copy(f.color); MER.fd.value = f.density; MER.sous.value = 0; MER.e.value = 0.55 * e; o.avancer(dt, w, { x: 0, z: 1e6, a: 0 }, null, 0.5);
    // eux
    const k0 = PAS[Math.min(this.pas, 6)], O = this.O; this.l.forEach((p, i) => { const x0 = ou.x + p.x * mel(p.d, 1, 0.25), z0 = ou.z - p.z * p.d - 1.2, dx = x0 - w.x, dz = z0 - w.z, L = Math.hypot(dx, dz), dans = (dx * this.rayon.x + dz * this.rayon.z) / (L * Math.hypot(this.rayon.x, this.rayon.z)) > 0.9; if (!vu && !dans) p.d += (k0 - p.d) * Math.min(1, dt * 1.6); if (this.pas === 0 && !vu) p.d += (1 - p.d) * Math.min(1, dt * 4); const y = houle(x0, z0) - 0.92 - (fini ? 6 : 0); O.position.set(x0, y, z0); O.rotation.set(0.02, Math.atan2(-dx, -dz) + p.r, 0.02 * Math.sin(t * 0.8 + i), 'YXZ'); O.scale.setScalar(1.06); O.updateMatrix(); (i < PRES ? this.corps : this.loin).setMatrixAt(i < PRES ? i : i - PRES, O.matrix); this.trous.setMatrixAt(i, O.matrix); }); for (const m of [this.corps, this.loin, this.trous]) m.instanceMatrix.needsUpdate = true;
    // et derrière eux, ce qu'ils regardaient avant toi
    const s = Math.min(this.pas, 6), av = lisse(s, 0, 6); C.visible = true; C.scale.setScalar(6.2); C.position.set(ou.x + mel(26, 17, av), mel(-9, 26, av) + 0.6 * Math.sin(t * 0.3), ou.z - mel(150, 62, av)); C.rotation.set(mel(-0.05, 0.42, av), Math.atan2(w.x - C.position.x, w.z - C.position.z), 0.05 * Math.sin(t * 0.2), 'YXZ'); o.fendre(s >= 5 ? (s === 6 ? 0.95 : 0.35) : 0); this.yeux += ((s >= 2 && !fini ? 1 : 0) - this.yeux) * Math.min(1, dt * 2); const cl = Math.sin(t * 0.61) > 0.985 ? 0 : 1; o.pupille.color.setRGB(0.6, 0.34, 0.22).multiplyScalar(this.yeux * cl * (0.55 + 0.45 * e)); o.fixer(w.clone().addScaledVector(this.rayon, 26)); if (fini) C.position.y -= 160;
    // lui, il est dans la foule depuis le début
    const pr = [0, 0, 11, 8, 5.4, 3.3, 2.1, 1.55][this.pas], la = pr > 0; S.p.set(ou.x + 0.36 * pr + 0.35, houle(ou.x, ou.z - pr) - (this.pas === 7 ? 0.42 : 0.92) - (la ? 0 : 30), ou.z - pr); S.cap = Math.atan2(w.x - S.p.x, w.z - S.p.z); jouerPoses(S.s, [[0, { ...DEBOUT, tete: [-0.06, 0, this.pas >= 5 ? 0.3 : 0] }]], 0); S.habit.dt = dt; S.rafraichir(); S.yeux(this.pas === 7 ? (q > 3.2 ? 6 : 0) : this.pas >= 4 && q > 2.4 && q < 5 ? 3.2 : 0);
    return e;
  }
  /** On quitte la mer comme on l'a trouvée. */
  fermer(lampe: THREE.SpotLight) { if (!this.pret) return; const { a, o } = this, { r } = a; for (const k of [this.corps, this.loin, this.trous]) k.visible = false; o.groupe.visible = false; o.chose.visible = false; o.chose.scale.setScalar(1); o.bras.visible = true; o.fendre(0); this.stone.vider(); lampe.angle = 0.56; lampe.distance = 46; lampe.target.position.set(0, -0.4, -12); r.ciel.groupe.visible = true; r.scene.background = null; r.ciel.saigner(0); MER.e.value = 0; r.joueur.range = false; r.joueur.arme.groupe.visible = true; }
}
