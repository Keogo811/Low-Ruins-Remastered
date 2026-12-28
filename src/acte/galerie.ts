// La galerie : les monstres d'origine, remodelés. Rien que leur corps ; ils ne font presque rien encore.
import * as THREE from 'three';
import COUSEUSE from '../../modeles/couseuse.gz'; import CRIEUR from '../../modeles/crieur.gz'; import RONDE from '../../modeles/ronde.gz'; import SONNEUR from '../../modeles/sonneur.gz';
import { tr } from '../langue';
import type { Decor } from './decor';
import { Appat } from './appat';
import { Dessin } from './encre';
import { ZA } from './plan';
import { N } from './salle';
import { lire, peau } from './sculptures';
import { Soeur } from './soeur';
import { Veilleur } from './veilleur';
import { Vitrier } from './vitrier';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
interface Vivant { groupe: THREE.Object3D; avancer(dt: number, t: number, e: number): void }
interface Piece { nom: string; phrase: string; /** Rien : un dessin. */ f?: Uint8Array<ArrayBuffer>; /** Ceux qui bougent déjà. */ vivant?: (d: Decor) => Vivant; /** Hauteur du regard, distance, angle de départ. */ y: number; d: number; a: number; /** Le peu qu'il fait déjà. */ vie?: 'flotte' | 'tourne' | 'sonne' }
/** La vraie, au bout de la queue. Rien ne la distingue : c'est le sujet. */
const leurre = (d: Decor): Vivant => { const g = new THREE.Group(), A = new Appat(), E = new Soeur(d.flammeSeule()), z = ZA - N; g.add(A.groupe, E.groupe); A.groupe.position.set(0, 0.08, z); return { groupe: g, avancer: (dt, t) => { if (!E.la) { E.poser(V(0, 0, z + 1.0)); E.cap = 0; } E.p.set(0, 0.08, z + 1.0); E.regard = V(1.2 * Math.sin(t * 0.3), 1.2 + 0.3 * Math.sin(t * 0.23), z + 4); const k = t % 17; E.faire(k > 13 ? 'salut' : k > 7 ? 'timide' : 'rien'); E.avancer(dt); E.p.y = 0.08; const b = 0.05 * Math.sin(t * 0.7); A.gueule = 0.55 + 0.35 * Math.sin(t * 0.55); A.plier([V(0.34 + b, 2.36 + b, 0.55), V(0.4, 2.72, -0.05), V(0.05, 2.5, -0.75), V(-0.55, 1.6, -1.05), V(-0.95, 0.6, -0.85), V(-0.7, 0.22, -0.25), V(0.15, 0.2, -0.75), V(0.95, 0.24, -1.15), V(1.35, 0.24, -0.45), V(1.05, 0.2, 0.3), V(0.55, 0.42, 0.62), V(0.16, 0.9, 0.72), V(0, 0.98, 0.94)], dt, V(-0.12, -0.42, 1).normalize()); } }; };
const PIECES: Piece[] = [
  { nom: 'Le Cou cassé', phrase: 'Un visage tout à fait normal. Elle te fait toujours face.', y: 1.35, d: 3.6, a: 0 },
  { nom: 'La Couseuse', phrase: 'Elle a cousu ensemble ce qu’elle a trouvé.', f: COUSEUSE, y: 1.05, d: 3.5, a: 0.3 },
  { nom: 'Le Sonneur', phrase: 'Il n’y voit rien. Il se cogne, et il écoute ce que la cloche lui répond.', f: SONNEUR, y: 1.55, d: 4.6, a: 0.3, vie: 'sonne' },
  { nom: 'Le Crieur', phrase: 'Il a crié si fort que sa poitrine s’est ouverte. Ils crient encore, dedans.', f: CRIEUR, y: 1.65, d: 4.8, a: 0.25 },
  { nom: 'Le Veilleur', phrase: 'N’aie pas peur, dit-il. Il est plus grand que cette salle. Il ne vient pas pour toi.', y: 2.35, d: 5.6, a: 0.1, vivant: () => { const v = new Veilleur(); v.groupe.position.set(0, 2.35, ZA - N); v.groupe.scale.setScalar(0.74); return { groupe: v.groupe, avancer: (dt, t, e) => { v.ouvert = THREE.MathUtils.smoothstep(e, 3.5, 8) * (0.8 + 0.2 * Math.sin(t * 0.4)); v.gloire.value = 0.2 + 0.22 * v.ouvert; v.avancer(dt); } }; } },
  { nom: 'Le Vitrier', phrase: 'À l’œil, il n’y a rien. Dans l’éclat, si. Il ne bouge que si tu bouges.', y: 1.4, d: 4.1, a: 0.3, vivant: () => { const v = new Vitrier(), c = V(0, 0, ZA - N), o = V(0.8, 0, ZA - N + 3); let k = -1; return { groupe: v.groupe, avancer: (dt, t, e) => { const q = Math.floor(e / 3.1); if (q !== k) { k = q; v.poser(c, o); v.p.y = 0.08; v.poserLa(); } const f = e % 24; v.vu = f < 2.6 || f > 21 ? 0 : THREE.MathUtils.smoothstep(f, 2.6, 3.2); v.refleter(false); void dt; void t; } }; } },
  { nom: 'La Ronde', phrase: 'Six sœurs, et les mains fondues ensemble. Elles prient de dos. Les visages, eux, ont fait demi-tour.', f: RONDE, y: 1.2, d: 3.9, a: 0.2, vie: 'tourne' },
  { nom: 'L’Appât', phrase: 'Au bout du couloir, ta sœur attend. Ce n’est que le bout de la queue.', y: 1.4, d: 4.9, a: 0.5, vivant: leurre },
];
export class Galerie {
  ouverte = false; private i = 0; private o: THREE.Object3D | null = null; private faits = new Map<number, THREE.Object3D>(); private dessin: Dessin | null = null; private t = { value: 0 }; private a = 0; private h = 0; private z = 1; private va = 0; private repos = 0; private e = 0; private tenu = false; private g = new THREE.Group(); private c = V(0, 0, ZA - N);
  private vivants = new Map<number, Vivant>();
  constructor(private d: Decor) {
    d.groupe.add(this.g); this.g.visible = false;
    addEventListener('keydown', (e) => { if (!this.ouverte) return; if (e.code === 'Escape') { location.reload(); return; } const k = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }[e.code]; if (k) { e.preventDefault(); this.montrer(this.i + k); } if (e.code === 'ArrowUp' || e.code === 'KeyW') this.z = Math.max(0.3, this.z * 0.86); if (e.code === 'ArrowDown' || e.code === 'KeyS') this.z = Math.min(1.5, this.z * 1.16); }, true);
    addEventListener('wheel', (e) => { if (this.ouverte) this.z = THREE.MathUtils.clamp(this.z * Math.exp(e.deltaY * 0.0011), 0.26, 1.5); }, { passive: true });
    addEventListener('pointerdown', () => { this.tenu = true; }); addEventListener('pointerup', () => { this.tenu = false; });
    addEventListener('pointermove', (e) => { if (!this.ouverte || (!this.tenu && !document.pointerLockElement)) return; this.repos = 4; this.a -= e.movementX * 0.006; this.va = 0; this.h = THREE.MathUtils.clamp(this.h + e.movementY * 0.0042, -1.1, 1.5); });
  }
  /** Une secousse, une cloche. */ surCloche: () => void = () => {}; private coup = 3; private choc = 9;
  private piece(i: number) {
    let m = this.faits.get(i); if (m) return m; const { f } = PIECES[i], g = m = new THREE.Group(); const pose = (o: THREE.Mesh) => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); };
    const viv = PIECES[i].vivant; if (viv) { const q = viv(this.d); this.vivants.set(i, q); this.faits.set(i, q.groupe); this.g.add(q.groupe); return q.groupe; }
    if (!f) { this.dessin = new Dessin(); m = this.dessin.groupe; } else void lire(f).then((q) => pose(new THREE.Mesh(q, peau({ vit: this.t }))));
    m.position.set(0, 0.08, ZA - N); this.faits.set(i, m); this.g.add(m); return m;
  }
  /** Presque rien : de quoi voir qu'ils sont là. */
  private vivre(dt: number) {
    const o = this.o, t = this.t.value, v = PIECES[this.i].vie; if (!o) return; const q = this.vivants.get(this.i); if (q) { q.avancer(dt, t, this.e); return; }
    if (v === 'flotte') { o.position.y = 0.2 + 0.09 * Math.sin(t * 0.8); o.rotation.z = 0.025 * Math.sin(t * 0.53); o.rotation.x = 0.03 * Math.sin(t * 0.67); } else if (v === 'tourne') o.rotation.y += dt * 0.11;
    else if (v === 'sonne') { this.coup -= dt; this.choc += dt; if (this.coup < 0) { this.coup = 6 + Math.random() * 5; this.choc = 0; this.surCloche(); } const c = this.choc, a = Math.max(0, 1 - Math.abs(c - 0.05) / 0.4) * 0.06, w = Math.exp(-c * 1.5) * 0.012; o.rotation.z = a + w * Math.sin(c * 58); o.position.x = -a * 0.5 + w * 0.5 * Math.sin(c * 71); }
  }
  montrer(i: number) { this.i = (i + PIECES.length) % PIECES.length; if (this.o) this.o.visible = false; this.o = this.piece(this.i); this.o.visible = true; this.e = 0; this.a = PIECES[this.i].a; this.h = 0; this.z = 1; const e = document.getElementById('galerie')!; e.className = 'visible'; e.children[0].textContent = tr(PIECES[this.i].nom); e.children[1].textContent = tr(PIECES[this.i].phrase); e.children[2].innerHTML = `${this.i + 1} / ${PIECES.length} <kbd>←</kbd><kbd style="margin-left:0">→</kbd> ${tr('Suivant')} <kbd>${tr('Souris')}</kbd> ${tr('Tourner')} <kbd>${tr('Molette')}</kbd> ${tr('Approcher')} <kbd>${tr('Échap')}</kbd> ${tr('Menu')}`; }
  ouvrir() { this.ouverte = true; this.g.visible = true; this.montrer(0); }
  fermer() { this.ouverte = false; this.g.visible = false; document.getElementById('galerie')!.className = ''; }
  /** La caméra tourne lentement ; la souris prend la main. */
  image(cam: THREE.PerspectiveCamera, dt: number) { this.t.value += dt; this.e += dt; this.vivre(dt); this.repos -= dt; this.va += ((this.repos > 0 ? 0 : 0.16) - this.va) * Math.min(1, dt); this.a += this.va * dt; const { y, d } = PIECES[this.i], D = d * this.z * (1 + 0.5 * Math.exp(-this.e * 2.4)), yy = THREE.MathUtils.clamp(y + this.h * y * 0.75, 0.25, y * 2), f = Math.sin(this.t.value * 0.7) * 0.012; cam.position.set(Math.sin(this.a) * D, Math.max(0.2, yy + 0.06 * D + f), this.c.z + Math.cos(this.a) * D); cam.lookAt(0, yy, this.c.z); if (this.o === this.dessin?.groupe) this.dessin?.avancer(dt, cam.position); cam.fov = 42; cam.updateProjectionMatrix(); }
}
