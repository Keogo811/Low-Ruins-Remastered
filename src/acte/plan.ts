// Le plan de l'arc I. `n` : mètres vers l'avant depuis le réveil ; `x` : à droite. Tout l'arc tient en quatre cents mètres.
import * as THREE from 'three';

export const ZA = 3000;
export const enActe = (z: number) => z > 1780 && z < 3100;
const lisse = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const hz = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const bruit = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hz(i, j) * (1 - a) + hz(i + 1, j) * a) * (1 - b) + (hz(i, j + 1) * (1 - a) + hz(i + 1, j + 1) * a) * b; };

/** Le fond de la tranchée, de coude en coude. */
export const TRANCHEE: [number, number][] = [[0, -3], [0, 10], [5, 16], [5, 28], [-1.5, 34], [-1.5, 53]];
/** Les lieux, de n à n. */
export const LIEUX = { tranchee: [-4, 53], abri: [53, 63], escalier: [63, 71], front: [71, 135], maison: [135, 173], cour: [173, 186], eglise: [186, 226], descente: [226, 237], crypte: [237, 310], sortie: [310, 322], tempete: [322, 380], puits: [380, 430], rue: [430, 512], immeuble: [512, 541], marche: [541, 690], cage: [690, 702], gare: [702, 730], galerie: [730, 755], pendus: [755, 785], boyau: [785, 809], dortoir: [809, 837], veine: [837, 853], cristaux: [853, 912], caverne: [912, 987], fourche: [987, 1041], fuite: [1041, 1093], plage: [1093, 1200] } as const;
export type Lieu = keyof typeof LIEUX;
export const lieuDe = (n: number): Lieu => { for (const k of Object.keys(LIEUX) as Lieu[]) if (n < LIEUX[k][1]) return k; return 'plage'; };
/** Le sol s'ouvre : on ne passe que d'un élan. */
export const FAILLES: [number, number][] = [[334, 337.4], [347, 350.6], [360, 363.8]];
export const dansFaille = (n: number) => FAILLES.some(([a, b]) => n > a && n < b);
export const HAUT_ = 2.4, BAS = -1.6;

/** Le relief du dehors : le front, la cour, la tempête. */
export function dehors(x: number, n: number) {
  const a = Math.abs(x), front = lisse(68, 76, n) * (1 - lisse(131, 135, n)), sable = lisse(318, 326, n);
  let h = HAUT_ + (bruit(x * 0.11, n * 0.11) - 0.5) * 0.9 * Math.max(front, sable * (1 - lisse(376, 384, n))) + (bruit(x * 0.5, n * 0.5) - 0.5) * 0.1;
  h += 0.55 * Math.exp(-(((x - 2) / 3.4) ** 2 + ((n - 106) / 3.4) ** 2)) * front;
  // cratères : on les contourne ou on descend dedans
  for (const [cx, cn, r, p] of [[-9, 90, 4.5, 1.1], [11, 98, 5, 1.3], [-12, 116, 6, 1.5], [9, 121, 4, 0.9]]) { const d = Math.hypot(x - cx, n - cn) / r; if (d < 1.5) h += d < 1 ? -p * (1 - d * d) : p * 0.28 * Math.max(0, 1 - (d - 1) / 0.5) * 0.6; }
  h += lisse(19, 34, a) * (4 + 9 * bruit(x * 0.03, n * 0.03)) * front; // les dunes ferment la plaine
  h += lisse(8, 17, a) * (5 + 8 * bruit(x * 0.04, n * 0.04)) * sable * (1 - lisse(376, 386, n)); h += lisse(15, 27, a) * (6 + 6 * bruit(x * 0.04, n * 0.04)) * lisse(376, 386, n);
  h += lisse(404, 424, n) * (10 + 14 * bruit(x * 0.03, n * 0.03)) * lisse(-1, 6, n - 402 - 0 * a);
  return h;
}
/** Le sol sous les pieds. */
export function solActe(x: number, z: number) {
  const n = ZA - z; if (n > 690) return solMine(x, n); if (n > 440) return 0; // la rue de la démo : à plat
  if (n < 63) return 0; if (n < 71) return HAUT_ * Math.min(1, Math.max(0, (n - 63) / 7.6)); if (n < 135) return dehors(x, n) * lisse(71, 73, n) + HAUT_ * (1 - lisse(71, 73, n));
  if (n < 173) return HAUT_ + 0.1; if (n < 186) return HAUT_ + (bruit(x * 0.5, n * 0.5) - 0.5) * 0.1;
  if (n < 226) return HAUT_ + 0.1 + (n > 214 && Math.abs(x) < 8 ? 0.3 : 0); if (n < 237) return Math.abs(x) < 1.6 ? HAUT_ + 0.4 + (BAS - HAUT_ - 0.4) * Math.min(1, Math.max(0, (n - 226.5) / 10)) : HAUT_ + 0.4;
  if (n < 311) return BAS; if (n < 322) return BAS + (dehors(x, 322) - BAS) * lisse(311, 322, n);
  if (dansFaille(n)) return -9; return dehors(x, n);
}
/** Un point du sol. */
export const lieu = (n: number, x = 0, y = 0) => new THREE.Vector3(x, solActe(x, ZA - n) + y, ZA - n);
export const avance = (z: number) => ZA - z;
/** Ce qu'on foule. */
export const matiereSol = (x: number, n: number): 'terre' | 'bois' | 'dalle' | 'sable' => n < 53 ? (n > 14 && n < 30 ? 'bois' : 'terre') : n < 71 ? 'bois' : n < 135 ? 'sable' : n < 173 ? 'bois' : n < 186 ? 'terre' : n > 690 ? (n < 702 ? 'bois' : n > 922 && n < 978 ? 'terre' : n > 1097 ? 'sable' : 'dalle') : n < 311 ? 'dalle' : n < 430 ? 'sable' : n > 512 && n < 541 ? 'bois' : 'dalle';

// ---------------------------------------------------------------- l'arc II : la mine
export type Profil = [number, number, number, number, number][];
/** Un seul long boyau, qui s'élargit en salles. [n, écart, demi-largeur, voûte, sol] */
export const MINE: Profil = [[701.4, 0, 1.75, 3, 0], [703, 0, 1.9, 3, 0], [705, 0, 5, 4.7, 0], [726, 0, 5, 4.6, 0], [729.5, 0, 1.9, 2.8, 0], [738, -2.4, 1.7, 2.6, -0.2], [746, -5, 1.65, 2.5, -0.6], [753, -6, 1.9, 2.8, -0.9], [756.5, -6, 8.6, 11, -0.9], [781, -6, 8.6, 11, -0.9], [785, -6, 1.7, 2.6, -1], [794, -3, 1.35, 2.4, -1.4], [802, 1, 1.5, 2.5, -1.7], [806.5, 1, 1.8, 2.7, -1.8], [809.5, 1, 7.2, 4.5, -1.8], [833.5, 1, 7.2, 4.5, -1.8], [837, 1, 1.8, 2.7, -1.9], [846, -2, 1.7, 2.8, -2.5], [853, -3, 2.6, 3.8, -2.8],
  [860, -3, 4.8, 6.4, -3.1], [872, 2, 3.4, 5, -3.6], [886, -4, 5.4, 7.6, -4.2], [900, 0, 3.6, 5.4, -4.7], [911, 2, 2.1, 3.3, -5.2], [919, 2, 9, 9, -5.6], [934, 0, 33, 34, -6], [966, 0, 33, 34, -6], [981, 0, 9, 8, -6], [986, 0, 1.9, 2.8, -6], [991, 0, 2, 3, -6], [994, 0, 6.6, 4.7, -6], [1002, 0, 6.6, 4.7, -6], [1005, 0, 0.3, 3.8, -6]];
/** À droite, à gauche : deux galeries, que rien ne distingue. */
export const DROITE: Profil = [[1001, 3.7, 1.5, 2.5, -6], [1008, 4.2, 1.5, 2.5, -6], [1017, 7.6, 1.55, 2.6, -6], [1022, 8.4, 2.1, 3.6, -6], [1028, 8.2, 2.1, 3.6, -6], [1034, 5.4, 1.5, 2.5, -6], [1041, 1.0, 1.5, 2.5, -6]];
export const GAUCHE: Profil = DROITE.map(([n, x, w, h, y]) => [n, -x, w, h, y]);
export const SUITE: Profil = [[1038, 0, 0.3, 3, -6], [1040.5, 0, 3.6, 3.4, -6], [1044, 0, 1.9, 2.8, -6], [1054, 3, 1.75, 2.7, -6], [1064, -1.6, 1.75, 2.7, -5.6], [1076, 1.4, 1.75, 2.7, -4.8], [1086, 0, 1.75, 2.7, -4.0], [1091, 0, 2.1, 3, -3.8], [1097, 0, 3.4, 4.4, -3.7]];
/** Le profil, à cet endroit : [écart, demi-largeur, voûte, sol]. */
export function lireProfil(P: Profil, n: number): [number, number, number, number] { let i = 0; while (i < P.length - 2 && n > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = lisse(a[0], b[0], n); return [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * k) as [number, number, number, number]; }
export const axe = (n: number) => (n < 1003 ? lireProfil(MINE, n)[0] : n < 1039 ? 0 : n < 1097 ? lireProfil(SUITE, n)[0] : 0);
/** La cage qui descend : son plancher est un sol. */
export const cageMine = { y: 0 };
/** Le sol manque : on ne passe que d'un élan. */
export const FAILLES2: [number, number][] = [[1058, 1061.4], [1070, 1073.6]];
/** Où commence la mer. */ export const RIVE = 1150;
export function solMine(x: number, n: number) {
  if (n < 702) return cageMine.y; if (n > 1094) { const m = lisse(1094, 1104, n), a = Math.abs(x); return -3.7 + m * ((bruit(x * 0.09, n * 0.09) - 0.5) * 0.7 - 1.1 * lisse(1108, RIVE, n) - 2.4 * lisse(RIVE - 2, RIVE + 16, n) + 9 * lisse(16, 34, a) * (1 - lisse(RIVE - 12, RIVE + 6, n)) * (0.6 + bruit(x * 0.05, n * 0.05))); }
  if (FAILLES2.some(([a, b]) => n > a && n < b)) return -20; const P = n < 1004 ? MINE : n < 1039 ? DROITE : SUITE, y = lireProfil(P, n)[3], c = lisse(916, 930, n) * (1 - lisse(970, 982, n)); if (n > 754 && n < 783) return y; if (n > 809 && n < 835) return y;
  return y + (bruit(x * 0.7, n * 0.7) - 0.5) * 0.16 * lisse(703, 706, n) + c * ((bruit(x * 0.13, n * 0.13) - 0.5) * 1.1 + 5 * lisse(17, 31, Math.abs(x)));
}
