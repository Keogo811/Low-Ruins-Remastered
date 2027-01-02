// Les musiques : rares. Chacune marque un moment, puis s'éteint et laisse la place au vent.
// Un thème « une fois » ne recommence pas tant qu'on n'a pas quitté l'endroit assez longtemps.
import MAIN from '../themes/main.ogg';
import MENU from '../themes/menu.ogg';
import TENIR from '../themes/tenir.ogg';
import BOITE from '../themes/boite.ogg';
import MERE from '../themes/mere.ogg';
import CALIN from '../themes/calin.ogg';
import SURVIE from '../themes/survie.ogg';
import FUITE from '../themes/fuite.ogg';
import DUEL from '../themes/duel.ogg';
import CHOIX from '../themes/choix.ogg';
import FINB from '../themes/finB.ogg';
import FINM from '../themes/finM.ogg';

const FICHIERS = { menu: MENU, tenir: TENIR, main: MAIN, boite: BOITE, mere: MERE, calin: CALIN, survie: SURVIE, fuite: FUITE, duel: DUEL, choix: CHOIX, finB: FINB, finM: FINM };
export type Air = keyof typeof FICHIERS;
/** Ce que l'endroit réclame : un thème, et sa force de 0 à 1. */
export type Airs = Partial<Record<Air, number>>;
const TOURNE: Air[] = ['menu', 'tenir', 'boite', 'mere', 'survie', 'fuite', 'duel', 'choix'], /** Secondes pour monter, pour s'éteindre. */ RYTHME: Partial<Record<Air, [number, number]>> = { tenir: [1.5, 5], menu: [3, 2], boite: [1.5, 0.25], mere: [0.3, 1.2], calin: [0.3, 5], survie: [1, 2.5], fuite: [0.5, 2], duel: [0.3, 1.6], choix: [0.6, 0.6], finB: [0.2, 4], finM: [0.2, 4] }, OUBLI = 100;
interface Piste { a: HTMLAudioElement; k: number; joue: boolean; finie: boolean; absent: number }

export class Musique {
  private pistes = new Map<Air, Piste>(); /** Volume général du jeu, 0 à 1. */ volume = 0.7;
  private piste(n: Air) { let p = this.pistes.get(n); if (!p) { const a = new Audio(URL.createObjectURL(new Blob([FICHIERS[n]], { type: 'audio/ogg; codecs=opus' }))); a.loop = TOURNE.includes(n); p = { a, k: 0, joue: false, finie: false, absent: 0 }; const q = p; a.onended = () => { q.finie = true; q.k = 0; q.joue = false; }; this.pistes.set(n, p); } return p; }
  pause() { for (const p of this.pistes.values()) p.a.pause(); }
  /** Thèmes en cours et leur force, pour les essais. */
  get etat() { return [...this.pistes].filter(([, p]) => p.joue).map(([n, p]) => `${n} ${p.k.toFixed(2)}`); }
  avancer(dt: number, veut: Airs) {
    for (const n of Object.keys(veut) as Air[]) if (veut[n]! > 0) this.piste(n); const geste = (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? true;
    for (const [n, p] of this.pistes) {
      const but = veut[n] ?? 0; if (but <= 0) { p.absent += dt; if (p.absent > OUBLI || TOURNE.includes(n)) p.finie = false; } else p.absent = 0; if (p.finie) continue;
      const [monte, baisse] = RYTHME[n] ?? [5, 8]; p.k = but > p.k ? Math.min(but, p.k + dt / monte) : Math.max(but, p.k - dt / baisse);
      if (p.k <= 0.001 && but <= 0) { p.k = 0; if (p.joue) { p.joue = false; p.a.pause(); if (!TOURNE.includes(n)) p.finie = true; } continue; }
      if (!geste) { p.k = 0; continue; } if (!p.joue) { p.joue = true; p.a.currentTime = 0; } if (p.a.paused) p.a.play().catch(() => { /* le navigateur attend un geste */ }); p.a.volume = Math.min(1, p.k ** 1.4 * this.volume * 0.75);
    }
  }
}
