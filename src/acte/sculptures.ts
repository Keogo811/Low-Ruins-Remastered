// Les sculptures : lues une fois, habillées, et tenues par des os quand il le faut.
import * as THREE from 'three';
import { surface, type Fini } from './matieres';

export type Octets = Uint8Array<ArrayBuffer>;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lues = new Map<Octets, Promise<THREE.BufferGeometry>>();
/** Déplie une sculpture. Ce que dit chaque point sur son os est dans `userData.os`. */
export function lire(z: Octets) { let p = lues.get(z); if (!p) lues.set(z, p = deplier(z)); return p; }
async function deplier(z: Octets) {
  const o = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(o.buffer, o.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + n))) as { n: number; f: number; b: number; o?: number; min: number[]; max: number[] }; let k = 4 + n; const q = new Uint16Array(o.slice(k, k + h.n * 6).buffer), p = new Float32Array(h.n * 3); for (let i = 0; i < h.n * 3; i++) p[i] = h.min[i % 3] + (q[i] / 65535) * (h.max[i % 3] - h.min[i % 3]); k += (h.n * 6 + 3) & ~3;
  const c = new Uint16Array(h.n * 4); for (let i = 0; i < h.n * 4; i++) c[i] = Math.round((o[k + i] / 255) ** 2 * 65535); k += h.n * 4; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); const l = h.f * (h.b ? 4 : 2); g.setIndex(new THREE.BufferAttribute(h.b ? new Uint32Array(o.slice(k, k + l).buffer) : new Uint16Array(o.slice(k, k + l).buffer), 1)); k += (l + 3) & ~3; if (h.o) g.userData.os = o.slice(k, k + h.n); g.computeVertexNormals(); return g;
}
/** Ce dont sont faits les monstres. */
export const peau = (o: Fini = {}) => surface('platre', '#ffffff', { corps: true, points: true, e: 2.6, f: 0.55, c: 0.5, rugueux: 0.86, deux: true, humide: true, ...o });
/** La même matière, qui a sa propre lumière : `k` se règle à tout moment. */
export function lumineuse(m: THREE.MeshStandardMaterial, k: { value: number }) { const f = m.onBeforeCompile.bind(m), c = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { f(s, r); s.uniforms.uGloire = k; s.fragmentShader = 'uniform float uGloire;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uGloire;'); }; m.customProgramCacheKey = () => c + '|gloire'; m.fog = false; return m; }
/** Un maillage tenu par des os. `poids(i)` : [os, os, part du second]. */
export function tenir(g0: THREE.BufferGeometry, m: THREE.Material, os: THREE.Bone[], poids: (i: number, p: THREE.Vector3) => [number, number, number]) {
  const g = g0.clone(), P = g.attributes.position, n = P.count, a = new Uint8Array(n * 4), w = new Float32Array(n * 4), v = V(); for (let i = 0; i < n; i++) { const [x, y, k] = poids(i, v.fromBufferAttribute(P, i)); a[i * 4] = x; a[i * 4 + 1] = y; w[i * 4] = 1 - k; w[i * 4 + 1] = k; } g.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
  const o = new THREE.SkinnedMesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
