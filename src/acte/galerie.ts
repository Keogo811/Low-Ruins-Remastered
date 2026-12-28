// La galerie : les monstres d'origine, remodelés. Rien que leur corps ; ils ne font presque rien encore.
import * as THREE from 'three';
import APPAT from '../../modeles/appat.gz'; import COUSEUSE from '../../modeles/couseuse.gz'; import CRIEUR from '../../modeles/crieur.gz'; import RONDE from '../../modeles/ronde.gz'; import SONNEUR from '../../modeles/sonneur.gz'; import VEILLEUR from '../../modeles/veilleur.gz'; import VITRIER from '../../modeles/vitrier.gz'; import VERRE from '../../modeles/vitrier_verre.gz';
import { tr } from '../langue';
import type { Decor } from './decor';
import { Dessin, verre } from './encre';
import { surface } from './matieres';
import { ZA } from './plan';
import { N } from './salle';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
interface Piece { nom: string; phrase: string; /** Rien : un dessin. */ f?: Uint8Array<ArrayBuffer>; /** Ce qui est en verre. */ verre?: Uint8Array<ArrayBuffer>; /** Hauteur du regard, distance, angle de départ. */ y: number; d: number; a: number; /** Le peu qu'il fait déjà. */ vie?: 'flotte' | 'tourne' | 'sonne' }
const PIECES: Piece[] = [
  { nom: 'Le Cou cassé', phrase: 'Un visage tout à fait normal. Elle te fait toujours face.', y: 1.35, d: 3.6, a: 0 },
  { nom: 'La Couseuse', phrase: 'Elle a cousu ensemble ce qu’elle a trouvé.', f: COUSEUSE, y: 1.05, d: 3.5, a: 0.3 },
  { nom: 'Le Sonneur', phrase: 'Il n’y voit rien. Il se cogne, et il écoute ce que la cloche lui répond.', f: SONNEUR, y: 1.55, d: 4.6, a: 0.3, vie: 'sonne' },
  { nom: 'Le Crieur', phrase: 'Il a crié si fort que sa poitrine s’est ouverte. Ils crient encore, dedans.', f: CRIEUR, y: 1.65, d: 4.8, a: 0.25 },
  { nom: 'Le Veilleur', phrase: 'Il t’a fait signe de toutes ses mains. Elles te regardent.', f: VEILLEUR, y: 2.05, d: 5.2, a: 0.12, vie: 'flotte' },
  { nom: 'Le Vitrier', phrase: 'Il est fait du ciel qui s’est brisé. Il en manque des morceaux.', f: VITRIER, verre: VERRE, y: 1.25, d: 3.7, a: 0.3 },
  { nom: 'La Ronde', phrase: 'Six sœurs, un drap mouillé sur le visage. Leurs mains ont fondu ensemble.', f: RONDE, y: 1.2, d: 3.9, a: 0.2, vie: 'tourne' },
  { nom: 'L’Appât', phrase: 'Au bout du couloir, quelqu’un attend. Ce n’est que le bout de la queue.', f: APPAT, y: 1.35, d: 4.7, a: 2.7 },
];
/** Les sculptures sont compressées : on ne déplie que celle qu'on regarde. */
async function lire(z: Uint8Array<ArrayBuffer>) {
  const o = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const n = new DataView(o.buffer, o.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + n))) as { n: number; f: number; b: number; min: number[]; max: number[] }; let k = 4 + n; const q = new Uint16Array(o.slice(k, k + h.n * 6).buffer), p = new Float32Array(h.n * 3); for (let i = 0; i < h.n * 3; i++) p[i] = h.min[i % 3] + (q[i] / 65535) * (h.max[i % 3] - h.min[i % 3]); k += (h.n * 6 + 3) & ~3;
  const c = new Uint16Array(h.n * 4); for (let i = 0; i < h.n * 4; i++) c[i] = Math.round((o[k + i] / 255) ** 2 * 65535); k += h.n * 4; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setIndex(new THREE.BufferAttribute(h.b ? new Uint32Array(o.slice(k, k + h.f * 4).buffer) : new Uint16Array(o.slice(k, k + h.f * 2).buffer), 1)); g.computeVertexNormals(); return g;
}
export class Galerie {
  ouverte = false; private i = 0; private o: THREE.Object3D | null = null; private faits = new Map<number, THREE.Object3D>(); private dessin: Dessin | null = null; private t = { value: 0 }; private a = 0; private h = 0; private z = 1; private va = 0; private repos = 0; private e = 0; private tenu = false; private g = new THREE.Group(); private c = V(0, 0, ZA - N);
  constructor(d: Decor) {
    d.groupe.add(this.g); this.g.visible = false;
    addEventListener('keydown', (e) => { if (!this.ouverte) return; if (e.code === 'Escape') { location.reload(); return; } const k = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }[e.code]; if (k) { e.preventDefault(); this.montrer(this.i + k); } if (e.code === 'ArrowUp' || e.code === 'KeyW') this.z = Math.max(0.3, this.z * 0.86); if (e.code === 'ArrowDown' || e.code === 'KeyS') this.z = Math.min(1.5, this.z * 1.16); }, true);
    addEventListener('wheel', (e) => { if (this.ouverte) this.z = THREE.MathUtils.clamp(this.z * Math.exp(e.deltaY * 0.0011), 0.26, 1.5); }, { passive: true });
    addEventListener('pointerdown', () => { this.tenu = true; }); addEventListener('pointerup', () => { this.tenu = false; });
    addEventListener('pointermove', (e) => { if (!this.ouverte || (!this.tenu && !document.pointerLockElement)) return; this.repos = 4; this.a -= e.movementX * 0.006; this.va = 0; this.h = THREE.MathUtils.clamp(this.h + e.movementY * 0.0042, -1.1, 1.5); });
  }
  /** Une secousse, une cloche. */ surCloche: () => void = () => {}; private coup = 3; private choc = 9;
  private piece(i: number) {
    let m = this.faits.get(i); if (m) return m; const { f, verre: v } = PIECES[i], g = m = new THREE.Group(); const pose = (o: THREE.Mesh) => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); };
    if (!f) { this.dessin = new Dessin(); m = this.dessin.groupe; } else void lire(f).then((q) => pose(new THREE.Mesh(q, surface('platre', '#ffffff', { corps: true, points: true, e: 2.6, f: 0.55, c: 0.5, rugueux: 0.86, deux: true, humide: true, vit: this.t })))); if (v) void lire(v).then((q) => pose(new THREE.Mesh(q, verre())));
    m.position.set(0, 0.08, ZA - N); this.faits.set(i, m); this.g.add(m); return m;
  }
  /** Presque rien : de quoi voir qu'ils sont là. */
  private vivre(dt: number) {
    const o = this.o, t = this.t.value, v = PIECES[this.i].vie; if (!o) return;
    if (v === 'flotte') { o.position.y = 0.2 + 0.09 * Math.sin(t * 0.8); o.rotation.z = 0.025 * Math.sin(t * 0.53); o.rotation.x = 0.03 * Math.sin(t * 0.67); } else if (v === 'tourne') o.rotation.y += dt * 0.11;
    else if (v === 'sonne') { this.coup -= dt; this.choc += dt; if (this.coup < 0) { this.coup = 6 + Math.random() * 5; this.choc = 0; this.surCloche(); } const c = this.choc, a = Math.max(0, 1 - Math.abs(c - 0.05) / 0.4) * 0.06, w = Math.exp(-c * 1.5) * 0.012; o.rotation.z = a + w * Math.sin(c * 58); o.position.x = -a * 0.5 + w * 0.5 * Math.sin(c * 71); }
  }
  montrer(i: number) { this.i = (i + PIECES.length) % PIECES.length; if (this.o) this.o.visible = false; this.o = this.piece(this.i); this.o.visible = true; this.e = 0; this.a = PIECES[this.i].a; this.h = 0; this.z = 1; const e = document.getElementById('galerie')!; e.className = 'visible'; e.children[0].textContent = tr(PIECES[this.i].nom); e.children[1].textContent = tr(PIECES[this.i].phrase); e.children[2].innerHTML = `${this.i + 1} / ${PIECES.length} <kbd>←</kbd><kbd style="margin-left:0">→</kbd> ${tr('Suivant')} <kbd>${tr('Souris')}</kbd> ${tr('Tourner')} <kbd>${tr('Molette')}</kbd> ${tr('Approcher')} <kbd>${tr('Échap')}</kbd> ${tr('Menu')}`; }
  ouvrir() { this.ouverte = true; this.g.visible = true; this.montrer(0); }
  fermer() { this.ouverte = false; this.g.visible = false; document.getElementById('galerie')!.className = ''; }
  /** La caméra tourne lentement ; la souris prend la main. */
  image(cam: THREE.PerspectiveCamera, dt: number) { this.t.value += dt; this.e += dt; this.vivre(dt); this.repos -= dt; this.va += ((this.repos > 0 ? 0 : 0.16) - this.va) * Math.min(1, dt); this.a += this.va * dt; const { y, d } = PIECES[this.i], D = d * this.z * (1 + 0.5 * Math.exp(-this.e * 2.4)), yy = THREE.MathUtils.clamp(y + this.h * y * 0.75, 0.25, y * 2), f = Math.sin(this.t.value * 0.7) * 0.012; cam.position.set(Math.sin(this.a) * D, Math.max(0.2, yy + 0.06 * D + f), this.c.z + Math.cos(this.a) * D); cam.lookAt(0, yy, this.c.z); if (this.o === this.dessin?.groupe) this.dessin?.avancer(dt, cam.position); cam.fov = 42; cam.updateProjectionMatrix(); }
}
