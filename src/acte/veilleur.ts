// Le Veilleur. Il ne se bat pas, il ne poursuit pas. Il vient d'au-dessus, et ce qui se passe ici ne le concerne pas ; sauf elle.
import * as THREE from 'three';
import AILE from '../../modeles/veilleur_aile.gz'; import OEIL from '../../modeles/veilleur_oeil.gz'; import ROUE from '../../modeles/veilleur_roue.gz'; import VISAGE from '../../modeles/veilleur_visage.gz';
import { lire, lumineuse, peau, tenir } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep;
/** [rayon, inclinaison x, inclinaison y, vitesse, tangage] : des roues dans des roues. */
const ROUES: [number, number, number, number, number][] = [[1.45, 0.1, 0, 0.16, 0.05], [1.18, 1.35, 0.35, -0.23, 0.11], [1.95, 0.95, 0.9, 0.11, -0.07], [2.45, 1.25, -0.6, -0.08, 0.045]];
/** Six ailes : deux pour voler, deux devant le visage, deux qui couvrent ce qu'il n'a pas. [y, z, angle, repli, taille] */
const AILES: [number, number, number, number, number][] = [[0.34, -0.3, 0.72, 0, 1.5], [0.02, -0.12, 0.06, 1, 1.18], [-0.28, -0.3, -0.62, 0.25, 1.25]];
export class Veilleur {
  readonly groupe = new THREE.Group(); /** Le visage s'ouvre, 0 à 1. */ ouvert = 0; /** Sa lumière. */ gloire = { value: 0.6 }; /** Ce qu'il regarde. */ regard: THREE.Vector3 | null = null;
  private roues: THREE.Group[] = []; private ailes: { g: THREE.Group; os: THREE.Bone[]; s: number; i: number }[] = []; private demis: THREE.Group[] = []; private oeil = new THREE.Group(); private halo: THREE.ShaderMaterial; private t = 0; private pret = false; private vers = new THREE.Quaternion();
  constructor() {
    const m = lumineuse(peau({ rugueux: 0.55 }), this.gloire), g = this.groupe;
    this.halo = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*(c+vec4(position.xy*s,-1.2*s,0.)); }', fragmentShader: 'varying vec2 v; uniform float t,k; float h(float x){ return fract(sin(x*91.7)*4371.3); } float n(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); } void main(){ float r=length(v)/4.6, a=atan(v.y,v.x)/6.2832+.5; float q=n(mod(a*46.+t*.35,46.))*.55+n(mod(a*110.-t*.5,110.))*.45; float ray=pow(q,3.2)*smoothstep(1.,.08,r)*1.5; float c=exp(-r*r*46.)*1.5+exp(-r*7.)*.55; gl_FragColor=vec4(vec3(1.,.86,.62)*(ray*(.35+.65*exp(-r*2.))+c)*k*smoothstep(1.,.75,r),1.); }' });
    const h = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), this.halo); h.renderOrder = 3; h.frustumCulled = false; g.add(h, this.oeil);
    void Promise.all([lire(ROUE), lire(VISAGE), lire(OEIL), lire(AILE)]).then(([ro, vi, oe, ai]) => {
      const poser = (q: THREE.BufferGeometry, p: THREE.Object3D) => { const o = new THREE.Mesh(q, m); o.frustumCulled = false; p.add(o); return o; };
      for (const [r] of ROUES) { const c = new THREE.Group(), d = new THREE.Group(); d.scale.setScalar(r); poser(ro, d); c.add(d); g.add(c); this.roues.push(c); }
      for (const s of [1, -1]) { const d = new THREE.Group(); poser(vi, d).scale.x = s; g.add(d); this.demis.push(d); } poser(oe, this.oeil); const os_ = ai.userData.os as Uint8Array;
      for (const s of [1, -1]) AILES.forEach(([, , , , k], i) => { const c = new THREE.Group(), os = [0, 1, 2, 3, 4].map((j) => { const b = new THREE.Bone(); b.position.x = j ? 0.5 : 0; return b; }); os.forEach((b, j) => j && os[j - 1].add(b)); const o = tenir(ai, m, os, (p) => { const u = Math.min(3.999, (os_[p] / 255) * 4), a = Math.floor(u); return [a, a + 1, lisse(u - a, 0, 1)]; }); o.castShadow = o.receiveShadow = false; o.add(os[0]); o.updateMatrixWorld(true); o.bind(new THREE.Skeleton(os)); c.add(o); c.scale.set(s * k, k, k); g.add(c); this.ailes.push({ g: c, os, s, i }); });
      g.traverse((o) => { o.layers.mask = g.layers.mask; }); this.pret = true;
    });
  }
  avancer(dt: number) {
    this.t += dt; const t = this.t, o = this.ouvert; this.halo.uniforms.t.value = t; this.halo.uniforms.k.value = Math.min(1.4, this.gloire.value * 2.2) * (0.55 + 0.75 * o) * (1 + 0.06 * Math.sin(t * 2.3)); if (!this.pret) return;
    this.roues.forEach((c, i) => { const [, a, b, v, w] = ROUES[i]; c.rotation.set(a + 0.35 * Math.sin(t * w * 2 + i), b + t * w * 1.4, 0); c.children[0].rotation.z = t * v; });
    // il respire par les ailes : une onde, de l'épaule au bout des doigts
    for (const { g, os, s, i } of this.ailes) { const [y, z, an, repli] = AILES[i], b = Math.sin(t * 0.62 - i * 0.7), ferme = repli * (i === 1 ? 1 - 0.8 * o : 1); g.position.set(s * 0.26, y, z); g.rotation.set(0, -s * (ferme * 0.95 - 0.15), s * (an + 0.13 * b)); os.forEach((q, j) => { const f = Math.sin(t * 0.62 - i * 0.7 - j * 0.55); q.rotation.set(0, j ? -0.5 * ferme + 0.05 * f : 0, j ? 0.09 * f + (i ? -0.05 : 0.07) : 0); }); }
    this.demis.forEach((d, i) => { const s = i ? -1 : 1; d.position.set(s * (0.004 + 0.27 * o), 0.02 * Math.sin(t * 0.9), 0.16 - 0.08 * o); d.rotation.y = s * 0.72 * o; d.rotation.z = -s * 0.06 * o; });
    this.oeil.position.set(0, 0, 0.02 + 0.06 * o); this.oeil.scale.setScalar(0.72 + 0.33 * o); if (this.regard) { const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(this.regard, this.oeil.getWorldPosition(V()), V(0, 1, 0))); this.vers.copy(this.groupe.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); } else this.vers.identity(); this.oeil.quaternion.slerp(this.vers, 1 - Math.exp(-dt * 1.6));
  }
}
