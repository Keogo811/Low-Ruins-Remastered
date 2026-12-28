// Ce qu'on peut toucher : un objet à portée de main, une phrase, une action.
import type * as THREE from 'three';

export interface Objet { p: THREE.Vector3; portee: number; texte: () => string; faire: () => void; actif: () => boolean }
