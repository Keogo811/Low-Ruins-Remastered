// Ce qu'elle remarque. Chaque phrase n'est dite qu'une fois, dans toute la partie : quand il n'y en a plus, elle se tait, et elle regarde.
import * as THREE from 'three';
import type { Geste } from './soeur';
type Mot = [string, number, Geste?];
const MOTS: Record<string, Mot[]> = {
  clignote: [['« Encore ! »', 2.4], ['« C’est le code pour dire bonjour ? »', 3.4, 'salut']], blouit: [['« Hé. Dans les yeux. »', 2.6, 'yeux'], ['« Je suis toujours là, tu sais. »', 3, 'timide']],
  tue: [['« Il fait dodo ? »', 2.8, 'accroupie'], ['« Il avait un nom, avant. »', 3.4], ['« T’es fort. Mais t’as les mains qui tremblent. »', 4]], vide: [['« Il y a personne, là-bas. »', 3], ['« Tu lui as fait peur, au mur. »', 3.2]], vise: [['« C’est moi. »', 2.4, 'timide'], ['« Tu peux la baisser. »', 2.8]],
  lame: [['« Tu chasses les mouches ? »', 3], ['« T’as gagné. Je crois. »', 2.8]], elan: [['« Refais ! Refais ! »', 2.4], ['« Moi, quand je cours, je tombe. »', 3.2]],
  saigne: [['« Tu coules. »', 2.6], ['« Ça pique ? Moi je souffle dessus, quand ça pique. »', 4]], soin: [['« T’as mis le pansement de travers. »', 3.2], ['« Voilà. C’est presque joli. »', 3]], froid: [['« Tes doigts sont gris. Viens près du feu. »', 4], ['« Reste pas trop en pierre, d’accord ? »', 3.4]],
  attend: [['« On fait une pause ? D’accord. »', 3, 'accroupie'], ['« Tu réfléchis fort. Ça s’entend. »', 3.4], ['« Un caillou. Deux cailloux. »', 3, 'accroupie']], bas: [['« Si on est petits, il nous voit moins. Moi j’ai de l’avance. »', 4.4]],
  touche: [['« Aïe. Ça a dû faire mal. »', 3], ['« Me laisse pas toute seule. »', 3, 'timide']], loin: [['« Tu m’as perdue ? Je suis facile à trouver, pourtant. »', 4.2, 'salut']], miroir: [['« Tu regardes si tu es beau ? »', 3.2]],
  cherche: [['« C’est toi ? »', 2.4], ['« Il est comme toi. Mais c’est pas toi. Enfin, je crois. »', 4.6], ['« Il a tes bottes. »', 2.8], ['« Il sent la pierre mouillée. »', 3.2], ['« Il respire pas. J’ai regardé. »', 3.4]], parti: [['« Il est parti, je crois. »', 3.2], ['« C’est bon. Ses pas sont tout petits, maintenant. »', 4]],
};
export class Reactions {
  private dites = new Set<string>(); private repos = 6; constructor(private dire: (m: string, d: number) => void, private geste: (g: Geste) => void) {}
  avancer(dt: number) { this.repos -= dt; }
  /** Elle a quelque chose à dire là-dessus, ou elle n'a plus rien à en dire. */
  sur(k: string, force = false) { if (this.repos > 0 && !force) return false; const q = MOTS[k].find(([m]) => !this.dites.has(m)); if (!q) return false; this.dites.add(q[0]); this.repos = 38 + 30 * Math.random(); this.dire(q[0], q[1]); if (q[2]) this.geste(q[2]); return true; }
  /** Une scène parle : elle ne coupe pas la parole. */ taire(s = 9) { this.repos = Math.max(this.repos, s); }
}
void THREE;
