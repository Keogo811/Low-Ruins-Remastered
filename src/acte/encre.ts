// L'encre : une créature qui n'a ni couleur ni lumière à elle. Dessinée, dans un monde qui ne l'est pas.
import * as THREE from 'three';
import A from '../../modeles/cou_0.webp'; import B from '../../modeles/cou_1.webp'; import C from '../../modeles/cou_2.webp'; import D from '../../modeles/cou_3.webp'; import E from '../../modeles/cou_4.webp';

/** Le blanc du papier : assez clair pour percer le noir, pas assez pour éclairer. */ const PAPIER = 0.5;
/** À plat : cinq dessins, qu'on se passe devant les yeux. Elle vous fait toujours face. */
export class Dessin {
  readonly groupe = new THREE.Group(); private m: THREE.ShaderMaterial; private t: THREE.Texture[]; private e = 0; private rire = 0; /** L'image de trop : le cou droit, ou le sourire. */ private autre = 4; private attente = 3.5; private saut = 0; /** Une seule image, tenue : 3 le cou droit, 4 les yeux ouverts. */ force = -1;
  constructor() {
    this.t = [A, B, C, D, E].map((o) => { const u = URL.createObjectURL(new Blob([o], { type: 'image/webp' })); const t = new THREE.TextureLoader().load(u, () => URL.revokeObjectURL(u)); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.premultiplyAlpha = false; return t; });
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tE: { value: this.t[0] }, uS: { value: 0 } }, vertexShader: 'varying vec2 vUv; uniform float uS; void main(){ vUv=uv; vec3 p=position; p.x+=uS*.05*sin(uv.y*31.+uS*40.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: `varying vec2 vUv; uniform sampler2D tE; void main(){ vec4 c=texture2D(tE,vUv); if(c.a<.45) discard; gl_FragColor=vec4(vec3(c.r*c.r)*${PAPIER.toFixed(2)}+.0015,1.); }` });
    const p = new THREE.Mesh(new THREE.PlaneGeometry((840 / 1500) * 2.885, 2.885), this.m); p.position.set(0.19, 1.3, 0); this.groupe.add(p); p.frustumCulled = false;
  }
  /** Le papier claque. */ claquer() { this.saut = 1; }
  /** Des trous, là où la balle est passée. */ get matiere() { return this.m; }
  /** Le trait bouge comme redessiné sept fois par seconde ; parfois, une image de trop. */
  avancer(dt: number, cam: THREE.Vector3) {
    this.e += dt; this.attente -= dt; if (this.attente < 0) { this.attente = 3 + Math.random() * 6; this.autre = this.autre === 4 && Math.random() < 0.6 ? 3 : 4; this.rire = this.autre === 3 ? 0.5 : 0.16 + Math.random() * 0.4; this.saut = 1; } this.rire -= dt; this.saut = Math.max(0, this.saut - dt * 7);
    this.m.uniforms.tE.value = this.t[this.force >= 0 ? this.force : this.rire > 0 ? this.autre : Math.floor(this.e * 7) % 3]; this.m.uniforms.uS.value = this.saut; const g = this.groupe; g.rotation.y = Math.atan2(cam.x - g.position.x, cam.z - g.position.z); if (this.force >= 0) { g.rotation.z = 0; g.scale.setScalar(1); return; } g.rotation.z = this.rire > 0 && this.autre === 4 ? -0.05 : 0; g.scale.setScalar(this.rire > 0 && this.autre === 4 ? 1.09 : 1);
  }
}

/** Le ciel que reflète le Vitrier : la nuit brisée, et l'œil. Il n'est jamais au-dessus de vous quand vous levez la tête. */
function cielBrise() {
  const L = 512, H = 256, c = document.createElement('canvas'); c.width = L; c.height = H; const x = c.getContext('2d')!, g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1230'); g.addColorStop(0.42, '#33508f'); g.addColorStop(0.55, '#c9a184'); g.addColorStop(0.6, '#3a2430'); g.addColorStop(1, '#050409'); x.fillStyle = g; x.fillRect(0, 0, L, H);
  let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(235,240,255,${0.25 + 0.75 * r()})`; const s = r() < 0.08 ? 2.2 : 1; x.fillRect(r() * L, r() * H * 0.5, s, s); }
  x.strokeStyle = 'rgba(205,225,255,.85)'; x.lineWidth = 1.2; for (let i = 0; i < 26; i++) { let a = r() * L, b = r() * H * 0.5; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 90; b += (r() - 0.5) * 46; x.lineTo(a, b); } x.stroke(); }
  for (const [a, b, s] of [[130, 70, 26], [395, 88, 20]]) { x.fillStyle = '#e9e2d2'; x.beginPath(); x.ellipse(a, b, s * 1.25, s, 0, 0, 7); x.fill(); x.fillStyle = '#a8801f'; x.beginPath(); x.arc(a, b, s * 0.56, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(a, b, s * 0.27, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function verre() { return new THREE.MeshStandardMaterial({ color: '#c4cede', vertexColors: false, metalness: 1, roughness: 0.09, envMap: cielBrise(), envMapIntensity: 0.85, side: THREE.DoubleSide, flatShading: true }); }
