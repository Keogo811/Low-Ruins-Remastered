// L'encre : une créature qui n'a ni couleur ni lumière à elle. Dessinée, dans un monde qui ne l'est pas.
import * as THREE from 'three';
import A from '../../modeles/cou_0.webp'; import B from '../../modeles/cou_1.webp'; import C from '../../modeles/cou_2.webp'; import D from '../../modeles/cou_3.webp';

const H = 'float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }';
/** Le blanc du papier : assez clair pour percer le noir, pas assez pour éclairer. */ const PAPIER = 0.5;
type T = { value: number };

/** En volume : la lumière ne la touche pas, les ombres sont des hachures. */
export function encre(t: T) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, uniforms: { uT: t }, vertexShader: `uniform float uT; varying vec3 vN,vP,vV; varying vec3 vB; ${H} void main(){ vP=position; vB=color.rgb; float k=floor(uT*7.); vec3 p=position+normal*(n2(position.xy*9.+k*3.7)-.5)*.004; vN=normalMatrix*normal; vec4 m=modelViewMatrix*vec4(p,1.); vV=-m.xyz; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float uT; varying vec3 vN,vP,vV; varying vec3 vB; ${H}
    void main(){ vec3 n=normalize(vN),v=normalize(vV); if(dot(n,v)<0.) n=-n; float k=floor(uT*7.),l=dot(n,normalize(vec3(-.62,.42,.66))),b=dot(n,v),tr=n2(vP.xy*vec2(26.,40.)+k*1.3)*.6+n2(vP.yz*90.+k)*.4;
      float px=length(fwidth(vP)),blanc=smoothstep(.45,.55,vB.r); float u=(vP.x*.55+vP.y+vP.z*.4)*150.+2.5*n2(vP.xy*30.+k*2.1),e=min(.5,fwidth(u)); float s=abs(fract(u)-.5)*2.,ep=clamp((.24-l)/.42,0.,1.)*(.55+.9*n2(vec2(floor(u)*7.3,vP.x*60.)+k)); float hach=mix(1.-smoothstep(ep-e,ep+e,s),step(ep,.5),smoothstep(.25,.4,e));
      float peau=hach; peau*=smoothstep(-.10,-.04,l+(tr-.5)*.22); peau*=smoothstep(.17,.25,b+(tr-.5)*.10);
      float a=atan(vP.x,vP.z+.02),q=a*21.+vP.y*1.5+n2(vP.xy*4.)*1.5,f=abs(fract(q)-.5)*2.; float w=max(.07,fwidth(q)*1.1); float pli=smoothstep(w,w*.5,f)*step(.63,n2(vec2(floor(q)*3.1,vP.y*3.+k*.13)))*step(.12,l)*step(vP.y,1.95); if(vB.b>.5&&vB.r<.5) pli=step(.5,vB.g)*step(.55,l)*step(.6,n2(vec2(vP.y*9.,k*.2)));
      float c=mix(pli,peau,blanc); gl_FragColor=vec4(vec3(c)*${PAPIER.toFixed(2)}+.0015,1.); }` });
}

/** À plat : quatre dessins, qu'on se passe devant les yeux. Elle vous fait toujours face. */
export class Dessin {
  readonly groupe = new THREE.Group(); private m: THREE.ShaderMaterial; private t: THREE.Texture[]; private e = 0; private rire = 0; private attente = 3.5; private saut = 0;
  constructor() {
    this.t = [A, B, C, D].map((o) => { const u = URL.createObjectURL(new Blob([o], { type: 'image/webp' })); const t = new THREE.TextureLoader().load(u, () => URL.revokeObjectURL(u)); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.premultiplyAlpha = false; return t; });
    this.m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tE: { value: this.t[0] }, uS: { value: 0 } }, vertexShader: 'varying vec2 vUv; uniform float uS; void main(){ vUv=uv; vec3 p=position; p.x+=uS*.05*sin(uv.y*31.+uS*40.); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: `varying vec2 vUv; uniform sampler2D tE; void main(){ vec4 c=texture2D(tE,vUv); if(c.a<.45) discard; gl_FragColor=vec4(vec3(c.r*c.r)*${PAPIER.toFixed(2)}+.0015,1.); }` });
    const p = new THREE.Mesh(new THREE.PlaneGeometry((840 / 1500) * 2.885, 2.885), this.m); p.position.set(0.19, 1.3, 0); this.groupe.add(p); p.frustumCulled = false;
  }
  /** Le trait bouge comme redessiné sept fois par seconde ; parfois, une image de trop. */
  avancer(dt: number, cam: THREE.Vector3) {
    this.e += dt; this.attente -= dt; if (this.attente < 0) { this.attente = 3 + Math.random() * 6; this.rire = 0.12 + Math.random() * 0.22; this.saut = 1; } this.rire -= dt; this.saut = Math.max(0, this.saut - dt * 7);
    this.m.uniforms.tE.value = this.t[this.rire > 0 ? 3 : Math.floor(this.e * 7) % 3]; this.m.uniforms.uS.value = this.saut; const g = this.groupe; g.rotation.y = Math.atan2(cam.x - g.position.x, cam.z - g.position.z); g.rotation.z = this.rire > 0 ? -0.05 : 0; g.scale.setScalar(this.rire > 0 ? 1.07 : 1);
  }
}
