// Deux corps sculptés, tenus par des os : la Maîtresse et le Maçon. Le même squelette sert à les faire vivre, et à les tenir dans les scènes.
import * as THREE from 'three';
import MAITRESSE from '../../modeles/maitresse.gz'; import MACON from '../../modeles/macon.gz';
import { flotte } from './allures';
import { lire, peau, tenir, type Octets } from './sculptures';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, mel = THREE.MathUtils.lerp, borne = THREE.MathUtils.clamp;
export type A3 = [number, number?, number?]; export type PoseM = Partial<Record<string, A3>> & { y?: never };
export type ClesM = [number, Partial<Record<string, A3>>, number?][];
type Table = [nom: string, parent: string | null, x: number, y: number, z: number, rayon: number][];
export class Marbre {
  readonly groupe = new THREE.Group(); readonly os: Record<string, THREE.Bone> = {}; readonly p = V(); cap = 0; /** La racine, par rapport à sa place. */ haut = 0; la = false; pret = false; private ids: string[]; private r: Record<string, THREE.Vector3> = {}; /** La pose du moment, os par os. */ private q: Record<string, [number, number, number]> = {}; readonly ech: number; av = 0;
  constructor(octets: Octets, table: Table, readonly racine: string, ech = 1, fini: Parameters<typeof peau>[0] = {}) {
    this.ech = ech; this.ids = table.map((t) => t[0]); for (const [n, , x, y, z] of table) { this.os[n] = new THREE.Bone(); this.r[n] = V(x, y, z); this.q[n] = [0, 0, 0]; } for (const [n, p, x, y, z] of table) { const o = p ? this.r[p] : V(); this.os[n].position.set(x - o.x, y - o.y, z - o.z); if (p) this.os[p].add(this.os[n]); } const l = this.ids.map((n) => this.os[n]), R = this.os[racine]; R.updateMatrixWorld(true); const sk = new THREE.Skeleton(l);
    const enf = new Map<string, [string, number][]>(); for (const [n, p, , , , d] of table) if (p) enf.set(p, [...(enf.get(p) ?? []), [n, d]]); const T = new Map(table.map((t) => [t[0], t] as const));
    void lire(octets).then((g) => { const os = g.userData.os as Uint8Array, o = tenir(g, peau({ humide: true, ...fini }), l, (i, p) => { const n = this.ids[os[i]], t = T.get(n)!; let m = n, k = 0; if (t[1] && t[5] > 0) { const d = p.distanceTo(this.r[n]) / t[5]; if (d < 1) { m = t[1]; k = 0.5 * (1 - d); } } for (const [c, d_] of enf.get(n) ?? []) { if (d_ <= 0) continue; const d = p.distanceTo(this.r[c]) / d_; if (d < 1 && 0.5 * (1 - d) > k) { m = c; k = 0.5 * (1 - d); } } return [this.ids.indexOf(n), this.ids.indexOf(m), k]; }); o.add(R); o.bind(sk, new THREE.Matrix4()); this.groupe.add(o); this.pret = true; });
    this.groupe.scale.setScalar(ech); this.groupe.visible = false;
  }
  poser(p: THREE.Vector3, vers: THREE.Vector3 | number) { this.p.copy(p); this.cap = typeof vers === 'number' ? vers : Math.atan2(vers.x - p.x, vers.z - p.z); this.la = this.groupe.visible = true; }
  vider() { this.la = this.groupe.visible = false; }
  /** La pose demandée ; `k` : de combien on s'en approche, 1 tout de suite. */
  mettre(l: Partial<Record<string, A3>>, haut = 0, k = 1) { for (const n of this.ids) { const v = l[n], q = this.q[n]; q[0] += ((v?.[0] ?? 0) - q[0]) * k; q[1] += ((v?.[1] ?? 0) - q[1]) * k; q[2] += ((v?.[2] ?? 0) - q[2]) * k; } this.haut += (haut - this.haut) * k; }
  rendre() { for (const n of this.ids) { const q = this.q[n]; this.os[n].rotation.set(q[0], q[1], q[2]); } this.os[this.racine].position.y = this.r[this.racine].y + this.haut; this.groupe.position.copy(this.p); this.groupe.rotation.set(0, this.cap, 0); this.groupe.updateMatrixWorld(true); }
  tourner(a: number, k: number) { const w = a - this.cap; this.cap += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, k); }
  /** Pour les scènes : des poses dans le temps. */
  figer(p: THREE.Vector3, cap: number, l: ClesM, s: number) { let i = 0; while (i < l.length - 1 && s >= l[i + 1][0]) i++; const a = l[i], b = l[Math.min(l.length - 1, i + 1)], k = b === a ? 0 : THREE.MathUtils.smootherstep((s - a[0]) / (b[0] - a[0]), 0, 1), o: Partial<Record<string, A3>> = {}; for (const n of this.ids) { const x = a[1][n] ?? [0], y = b[1][n] ?? x; o[n] = [mel(x[0], y[0], k), mel(x[1] ?? 0, y[1] ?? 0, k), mel(x[2] ?? 0, y[2] ?? 0, k)]; } this.la = this.groupe.visible = true; this.p.copy(p); this.cap = cap; this.mettre(o, mel(a[2] ?? 0, b[2] ?? a[2] ?? 0, k)); this.rendre(); }
  tete(v = V()) { return this.os.tete.localToWorld(v.set(0, 0.18, 0.1)); }
  /** Son visage, exactement là, tourné vers quelqu'un : tout le corps suit. `c` : le milieu du visage, dans la tête. */
  approcher(ou: THREE.Vector3, vers: THREE.Vector3, roulis = 0, menton = 0, c = V(0, 0.2, 0.1)) { const t = this.os.tete, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(vers, ou, V(0, 1, 0))).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(menton, 0, roulis))); this.groupe.updateMatrixWorld(true); t.quaternion.copy(t.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); t.updateMatrixWorld(true); this.groupe.position.add(ou.clone().sub(t.localToWorld(c.clone()))); this.groupe.updateMatrixWorld(true); }
  /** La paume, dans le monde. 0 : la droite. */ paume(i: 0 | 1, v = V()) { return this.os[i ? 'mg' : 'md'].localToWorld(v.set(0, -0.1, 0.02)); }
  /** Sa main va là. */
  tendre(i: 0 | 1, but: THREE.Vector3, k: number, coude: THREE.Vector3, long = 0.12) {
    if (k <= 0) return; const [b, a, m] = (i ? ['eg', 'cg', 'mg'] : ['ed', 'cd', 'md']).map((n) => this.os[n]), E_ = this.ech, A = a.position.length() * E_, B = (m.position.length() + long) * E_; this.groupe.updateMatrixWorld(true); const P = b.getWorldPosition(V()), d = but.clone().sub(P), D = Math.min(A + B - 0.01, Math.max(Math.abs(A - B) + 0.05, d.length())); d.normalize(); const x = (A * A - B * B + D * D) / (2 * D), h = Math.sqrt(Math.max(0, A * A - x * x)), n = coude.clone().addScaledVector(d, -coude.dot(d)).normalize(), E = d.clone().multiplyScalar(x).addScaledVector(n, h), F = d.clone().multiplyScalar(D).sub(E).normalize(); E.normalize();
    const pose = (o: THREE.Bone, r: THREE.Vector3, v: THREE.Vector3) => { const q = new THREE.Quaternion().setFromUnitVectors(r.clone().normalize(), v), w = o.parent!.getWorldQuaternion(new THREE.Quaternion()).invert(); o.quaternion.slerp(w.multiply(q), k); o.updateMatrixWorld(true); }; pose(b, a.position, E); pose(a, m.position, F);
  }
  /** Touché ? `l` : os, rayon, hauteur. */
  toucheA(o: THREE.Vector3, d: THREE.Vector3, max: number, l: [string, number, number, number][]) { let m = -1, n = -1; l.forEach(([b, r, y, z], i) => { const a = this.os[b].localToWorld(V(0, y, z)).sub(o), q = a.dot(d), R = r * this.ech; if (q < 0 || q > max + 0.5 || a.lengthSq() - q * q > R * R) return; if (m < 0 || q < m) { m = q; n = i; } }); return [m, n] as const; }
}

// ---------------------------------------------------------------- la Maîtresse
const TM: Table = [['bassin', null, 0, 1.45, 0, 0], ['torse', 'bassin', 0, 1.62, 0, 0.22], ['tete', 'torse', 0, 2.3, 0, 0.1], ['ed', 'torse', -0.2, 2.04, 0, 0.12], ['cd', 'ed', -0.27, 1.48, 0, 0.1], ['md', 'cd', -0.25, 0.9, 0.03, 0.06], ['eg', 'torse', 0.2, 2.04, 0, 0.12], ['cg', 'eg', 0.27, 1.48, 0, 0.1], ['mg', 'cg', 0.25, 0.9, 0.03, 0.06], ['vd', 'tete', 0, 2.66, -0.02, 0], ['vg', 'tete', 0, 2.66, -0.02, 0]];
/** Elle voit du côté où les autres ont la nuque. `cap` : vers où regardent ces yeux-là. */
export class Maitresse extends Marbre {
  /** Ses cheveux : 0 fermés, 1 ouverts. */ yeux = 0; private y = 0; /** Où est la craie. */ readonly craie = V(); ecrit = 0; private e = 0; vit = 0; private ph = 0;
  constructor() { super(MAITRESSE, TM, 'bassin', 1.0, { e: 2.2 }); }
  /** La vie ordinaire : elle écrit dans son dos ; elle glisse ; elle tend les bras. `bras` : 0 pendus, 1 tendus vers toi. */
  vivre(dt: number, bras: number, baisse = 0, penche = 0) {
    const t = (this.av += dt), w = this.vit; this.ph += dt * w * 1.1; this.e += (this.ecrit - this.e) * Math.min(1, dt * 5); const s = Math.sin(this.ph * 6.28), k = Math.min(1, dt * 9); this.y += (this.yeux - this.y) * Math.min(1, dt * (this.yeux > this.y ? 4.2 : 9)); const cran = Math.round(this.y * 10) / 10;
    this.mettre({ bassin: [0.04 * w * 0.3 + 0.5 * baisse, 0.05 * s, 0.03 * s], torse: [0.05 + 0.16 * bras + 0.75 * baisse, -0.08 * s, 0.03 * flotte(t * 0.8, 2)], tete: [0.05 - 0.9 * baisse - 0.1 * bras, 0.12 * flotte(t * 0.5, 4) * (1 - this.e), 0.06 * flotte(t * 0.7, 1) + penche], ed: [-1.35 * bras + 0.05 * s, 0, -0.06], cd: [-0.25 - 0.1 * bras], md: [-0.2 * bras], eg: [-1.35 * bras - 0.05 * s, 0, 0.06], cg: [-0.25 - 0.1 * bras], mg: [-0.2 * bras] }, -0.5 * baisse + 0.012 * Math.abs(s), k); this.ouvrir(cran); this.rendre(); if (this.e > 0.02) { this.tendre(0, this.craie, this.e, V(0, -0.5, 0).addScaledVector(V(Math.sin(this.cap), 0, Math.cos(this.cap)), -0.5).add(V(Math.cos(this.cap) * -0.6, 0, 0)), 0.2); } }
  ouvrir(k: number) { this.mettreOs('vd', 0, -0.95 * k, 0.1 * k); this.mettreOs('vg', 0, 0.95 * k, -0.1 * k); }
  private mettreOs(n: string, x: number, y: number, z: number) { (this as unknown as { q: Record<string, [number, number, number]> }).q[n] = [x, y, z]; }
  /** Dans une scène : la pose, et les cheveux ouverts de `k`. */ tenir(p: THREE.Vector3, cap: number, l: ClesM, s: number, k = 1) { this.figer(p, cap, l, s); this.ouvrir(k); this.rendre(); }
}

// ---------------------------------------------------------------- le Maçon
const TC: Table = [['bassin', null, 0, 1.081, 0.009, 0], ['torse', 'bassin', 0, 1.236, -0.021, 0.18], ['tete', 'torse', 0, 1.658, 0.02, 0.06], ['ed', 'torse', -0.278, 1.552, 0.029, 0.14], ['cd', 'ed', -0.259, 1.279, 0.029, 0.1], ['md', 'cd', -0.267, 1.089, 0.291, 0.08], ['eg', 'torse', 0.278, 1.552, 0.029, 0.14], ['cg', 'eg', 0.259, 1.279, 0.029, 0.1], ['mg', 'cg', 0.267, 1.089, 0.291, 0.08], ['hd', 'bassin', -0.151, 1.075, -0.005, 0.17], ['gd', 'hd', -0.204, 0.597, 0.042, 0.12], ['pd', 'gd', -0.271, 0.109, 0.022, 0.09], ['hg', 'bassin', 0.151, 1.075, -0.005, 0.17], ['gg', 'hg', 0.204, 0.597, 0.042, 0.12], ['pg', 'gg', 0.271, 0.109, 0.022, 0.09]];
export class Macon extends Marbre {
  phase = 0; private pas_ = 0; surPas: () => void = () => {}; /** La clef de sa charge, qui bat. */ readonly clef: THREE.Mesh; fendue = 0;
  constructor() { super(MACON, TC, 'bassin', 1.42, { humide: true, e: 1.6, f: 0.9 }); this.clef = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 2), new THREE.MeshBasicMaterial({ color: '#ff5a1e', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); this.clef.position.set(0, 1.586 + 0.03 - 1.236, -0.57 + 0.021); this.os.torse.add(this.clef); }
  /** Il marche, voûté sous sa charge. `frappe` : 0 rien, 1 le bras en haut, 2 abattu ; `pose` : il se penche et il maçonne. */
  vivre(dt: number, v: number, frappe = 0, pose = 0, sonne = 0) {
    this.av += dt; const t = this.av; this.phase += (v * dt) / 1.55; if (Math.floor(this.phase * 2) !== this.pas_) { this.pas_ = Math.floor(this.phase * 2); if (v > 0.2) this.surPas(); } const w = this.phase * 6.283, m = Math.min(1, v / 1.6), l: Partial<Record<string, A3>> = {}; let b = 0; for (const [h, g, p, d] of [['hd', 'gd', 'pd', 0], ['hg', 'gg', 'pg', Math.PI]] as const) { const s = Math.sin(w + d), a = (-0.4 * s - 0.1) * m - 0.16 - 0.55 * pose - 0.9 * sonne, q = (Math.max(0, Math.cos(w + d)) * 0.75) * m + 0.26 + 0.75 * pose + 1.5 * sonne; l[h] = [a, 0, d ? 0.06 : -0.06]; l[g] = [q]; l[p] = [-a - q + 0.1]; b = Math.max(b, 0.48 * Math.cos(a) + 0.49 * Math.cos(a + q)); }
    const A = borne(frappe, 0, 1), B = borne(frappe - 1, 0, 1); l.bassin = [0.16 + 0.35 * pose + 0.3 * sonne, -0.12 * Math.sin(w) * m, 0.07 * Math.cos(w) * m]; l.torse = [0.34 + 0.42 * pose + 0.3 * sonne - 0.3 * A + 0.9 * B, 0.15 * Math.sin(w) * m + 0.5 * A - 1.0 * B, 0.05 * flotte(t, 2)]; l.tete = [-0.38 - 0.3 * pose, 0.1 * flotte(t * 0.6, 3), 0.05 * Math.sin(w) * m]; const r = pose * Math.sin(t * 5.2);
    l.ed = [-0.35 + 0.22 * Math.sin(w) * m - 2.3 * A + 2.2 * B - 0.75 * pose + 0.25 * r, 0, -0.16 - 0.3 * A]; l.cd = [-0.2 - 0.5 * A + 0.3 * B - 0.1 * r]; l.eg = [-0.25 - 0.22 * Math.sin(w) * m - 0.5 * A - 0.95 * pose, 0, 0.16]; l.cg = [-0.2 - 0.3 * pose]; this.mettre(l, b + 0.109 - 1.081 + 0.01, Math.min(1, dt * (frappe > 1 ? 26 : 10))); this.rendre(); const q = 0.5 + 0.5 * Math.sin(t * (3 + 5 * this.fendue)); (this.clef.material as THREE.MeshBasicMaterial).opacity = 0.18 + (0.3 + 0.4 * this.fendue) * q; this.clef.scale.setScalar(1.05 + 0.18 * q + 0.25 * this.fendue);
  }
  cle(v = V()) { return this.clef.getWorldPosition(v); }
}
void lisse;
