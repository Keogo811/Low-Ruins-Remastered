// Le plan de l'arc I. `n` : mètres vers l'avant depuis le réveil ; `x` : à droite. Tout l'arc tient en quatre cents mètres.
import * as THREE from 'three';

export const ZA = 3000;
export const enActe = (z: number) => z > 1400 && z < 4100;
const lisse = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const hz = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const bruit = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hz(i, j) * (1 - a) + hz(i + 1, j) * a) * (1 - b) + (hz(i, j + 1) * (1 - a) + hz(i + 1, j + 1) * a) * b; };

/** Le fond de la tranchée, de coude en coude. */
export const TRANCHEE: [number, number][] = [[0, -3], [0, 10], [5, 16], [5, 28], [-1.5, 34], [-1.5, 53]];
/** Les lieux, de n à n. */
export const LIEUX = { /** La démo. */ hospice: [-1012, -780], tranchee: [-4, 53], abri: [53, 63], escalier: [63, 71], front: [71, 135], maison: [135, 173], cour: [173, 186], eglise: [186, 226], descente: [226, 237], crypte: [237, 310], sortie: [310, 322], tempete: [322, 380], puits: [380, 430], rue: [430, 512], immeuble: [512, 541], marche: [541, 690], cage: [690, 702], gare: [702, 730], galerie: [730, 755], pendus: [755, 785], boyau: [785, 809], dortoir: [809, 837], veine: [837, 860], atelier: [860, 935], cristaux: [935, 994], minerai: [994, 1100], geant: [1100, 1212], noir: [1212, 1268], caverne: [1268, 1343], fourche: [1343, 1397], fuite: [1397, 1449], plage: [1449, 1990], large: [1990, 3990], bord: [3990, 4097], bal: [4097, 4149], cale: [4149, 4223], machines: [4223, 4298], passerelle: [4298, 9999] } as const;
export type Lieu = keyof typeof LIEUX;
export const lieuDe = (n: number): Lieu => { for (const k of Object.keys(LIEUX) as Lieu[]) if (n < LIEUX[k][1]) return k; return 'passerelle'; };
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
/** Le sol des grandes salles : ce qui se gonfle, ce qui se creuse. */
export const salles2 = (x: number, n: number) => { const a = Math.abs(x), m = lisse(1010, 1024, n) * (1 - lisse(1072, 1084, n)), g = lisse(1112, 1126, n) * (1 - lisse(1180, 1194, n)), l = m ? Math.abs(x - 3 * Math.sin((n - 1018) * 0.105)) : 0; return m * (-1.5 * lisse(2.6, 5.2, l) * (1 - lisse(19, 25, a)) + 4 * lisse(20, 30, a) + (bruit(x * 0.4, n * 0.4) - 0.5) * 0.3) + g * ((bruit(x * 0.08, n * 0.08) - 0.5) * 1.6 * lisse(9, 20, a) + 6 * lisse(24, 40, a)); };
/** Le chemin sur l'eau, dans la salle de minerai. */ export const digue = (n: number) => 3 * Math.sin((n - 1018) * 0.105) * lisse(1010, 1020, n) * (1 - lisse(1076, 1086, n));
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
const solDur = (u: number) => (u > 66 && u < 86 ? 'bois' : u > 86 && u < 100 ? 'fer' : u > 152 && u < 250 ? 'fer' : u > 286 && u < 346 ? 'fer' : 'dalle') as 'bois' | 'fer' | 'dalle';
/** Ce qu'on foule. */
/** Le bois des classes, la dalle des rues, la moquette du théâtre. */ const solDur4 = (x: number, u: number): 'bois' | 'dalle' | 'moquette' | 'terre' => (u < 420 ? 'dalle' : u < 446 ? (x < 1 ? 'bois' : 'dalle') : u < 512 ? 'dalle' : u < 530 ? 'bois' : u < 556 ? 'bois' : u < 622 ? 'dalle' : u < 684 ? 'bois' : u < 787 ? 'dalle' : u < 832 ? 'moquette' : 'bois');
export const matiereSol = (x: number, n: number): 'terre' | 'bois' | 'dalle' | 'sable' | 'moquette' | 'fer' | 'eau' => n < -100 ? 'dalle' : n > 5990 ? (n < 6014 ? 'bois' : n < 6226 ? 'dalle' : n < 6262 ? 'bois' : n < 6294 ? 'bois' : n < 6302 ? 'dalle' : n < 6436 ? 'terre' : n < 6484 ? 'fer' : 'dalle') : n > 5400 ? solDur4(x, n - 5000) : n > 4990 ? solDur(n - 5000) : n > 3990 ? (n < 4110 || (n > 4302 && n < 4312.4) ? 'moquette' : n < 4146.4 ? 'bois' : n < 4160 ? 'fer' : n < 4220.4 ? (hauteurIlot(x, n) > 0 ? 'bois' : 'eau') : n < 4312 ? 'fer' : 'bois') : n < 53 ? (n > 14 && n < 30 ? 'bois' : 'terre') : n < 71 ? 'bois' : n < 135 ? 'sable' : n < 173 ? 'bois' : n < 186 ? 'terre' : n > 690 ? (n < 702 ? 'bois' : (n > 1278 && n < 1334) || (n > 1112 && n < 1200) ? 'terre' : n > 1453 ? 'sable' : 'dalle') : n < 311 ? 'dalle' : n < 430 ? 'sable' : n > 512 && n < 541 ? 'bois' : 'dalle';

// ---------------------------------------------------------------- l'arc II : la mine
export type Profil = [number, number, number, number, number][];
/** Un seul long boyau, qui s'élargit en salles. [n, écart, demi-largeur, voûte, sol] */
export const MINE: Profil = [[701.4, 0, 1.75, 3, 0], [703, 0, 1.9, 3, 0], [705, 0, 5, 4.7, 0], [726, 0, 5, 4.6, 0], [729.5, 0, 1.9, 2.8, 0], [738, -2.4, 1.7, 2.6, -0.2], [746, -5, 1.65, 2.5, -0.6], [753, -6, 1.9, 2.8, -0.9], [756.5, -6, 8.6, 11, -0.9], [781, -6, 8.6, 11, -0.9], [785, -6, 1.7, 2.6, -1], [794, -3, 1.35, 2.4, -1.4], [802, 1, 1.5, 2.5, -1.7], [806.5, 1, 1.8, 2.7, -1.8], [809.5, 1, 7.2, 4.5, -1.8], [833.5, 1, 7.2, 4.5, -1.8], [837, 1, 1.8, 2.7, -1.9], [846, -2, 1.7, 2.8, -2.5], [853, -3, 1.6, 2.6, -2.8], [860, -3, 1.7, 2.7, -2.8],
  // l'atelier de la Couseuse : deux salles, un étranglement
  [864, -3, 8.6, 7.4, -2.8], [884, -3, 9.4, 8.2, -2.8], [889, -5, 2.4, 3.6, -2.8], [893, -5, 2.4, 3.6, -2.8], [898, -3, 10, 9.4, -2.8], [914, -3, 10, 9.4, -2.8], [919, -3, 1.6, 2.6, -2.8], [931, -3, 1.6, 2.6, -2.8], [935, -3, 2.6, 3.8, -2.8],
  // la veine de cristal
  [942, -3, 4.8, 6.4, -3.1], [954, 2, 3.4, 5, -3.6], [968, -4, 5.4, 7.6, -4.2], [982, 0, 3.6, 5.4, -4.7], [993, 2, 2.1, 3.3, -5.2],
  // la grande salle de minerai
  [1001, 1, 1.7, 2.7, -5.4], [1006, 0, 9, 9, -5.8], [1018, 0, 30, 32, -6], [1078, 0, 30, 32, -6], [1090, 0, 8, 8, -6], [1095, 0, 1.8, 2.8, -6], [1103, 0, 1.8, 2.8, -6],
  // la salle de jeu du géant
  [1108, 0, 10, 10, -6], [1121, 0, 40, 44, -6], [1185, 0, 40, 44, -6], [1198, 0, 8, 8, -6], [1203, 0, 1.7, 2.7, -6], [1214, 0, 1.7, 2.7, -6],
  // la salle sans lumière
  [1219, 0, 13, 7, -6], [1250, 0, 13, 7, -6], [1255, 0, 1.7, 2.7, -6], [1266, 1.4, 1.8, 2.8, -5.7],
  // la caverne aux fleurs, et la fourche
  [1275, 2, 9, 9, -5.6], [1290, 0, 33, 34, -6], [1322, 0, 33, 34, -6], [1337, 0, 9, 8, -6], [1342, 0, 1.9, 2.8, -6], [1347, 0, 2, 3, -6], [1350, 0, 6.6, 4.7, -6], [1358, 0, 6.6, 4.7, -6], [1361, 0, 0.3, 3.8, -6]];
/** À droite, à gauche : deux galeries, que rien ne distingue. */
export const DROITE: Profil = [[1357, 3.7, 1.5, 2.5, -6], [1364, 4.2, 1.5, 2.5, -6], [1373, 7.6, 1.55, 2.6, -6], [1378, 8.4, 2.1, 3.6, -6], [1384, 8.2, 2.1, 3.6, -6], [1390, 5.4, 1.5, 2.5, -6], [1397, 1.0, 1.5, 2.5, -6]];
export const GAUCHE: Profil = DROITE.map(([n, x, w, h, y]) => [n, -x, w, h, y]);
export const SUITE: Profil = [[1394, 0, 0.3, 3, -6], [1396.5, 0, 3.6, 3.4, -6], [1400, 0, 1.9, 2.8, -6], [1410, 3, 1.75, 2.7, -6], [1420, -1.6, 1.75, 2.7, -5.6], [1432, 1.4, 1.75, 2.7, -4.8], [1442, 0, 1.75, 2.7, -4.0], [1447, 0, 2.1, 3, -3.8], [1453, 0, 3.4, 4.4, -3.7]];
/** Le profil, à cet endroit : [écart, demi-largeur, voûte, sol]. */
export function lireProfil(P: Profil, n: number): [number, number, number, number] { let i = 0; while (i < P.length - 2 && n > P[i + 1][0]) i++; const a = P[i], b = P[i + 1], k = lisse(a[0], b[0], n); return [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * k) as [number, number, number, number]; }
export const axe = (n: number) => (n < 1359 ? lireProfil(MINE, n)[0] : n < 1395 ? 0 : n < 1453 ? lireProfil(SUITE, n)[0] : 0);
/** La cage qui descend : son plancher est un sol. */
export const cageMine = { y: 0 };
/** Le sol manque : on ne passe que d'un élan. */
export const FAILLES2: [number, number][] = [[1414, 1417.4], [1426, 1429.6]];
/** Où commence la mer. */ export const RIVE = 1506;
/** Au large, le sol est le fond de la barque. */ export const niveauMer = { y: 0 };
/** Le paquebot : sa pente, l'eau dans ses fonds, et l'étage où s'est arrêté l'ascenseur. */
export const NAVIRE = { /** Combien de mètres on monte par mètre, vers l'avant du plan. */ pente: 0, /** Jusqu'où l'eau est montée. */ eau: -99 };
export const PIVOT = 4146, HAUT_PONT = 22, EAU_CALE = -7.62;
/** Ce qui dépasse de l'eau, en bas : couchettes tombées, caisses. [x, n, demi-largeur, demi-longueur, tour] */
export const ILOTS: [number, number, number, number, number][] = [[10, 4162.6, 1.1, 0.7, 0.1], [7.6, 4167, 0.55, 1.0, 0.5], [3.4, 4169.6, 1.05, 0.55, -0.2], [-1.2, 4170.4, 0.55, 1.0, 1.2], [-5.6, 4172, 0.9, 0.7, 0.3], [-6.2, 4177.4, 0.55, 1.0, 0.1], [-2.2, 4181, 1.0, 0.55, 0.4], [2.6, 4183.4, 0.55, 1.0, -0.7], [7.2, 4186, 1.0, 0.6, 0.15], [10, 4191.2, 0.55, 1.0, 0], [6.6, 4195.6, 1.0, 0.55, -0.5], [2.0, 4199, 0.6, 0.9, 0.9], [-2.8, 4201.6, 1.0, 0.55, 0.2], [-6.4, 4204.6, 0.8, 0.7, 0], [-5.4, 4210, 0.55, 1.0, -0.4], [-1.4, 4213.4, 1.0, 0.55, 0.5], [2, 4217.4, 0.9, 0.8, 0]];
export const hauteurIlot = (x: number, n: number) => { for (const [a, b, dx, dn, r] of ILOTS) { const X = x - a, N = -(n - b), c = Math.cos(r), s = Math.sin(r); if (Math.abs(X * c - N * s) < dx + 0.12 && Math.abs(X * s + N * c) < dn + 0.12) return 0.5; } return 0; };
export function solNavire(x: number, n: number) {
  void x; let y = 0; if (n < 4097) y = 0; else if (n < 4105) y = -4 * (n - 4097) / 8; else if (n < 4150) y = -4; else if (n < 4158) y = -4 - 4 * (n - 4150) / 8; else if (n < 4298) y = -8; else y = HAUT_PONT;
  return n < 4149 ? y + NAVIRE.pente * (PIVOT - n) : y;
}
/** L'arc IV. `u` : mètres depuis la porte de la ville. */ export const VILLE = 5000;
/** La tour couchée : de combien elle remonte par mètre, et où est son pied. */ export const TOUR = { pente: 0, pied: 5250 };
/** Le trou de l'immeuble, et la poutre qui le franchit. */ export const POUTRE = { u0: 113, u1: 118.4, x: -21.6, l: 0.52 };
export function solVille(x: number, n: number) {
  const u = n - VILLE; if (u < 0) return 0;
  if (u < 142) {
    if (x > -10) { if (u < 60) return 0; const d = Math.min(lisse(60, 63.5, u), 1 - lisse(138, 141.5, u)); return -15 * d + (bruit(x * 0.5, u * 0.5) - 0.5) * 0.5 * d; }
    if (u < 58) return 0; if (u < 66) return x < -24.1 ? 4.5 * (u - 58) / 8 : 0; if (u < 86) return 4.5; if (u < 100) return x > -19.1 && x < -16.9 ? 4.5 : -15; if (u < 132) return u > POUTRE.u0 && u < POUTRE.u1 && Math.abs(x - POUTRE.x) > POUTRE.l ? -15 : 4.5; return x < -23.9 ? 4.5 * (1 - (u - 132) / 10) : 0;
  }
  if (u < 152) return 0; if (u < 250) return TOUR.pente * (TOUR.pied - n); if (u < 256) return 0; if (u < 270) return -8 * (u - 256) / 14; if (u < 286) return -8; if (u < 346.3) return x > 1.25 && (x < 1.42 || x > 4 || !VILLE_RAME.la) ? -9.3 : -8;
  if (u < 372) return -8.4; if (u < 390) return -8.4 * (1 - (u - 372) / 18); return u < 430 ? 0 : solSuite(x, u);
}
/** La suite : l'école, l'appartement, les étages, la place, le théâtre. */
export function solSuite(x: number, u: number) {
  if (u < 468) return 0; if (u < 480) return 4.5 * (u - 468) / 12; if (u < 512) return 4.5; if (u < 530) return Math.abs(x - 3) < 0.66 ? 4.5 : -15; if (u < 556) return 4.5;
  if (u < 568) return 4.5 + 4.5 * (u - 556) / 12; if (u < 622) return x < 6.3 ? 9 : -14; if (u < 650) return x > 1.9 && x < 4.3 ? 9 : -14; if (u < 668) return Math.abs(x - 3) < 0.72 ? 9 : -14; if (u < 684) return 9 * (1 - (u - 668) / 16);
  if (u < 832) return 0; if (u < 834) return x > 0.4 && x < 5.6 ? 1.1 * (u - 832) / 2 : u < 833.4 ? 0 : 1.1; return 1.1;
}
/** La rame est à quai : son plancher est un sol. */ export const VILLE_RAME = { la: false };
/** L'arc V : l'autre côté du ciel. `w` : mètres depuis la scène du théâtre. */ export const DELA = 6000;
/** Les étages de la montée, puis le plateau. */
export function solDela(x: number, n: number) {
  const w = n - DELA; if (w < 14) return 0; if (w < 110) { const k = Math.floor((w - 14) / 12), f = (w - 14) % 12; return 1.5 * (k + Math.min(1, Math.max(0, (f - 9) / 2.8))); } if (w < 302) return 12;
  if (w < 436) { const k = lisse(302, 310, w) * (1 - lisse(428, 436, w)), a = Math.abs(x); let h = (bruit(x * 0.16, w * 0.16) - 0.5) * 0.7 + (bruit(x * 0.6, w * 0.6) - 0.5) * 0.12 + 3.4 * lisse(15, 24, a) * bruit(x * 0.07, w * 0.07); for (const [cx, cw, r, p] of CRATERES) { const d = Math.hypot(x - cx, w - cw) / r; if (d < 1.4) h += d < 1 ? -p * (1 - d * d) : p * 0.3 * (1.4 - d) * 2; } return 12 + k * h; }
  return 12;
}
/** Les trous d'obus du dernier champ de bataille. */ export const CRATERES: [number, number, number, number][] = [[-5, 322, 3.6, 0.9], [6, 341, 4.2, 1.1], [-7, 358, 4, 1.0], [3, 374, 3.4, 0.8], [-4, 395, 4.4, 1.2], [7, 409, 3.6, 0.9]];
export function solMine(x: number, n: number) {
  if (n > 5990) return solDela(x, n);
  if (n > 4990) return solVille(x, n);
  if (n > 3990) return solNavire(x, n);
  if (n > 1990) return niveauMer.y;
  if (n < 702) return cageMine.y; if (n > 1450) { const m = lisse(1450, 1460, n), a = Math.abs(x); return -3.7 + m * ((bruit(x * 0.09, n * 0.09) - 0.5) * 0.7 - 1.1 * lisse(1464, RIVE, n) - 2.4 * lisse(RIVE - 2, RIVE + 16, n) + 9 * lisse(16, 34, a) * (1 - lisse(RIVE - 12, RIVE + 6, n)) * (0.6 + bruit(x * 0.05, n * 0.05))); }
  if (FAILLES2.some(([a, b]) => n > a && n < b)) return -20; const P = n < 1360 ? MINE : n < 1395 ? DROITE : SUITE, y = lireProfil(P, n)[3], c = lisse(1272, 1286, n) * (1 - lisse(1326, 1338, n)); if (n > 754 && n < 783) return y; if ((n > 861 && n < 932) || (n > 1216 && n < 1253)) return y; if (n > 809 && n < 835) return y;
  return y + salles2(x, n) + (bruit(x * 0.7, n * 0.7) - 0.5) * 0.16 * lisse(703, 706, n) + c * ((bruit(x * 0.13, n * 0.13) - 0.5) * 1.1 + 5 * lisse(17, 31, Math.abs(x)));
}
