// Ce que Stone fait devant ta cachette. Six fouilles ; on ne doit jamais savoir laquelle commence.
import * as THREE from 'three';
const S = THREE.MathUtils.smoothstep, L = (e: number, a: number, b: number) => S(e, a, b), B = (e: number, a: number, b: number, c: number, d: number) => S(e, a, b) * (1 - S(e, c, d));

/** À chaque instant `e` : où est son visage par rapport au tien, comment il se tient, et ce qu'on entend. */
export interface Fouille {
  nom: string; /** Sa durée. */ T: number;
  /** Mètres entre son masque et tes yeux. */ D(e: number): number; /** De côté, puis en hauteur. */ x?(e: number): number; y?(e: number): number;
  /** Tout son corps tourné, par rapport à toi. */ cap?(e: number): number;
  /** La tête : tangage, lacet, roulis. */ tete(e: number): [number, number, number];
  /** Penché, 0 à 1 : par défaut il se penche vers toi. */ plie?(e: number): number;
  /** Ses yeux ; rien : on n'y touche pas. */ yeux?(e: number): number;
  /** Le bras armé levé, puis abattu, 0 à 1. */ leve?(e: number): number; abat?(e: number): number;
  /** La pointe de la lame : vers l'avant depuis tes yeux, de côté, en hauteur ; et sa force. */ lame?(e: number): [number, number, number, number];
  ev: [number, string][];
}
export const FOUILLES: Fouille[] = [
  // il allait partir ; il revient d'un coup, et la lame traverse à côté de ta tête
  { nom: 'visage', T: 7.6, D: (e) => 0.62 - 0.12 * L(e, 1.9, 3.1) + 0.2 * B(e, 3.3, 4.0, 4.33, 4.4) - 0.16 * L(e, 4.33, 4.4) + 0.12 * L(e, 5.1, 5.45), tete: (e) => [-0.42, 0.9 * B(e, 3.3, 4.0, 4.33, 4.4) + 0.02 * Math.sin(e * 41) * B(e, 4.33, 4.4, 5.1, 5.5), 0.55 * B(e, 1.7, 3.1, 3.3, 3.8) - 0.3 * B(e, 4.33, 4.4, 5.1, 5.5)], yeux: (e) => (e < 4.35 ? 2.6 : e < 5.45 ? 7 : 3),
    leve: (e) => B(e, 5.05, 5.32, 6.3, 7.2), abat: (e) => L(e, 5.37, 5.45), lame: (e) => [0.35 - 0.5 * L(e, 5.32, 5.45), 0.2, 0.04, B(e, 5.28, 5.45, 6.25, 6.9)], ev: [[1.9, 'tourne'], [3.35, 'respire'], [4.35, 'visage'], [5.45, 'perce'], [6.25, 'sort']] },
  // il éteint ses yeux. Plus rien. Quand ils se rallument, il est contre le drap
  { nom: 'noir', T: 7.2, D: (e) => 0.78 - 0.42 * L(e, 2.4, 4.2), tete: (e) => [-0.42, 0.25 * B(e, 0.4, 1.2, 1.5, 1.9), 0.95 * L(e, 2.4, 4.2) * (1 - L(e, 5.6, 6.4))], yeux: (e) => (e < 1.75 ? 2.6 : e < 4.55 ? 0 : e < 4.7 ? 9 : 4), ev: [[1.75, 'eteint'], [3.3, 'craque'], [4.55, 'allume'], [5.4, 'renifle']] },
  // il ne te frappe pas. Il frappe l'autre
  { nom: 'voisin', T: 7.4, D: (e) => 0.7 + 0.32 * B(e, 1.7, 2.3, 4.0, 4.9) - 0.22 * L(e, 4.0, 5.0), cap: (e) => 1.05 * B(e, 1.6, 2.2, 4.0, 4.9), tete: (e) => [-0.42 + 0.3 * B(e, 1.7, 2.2, 3.7, 4.0), 0.6 * B(e, 1.0, 1.5, 1.7, 2.1) - 1.1 * B(e, 3.5, 3.95, 4.05, 4.9), 0.35 * L(e, 4.6, 5.4)], plie: (e) => 1 - 0.8 * B(e, 1.7, 2.3, 3.9, 4.8), yeux: (e) => (e > 2.3 && e < 2.9 ? 7 : 2.8),
    leve: (e) => B(e, 1.75, 2.3, 3.5, 4.2), abat: (e) => L(e, 2.5, 2.6), ev: [[1.7, 'arme'], [2.6, 'voisin'], [3.5, 'respire'], [5.2, 'renifle']] },
  // la pointe descend le long du drap, sans appuyer. Presque sans appuyer
  { nom: 'gratte', T: 7.8, D: (e) => 0.66 - 0.1 * L(e, 1.6, 3.0), x: (e) => 0.14 * L(e, 1.4, 2.4), tete: (e) => [-0.42 + 0.22 * L(e, 2.2, 4.4) * (1 - L(e, 5.0, 5.4)), 0.1, -0.5 * L(e, 1.4, 2.6)], leve: (e) => B(e, 1.2, 1.9, 5.8, 6.6) * 0.6, abat: () => 1, lame: (e) => [0.24, 0.02 - 0.1 * Math.sin(L(e, 2.0, 4.4) * 3.6), 0.2 - 0.36 * L(e, 2.0, 4.4) + 0.2 * L(e, 4.7, 5.0), B(e, 1.4, 2.0, 5.6, 6.3)], ev: [[2.0, 'gratte'], [4.9, 'sec'], [5.6, 'respire']] },
  // il te tourne le dos. Il écoute. Il s'en va. Non
  { nom: 'dos', T: 7.6, D: (e) => 0.85 + 0.9 * B(e, 2.6, 4.2, 4.75, 4.95) - 0.42 * L(e, 4.75, 4.95), cap: (e) => 3.14 * (1 - L(e, 4.7, 4.92)), plie: (e) => L(e, 4.75, 4.95), tete: (e) => (e < 4.7 ? [0, 0.75 * B(e, 1.2, 2.3, 2.5, 2.8), 0.2 * L(e, 1.2, 2.3)] : [-0.42, 0, 0.5 * L(e, 5.2, 6.0)]), yeux: (e) => (e > 4.8 && e < 5.4 ? 8 : 2.6), ev: [[1.3, 'renifle'], [2.7, 'pas'], [3.4, 'pas'], [4.1, 'pas'], [4.82, 'volte'], [6.0, 'respire']] },
  // il s'accroupit, et il remonte. Lentement. Il cherche tes yeux
  { nom: 'bas', T: 7.5, D: (e) => 0.62 - 0.14 * L(e, 2.6, 5.0), y: (e) => -0.55 * L(e, 0.9, 1.7) * (1 - L(e, 2.6, 4.9)), tete: (e) => [-0.75 * B(e, 0.9, 1.7, 2.8, 5.0) - 0.3, 0.3 * Math.sin(e * 1.9) * B(e, 2.0, 2.6, 4.2, 4.9), 0.4 * Math.sin(e * 1.1) * B(e, 1.6, 2.4, 4.6, 5.2)], yeux: (e) => (e < 5.0 ? 2 : e < 5.6 ? 7 : 3), x: (e) => 0.1 * Math.sin(e * 1.3) * B(e, 1.8, 2.6, 4.4, 5), ev: [[1.0, 'craque'], [1.7, 'renifle'], [5.0, 'souffle'], [5.9, 'tourne']] },
];
