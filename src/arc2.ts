// Arc II : le puits. Quatre cent cinquante mètres sous le sable, et quelqu'un à suivre. Tout ce qui sert déjà dans l'arc I est emprunté à arc1.ts (`a`).
import * as THREE from 'three';
import type { Arc1 } from './arc1';
import { Appat } from './acte/appat';
import { DEBOUT, jouerPoses } from './acte/allures';
import type { Lampe } from './acte/decor';
import { axe, avance, cageMine, DROITE, FAILLES2, GAUCHE, lieu, lieuDe, lireProfil, MINE, RIVE, solActe, SUITE, ZA, type Profil } from './acte/plan';
import type { Prises3 } from './acte/prises3';
import { Arc3 } from './arc3';
import { Soeur, type Geste } from './acte/soeur';
import type { Affut, Tenue } from './acte/serein';
import { drape } from './acte/details';
import { surface } from './acte/matieres';
import { Veilleur } from './acte/veilleur';
import { Vitrier } from './acte/vitrier';
import { CHEMIN_FOND, Fond } from './arc2b';
import { Reactions } from './acte/reactions';
import type { Plan } from './cine';
import type { Airs } from './musique';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, doux = (k: number) => THREE.MathUtils.smootherstep(k, 0, 1), mel = THREE.MathUtils.lerp;
/** Une étape de son chemin : [mètre, écart à l'axe, allure ?, geste à l'arrivée ?, vers quoi ?]. */
export type Etape = [number, number, number?, Geste?, [number, number, number]?];
const CHEMIN: Record<string, Etape[]> = {
  gare: [[713.6, 1.0], [716.4, 2.5, 1.3, 'montre', [717.2, 4.4, 1.6]], [721.6, 0.8], [727, 0.4]],
  galerie: [[731, 0.3, 1.0], [734, 0.32, 0.9], [737, 0.32, 0.9], [740, 0.32, 0.9], [743, 0.32, 0.9], [746, 0.32, 0.9], [749.8, 0.62, 1.1], [753.6, 0]],
  pendus: [[758.6, 0.4, 1.1, 'chut'], [762.6, 0.7, 0.95], [766.6, -0.2, 0.95], [770, 0.4, 0.95], [775.4, 0.9, 1.2], [778.6, 0.3], [784.4, 0]],
  boyau: [[787.6, 0], [791.4, 0], [795, 0, 1.1, 'rien'], [799, 0], [803, 0], [807.6, 0]],
  veine: [[836, 0], [839, 0], [842.4, 0], [846, 0], [849.8, 0.3], [853, 0], [857, 0]], ...CHEMIN_FOND,
  cristaux: [[939.4, 0.9, 1.2], [942.6, 2.2, 1.1, 'montre', [942.8, 1.8, 1.4]], [947, 0], [951, -0.8], [955.4, -0.6], [960, 0.9], [964.4, 1.2, 1.1, 'timide'], [969, 1.4], [974, -0.6], [979, 0.8], [984, -0.7], [989, 0], [993.6, 0]],
  caverne: [[1272.4, 0], [1277.6, -0.6, 1.4], [1284.4, 0, 1.6, 'rien', [1306, 0, 6]], [1288.6, 0.4, 1.1], [1292.6, 1.2, 1.0]],
  course: [[1302, 1.4, 4.6], [1309, -0.4, 4.7], [1317, 0.4, 4.7], [1325, 0, 4.7], [1333, 0, 4.7], [1340, 0, 4.4], [1346.4, 0, 4.0]],
  fuite: [[1404, 0, 4.4], [1408, 0, 4.9], [1412.6, 0, 4.9], [1418.6, 0, 5.4], [1422, 0, 4.9], [1425, 0, 4.9], [1430.8, 0, 5.4], [1436, 0, 4.9], [1442, 0, 4.9], [1447, 0, 4.9], [1453, 0, 4.4], [1457.4, 0.6, 3.2]],
  plage: [[1462, -0.8, 2.4], [1468, 1.8, 2.2], [1473, 0.2, 1.8, 'tourne'], [1480, -1.8, 1.7], [1488.6, -0.6, 1.3]],
};
/** Là où elle s'arrête un peu, parce qu'elle a quelque chose à dire : [chemin, étape, secondes, geste, ce qu'elle dit]. */
const HALTES: [string, number, number, Geste, string[]][] = [['sortie', 2, 9, 'timide', ['« Dans le noir, quelqu’un comptait avec moi. »', '« Il avait ta voix. »']]];
/** Où elle regarde quand elle joue. */ const MARELLE = [813.0, 813.5, 814.0, 814.55, 815.05, 815.6, 816.2];

/** Ceux qui attendent dans le décor : [nom, à partir d'où, lequel, où, quoi, côté, hauteur, tête en bas, comment]. */
const AFFUTS: [string, number, number, number, 'sol' | 'mur' | 'plafond', 1 | -1, number, boolean, Affut][] = [
  ['ii_o1', 789, 1, 800.4, 'sol', 1, 0, false, { rayon: 0, fuit: true }],
  ['ii_o2', 837.4, 1, 848.6, 'mur', 1, 1.55, false, { rayon: 2.6, dos: true, patience: 1 }],
  ['ii_o3', 1187, 2, 1200.4, 'plafond', 1, 0, false, { rayon: 2.9, dos: true, suit: 2.6, patience: 1 }],
  ['ii_o4', 1424, 1, 1437.6, 'mur', -1, 1.9, true, { rayon: 5.2, rate: true, patience: 0 }],
];
interface Drap { o: THREE.Mesh; p: THREE.Vector3; q: 'rien' | 'elle' | 'lui'; leve: number; cap: number }
export class Arc2 {
  readonly vitriers = [new Vitrier(), new Vitrier()]; readonly veilleur = new Veilleur(); readonly appat = new Appat(); readonly leurre: Soeur; readonly feu: Lampe; readonly feu2: Lampe; readonly cageL: Lampe; readonly E: Soeur; readonly fond: Fond; /** Ce qui suit la plage. */ readonly large: Arc3; readonly mots: Reactions;
  /** Son chemin en cours. */ suite: Etape[] = []; i = 0; /** Rien ne la guide : une scène la tient. */ libre = true; ennui = 0; petit = 6; peurE = 0; parole = 0; chute = 0; t0 = -1; jeu = -1; cherche = -1; trouve = false; ange = -1; sens: 1 | -1 = 1; choix = 0; loin = 0; noirci = 0; fil = 0; plageT = 0; main = V(); echappe = 0; cache0 = false;
  constructor(readonly a: Arc1, readonly prises: Prises3) {
    const { d } = a, g = d.groupe; this.E = a.elle; this.leurre = new Soeur(d.flammeSeule()); g.add(this.leurre.groupe, this.appat.groupe, this.veilleur.groupe, ...this.vitriers.map((v) => v.groupe)); this.appat.groupe.visible = false; this.veilleur.groupe.visible = false; this.veilleur.groupe.scale.setScalar(6.4); this.feu = d.lampe(0, -99, 0, '#ff9f55', 13, 10, 1, false); this.feu2 = d.lampe(0, -99, 0, '#ff9f55', 13, 10, 1, false); this.cageL = d.lampe(0, -99, 0, '#ffbf80', 3.4, 7, 2, false); this.feu.mobile = this.feu2.mobile = this.cageL.mobile = true;
    for (const E of [this.E, this.leurre]) E.surPas = (p) => { if (a.r.jouable()) a.son(p, 13, 'pas_' + (avance(p.z) > 1453 ? 'terre' : 'dalle'), 0.16, 1.5); };
    this.vitriers.forEach((M) => { M.ev = { tinte: (p, q) => a.son(p.clone().setY(p.y + 1), 15, 'tinte', M.connu ? 0.5 : 0.34 * Math.min(1, q / 3 + 0.4), 0.9 + Math.random() * 0.3), prend: () => this.prisV(M), touche: (p) => { a.r.son.impact(); a.son(p, 40, 'verre', 0.7, 1.2); a.gore.eclater(p, V(0, 1, 0), 26, '#9fb4c6', 0.03); a.jet(p, 26, '#c6d8ea', { taille: 0.02, vitesse: 4, eclat: 1.6, poids: 8 }); }, brise: (p) => { a.son(p, 60, 'vitre', 1.3); a.gore.eclater(M.p.clone().setY(M.p.y + 1.2), V(0, 1.4, 0), 120, '#9fb4c6', 0.05); a.jet(p, 90, '#c6d8ea', { taille: 0.025, vitesse: 5, eclat: 1.6, poids: 9 }); a.r.peur.choc(0.3); this.dire('« Il va se refaire. Viens. »', 3.4, 1.6); } }; });
    this.fond = new Fond(this); this.large = new Arc3(this); this.mots = new Reactions((m, d) => this.dire(m, d, 0, true), (g) => { const E = this.E; if (this.libre || E.but || E.geste !== 'rien') return; E.faire(g); a.r.plusTard(2.8, () => { if (E.geste === g && !this.libre) E.faire('rien'); }); });
    this.etendre(); // ce qu'on peut faire avec elle, et pour elle
    a.o(this.main, () => 'Lui tendre la main', () => this.E.la && a.fait('ii_attend') && !a.fait('ii_main'), () => this.tendre(), 2.4); a.o(d.repere.poteau.clone().setY(d.repere.poteau.y + 1.2), 'Fermer les yeux, et compter', () => this.tour === 'attend' && this.tourT > 4 && !a.cache, () => this.compter(), 2.6); a.o(d.repere.barque, 'Monter dans la barque', () => a.fait('ii_barque') && !a.fait('ii_fin'), () => this.partir(), 3.4);
  }
  /** Des draps, de la taille d'un enfant. */ draps: Drap[] = [];
  private etendre() { const { a } = this, m = surface('toile', '#a79f8e', { e: 0.9, f: 0.7, deux: true }); PLACES.forEach(([n, x], i) => { const o = new THREE.Mesh(drape(i % 3 === 1 ? 0.92 : 1.06, 81 + i * 7, { genoux: i % 3 === 1 }), m); o.castShadow = o.receiveShadow = true; o.visible = false; a.d.groupe.add(o); const q: Drap = { o, p: lieu(n, x), q: 'rien', leve: -1, cap: i * 1.7 }; this.draps.push(q); a.o(q.p, 'Lever le drap', () => this.tour === 'cherche' && q.leve < 0, () => this.lever(q), 1.9); }); }
  /** Contre quelle paroi, exactement. */ private rayon = new THREE.Raycaster();
  paroi(n: number, mode: 'sol' | 'mur' | 'plafond', cote: number, h: number, bas = false): Tenue {
    const [c, w, H, y] = lireProfil(n < 1359 ? MINE : SUITE, n), z = ZA - n; if (mode === 'sol') return { p: V(c, solActe(c, z) + 0.02, z), n: V(0, 1, 0), haut: V(0.25, 0, 1), dans: true }; const dir = mode === 'mur' ? V(cote, 0, 0) : V(0, 1, 0), o = V(c, y + (mode === 'mur' ? h : 1), z); this.rayon.set(o, dir); const k = this.rayon.intersectObjects(this.a.d.cibles, false).find((q) => q.object.visible !== undefined && q.distance > 0.3), p = k ? k.point : mode === 'mur' ? V(c + cote * w * 0.86, y + h, z) : V(c, y + H * 0.96, z); return { p, n: dir.negate(), haut: mode === 'mur' ? V(0, bas ? -1 : 1, 0.2) : V(0, 0, 1), dans: mode === 'mur' && !bas }; }
  /** Il y en a dans le mur. Il y en avait depuis le début. */
  affuts(n: number) {
    const { a } = this; for (const [k, de, i, ou, mode, cote, h, bas, A] of AFFUTS) { const S = a.sereins[i]; if (n > de && n < ou - 3 && a.passe(k)) { S.ruse = true; S.glisse = (t) => { if (mode !== 'plafond') return; const m = avance(t.p.z), [c, , H, y] = lireProfil(MINE, m); if (Math.floor(m * 3) !== this.colle) { this.colle = Math.floor(m * 3); this.hauteurP = this.paroi(m, 'plafond', 1, 0).p.y; } void H; void y; t.p.x = c; t.p.y += (this.hauteurP - t.p.y) * 0.12; }; const t = this.paroi(ou, mode, cote, h, bas); this.hauteurP = t.p.y; S.accrocher(t, A); } if (S.etat === 'cache' && a.fait(k) && (n > ou + 15 || n < de - 12) && Math.abs(avance(S.p.z) - ou) < 1) S.vider(); } }
  private colle = 0; private hauteurP = 0;
  get dedans() { return this.a.n > 690; }
  airs(): Airs { return this.large.actif ? this.large.airs() : {}; }
  /** Elle parle bas. On n'entend que le souffle ; le reste s'écrit. */
  dire(m: string, d = 3.6, apres = 0, seule = false) { const { a } = this; if (!seule) this.mots?.taire(apres + d + 5); const f = () => { if (!this.E.la) return; a.r.dire(m, d); a.son(this.E.tete(), 14, 'murmure', 0.75, 0.95 + Math.random() * 0.12); this.parole = d * 0.8; this.E.parler(Math.min(d * 0.8, 0.5 + m.length * 0.062)); }; if (apres) a.r.plusTard(apres, f); else f(); }
  route(k: string, i = 0) { this.suite = CHEMIN[k]; this.i = i; this.libre = false; this.ennui = 0; this.avancerElle(); }
  point([n, x]: Etape, P?: Profil) { return lieu(n, (P ? lireProfil(P, n)[0] : axe(n)) + x); }
  avancerElle() { const q = this.suite[this.i]; if (!q) return; this.E.faire('rien'); this.E.face = null; this.E.aller(this.point(q), q[2] ?? 1.3); }

  // ---------------------------------------------------------------- début, reprises
  commencer(suite = false) {
    const { a } = this, S = a.sac; if (!suite) { a.sac = { ...S, balles: 10, poche: 12, stg: 14, pansements: 2, pile: 0.9, aLampe: true, arme: 'c96', miroir: true, pouvoir: true, cle: false, manivelle: false }; } else { S.pansements = Math.max(1, S.pansements); S.pile = Math.max(0.6, S.pile); S.poche = Math.max(8, S.poche); }
    a.faits = new Set(['ii', 'c96', 'stg', 'pare', 'elan1', 'vu13', 'lampe', 'pouvoir', 'bougie1', 'passe13']); a.pierre.vider(); a.armer(); a.garder('cage2'); a.reprendre(); const { r } = a; r.changer('cine'); r.cine.jouer([{ duree: 3.4, debut: () => { r.paupieres(0); a.son(V(0, 44, ZA - 700), 90, 'treuil', 0.8); }, image: (k) => { this.descendre(0.016); r.paupieres(lisse(k, 0.4, 1)); const c = r.cam; c.position.set(0, cageMine.y + 1.62, ZA - 700.4); c.rotation.set(-0.16, 0, 0, 'YXZ'); } }], () => { r.paupieres(1); r.changer('jeu'); r.titre('Arc II', 'Le puits', 5); r.couperLampe(); a.guide.but('La cage descend.'); });
  }
  vider() { for (const q of this.draps) q.o.visible = false; this.fond.vider(); this.menace = 0; for (const v of this.vitriers) v.vider(); this.veilleur.groupe.visible = this.appat.groupe.visible = false; this.leurre.vider(); this.feu.on = this.feu2.on = false; this.a.elle.bas = 0; }
  /** Remet tout en place pour un point de reprise. */
  reprendre(k: string) {
    const { a } = this, { d, r } = a, M = d.mine, E = this.E; this.vider(); r.panne(0); this.libre = true; this.t0 = this.jeu = this.cherche = this.ange = -1; this.trouve = false; this.tour = 'non'; this.causeT = -1; for (const S of a.sereins) { S.ruse = true; S.caler = (p) => { const m = avance(p.z); if (m < 690 || m > 1990) return; const [c, w] = lireProfil(m < 1359 ? MINE : SUITE, m); p.x = THREE.MathUtils.clamp(p.x, c - w + Math.min(0.9, w * 0.5), c + w - Math.min(0.9, w * 0.5)); }; } this.choix = 0; this.chute = 0; this.noirci = 0; this.loin = 0; this.plageT = 0; this.echappe = 0; this.peurE = 0; for (const v of this.vitriers) v.connu = a.fait('ii_connu'); if (a.n > 1990) { this.large.reprendre(k as never); return; } this.large.quitter(); const ici = a.n > 690; if (ici) a.sac.pansements = Math.max(2, a.sac.pansements); if (!ici) { E.aTorche = false; d.cage.position.z = ZA - 400; cageMine.y = 0; return; }
    E.vider(); E.aTorche = true; E.equilibre = E.sautille = E.bas = 0; d.cage.position.z = ZA - 700; const debut = k === 'cage2'; cageMine.y = debut ? 38 : 0; d.cage.position.y = cageMine.y; M.barriere.poser(debut ? 0 : 1); if (debut) r.joueur.p.y = 38; M.eboulis.d.poser(1); M.eboulis.g.poser(1); M.paquet.o.position.y = M.paquet.y; M.fleur.visible = true; M.fleur.position.copy(d.repere.fleur); (M.jour.material as THREE.ShaderMaterial).uniforms.c.value.set('#9db4ea'); (M.jour.material as THREE.ShaderMaterial).uniforms.a.value = 0.1; M.fleurs.uniforms.f.value = 0; (M.mer.uniforms.b.value as THREE.Vector4).w = 0; for (const l of M.bougies) l.on = true;
    const pres = (n: number, x = 0) => E.poser(lieu(n, axe(n) + x), r.joueur.p);
    if (debut) { E.poser(d.repere.siege, lieu(700, 0)); E.siege = 0.62; E.geste = 'rien'; E.faire('assise'); this.t0 = -1; } if (k === 'pendus2') { pres(758); this.route('pendus'); } if (k === 'dortoir2') { pres(812.4, 0); this.t0 = 0; } this.fond.reprendre(k, pres); if (k === 'cristaux2') { pres(938.6, 0.6); this.route('cristaux'); } if (k === 'caverne2') { pres(1272, 0); this.route('caverne'); } if (k === 'fourche2') { pres(1347, 0.4); this.carrefour(); } if (k === 'fuite2') { pres(1403.4, 0); this.route('fuite'); } if (k === 'plage2') { pres(1458, 0.6); this.route('plage'); }
  }
  annoncer(k: string) {
    if (this.large.actif) { this.large.annoncer(k as never); return; } const { a } = this, G = a.guide; if (k === 'pendus2') G.but('Traverse la salle des pendus.'); if (k === 'dortoir2') G.but('Rejoins-la.'); if (k === 'cristaux2') G.but('Traverse la veine de cristal.'); if (k === 'caverne2') G.but('Suis-la.'); if (k === 'fourche2') G.but('Retrouve-la.'); if (k === 'fuite2') G.but('Cours. Suis sa torche.'); if (k === 'plage2') G.but('Sors.'); this.fond.annoncer(k); this.zone();
  }
  /** Où l'on se déplace, ici. */
  zone() { const n = this.a.n, C = this.a.chemins, z: [number, number, number, number] = n < 754 ? [-9, 6, 702, 757] : n < 808 ? [-16, 4, 753, 812] : n < 854 ? [-8, 10, 800, 864] : n < 936 ? [-15, 9, 850, 940] : n < 994.4 ? [-12, 8, 931, 1000] : n < 1098 ? [-9, 9, 992, 1106] : n < 1212 ? [-7, 8, 1096, 1218] : n < 1268 ? [-13, 13, 1210, 1274] : n < 1343 ? [-24, 24, 1266, 1348] : n < 1398 ? [-12, 12, 1341, 1402] : n < 1452 ? [-7, 8, 1392, 1454] : [-20, 20, 1450, 1512]; C.zone(...z); }

  // ---------------------------------------------------------------- 1. la cage, la gare
  descendre(dt: number) { const { a } = this, h = cageMine.y; if (h <= 0) return; const y = Math.max(0, h - Math.min(1.32, 0.22 + h * 0.4) * dt); cageMine.y = y; a.d.cage.position.y = y; a.r.joueur.p.y = y; if (Math.floor(y / 5) !== Math.floor(h / 5)) a.son(V(0, y + 3, ZA - 700), 30, 'treuil', 0.4, 0.9 + Math.random() * 0.2); }
  arrivee(dt: number, t: number) {
    const { a, E } = this, { r, d } = a, J = r.joueur, y0 = cageMine.y; this.descendre(dt); const y = cageMine.y; if (y0 > 0) J.secousse = Math.max(J.secousse, 0.05 + 0.05 * Math.max(0, Math.sin(t * 2.3)));
    if (a.passe('ii_fredon', y < 29)) a.son(V(0, y - 8, ZA - 704), 60, 'fredon', 0.5); if (a.passe('ii_lueur', y < 16)) { r.son.acte('frisson', 0.4); a.guide.but('Quelqu’un attend, en bas.'); a.son(E.tete(), 60, 'fredon', 0.8); }
    E.regard = y > 6 ? V(E.p.x + 1.4 * Math.sin(t * 0.4), 0.2 + 0.4 * Math.sin(t * 0.7), E.p.z + 1.4) : J.p.clone().setY(J.p.y + 1.6); if (a.passe('ii_vue', y < 2.4)) J.attirer(E.tete(), 2.6, 0.8);
    if (y0 > 0 && y <= 0) { a.faits.add('ii_pose'); r.son.acte('casque', 1.1, 0.7); r.son.acte('treuil', 0.8, 0.7); J.secousse = 0.9; this.t0 = 0; }
    if (this.t0 < 0) return; const s0 = this.t0, s = (this.t0 += dt), q = (k: number) => s0 < k && s >= k; if (q(0.8)) E.faire('salut'); if (q(1.4)) { r.allumer(); d.mine.barriere.but = 1; r.son.acte('grince', 0.7); a.guide.but('Rejoins-la.'); } if (q(2.8)) { E.faire('assise'); this.dire('« Tu as mis longtemps. »', 3.2); } if (q(6.2)) this.dire('« C’est pas grave. J’ai compté. »', 3.6);
    if (q(7.6)) { E.faire('rien'); E.aller(lieu(709.3, 0.9), 0.9); } if (s > 7.6 && !a.fait('ii_attend') && E.arrivee && J.p.distanceTo(E.p) < 7) { a.faits.add('ii_attend'); E.face = null; a.guide.demander({ touches: ['agir'], texte: 'Tends-lui la main', progres: () => (a.fait('ii_main') ? 1 : 0) }); }
    if (s > 7.6 && !a.fait('ii_main')) { E.regard = J.p.clone().setY(J.p.y + 1.55); if (E.arrivee && a.n > 703) { E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); if (E.geste === 'rien') E.faire('timide'); if (J.p.distanceTo(E.p) > 5.5) { this.petit -= dt; if (this.petit < 0) { this.petit = 9; E.faire('salut'); r.plusTard(1.8, () => { if (E.geste === 'salut') E.faire('rien'); }); } } } if (a.n > 713) { a.faits.add('ii_main'); this.route('gare'); } }
    this.main.copy(E.p).setY(E.p.y + 0.95);
  }
  tendre() { const { a, E } = this; a.faits.add('ii_main'); a.guide.taire(); this.prises.main_(E, (m) => this.dire(m, 3), () => { a.guide.but('Suis-la.'); this.route('gare'); }); }

  // ---------------------------------------------------------------- à chaque image
  scenario(dt: number, t: number, n: number) {
    if (n > 1990) { this.large.scenario(dt, t); return; }
    const { a, E } = this, { r, d } = a, J = r.joueur, G = a.guide, S = a.sereins, T = a.treize, l = lieuDe(n);
    if (!a.fait('ii_main')) this.arrivee(dt, t); if (a.fait('ii_seuil_cage') && n < 703) J.p.z = ZA - 703;
    // ---- la gare, la galerie
    if (l === 'gare') { if (this.suite === CHEMIN.gare && E.geste === 'montre' && J.p.distanceTo(E.p) < 5 && a.passe('ii_plaques')) { this.dire('« Deux cent douze. J’ai compté trois fois. »', 4); this.ennui = -3; } if (n > 723 && a.passe('ii_galerie')) this.route('galerie'); }
    if (this.suite === CHEMIN.galerie) { E.equilibre = this.i > 0 && this.i < 6 && this.chute <= 0 ? 1 : 0; E.haut = E.equilibre ? 0.115 : 0; if (this.i === 4 && a.passe('ii_glisse')) { this.chute = 1.6; a.son(E.tete(), 16, 'rire', 0.5, 1.05); } this.chute -= dt; } else { E.equilibre = 0; E.haut = 0; }
    // ---- la salle des pendus
    if (n > 753 && n < 786) {
      if (a.passe('ii_pendus', n > 753.4)) { a.garder('pendus2'); G.but('Traverse la salle des pendus.'); this.zone(); this.route('pendus'); r.son.couper(0.5); this.dire('« Chut. Ils croient qu’il fait nuit. »', 4, 1.4); r.plusTard(6, () => a.son(V(-10, 6, ZA - 768), 40, 'corde', 0.8)); }
      if (a.passe('ii_chaine', n > 763)) a.son(V(-3, 7, ZA - 771), 40, 'corde', 1, 0.8); const P = d.mine.paquet; if (a.passe('ii_tombe', n > 767.4)) { this.fil = 0.001; a.son(V(-6.9, 5, ZA - 773), 40, 'corde', 1.3, 1.4); r.son.couper(0.1); J.attirer(P.o.position.clone(), 1.6, 1.4); }
      if (this.fil > 0) { const f = this.fil; this.fil += dt; P.o.position.y = Math.max(-0.7, P.y - 6.2 * this.fil * this.fil); if (P.o.position.y <= -0.7 && this.fil > 0) { this.fil = -1; a.son(d.repere.paquet, 40, 'sourd', 1.2); J.secousse = 0.5; r.plusTard(1.5, () => a.son(d.repere.paquet, 20, 'craque', 0.9)); r.plusTard(2.3, () => { if (S[0].la) return; r.panne(0.3); S[0].poser(d.repere.paquet, J.p, 'guette'); P.o.position.y = -40; a.son(S[0].tete(), 26, 'rale', 1); r.peur.choc(0.3); r.plusTard(1, () => { if (S[0].etat === 'guette') S[0].passer('avance'); }); }); } void f; }
      if (S[0].etat === 'mort' && a.passe('ii_manteau')) this.dire('« Il faisait semblant d’être un manteau. »', 4, 2.4);
    }
    if (a.passe('ii_boyau', n > 783.5 && n < 800)) { G.but('Suis-la.'); if (S[0].etat !== 'mort') r.plusTard(2.5, () => S[0].vider()); this.route('boyau'); }
    if (a.passe('ii_noir', n > 793 && n < 802)) { r.panne(7); r.son.acte('frisson', 0.4); this.dire('« Moi aussi, j’ai peur du noir. »', 3.4, 1.2); }
    // ---- le dortoir : on joue
    if (l === 'dortoir') this.jouer(dt, t, n);
    if (a.passe('ii_veine', n > 836.6 && n < 853)) { if (T.la && T.etat !== 'chasse') T.vider(); this.route('veine'); this.zone(); G.but('Suis-la.'); r.plusTard(3, () => a.son(E.tete(), 20, 'fredon', 0.6)); if (a.passe('ii_vupas')) this.dire('« Il ne me voit jamais. »', 3, 1.5); }
    // ---- les cristaux
    if (n > 853 && n < 1272) this.fond.scenario(dt, t, n);
    if (l === 'cristaux') this.verre(dt, n);
    // ---- la caverne
    if (a.passe('ii_caverne', n > 1268.6)) { for (const v of this.vitriers) v.vider(); a.garder('caverne2'); this.zone(); this.route('caverne'); G.but('Suis-la.'); r.son.couper(1.4); r.plusTard(2.4, () => J.attirer(V(0, 10, ZA - 1306), 4, 0.8)); }
    if (l === 'caverne') this.lumiere(dt, t, n);
    // ---- les deux galeries, la course, la plage
    if (n > 1343 && n < 1398) this.carrefour_(dt, n); if (n > 1397 && n < 1453) this.courir(n); if (n > 1449) this.plage(dt, n);
    this.affuts(n); this.mener(dt); this.surveiller(dt, t);
    if (FAILLES2.some(([p, q]) => n > p && n < q) && J.p.y < -8.4) { const f = FAILLES2.find(([p, q]) => n > p && n < q)!; J.replacer(ZA - (f[0] - 3.2), axe(f[0] - 3.2)); a.tueur = 'terre'; r.blesser(2, 0, 1); r.retro.negatif = 0.08; if (a.passe('ii_vide')) r.dire('Prends de la vitesse, puis deux fois Maj.', 3.5); if (T.etat === 'chasse') T.p.copy(lieu(Math.max(1398.6, f[0] - 11), axe(f[0] - 11))); }
  }
  /** Même quand on ne joue pas : elle vit, et sa flamme la suit. */
  image(dt: number, t: number) {
    const { a, E } = this, { r, d } = a, J = r.joueur; if (!this.dedans) return; if (this.large.actif) { this.large.image(dt, t); return; } d.mine.barriere.avancer(dt); this.fond.image(dt, t); if (r.jouable()) { E.avancer(dt); this.leurre.avancer(dt); } for (const [X, l] of [[E, this.feu], [this.leurre, this.feu2]] as const) { l.on = X.la && X.aTorche && X.groupe.visible; if (l.on) l.p.copy(X.feu).add(V(0, 0.06, 0)); else l.p.y = -99; }
    this.cageL.on = a.n < 704; this.cageL.p.set(0.5, cageMine.y + 2.35, ZA - 700.8); const f = d.mine.fleurs.uniforms; f.j.value.copy(J.p); f.l.value.copy(this.feu.on ? this.feu.p : V(0, -99, 0)); (f.fc.value as THREE.Color).copy(a.brume); f.fd.value = a.dens; (d.mine.mer.uniforms.fc.value as THREE.Color).copy(a.brume); if (this.veilleur.groupe.visible) this.veilleur.avancer(dt); void t;
  }
  /** Dans l'éclat, il n'y a ni elle, ni sa lumière. L'autre, si. */
  refleter(oui: boolean) { const { a, E } = this; if (!this.dedans) return; if (this.large.actif) { this.large.refleter(oui); return; } for (const v of this.vitriers) v.refleter(oui); if (oui) { this.vis = E.groupe.visible; E.groupe.visible = false; a.d.taire(this.feu, true); } else { E.groupe.visible = this.vis; a.d.taire(this.feu, false); } }
  vis = false;
  /** Elle marche devant, elle attend, elle revient. Elle ne perd jamais personne. */
  mener(dt: number) {
    const { a, E } = this, { r } = a, J = r.joueur, o = J.p.clone().setY(J.p.y + 1.55), D = E.p.distanceTo(J.p); if (!E.la) return; this.parole -= dt; this.petit -= dt;
    E.bas = J.accroupi && !this.libre ? 1 : 0; const court = (this.suite[this.i]?.[2] ?? 1) > 3; if (this.libre) return;
    // sa peur : une bête tout près, un coup de feu
    const T = a.treize, bete = (T.la && T.etat !== 'pose' && T.p.distanceTo(E.p) < 7) || a.sereins.some((s) => s.dangereux && s.p.distanceTo(E.p) < 6); if (bete && !court) this.peurE = 1.8; this.peurE -= dt; E.peur += ((this.peurE > 0 ? 1 : 0) - E.peur) * Math.min(1, dt * 4); if (this.peurE > 0 && !court) { E.but = null; if (E.geste !== 'oreilles' && E.geste !== 'blottie') E.faire(T.traque ? 'blottie' : 'oreilles'); return; } if ((E.geste === 'oreilles' || E.geste === 'blottie') && !court) { E.faire('rien'); this.avancerElle(); }
    const q = this.suite[this.i]; if (!q) return; this.ennui += dt;
    // à la course, elle ne s'arrête à aucune étape : sa torche est la seule lumière, elle doit rester devant
    if (court && E.but) { const av = avance(E.p.z) - a.n; E.allure = Math.max(q[2]!, J.vitesse * 1.06 + (av < 3 ? 2.4 : av < 5 ? 0.8 : -0.6)); if (E.p.distanceTo(E.but) < 1.6 && av < 8 && this.i < this.suite.length - 1 && (this.suite[this.i + 1][2] ?? 1) > 3) { this.i++; this.ennui = 0; E.aller(this.point(this.suite[this.i]), E.allure); return; } }
    if (E.arrivee) {
      const H = HALTES.find(([k, i]) => i === this.i && CHEMIN[k] === this.suite); if (H && D < 5 && !a.treize.traque && a.passe('ii_h_' + H[0])) { E.faire(H[3], H[3] === 'montre' ? E.p.clone().add(V(4, 5, -6)) : undefined); E.face = H[3] === 'montre' ? null : Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); this.dire(H[4][0], 3); this.dire(H[4][1], 3.6, 3.6); this.ennui = -H[2]; return; } if (H && this.ennui < 0) return;
      if (q[3] && q[3] !== 'rien' && E.geste === 'rien' && this.ennui < 3) { E.faire(q[3], q[4] ? lieu(q[4][0], axe(q[4][0]) + q[4][1]).add(V(0, q[4][2], 0)) : undefined); this.ennui = Math.min(this.ennui, 0); }
      const suit = D < (court ? 9 : 5.2) || a.n > q[0] - (court ? 7 : 3.2), pose = q[3] && q[3] !== 'rien' ? 2.6 : 0; if (suit && this.ennui > pose && this.i < this.suite.length - 1) { this.i++; this.ennui = 0; this.avancerElle(); return; }
      // au bout de ce qu'elle connaît, elle fait encore quelques pas : la suite viendra d'elle-même
      if (suit && this.ennui > pose + 1.4 && this.i === this.suite.length - 1 && ![CHEMIN.minerai, CHEMIN.caverne, CHEMIN.plage].includes(this.suite)) { const m = avance(E.p.z) + 3; this.suite = [...this.suite, [m, 0, 1.4]]; this.i++; this.ennui = 0; this.avancerElle(); return; }
      // elle attend : elle se tourne, elle s'occupe, elle fait signe
      if (!q[3] || this.ennui > 4) { E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); if (this.petit < 0) { this.petit = 5 + Math.random() * 4; const g: Geste = D > 7 ? 'salut' : (['timide', 'rien', 'accroupie', 'timide'] as const)[Math.floor(Math.random() * 4)]; E.faire(g); r.plusTard(g === 'salut' ? 1.9 : 3.6, () => { if (E.geste === g && !this.libre) E.faire('rien'); }); } }
    } else if (!court && !this.libre && (D < 4.2 || a.n > avance(E.p.z) - 0.5)) { E.allure = Math.max(q[2] ?? 1.3, Math.min(4.2, (a.n > avance(E.p.z) - 0.5 ? 1.7 : 1.12) * J.vitesse)); // elle reste devant : elle presse le pas
    } else if (!court && D > 9.5 && this.i > 0 && this.ennui > 1) { E.but = null; this.ennui = 0; } // trop loin : elle s'arrête
    if (D > 15 && !court && E.arrivee && E.geste === 'rien') { const p = J.p.clone().lerp(E.p, 0.35); if (Math.abs(avance(p.z) - avance(E.p.z)) > 3) { p.x = axe(avance(p.z)); E.aller(p, 1.9); } }
    // le regard : toi, le chemin, puis encore toi
    this.loin -= dt; if (this.loin < 0) { this.loin = 1.2 + Math.random() * 2.6; this.oeil = Math.random() < (E.arrivee ? 0.8 : 0.42) ? 1 : 0; } E.regard = this.oeil || this.parole > 0 || D < 1.6 ? o : null; if (E.geste === 'montre' && Math.sin(this.ennui * 1.6) > 0) E.regard = E.cible;
    // elle s'écarte pour le laisser passer
    if (E.arrivee && D < 0.75) { const x = Math.sign(E.p.x - J.p.x || 1); E.p.x += x * dt * 0.9; }
  }
  oeil = 1;
  /** Ce que l'éclat montre d'elle ; ce que sa flamme fait de la pierre. */
  lampes: number[] = []; lampe0 = false; vie0 = 10; vise = 0; immobile = 0; elan0 = false; soin0 = false; morts0 = 0; ebloui = 0; cherche0 = false; miroirT = 0;
  /** Tout ce que tu fais, elle le voit. Elle n'en dit presque rien. */
  remarquer(dt: number) {
    const { a, E, mots: M } = this, { r } = a, J = r.joueur, T = a.treize, t = r.temps(); M.avancer(dt); if (!E.la || !a.fait('ii_main') || !r.jouable()) return; const x = E.p.x - J.p.x, z = E.p.z - J.p.z, D = Math.hypot(x, z) || 1, face = (x * r.regard.x + z * r.regard.z) / D, F = this.fond, L = r.lampe(), vie = r.vie();
    const calme = !T.traque && !a.sereins.some((s) => s.dangereux) && F.noirT < 0 && !F.couseuse.cherche && (this.suite[this.i]?.[2] ?? 1) < 3;
    if (L !== this.lampe0) { this.lampe0 = L; this.lampes = [...this.lampes.filter((q) => t - q < 3), t]; if (this.lampes.length > 3 && calme && D < 9) { this.lampes = []; M.sur('clignote'); } }
    this.ebloui = L && D < 3.4 && face > 0.985 ? this.ebloui + dt : 0; if (this.ebloui > 2.2 && calme) { this.ebloui = 0; M.sur('blouit'); }
    if (vie < this.vie0 - 0.5) r.plusTard(4.5, () => { if (this.dedans && r.jouable()) M.sur(Math.random() < 0.5 ? 'touche' : 'saigne'); }); this.vie0 = vie;
    const soin = a.soin > 0; if (this.soin0 && !soin && calme && D < 8) M.sur('soin'); this.soin0 = soin;
    const morts = a.sereins.filter((s) => s.etat === 'mort').length; if (morts > this.morts0) r.plusTard(3.2, () => { if (r.jouable()) M.sur('tue'); }); this.morts0 = morts;
    this.vise = J.vise && D < 7 && face > 0.98 ? this.vise + dt : 0; if (this.vise > 1.2 && calme) { this.vise = 0; M.sur('vise', true); }
    const el = J.elan > 0; if (el && !this.elan0 && calme && D < 9) r.plusTard(0.7, () => { M.sur('elan'); }); this.elan0 = el;
    this.immobile = J.vitesse < 0.1 && !a.cache && !this.libre ? this.immobile + dt : 0; if (this.immobile > 14 && calme && D < 8) { this.immobile = 0; M.sur('attend'); }
    if (J.accroupi && calme && D < 4 && E.arrivee && !this.libre) M.sur('bas'); if (a.pierre.k > 0.45 && calme && D < 9) M.sur('froid'); if (D > 13 && E.arrivee && calme && !this.libre) M.sur('loin');
    this.miroirT = J.arme.miroir > 0.8 ? this.miroirT + dt : 0; if (this.miroirT > 3.5 && calme && a.fait('ii_reflet') && D < 6) M.sur('miroir');
    // il fouille tout près, et elle le regarde sous le nez
    const ch = T.etat === 'inspecte' && !!a.cache; if (ch && D < 12 && T.e > 1.4 && M.sur('cherche', !this.cherche0)) this.cherche0 = true; if (!ch && this.cherche0 && !T.traque) { this.cherche0 = false; r.plusTard(3.4, () => { if (!T.traque) M.sur('parti', true); }); }
    // une seule fois : il saigne, il n'a plus rien pour ça, et elle sait où il y en a
    if (calme && vie < 5.5 && !a.sac.pansements && !this.libre && E.arrivee && D < 8 && avance(E.p.z) > a.n + 1 && !a.fait('ii_pans0') && lieuDe(a.n) !== 'cristaux' && this.parole <= 0) {
      a.faits.add('ii_pans0'); const m = avance(E.p.z) + 0.9, [c, w] = lireProfil(m < 1359 ? MINE : SUITE, m), k = Math.sign(E.p.x - c) || 1, p = lieu(m, k > 0 ? Math.min(c + w - 0.75, E.p.x + 1.1) : Math.max(c - w + 0.75, E.p.x - 1.1)); F.pans.position.copy(p); F.pans.visible = true; F.pansP.copy(p); E.faire('montre', p.clone().setY(p.y + 0.1)); this.ennui = -7; this.dire('« Tu saignes. Y a des pansements, là. Je peux pas les porter. »', 5); a.guide.montrer('ii_p', p.clone().setY(p.y + 0.4), 'Des pansements');
    }
  }
  surveiller(dt: number, t: number) {
    this.remarquer(dt);
    const { a, E } = this, { r } = a, J = r.joueur; void t; if (!E.la) return; const x = E.p.x - J.p.x, z = E.p.z - J.p.z, D = Math.hypot(x, z) || 1, dos = -(x * r.regard.x + z * r.regard.z) / D; if (J.arme.miroir > 0.8 && dos > 0.8 && D < 9) { this.echappe += dt; if (this.echappe > 0.7 && a.passe('ii_reflet')) { r.son.acte('frisson', 0.6); r.dire('Dans l’éclat, il n’y a personne.', 3.4); this.dire('« Je sais. »', 2.4, 4.2); } }
  }
  /** Sa torche est un feu : la pierre recule. */ get chaleur() { const { E, a } = this; if (this.large.actif) return this.large.chaleur; return this.dedans && E.la && E.aTorche ? E.p.distanceTo(a.r.joueur.p) + 0.9 : 99; }

  // ---------------------------------------------------------------- 3. on joue
  jouer(dt: number, t: number, n: number) {
    const { a, E } = this, { r, d } = a, J = r.joueur, G = a.guide, T = a.treize, o = J.p.clone().setY(J.p.y + 1.5);
    if (a.passe('ii_dortoir', n > 809)) { a.garder('dortoir2'); this.zone(); this.libre = true; G.but('Rejoins-la.'); E.sautille = 1; E.aTorche = true; this.t0 = 0; E.poser(E.p.z > ZA - 812 ? lieu(811.8, 0.9) : E.p, lieu(816, 0.9)); a.son(E.tete(), 24, 'rire', 0.5, 1.05); }
    if (this.tour !== 'non') { this.chacun(dt, n); return; } if (this.jeu >= 1e6) return;
    if (this.jeu < 0) { this.libre = true; if (this.t0 < 0) return; this.t0 += dt; // la marelle : elle recommence tant qu'on n'est pas venu
      if (E.arrivee) { const k = Math.floor(this.t0 / 0.62) % (MARELLE.length + 5); if (k < MARELLE.length) { E.sautille = 1; E.aller(lieu(MARELLE[k], 0.9 + (k === 3 || k === 6 ? 0.18 : 0)), 1.2); } else { E.sautille = 0; E.aller(lieu(MARELLE[0] - 0.2, 0.9 + (k % 2 ? 0.7 : 0.75)), 1.2); } }
      E.regard = Math.sin(t * 0.8) > 0.2 ? o : null; if (J.p.distanceTo(E.p) < 4.6 && this.t0 > 2.4 && n > 810.4) { this.jeu = 0; E.but = null; E.sautille = 0; E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); this.dire('« On joue ? »', 2.6); this.dire('« Tu te caches. Je compte. »', 3.2, 3); r.plusTard(6, () => { if (this.jeu >= 0 && !a.cache) a.designer('Cache-toi sous un drap ouvert'); G.but('Cache-toi. Elle compte jusqu’à vingt.'); }); } return; }
    const s0 = this.jeu, s = (this.jeu += dt), q = (k: number) => s0 < k && s >= k; if (s < 5) { E.regard = o; E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); }
    if (q(5)) { E.face = null; E.aller(d.repere.poteau.clone().add(V(0.05, 0, 0.42)), 1.7); } if (s > 5 && s < 22 && E.arrivee && E.geste !== 'yeux') { E.face = Math.PI; E.faire('yeux'); E.regard = null; }
    for (const [k, m] of [[8, '« Un. Deux. Trois. »'], [11.4, '« Sept. Huit. »'], [14.6, '« Douze… Treize. »'], [18, '« Dix-neuf. Vingt. J’arrive ! »']] as const) if (q(k)) this.dire(m, 2.6);
    if (this.cherche < 0) { if (s > 19.6 && a.cache) { this.cherche = 0; E.faire('rien'); a.son(E.tete(), 20, 'rire', 0.4, 1.1); G.but('Ne fais pas de bruit.'); } else if (q(20.4)) { E.faire('rien'); this.dire('« Je te vois. Encore. »', 3); } else if (s > 24) this.jeu = 6.5; }
    else this.chercher(dt); void T;
  }
  /** Elle le cherche. Quelqu'un d'autre aussi. */
  chercher(dt: number) {
    const { a, E } = this, { r } = a, J = r.joueur, T = a.treize, c0 = this.cherche, c = (this.cherche += dt), q = (k: number) => c0 < k && c >= k;
    if (q(0.3)) E.aller(lieu(818.2, -3.2), 1.1); if (q(4.6)) { E.faire('accroupie'); E.regard = lieu(819.4, -4.8, 0.2); } if (q(6.6)) { this.dire('« Pas là. »', 2); E.faire('rien'); E.aller(lieu(822.6, 0.6), 1.2); } if (q(9.6)) { a.son(lieu(840, 0, 1), 60, 'pas13', 0.8); r.son.couper(0.4); } if (q(10.6)) { E.aller(lieu(825.6, 1.0), 1.0); E.regard = lieu(826, -5, 1); }
    // il entre par le fond ; il marche droit ; elle est sur son chemin
    if (q(11.2)) { T.marcher(lieu(837.6, 1), lieu(817.4, 1.0), 1.55, () => { if (a.cache) { T.su.copy(a.cache.f); T.passer('inspecte'); a.faits.add('ii_fouille'); } else T.chasser(null, J.p); }); T.yeux(2.4); a.son(T.p, 60, 'racle', 0.9); }
    if (c > 11.2 && !a.fait('ii_travers') && T.la && T.p.distanceTo(E.p) < 0.75) { a.faits.add('ii_travers'); r.retro.bug = 0.6; r.son.acte('frisson', 0.9); E.but = null; E.faire('oreilles'); this.peurE = 1; E.peur = 1; a.jet(E.p.clone().setY(E.p.y + 1), 24, '#ffcf9a', { taille: 0.012, vitesse: 0.8, poids: -0.1, eclat: 2 }); r.plusTard(2.6, () => { E.peur = 0.5; E.regard = J.p.clone().setY(J.p.y + 1.4); E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); E.faire('chut'); }); }
    if (c > 11.2 && !a.fait('ii_travers')) E.but = null; if (T.la && a.fait('ii_travers')) { E.regard = Math.sin(c * 1.1) > 0 ? T.p.clone().setY(T.p.y + 1.9) : J.p.clone().setY(J.p.y + 1.5); }
    // il repart comme il est venu
    if (a.fait('ii_fouille') && T.etat === 'ronde' && a.passe('ii_repart')) { T.marcher(null, lieu(810.2, 1), 1.5, () => { T.vider(); }); r.plusTard(7, () => { if (T.etat === 'marche') T.vider(); }); }
    if (a.fait('ii_repart') && !T.la && a.passe('ii_trouve')) { this.retrouver(); } if (a.fait('ii_fouille') && !a.cache && !T.la && a.passe('ii_trouve')) this.retrouver();
    if (a.fait('ii_trouve') && !this.trouve && E.arrivee) { this.trouve = true; E.peur = 0; E.regard = J.p.clone().setY(J.p.y + 1.3); E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); E.faire('accroupie'); this.dire('« Trouvé. »', 2.6, 0.6); r.plusTard(2.4, () => { a.guide.but('Sors de là. Suis-la.'); if (a.cache) a.guide.demander({ touches: ['marche'], texte: 'Sors de sous le drap', progres: () => (a.cache ? 0 : 1) }); }); r.plusTard(3.8, () => { this.jeu = 1e6; this.tour = 'attend'; this.tourT = 0; }); }
  }
  /** À lui de compter, à elle de se cacher. Quelqu'un d'autre a entendu la règle. */ tour: 'non' | 'attend' | 'compte' | 'cherche' = 'non'; tourT = 0; coin = V(); faux = V();
  chacun(dt: number, n: number) {
    const { a, E } = this, { r, d } = a, J = r.joueur, G = a.guide, S = a.sereins[0], s0 = this.tourT, s = (this.tourT += dt), q = (k: number) => s0 < k && s >= k; if (n > 834.6) { J.p.z = ZA - 834.6; if (this.tour === 'cherche' && a.passe('ii_triche')) this.dire('« Hé ! C’est pas du jeu ! »', 3); }
    if (this.tour === 'attend') { if (a.cache) { this.tourT = 0; return; } E.regard = J.p.clone().setY(J.p.y + 1.5); if (E.geste !== 'timide') E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); if (q(0.3)) { E.faire('timide'); this.dire('« À toi, maintenant. Tu comptes, et je me cache. »', 4); } if (q(4.2)) { E.faire('rien'); G.but('Compte jusqu’à dix, contre le poteau.'); G.montrer('ii_po', d.repere.poteau.clone().setY(d.repere.poteau.y + 1.5), 'Le poteau'); } }
    if (this.tour === 'cherche') {
      E.groupe.visible = false; const L = this.draps, elle = L.find((q) => q.q === 'elle'), lui = L.find((q) => q.q === 'lui'); if (Math.floor(s / 9) !== Math.floor(s0 / 9) && !S.la) { if (Math.floor(s / 9) % 2 === 0 && lui && lui.leve < 0) a.son(lui.p.clone().setY(lui.p.y + 0.8), 22, 'rire', 0.5, 0.66); else a.son(E.tete(), 20, 'rire', 0.34, 1.08); }
      // celui-là se rapproche, quand on regarde ailleurs
      if (lui && lui.leve < 0) { const x = lui.p.x - J.p.x, z = lui.p.z - J.p.z, D = Math.hypot(x, z) || 1, f = (x * r.regard.x + z * r.regard.z) / D; if (f < 0.45 && s > 7 && D > 1.5 && r.jouable()) { const v = Math.min(1.5, D * 0.3) * dt, p0 = lui.p.clone(); lui.p.x -= (x / D) * v; lui.p.z -= (z / D) * v; if (r.couvert(p0.setY(p0.y + 0.5), lui.p.clone().setY(lui.p.y + 0.5))) lui.p.copy(p0.setY(p0.y - 0.5)); lui.cap = Math.atan2(-x, -z); this.frotte += v; if (this.frotte > 0.9) { this.frotte = 0; a.son(lui.p, 14, 'drap', 0.5, 0.8); } } if (D < 1.7 && f < 0.3) { this.colleT += dt; if (this.colleT > 1.6) this.lever(lui); } else this.colleT = 0; }
      for (const q of L) { if (q.leve >= 0) q.leve += dt; const k = q.leve < 0 ? 0 : lisse(q.leve, 0.05, 0.5), v = q === elle && q.leve < 0 ? 0.012 * Math.sin(s * 2.6) : 0; q.o.visible = true; q.o.position.copy(q.p); q.o.rotation.y = q.cap; q.o.scale.set(1 + 0.7 * k + v, 1 - 0.965 * k, 1 + 0.7 * k + v); }
    }
  }
  private frotte = 0; private colleT = 0;
  /** Il y a quelqu'un dessous. Ou personne. */
  lever(q: Drap) {
    const { a, E } = this, { r } = a, J = r.joueur, G = a.guide, S = a.sereins[0]; if (q.leve >= 0) return; q.leve = 0; r.son.acte('drap', 1);
    if (q.q === 'elle') { this.tour = 'non'; a.faits.add('ii_tour'); G.montrer('ii_po', null); E.groupe.visible = true; E.faire('rien'); a.son(E.tete(), 20, 'rire', 0.6, 1.1); E.regard = J.p.clone().setY(J.p.y + 1.5); E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); r.plusTard(0.5, () => { E.aTorche = true; q.o.visible = false; }); this.dire('« Trouvée ! »', 2.4, 0.5); if (a.fait('ii_faux')) this.dire('« L’autre, il jouait pas avec nous. »', 3.6, 3.6); r.plusTard(3.6, () => { for (const k of this.draps) if (k.q !== 'lui' || k.leve >= 0) k.o.scale.y = Math.min(k.o.scale.y, 0.04); G.but('Suis-la.'); this.route('veine'); }); return; }
    if (q.q === 'lui') { a.faits.add('ii_faux'); q.leve = 0.3; r.son.couper(0.05); S.poser(q.p, J.p, 'guette'); J.retourner(S.p, 0.6, 1.7); a.son(S.tete(), 26, 'surgit', 1.2, 1.1); a.son(S.tete(), 26, 'cri', 1); r.sursaut(0.5); r.peur.choc(0.4); r.plusTard(0.35, () => { if (S.etat === 'guette') { S.passer('fonce'); S.e = 0.3; } }); return; }
    // rien. Et ses petits pas, derrière
    if (a.passe('ii_vide1')) r.dire('Il tenait debout tout seul.', 3); const l = this.draps.filter((k) => k.q === 'rien' && k.leve < 0 && k.p.distanceTo(J.p) > 4), e = this.draps.find((k) => k.q === 'elle'); if (l.length && e && this.change < 2) { this.change++; const n = l[Math.floor(Math.random() * l.length)], p0 = e.p.clone(); e.q = 'rien'; n.q = 'elle'; this.coin = n.p.clone(); E.poser(this.coin, lieu(822, 1)); E.aTorche = false; E.groupe.visible = false; for (const k of [0, 1, 2, 3, 4, 5]) r.plusTard(0.8 + k * 0.24, () => a.son(p0.clone().lerp(n.p, k / 5), 22, 'pas_dalle', 0.35, 1.5)); } }
  private change = 0;
  /** Les yeux fermés. On n'a que ses oreilles. */
  compter() {
    const { a, E } = this, { r } = a, J = r.joueur, L = this.draps, k = Math.floor(Math.random() * L.length); PLACES.forEach(([n, x], i) => { const q = L[i]; q.p.copy(lieu(n, x)); q.leve = -1; q.q = 'rien'; q.o.scale.setScalar(1); }); L[k].q = 'elle'; L[(k + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length].q = 'lui'; this.change = 0; this.colleT = 0; const [n, x] = PLACES[k]; this.tour = 'compte'; a.guide.montrer('ii_po', null); a.guide.but(''); this.coin = lieu(n, x); this.faux = L.find((q) => q.q === 'lui')!.p; let i = 0; const M = ['Un.', 'Deux.', 'Trois.', 'Quatre.', 'Cinq.', 'Six.', 'Sept.', 'Huit.', 'Neuf.', 'Dix.'], L0 = J.lacet; r.changer('cine');
    r.cine.jouer([{ duree: 12.4, debut: () => { r.son.acte('tissu', 0.4); r.couperLampe(); }, image: (_k, s) => { r.paupieres(s < 11.4 ? 1 - lisse(s, 0, 0.7) : lisse(s, 11.4, 12.3)); r.cam.position.set(J.p.x, J.p.y + 1.6, J.p.z); r.cam.rotation.set(-0.35 * lisse(s, 0, 0.6) * (1 - lisse(s, 11.2, 12.2)), L0, 0, 'YXZ'); const q = Math.floor((s - 0.9) / 1.02); if (q >= i && i < 10) { r.dire(M[i], 1); const p = E.p.clone().lerp(this.coin, Math.min(1, i / 5)); if (i < 5) for (const e of [0, 0.3, 0.6]) r.plusTard(e, () => a.son(p, 26, 'pas_dalle', 0.4, 1.5)); if (i === 5) a.son(this.coin, 20, 'rire', 0.45, 1.1); if (i === 6) a.son(lieu(836, 1), 40, 'main', 0.9, 0.7); if (i === 7) a.son(lieu(833.4, 0), 30, 'racle', 0.7); if (i === 8) a.son(this.faux.clone().setY(this.faux.y + 1.2), 26, 'drap', 0.9); if (i === 9) r.son.couper(0.3); i++; } } }],
      () => { r.paupieres(1); r.changer('jeu'); J.lacet = L0; r.allumer(); E.poser(this.coin, lieu(822, 1)); E.aTorche = false; E.geste = 'rien'; E.faire('accroupie'); this.tour = 'cherche'; this.tourT = 0; E.groupe.visible = false; a.guide.but('Cherche-la. Écoute.'); r.plusTard(1.2, () => r.dire('Il y a plus de draps qu’avant.', 3)); });
  }
  retrouver() { const { a, E } = this, J = a.r.joueur, p = a.cache ? a.cache.p.clone().lerp(a.cache.f, 1.15) : J.p.clone().add(V(0.9, 0, 0.4)); E.faire('rien'); E.aller(p, 1.6); }

  // ---------------------------------------------------------------- 4. les cristaux
  verre(dt: number, n: number) {
    const { a, E } = this, { r } = a, J = r.joueur, G = a.guide, [A, B] = this.vitriers; if (a.passe('ii_cristaux', n > 935.4)) { a.garder('cristaux2'); this.zone(); G.but('Traverse la veine de cristal.'); this.route('cristaux'); r.son.couper(0.8); for (const v of this.vitriers) v.vider(); }
    if (E.geste === 'montre' && J.p.distanceTo(E.p) < 5 && a.passe('ii_ciel')) { this.dire('« C’est du ciel. Il est tombé, et il a repoussé. »', 4.6); this.ennui = -3; }
    if (a.passe('ii_v1', n > 951)) { A.poser(lieu(939.6, axe(939.6) + 0.6), J.p, 'suit'); a.son(A.p.clone().setY(1 + A.p.y), 40, 'tinte', 0.8, 0.8); r.plusTard(3.4, () => { G.demander({ touches: ['E'], texte: 'Tourne-lui le dos, et regarde dans l’éclat', progres: () => (A.connu || B.connu ? 1 : 0) }); }); r.plusTard(1.2, () => { if (this.a.r.jouable()) r.dire('Quelque chose a tinté derrière toi.', 3); }); }
    if (a.passe('ii_v2', n > 966)) B.poser(lieu(980.6, axe(980.6) - 1.7), lieu(972, axe(972)), 'dort'); if (B.etat === 'dort' && n > 978.6) { B.passer('suit'); a.son(B.p, 20, 'pousse', 0.5); }
    for (const v of this.vitriers) { if (!v.la) continue; const x = v.p.x - J.p.x, z = v.p.z - J.p.z, D = Math.hypot(x, z) || 1, dos = -(x * r.regard.x + z * r.regard.z) / D; if (v.connu && J.arme.miroir > 0.75 && dos > 0.75 && D < 18) v.memoire = 6; if (!v.connu && J.arme.miroir > 0.75 && dos > 0.82 && D < 16 && !r.couvert(J.p.clone().setY(J.p.y + 1.6), v.p.clone().setY(v.p.y + 1.6))) { this.loinV += dt; if (this.loinV > 0.35) { for (const w of this.vitriers) w.connu = true; a.faits.add('ii_connu'); r.son.acte('coup', 0.9); r.sursaut(0.35); r.dire('Il ne bouge que si tu bouges.', 3.6); this.dire('« Il est fait en ciel, lui aussi. »', 3.4, 4.6); } } v.avancer(dt, { j: J.p, v: J.vitesse, regard: r.regard, chemins: a.chemins, t: r.temps(), treve: J.elan > 0 || J.pris }); if (v.etat === 'brise' && v.e > 0) v.e += dt; }
    // brisé, il se refait ailleurs, plus loin derrière
    for (const v of this.vitriers) if (v.etat === 'brise' && (v.e += dt) > 16 && n > 942 && n < 986) { v.coups = 0; v.poser(lieu(Math.max(938, n - 13), axe(Math.max(938, n - 13))), J.p, 'suit'); a.son(v.p, 30, 'pousse', 0.7); }
    const p = this.vitriers.filter((v) => v.etat === 'suit').reduce((m, v) => Math.min(m, v.p.distanceTo(J.p)), 99); this.menace = p < 12 ? 0.15 + 0.5 * (1 - p / 12) : 0;
  }
  loinV = 0; /** Ce que l'arc II ajoute à la peur. */ menace = 0;
  prisV(M: Vitrier) { const { a } = this, { r } = a; a.guide.taire(); a.tueur = 'vitrier'; this.preneur = M; M.connu = true; a.faits.add('ii_connu'); if (r.mortel(5.6)) { r.mourir(); return; } this.prises.saisieV(M, () => { r.blesser(5.6, 0, 0); a.pierre.ajouter(0.08); a.tueur = ''; M.passer('brise'); M.e = -4; }); }
  preneur: Vitrier | null = null;
  /** Une balle, ou la lame. */
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number): [number, Vitrier] | null { let m: [number, Vitrier] | null = null; for (const v of this.vitriers) { const l = v.viser(o, d, max); if (l >= 0 && (!m || l < m[0])) m = [l, v]; } return m; }
  lamer() { const { a } = this, J = a.r.joueur; for (const v of this.vitriers) { if (!v.la || v.etat === 'prend') continue; const x = v.p.x - J.p.x, z = v.p.z - J.p.z, D = Math.hypot(x, z); if (D < 2.3 && (x * a.r.regard.x + z * a.r.regard.z) / D > 0.5) { v.toucher(v.p.clone().setY(v.p.y + 1.4), 2); return true; } } return false; }

  // ---------------------------------------------------------------- 5. la lumière
  lumiere(dt: number, t: number, n: number) {
    const { a, E, veilleur: W } = this, { r, d } = a, J = r.joueur, T = a.treize, G = a.guide, M = d.mine;
    // elle s'agenouille devant, et c'est tout. La fleur se penche vers lui ; pas vers elle
    const f = d.repere.fleur; M.fleur.rotation.x += (0.32 * lisse(5 - J.p.distanceTo(f), 0, 3) * Math.sign(J.p.z - f.z || 1) - M.fleur.rotation.x) * Math.min(1, dt * 1.5);
    if (this.suite === CHEMIN.caverne && this.i >= 4 && E.arrivee && !a.fait('ii_fleur0')) { a.faits.add('ii_fleur0'); this.libre = true; E.face = Math.atan2(f.x - E.p.x, f.z - E.p.z); E.faire('accroupie'); r.plusTard(0.8, () => a.son(E.tete(), 24, 'fredon', 0.5)); }
    if (a.fait('ii_fleur0') && !a.fait('ii_fleur')) { E.regard = f; if (J.p.distanceTo(f) < 3.4 || n > 1291.5) { a.faits.add('ii_fleur'); this.libre = true; G.vider(); r.plusTard(1.6, () => { E.regard = J.p.clone().setY(J.p.y + 1.4); }); r.plusTard(3.4, () => { this.ange = 0; }); } }
    if (this.ange < 0) return; const s0 = this.ange, s = (this.ange += dt), q = (k: number) => s0 < k && s >= k, U = (M.jour.material as THREE.ShaderMaterial).uniforms; // il descend
    if (q(0.02)) { G.montrer('ii_f', null); G.vider(); W.groupe.visible = true; W.groupe.position.set(0, 60, ZA - 1311); W.ouvert = 0; W.gloire.value = 0.1; W.regard = null; E.faire('rien'); E.face = Math.PI; r.son.couper(1.2); T.poser(lieu(1287.4, -4.4), lieu(1306, 0)); T.yeux(0); }
    if (T.etat === 'pose' && s < 30) { jouerPoses(T.s, [[0, { ...DEBOUT, y: 0.53, torse: [0.42], tete: [0.55], hd: [-1.5], gd: [1.5], hg: [0.05], gg: [1.5], pg: [0.7], ed: [-0.4, 0, -0.1], cd: [-0.5], eg: [-0.4, 0, 0.1], cg: [-0.5] }]], 0); T.rafraichir(); }
    if (q(1.2)) for (const l of M.bougies) l.on = false; if (q(1.8)) { r.son.acte('choeur', 1.1); r.panne(27); J.attirer(V(0, 17, ZA - 1309), 6.5, 1.0); } if (q(13.5)) r.son.acte('choeur', 1.1, 1.0);
    const v = lisse(s, 1.5, 10) * (1 - lisse(s, 24.5, 29)); W.groupe.position.y = mel(46, 13.5, doux(Math.min(1, Math.max(0, (s - 1.5) / 9)))) + 30 * lisse(s, 25, 29.5) ** 2 + 0.3 * Math.sin(t * 0.5); W.gloire.value = 0.04 + 0.34 * v; W.ouvert = lisse(s, 12, 17) * (1 - lisse(s, 22.6, 25)); this.gloire = v; U.c.value.copy(new THREE.Color('#9db4ea')).lerp(new THREE.Color('#ffdf9e'), v); U.a.value = 0.1 + 0.16 * v * (1 - lisse(s, 26, 29)); M.fleurs.uniforms.f.value = v; if (s > 25) U.a.value *= 1 - lisse(s, 26, 29) * 0.85;
    // tous ses yeux la cherchent, elle. Lui ne compte pas
    if (s > 13) W.regard = E.tete(V()); if (s < 26) E.regard = W.groupe.position.clone(); if (q(13.4)) r.dire('Il ne te regarde pas.', 3); if (q(16.4)) { E.faire('salut'); } if (q(19)) { E.faire('rien'); this.dire('« Il me voit, lui. »', 3.6); }
    if (s > 17.5 && s < 29) r.peur.niveau *= Math.exp(-dt * 2);
    if (q(29.6)) { W.groupe.visible = false; r.son.couper(0.05); r.panne(1.4); } if (q(31.4)) { a.son(T.p, 60, 'tourne', 1.2, 0.7); J.retourner(T.p, 1.6, 1.0); T.yeux(4); } if (q(33.2)) { T.chasser(null, J.p); T.acharne = true; G.but('Cours ! Suis-la !'); this.zone(); this.dire('« Cours ! »', 2); this.route('course'); this.gloire = 0; }
    if (s < 33.2) { J.touches.delete('ShiftLeft'); if (n > 1304) J.p.z = ZA - 1304; }
  }
  /** Un coup de feu : elle se bouche les oreilles. */ coup() { if (this.large.actif) return; if (this.dedans && !this.libre) this.peurE = 1.6; const { a } = this; if (this.dedans && !a.treize.la && !a.sereins.some((s) => s.la) && !this.vitriers.some((v) => v.la) && !this.fond.couseuse.la) a.r.plusTard(2.4, () => { this.mots.sur('vide'); }); }
  gloire = 0;

  // ---------------------------------------------------------------- 6. laquelle
  /** Deux galeries. Deux torches. La même façon de se balancer. */
  carrefour() {
    const { a, E, leurre: F } = this, M = a.d.mine; this.sens = Math.random() < 0.5 ? 1 : -1; this.libre = true; const p = (s: number) => lieu(1362.4, s * 4.1); E.poser(p(this.sens), lieu(1346, 0)); F.poser(p(-this.sens), lieu(1346, 0)); F.aTorche = true; F.geste = 'rien'; E.peur = F.peur = 0.3; M.eboulis.d.poser(this.sens > 0 ? 1 : 0); M.eboulis.g.poser(this.sens > 0 ? 0 : 1); this.choix = 1; this.pasE = [0, 0]; this.minuteries = [2 + Math.random() * 2, 2.5 + Math.random() * 3];
  }
  pasE: [number, number] = [0, 0]; minuteries: [number, number] = [2, 3];
  carrefour_(dt: number, n: number) {
    const { a, E, leurre: F } = this, { r } = a, J = r.joueur, G = a.guide, T = a.treize; if (a.passe('ii_fourche', n > 1343.4)) { const pres = T.la; T.vider(); T.acharne = false; a.garder('fourche2'); this.zone(); this.carrefour(); G.but('Retrouve-la.'); r.son.couper(0.4); if (pres) for (const [k, g] of [[1.2, 1], [2.1, 0.8]]) r.plusTard(k, () => a.son(lieu(1341, 0, 1.4), 40, 'frappe', g)); r.plusTard(2.2, () => r.dire('Il y en a deux.', 3)); }
    if (a.fait('ii_fourche')) { a.coupe = null; if (T.la) T.vider(); } // ici, il n'y a qu'elles
    if (this.choix !== 1) return;
    // l'une et l'autre font la même chose, au même âge, pour les mêmes raisons
    for (const [i, X, s] of [[0, E, this.sens], [1, F, -this.sens]] as [0 | 1, Soeur, number][]) {
      if (!X.la) continue; const P = s > 0 ? DROITE : GAUCHE, D = X.p.distanceTo(J.p), o = J.p.clone().setY(J.p.y + 1.55), k = this.pasE[i]; const L = [1362.4, 1367, 1371.6, 1376, 1380.6]; X.regard = (this.minuteries[i] -= dt) % 2.6 > -0.9 ? o : null; if (this.minuteries[i] < -5 && X.arrivee) { this.minuteries[i] = 3 + Math.random() * 3; const g = (['salut', 'timide', 'timide', 'rien'] as Geste[])[Math.floor(Math.random() * 4)]; X.faire(g); r.plusTard(2.2, () => { if (X.geste === g) X.faire('rien'); }); }
      if (X.arrivee && k < 4) { X.face = Math.atan2(J.p.x - X.p.x, J.p.z - X.p.z); if (D < 4.6) { this.pasE[i]++; X.faire('rien'); X.face = null; X.aller(lieu(L[k + 1], lireProfil(P, L[k + 1])[0]), 1.5); } } if (X.arrivee && k === 4) { X.regard = null; X.face = Math.PI; if (D < 2.3) { if (i) this.happer(); else this.bonne(); return; } }
      if (i === 0 && n > 1378 && Math.sign(J.p.x) === s && D < 3) { this.bonne(); return; }
    }
    if (a.passe('ii_doute', n > 1352)) { a.son(F.tete(), 30, 'fredon', 0.5); a.son(E.tete(), 30, 'fredon', 0.5, 1.0); }
  }
  /** Ce n'était pas elle. */
  happer() { const { a, leurre: F, appat: A } = this, { r } = a; this.choix = 2; a.guide.taire(); a.tueur = 'appat'; this.feu2.on = false; r.dire('« Tu m’as reconnue. »', 2); a.son(F.tete(), 14, 'murmure', 1.2, 0.9); if (r.mortel(9)) { r.mourir(); return; } this.prises.saisieA(A, F, () => { r.blesser(9, 0, 0); a.pierre.ajouter(0.12); a.tueur = ''; this.choix = 1; a.faits.add('ii_leurre'); a.guide.but('Ce n’était pas elle. Rebrousse chemin.'); r.panne(7); r.plusTard(4.5, () => { if (this.choix === 1) { r.dire('« Reviens. »', 2.4); a.son(lieu(1388, -this.sens * 6, 1.4), 40, 'murmure', 1.6, 0.55); } }); r.plusTard(8, () => { if (this.choix === 1) a.son(lieu(1384, -this.sens * 8, 1.4), 60, 'rire', 0.8, 0.6); }); this.pasE[0] = 0; this.E.poser(lieu(1363.4, this.sens * 4.1), a.r.joueur.p); }); }
  bonne() { const { a, E, leurre: F } = this, { r } = a; this.choix = 3; F.vider(); E.face = Math.atan2(r.joueur.p.x - E.p.x, r.joueur.p.z - E.p.z); E.regard = r.joueur.p.clone().setY(r.joueur.p.y + 1.5); r.son.acte('frisson', 0.5); this.dire(a.fait('ii_leurre') ? '« C’est moi. Pour de vrai. »' : '« Tu m’as reconnue. »', 3, 0.7); if (!a.fait('ii_leurre')) r.plusTard(4, () => a.son(lieu(1366, -this.sens * 4), 60, 'fredon', 0.6, 0.72)); r.plusTard(3.4, () => { this.suite = [[1386, 0, 1.6], [1391, 0, 1.6], [1396, 0, 1.6], [1404.8, 0, 1.6]]; this.suite = this.suite.map(([n]) => [n, (n < 1395 ? lireProfil(this.sens > 0 ? DROITE : GAUCHE, n)[0] : lireProfil(DROITE, 1397)[0] * 0) - axe(n), 1.6]); this.i = 0; this.libre = false; this.ennui = 0; this.avancerElle(); a.guide.but('Suis-la.'); }); }

  // ---------------------------------------------------------------- 7. courir
  courir(n: number) {
    const { a } = this, { r } = a, J = r.joueur, T = a.treize, G = a.guide; if (a.passe('ii_fuite', n > 1399.6)) { a.garder('fuite2'); this.zone(); this.leurre.vider(); } if (a.fait('ii_fuite') && n < 1398.6) J.p.z = ZA - 1398.6;
    if (a.passe('ii_mur', n > 1403.4)) { const [x, w] = [axe(1400.4), 1.9]; r.panne(60); this.noirci = 1; a.chemins.depuis(J.p); a.trou = { p: lieu(1400.4, x - w + 0.1), n: V(1, 0, 0) }; T.points = []; T.surgir('mur', lieu(1400.4, x - w - 0.3), lieu(1400.4, x - 0.2), J.p); T.acharne = true; G.but('Cours. Suis sa torche.'); this.route('fuite', 1); r.plusTard(1.2, () => this.dire('« Par ici ! »', 2)); }
    if (a.passe('ii_saut', n > 1408)) G.demander({ touches: ['Maj', 'Maj'], texte: 'Le sol manque. Prends de la vitesse, puis bondis', progres: () => (this.a.n > 1417.6 ? 1 : 0), urgent: true });
    if (T.etat === 'chasse') { const m = avance(T.p.z), f = FAILLES2.find(([p, q]) => m > p - 0.4 && m < q + 0.5); if (f) { if (n > f[1]) T.p.z = ZA - (f[1] + 0.7); T.p.y = solActe(T.p.x, T.p.z); } if (T.p.distanceTo(J.p) > 13 && n < 1440) { const k = n - 8.5; if (!FAILLES2.some(([p, q]) => k > p - 0.5 && k < q + 0.5)) { T.p.copy(lieu(k, axe(k))); } } }
    if (a.passe('ii_jour', n > 1435)) { r.son.acte('frisson', 0.5); }
  }
  // ---------------------------------------------------------------- 8. la plage
  plage(dt: number, n: number) {
    const { a, E } = this, { r, d } = a, J = r.joueur, T = a.treize, G = a.guide; this.plageT += dt; if (n < 1453.4 && a.fait('ii_plage')) J.p.z = ZA - 1453.4;
    if (a.passe('ii_plage', n > 1454.4)) { r.panne(0); a.garder('plage2'); G.vider(); G.but('Rejoins-la.'); if (this.suite !== CHEMIN.plage) this.route('plage'); if (T.la) { T.poser(lieu(1450.6, 0), J.p); T.yeux(3); } r.son.couper(0.8); r.plusTard(1.2, () => { if (T.etat === 'pose') { a.son(T.p, 40, 'respire13', 1.2, 0.9); } }); r.plusTard(6, () => r.dire('Il reste au bord. Il n’aime pas le jour.', 4)); }
    if (T.etat === 'pose' && n > 1467) { const x = T.p.x - J.p.x, z = T.p.z - J.p.z, l = Math.hypot(x, z); if ((x * r.regard.x + z * r.regard.z) / l < 0.4 || n > 1478) T.vider(); }
    if (this.suite === CHEMIN.plage) { E.sautille = this.i < 2 || this.i === 3 ? 1 : 0; if (this.i === 2 && E.arrivee && a.passe('ii_rit')) a.son(E.tete(), 40, 'rire', 0.7, 1.05); if (this.i === 4 && E.arrivee) { this.libre = true; E.sautille = 0; E.face = Math.PI; E.regard = J.p.distanceTo(E.p) < 2.6 ? J.p.clone().setY(J.p.y + 1.5) : null; if (J.p.distanceTo(E.p) < 5.5 && this.causeT < 0 && !a.fait('ii_cause')) this.causeT = 0; } }
    // plus rien nulle part. Autant aller voir
    if (this.causeT >= 0 && !a.fait('ii_cause')) { const s0 = this.causeT, s = (this.causeT += dt), q = (k: number) => s0 < k && s >= k, O = OEIL; E.regard = s > 8.4 && s < 13.4 ? O : J.p.clone().setY(J.p.y + 1.5); if (s < 8) E.face = Math.atan2(J.p.x - E.p.x, J.p.z - E.p.z); if (q(0.4)) this.dire('« On va où, maintenant ? »', 2.8); if (q(4.2)) r.dire('— Je ne sais pas. Il ne reste rien.', 3.2); if (q(8.4)) { E.face = Math.PI; E.faire('montre', E.p.clone().add(V(0.4, 1.3, -6))); J.attirer(O, 3.4, 0.8); this.dire('« Et lui, là-bas ? »', 2.8, 0.5); } if (q(12.6)) { E.faire('rien'); r.dire('— C’est par lui que tout a commencé.', 3.4); } if (q(17)) this.dire('« Alors on va lui demander pourquoi. »', 3.4); if (q(20.6)) { a.faits.add('ii_cause'); E.face = null; const B = d.mine.barque.position; E.aller(lieu(avance(B.z) - 1.6, B.x - 1.5), 1.6); G.but('Suis-la.'); } }
    if (a.fait('ii_cause') && !a.fait('ii_barque') && E.arrivee && E.geste !== 'assise' && this.libre && this.plageT > 0) { const B = d.mine.barque; if (E.p.distanceTo(B.position) < 2.6) { a.faits.add('ii_barque'); this.asseoir(); G.but('Monte dans la barque.'); G.montrer('ii_b', d.repere.barque.clone().add(V(0, 0.4, 0)), 'La barque', { loin: 60 }); } } if (E.geste === 'assise') E.regard = J.p.clone().setY(J.p.y + 1.5);
  }
  /** Où ils vont, et pourquoi. */ causeT = -1;
  /** La houle, exactement celle qu'on voit. */ houle(x: number, z: number) { const t = this.a.d.temps_.value, a = lisse(1494 - z, 0, 60); return -5.35 + a * (0.22 * Math.sin(x * 0.11 + t * 0.7) + 0.18 * Math.sin(z * 0.16 + t * 0.9) + 0.1 * Math.sin((x + z) * 0.31 - t * 1.1)) + 0.05 * Math.sin(t * 0.55); }
  /** Une coque posée sur l'eau : elle s'enfonce de ce qu'il faut, et elle penche comme la vague. Sur le sable, elle est couchée. */
  flotter(x: number, z: number, cap: number) { const B = this.a.d.mine.barque, s = Math.sin(cap), c = Math.cos(cap), h = (av: number, co: number) => { const X = x - s * av + c * co, Z = z - c * av - s * co; return Math.max(this.houle(X, Z) + 0.0, solActe(X, Z) + 0.13); }, a = h(1.9, 0), b = h(-1.9, 0), d = h(0, 0.6), g = h(0, -0.6), y = (a + b + d + g) / 4, eau = this.houle(x, z) > solActe(x, z) + 0.13, t = this.a.r.temps(); B.position.set(x, y, z); B.rotation.set(Math.atan2(a - b, 3.8) + (eau ? 0.012 * Math.sin(t * 0.9) : 0), cap, Math.atan2(d - g, 1.2) * 0.7 + (eau ? 0.022 * Math.sin(t * 0.73) : 0), 'YXZ'); B.updateMatrixWorld(true); (this.a.d.mine.mer.uniforms.b.value as THREE.Vector4).set(x, z, cap, eau ? 1 : 0); }
  /** Assise à la proue. */
  asseoir() { const { E, a } = this, B = a.d.mine.barque; B.updateMatrixWorld(true); const p = B.localToWorld(V(0.02, 0, -1.42)); E.p.copy(p); E.haut = p.y - solActe(p.x, p.z) + 0.0; E.p.y = p.y; E.siege = 0.45; E.cap = E.face = B.rotation.y + 0.15; E.but = null; E.aTorche = false; E.faire('assise'); }
  partir() {
    const { a, E } = this, { r, d } = a, B = d.mine.barque, O = OEIL, c = r.cam, H = r.cine.heros; a.faits.add('ii_fin'); a.guide.vider(); r.changer('fin'); this.asseoir(); const b0 = B.position.clone(), r0 = B.rotation.clone(); let fin = false; E.regard = null;
    this.flotter(B.position.x, B.position.z, B.rotation.y); const loin = (s: number) => { const u = Math.max(0, s); const x = b0.x - 0.18 * u, z = b0.z - 0.9 * u - 0.03 * u * u; this.flotter(x, z, -0.12); B.updateMatrixWorld(true); }, elle = (dt: number) => { const p = B.localToWorld(V(0.02, 0, -1.42)); E.p.x = p.x; E.p.z = p.z; E.haut = p.y - solActe(p.x, p.z); E.p.y = p.y; E.face = B.rotation.y + 0.2; E.avancer(dt); }, lui = (s: number, dt: number) => { const p = B.localToWorld(V(0, -0.42, 0.78)), k = Math.sin(s * 1.5); H.groupe.visible = true; r.cine.arme.visible = false; H.groupe.position.copy(p); H.groupe.rotation.set(0, B.rotation.y + Math.PI, 0); jouerPoses(H, [[0, { ...DEBOUT, y: 0.72, bassin: [0.05], torse: [0.2 + 0.2 * k], tete: [-0.1 - 0.1 * k], hd: [-1.45, 0, -0.12], gd: [1.3], hg: [-1.45, 0, 0.12], gg: [1.3], ed: [-0.85 - 0.3 * k, 0, -0.1], cd: [-0.7 + 0.5 * k], eg: [-0.85 - 0.3 * k, 0, 0.1], cg: [-0.7 + 0.5 * k] }]], 0); a.habit.dt = dt; };
    const vue = (p: THREE.Vector3, m: THREE.Vector3, f: number) => { c.position.copy(p); c.lookAt(m); c.fov = f; c.updateProjectionMatrix(); }; const L: Plan[] = [
      { duree: 4.6, debut: () => { r.son.couper(0.4); H.groupe.visible = false; }, image: (k, _s, dt) => { elle(dt); E.regard = k < 0.5 ? O : c.position; vue(B.localToWorld(V(mel(-0.62, -0.5, k), mel(0.95, 0.98, k), mel(0.0, -0.1, k))), B.localToWorld(V(mel(-0.2, 0.0, lisse(k, 0.3, 0.7)), mel(0.55, 0.98, lisse(k, 0.3, 0.7)), -1.4)), mel(42, 34, k)); r.joueur.arme.eclairer(B.localToWorld(V(-0.45, 1.25, -0.5)), 1.5, '#ffd9b8'); } },
      { duree: 5.2, debut: () => r.joueur.arme.eclairer(null), image: (k, s, dt) => { loin(8 + s * 0.7); elle(dt); lui(s, dt); E.regard = null; vue(B.localToWorld(V(mel(2.6, 2.3, k), mel(1.0, 1.15, k), mel(-3.0, -2.6, k))), B.localToWorld(V(0, 0.8, -0.5)), 38); if (Math.floor(s / 1.9) !== Math.floor((s - dt) / 1.9)) r.son.acte('verse', 0.35, 0.8); } },
      { duree: 12, image: (k, s, dt) => { const u = 8.6 + s; loin(u); elle(dt); lui(u + 1.5, dt); vue(V(b0.x + 1.9, mel(-3.4, -1.8, doux(k)), b0.z + 7.5), V(B.position.x, B.position.y + mel(0.7, 9, doux(k)), B.position.z), mel(38, 62, doux(k))); if (Math.floor(s / 2.6) !== Math.floor((s - dt) / 2.6)) r.son.acte('verse', 0.2, 0.7); if (s > 3 && a.passe('ii_f2')) { a.r.dire('« Tu crois qu’il nous attend ? »', 3.6); r.son.acte('murmure', 0.6); } if (s > 7.4 && a.passe('ii_f3')) r.son.acte('fredon', 0.7); r.paupieres(1 - lisse(k, 0.9, 1)); } },
      { duree: 5.5, debut: () => { r.paupieres(0); r.titre('Arc II', 'Low Ruins Remastered', 5); }, image: () => r.paupieres(0) },
    ]; r.cine.jouer(L, () => { if (fin) return; fin = true; B.position.copy(b0); B.rotation.copy(r0); H.groupe.visible = false; this.large.commencer(true); }); r.changer('cine');
  }
  /** Où elle est la vraie, pour les essais. */ get vraie() { return this.sens; }
}
void RIVE;
/** Celui du ciel, vu de la plage. */ const OEIL = new THREE.Vector3(-12, 205, ZA - 1900);
/** Là où se tiennent les draps : [mètre, x]. */ const PLACES = [[826.7, -3.5], [828.2, 5.2], [818.0, -2.9], [813.8, 5.2], [831.2, 3.4], [813.0, -2.2], [824.8, 1.6], [830.6, -2.8]] as const;
