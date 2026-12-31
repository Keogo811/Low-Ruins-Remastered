// L'arc III : le large. Une barque, une petite sœur à la proue, et une mer qui n'a pas de bord. La mer elle-même est dans acte/ocean.ts.
import * as THREE from 'three';
import type { Arc1, Reprise } from './arc1';
import type { Arc2 } from './arc2';
import type { Plan } from './cine';
import type { Airs } from './musique';
import { DEBOUT, jouerPoses } from './acte/allures';
import { houle, LARGE, MER, Ocean, surMer, TERRE, type Mirage, type Paume } from './acte/ocean';
import { niveauMer, ZA } from './acte/plan';
import type { Geste } from './acte/soeur';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, mel = THREE.MathUtils.lerp, borne = THREE.MathUtils.clamp, doux = (k: number) => THREE.MathUtils.smootherstep(k, 0, 1), tour = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Mètres par seconde : à la rame, puis en forçant (Maj). */ const RAME = 4.6, FORCE = 6.8;
/** La houle, l'air et la couleur, le long de la route : [mètre, houle, densité, brume, ciel de sang]. */
const AIRS: [number, number, number, string, number][] = [[0, 0.24, 0.0036, '#4a1210', 0.72], [180, 0.2, 0.0034, '#45100f', 0.78], [540, 0.12, 0.004, '#3c0e0e', 0.85], [600, 0.012, 0.0046, '#2e0a0b', 0.9], [690, 0.012, 0.0046, '#2e0a0b', 0.9], [745, 0.8, 0.0038, '#4c100d', 1], [990, 1.05, 0.0042, '#460e0c', 1], [1130, 0.5, 0.0062, '#360b0b', 1], [1230, 0.95, 0.0056, '#3e0c0b', 1], [1300, 0.3, 0.0115, '#241011', 0.9], [1520, 0.2, 0.0095, '#241213', 0.9]];
const DEPART3: Partial<Record<Reprise, number>> = { large3: 6, mirages3: 200, silence3: 572, lames3: 706, mains3: 1004, stone3: 1244 };
interface Chute { t: number; genre: 1 | 2 | 3; rate: boolean }

export class Arc3 {
  readonly o: Ocean; /** La barque : où elle est, son cap, sa vitesse. */ readonly b = { x: 0, y: 0, z: ZA - LARGE - 6, a: 0, v: 0, w: 0, tang: 0, roul: 0, ph: 0, rame: 0, sens: 1 }; private derive = V(); private assise = V(); private sortie = 0; /** Ce qu'il lui reste pour forcer. */ souffle = 1; private sort = false;
  menace = 0; /** Il tient le bord. */ tient = false; private lame = { z: 0, h: 0, but: 0, on: false, genre: 1 as 1 | 2 | 3 }; private plonge: Chute | null = null; private silT = -1; private bruit = 0; private volT = -1; private mainsT = -1; private ombreT = -1; private ombreV = 0; private stoneT = -1; private stoneK = 0; private rumeur = 9; private vitesseG = 0; private prochain = 12; private dit = 0; private avale = false; private hublot = 0; private froid = 0; private vu0 = false; private fini = false; private air = new THREE.Color(); private densite = 0.004; private tmpC = new THREE.Color(); private eclair = 0; private ancre = 0;
  constructor(readonly m: Arc2) { this.o = new Ocean(m.a.d); }
  get a(): Arc1 { return this.m.a; }
  get s() { return ZA - LARGE - this.b.z; }
  get actif() { return this.a.n > 1990; }
  airs(): Airs { return {}; }
  /** Sa torche est un feu, là aussi. */ get chaleur() { const E = this.a.elle; return E.la && E.aTorche ? 2.9 : 99; }
  private dire(m: string, d = 3, apres = 0) { this.m.dire(m, d, apres, true); }

  // ---------------------------------------------------------------- début, reprises
  commencer(suite = false) {
    const { a } = this, S = a.sac, { r } = a; if (!suite) a.sac = { ...S, balles: 10, poche: 14, stg: 0, pansements: 2, pile: 0.95, aLampe: true, arme: 'c96', miroir: true, pouvoir: true, cle: false, manivelle: false }; else { S.pansements = Math.max(2, S.pansements); S.pile = Math.max(0.7, S.pile); S.poche = Math.max(10, S.poche); }
    a.faits = new Set(['ii', 'iii', 'c96', 'stg', 'pare', 'elan1', 'vu13', 'lampe', 'pouvoir', 'bougie1', 'passe13', 'soigne', 'plaie1', 'ii_main', 'ii_pans']); a.pierre.vider(); a.armer(); a.garder('large3'); a.reprendre(); r.couperLampe();
    const c = r.cam, B = this.o.barque, vue = (p: THREE.Vector3, m: THREE.Vector3, f: number) => { c.position.copy(p); c.lookAt(m); c.fov = f; c.updateProjectionMatrix(); }, seul = (s: number, dt: number) => { this.b.z = ZA - LARGE - 6 - s * 1.5; this.b.rame = 1; this.b.ph += dt * 0.5; this.tenir(dt); this.elle(dt); }; let q = 0;
    r.changer('cine'); r.cine.jouer([
      { duree: 9, debut: () => { r.paupieres(0); r.son.acte('baleine', 0.35, 0.8, 1); a.elle.regard = null; }, image: (k, s, dt) => { r.paupieres(lisse(s, 0.6, 3)); seul(s, dt); vue(B.position.clone().add(V(mel(5, 2, k), mel(70, 34, doux(k)), mel(128, 70, doux(k)))), B.position.clone().add(V(0, mel(18, 10, k), -110)), 56); } },
      { duree: 6, image: (k, s, dt) => { seul(9 + s, dt); vue(B.localToWorld(V(mel(-3.8, -3.2, k), mel(0.5, 0.62, k), mel(-2.6, -2.2, k))), B.localToWorld(V(0.1, 1.0, -0.5)), 40); if (s > 2.6 && !q) { q = 1; this.dire('« C’est grand. »', 2.6); } } },
    ] as Plan[], () => { r.paupieres(1); r.changer('jeu'); r.titre('Arc III', 'Le large', 5); a.guide.but('Suis son doigt.'); a.guide.demander({ touches: ['Z'], texte: 'Rame', progres: () => borne((this.s - 16) / 14, 0, 1) }, { touches: ['Q', 'D'], texte: 'Tourne la barque', progres: () => (Math.abs(this.b.w) > 0.16 ? 1 : 0) }, { touches: ['Maj'], texte: 'Force sur les rames. Tu t’essouffles', progres: () => (this.b.v > 5.4 ? 1 : 0) }); });
  }
  /** On quitte la mer : tout ce qu'elle a changé se remet. */
  quitter() { const { r } = this.a; if (!this.sort && !this.o.groupe.visible) return; this.sort = false; this.o.groupe.visible = false; r.joueur.abord = null; r.joueur.range = false; MER.sous.value = 0; MER.e.value = 0; r.scene.background = null; r.ciel.groupe.visible = true; r.ciel.saigner(0); this.a.elle.haut = 0; this.a.elle.socle = null; this.m.feu.i = 13; for (const f of ['f_large', 'f_houle', 'f_dessous', 'f_vide']) r.son.fond(f, 0); }
  reprendre(k: Reprise) {
    const { a, b, o } = this, { r } = a, J = r.joueur, E = a.elle, s = DEPART3[k] ?? 6; this.sort = true; o.groupe.visible = true; for (const [q, ...l] of [[650, 'iii_passe', 'iii_tiens'], [1000, 'iii_l1', 'iii_vol', 'iii_lames'], [1240, 'iii_l3', 'iii_ombre', 'iii_mains']] as [number, ...string[]][]) if (s > q) for (const x of l) a.faits.add(x); Object.assign(b, { x: 0, z: ZA - LARGE - s, a: 0, v: 0, w: 0, tang: 0, roul: 0, rame: 0 }); this.derive.set(0, 0, 0); this.sortie = 0; this.souffle = 1; this.lame.h = this.lame.but = 0; this.lame.on = false; this.plonge = null; this.silT = this.volT = this.mainsT = this.ombreT = this.stoneT = -1; this.bruit = this.ombreV = this.stoneK = this.eclair = 0; this.avale = this.fini = this.tient = false; this.menace = 0; this.noyade = this.parStone = false; this.hublot = 0; this.prochain = 14;
    for (const p of o.paumes) { p.but = p.k = 0; p.g.visible = false; } for (const m of o.mirages) { m.k = s > avanceDe(m) ? 0 : 1; m.vu = false; o.serrer(m, 0); } o.chose.scale.setScalar(1); o.chose.visible = o.guetteur.visible = o.fond.visible = false; o.paquebot.visible = false; for (const w of o.baleines) w.g.visible = false; o.vitre.z = 0; o.gerbe.visible = false; o.barque.visible = true; MER.sous.value = MER.e.value = 0; r.scene.background = null; r.ciel.groupe.visible = true; a.sac.pansements = Math.max(1, a.sac.pansements); a.sac.poche = Math.max(6, a.sac.poche);
    const [h, d, c] = this.temps_(s); MER.a.value = h; this.densite = d; this.air.copy(c); b.y = houle(b.x, b.z); E.vider(); this.tenir(1); E.poser(this.place(), J.p); E.aTorche = true; E.siege = 0.45; E.cap = E.face = b.a + Math.PI; E.faire('assise'); this.elle(0.02); J.p.copy(this.assise); J.lacet = 0; J.range = true; J.abord = this.assise;
  }
  annoncer(k: Reprise) { const G = this.a.guide; G.but(k === 'silence3' ? 'Avance doucement.' : k === 'stone3' ? 'Rejoins les lumières.' : 'Suis son doigt.'); }
  private place() { return this.o.barque.localToWorld(V(0.02, 0, -1.42)); }
  private temps_(s: number): [number, number, THREE.Color, number] { let i = 0; while (i < AIRS.length - 2 && s > AIRS[i + 1][0]) i++; const p = AIRS[i], q = AIRS[i + 1], k = lisse(s, p[0], q[0]); return [mel(p[1], q[1], k), mel(p[2], q[2], k), this.tmpC.set(p[3]).lerp(new THREE.Color(q[3]), k), mel(p[4], q[4], k)]; }

  // ---------------------------------------------------------------- la barque
  /** Elle monte, elle penche, elle retombe ; les rames, les mains, et là où l'on est assis. */
  private tenir(dt: number) {
    const { b, o } = this, g = o.barque, t = MER.t.value, f = V(-Math.sin(b.a), 0, -Math.cos(b.a)), c = V(-f.z, 0, f.x), h = (d: THREE.Vector3, l: number) => houle(b.x + d.x * l, b.z + d.z * l), P = this.plonge, bas = P ? 8.5 * lisse(P.t, 0, 0.55) * (1 - lisse(P.t, this.fin(P) - 0.7, this.fin(P))) : 0; const y = houle(b.x, b.z) - bas, k = Math.min(1, dt * 6);
    b.y += (y - 0.02 - b.y) * (dt > 0.5 ? 1 : Math.min(1, dt * (P ? 9 : 8))); const agite = P ? 0.25 * Math.sin(P.t * 3.1) : 0; b.tang += (Math.atan2(h(f, 2.2) - h(f, -2.2), 4.4) * (P ? 0.3 : 1.05) + 0.012 * Math.sin(t * 1.7) + agite * 0.7 - b.tang) * k; b.roul += (Math.atan2(h(c, 1.4) - h(c, -1.4), 2.8) * 1.1 + 0.02 * Math.sin(t * 1.25 + 1) - b.w * 0.09 + agite - 0.05 * this.poidsMains() - b.roul) * k;
    g.position.set(b.x, b.y, b.z); g.rotation.set(b.tang + 0.12 * lisse(this.stoneK, 0, 1), b.a, b.roul, 'YXZ'); g.updateMatrixWorld(true); niveauMer.y = b.y; this.assise.copy(g.localToWorld(V(0, 0.32, 0.66))).add(V(0, -0.8, 0));
    const u = b.ph * 6.283, tire = Math.max(0, Math.sin(u)) * b.rame, voir = this.a.r.joueur.range || !this.a.r.jouable(); o.rames.forEach((q, i) => { const s = i ? 1 : -1, act = b.rame * (b.w * s > 0.2 ? 0.3 : 1); q.g.rotation.set(0, s * Math.cos(u) * 0.46 * act * b.sens + (this.tient ? s * 0.5 : 0), -s * (0.17 + 0.13 * (tire > 0 ? Math.min(1, tire * 3) : -0.95 * b.rame) - (voir ? 0 : 0.3)), 'YXZ'); q.g.updateMatrixWorld(true); const m = g.worldToLocal(q.g.localToWorld(V(-s * 0.4, 0, 0))); q.main.visible = voir && this.a.r.jouable(); q.main.quaternion.setFromRotationMatrix(M4_.makeBasis(V(0, s, 0), V(-s, 0, 0), V(0, 0, 1))).premultiply(Q.setFromEuler(E_.set(0.42, s * 0.22, 0, 'YXZ'))); q.main.position.copy(m).sub(V(0.031 * s, -0.03, -0.03).applyQuaternion(q.main.quaternion)); });
  }
  private poidsMains() { let q = 0; for (const p of this.o.paumes) q += p.but && p.k > 0.6 ? p.cap : 0; return q; }
  private fin(P: Chute) { return P.genre === 1 ? 4.4 : P.genre === 2 ? 5.4 : 6.2; }
  private ramer(dt: number) {
    const { a, b } = this, { r } = a, J = r.joueur, T = J.touches, k = (...c: string[]) => (c.some((x) => T.has(x)) ? 1 : 0), soin = a.soigne; this.sortie -= dt; if (J.vise || J.miroir) this.sortie = Math.max(this.sortie, 0.8); const arme = this.sortie > 0 || soin; if (arme && J.range && !soin) { J.range = false; J.arme.jouer('sortie'); } if (!arme && !J.range) J.range = true; if (soin) J.range = true;
    this.tient = !!k('Space') && !arme; const av = arme || this.tient ? 0 : k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown') * 0.6, to = arme || this.tient ? 0 : k('KeyA', 'ArrowLeft') - k('KeyD', 'ArrowRight'), forcer = !!k('ShiftLeft', 'ShiftRight') && av > 0 && this.souffle > 0.02; this.souffle = borne(this.souffle + dt * (forcer ? -0.16 : 0.09), 0, 1); const act = Math.min(1, Math.abs(av) + Math.abs(to) * 0.8), ph = b.ph;
    b.rame += (act - b.rame) * Math.min(1, dt * 5); b.sens = av < 0 ? -1 : 1; b.ph += dt * act * (forcer ? 0.72 : 0.5); if (act && Math.floor(b.ph) !== Math.floor(ph)) { r.son.acte('rame', forcer ? 0.62 : 0.42, forcer ? 1.12 : 1, 0.04); for (const c of [-1, 1]) a.jet(this.o.barque.localToWorld(V(c * 2.9, 0, 0)), 7, '#5a0f0c', { taille: 0.03, vitesse: 1.5, poids: 7, vie: 0.7 }); if (forcer && Math.random() < 0.3) r.son.acte('halete13', 0.18, 1.3); }
    const pris = this.o.paumes.filter((p) => p.but && p.k > 0.6).length, vit = av * (forcer ? FORCE : RAME) * (1 - 0.09 * pris) * (1 - 0.5 * lisse(this.stoneK, 0.3, 0.8)) * (this.plonge ? 0 : 1) * (0.84 + 0.32 * Math.max(0, Math.sin(b.ph * 6.283)) * b.rame); b.v += (vit - b.v) * Math.min(1, dt * (av ? 1.1 : 0.34)); b.w += (to * (0.5 + 0.12 * Math.min(1, Math.abs(b.v) / 3)) - b.w) * Math.min(1, dt * 2.2);
    const da = b.w * dt; b.a += da; J.lacet += da; this.derive.multiplyScalar(Math.exp(-dt * 0.9)); b.x += (-Math.sin(b.a) * b.v + this.derive.x) * dt; b.z += (-Math.cos(b.a) * b.v + this.derive.z) * dt;
    // il n'y a pas de bord : seulement un courant qui ramène
    if (Math.abs(b.x) > 78) { this.derive.x -= Math.sign(b.x) * dt * (4 + (Math.abs(b.x) - 78) * 0.5); if (a.passe('iii_loin')) r.dire('Il n’y a rien, par là. Il n’y a rien nulle part.', 3.6); } if (this.s < 2) b.z = ZA - LARGE - 2;
    this.tenir(dt); if (this.suivi) { if (J.appel && J.appel === this.suivi.q) this.o.barque.localToWorld(J.appel.p.copy(this.suivi.p)); else this.suivi = null; }
  }
  /** Le clic : un coup de rame sur ce qui s'accroche ; sinon, il sort son arme. Vrai si le coup est pris. */
  cliquer() {
    const { a } = this, { r } = a, J = r.joueur; if (!this.actif || !J.abord) return false; if (!r.jouable() || a.soigne || this.plonge) return true; if (!J.range) { this.sortie = Math.max(this.sortie, 2.4); return false; }
    const face = (p: THREE.Vector3) => { const x = p.x - r.cam.position.x, z = p.z - r.cam.position.z, d = Math.hypot(x, z) || 1; return (x * r.regard.x + z * r.regard.z) / d; }; if (this.froid > 0) return true;
    if (this.stoneT >= 0 && this.stoneK > 0.2 && r.regard.dot(this.arriere()) > 0.35) { this.frapper(); this.stoneK = Math.max(0, this.stoneK - 0.36); a.son(a.treize.p.clone().setY(this.b.y + 0.8), 20, 'brise', 1.1, 0.8); a.son(a.treize.p, 20, 'masque', 0.8); a.gore.eclater(this.o.barque.localToWorld(V(0, 1.1, 2.3)), V(0, 1, 0), 22, '#6d685e', 0.03); return true; }
    const l = this.o.paumes.filter((p) => p.but && p.k > 0.35).map((p) => [face(p.g.getWorldPosition(V())), p] as const).filter(([d]) => d > 0.25).sort((x, y) => y[0] - x[0]); if (l.length) { this.frapper(); this.lacher(l[0][1]); return true; }
    if (this.ombreT >= 0 && this.ombreV > 0 && r.regard.dot(this.arriere()) > 0.5) { this.frapper(); this.blesserOmbre(2, this.o.barque.localToWorld(V(0, 1, 2.3))); return true; }
    this.sortie = 3; return true;
  }
  private arriere() { return V(Math.sin(this.b.a), 0, Math.cos(this.b.a)); }
  private frapper() { const { r } = this.a; this.froid = 0.42; this.b.v *= 0.7; r.joueur.secousse = 0.45; r.son.acte('elan', 0.5, 1.3); r.son.acte('sourd', 0.9); }
  private lacher(p: Paume) { const { a } = this, q = p.g.getWorldPosition(V()); p.but = 0; p.t = 0; a.son(q, 14, 'craque', 1.1, 1 + Math.random() * 0.3); a.son(q, 14, 'chair', 0.8); a.jet(q, 18, '#4a0a0a', { taille: 0.03, vitesse: 2.4, poids: 7 }); }
  /** Une balle : ce qu'elle touche, ici. */
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) {
    if (!this.actif) return false; const pres = (p: THREE.Vector3, R: number) => { const v = p.clone().sub(o), l = v.dot(d); return l > 0 && l < max && v.lengthSq() - l * l < R * R; }; this.bruit += 2;
    if (this.ombreT >= 0 && this.ombreV > 0) { const p = this.a.sereins[0].tete(); if (pres(p, 0.42)) { this.blesserOmbre(1.4, p); return true; } } if (this.stoneT >= 0 && this.stoneK > 0.2) { const p = this.o.barque.localToWorld(V(0, 1.15, 2.5)); if (pres(p, 0.55)) { this.stoneK = Math.max(0, this.stoneK - 0.17); this.a.son(p, 20, 'masque', 1); this.a.gore.eclater(p, V(0, 1, 0), 18, '#6d685e', 0.03); return true; } }
    for (const p of this.o.paumes) if (p.but && p.k > 0.4 && pres(p.g.getWorldPosition(V()), 0.2)) { this.lacher(p); return true; } return false;
  }
  /** F : le même geste que la rame, avec la lame. */ lamer() { if (!this.a.r.joueur.range) { const J = this.a.r.joueur; J.range = true; const x = this.cliquer(); J.range = false; if (this.sortie > 2.9) this.sortie = 2; return x && this.froid > 0.4; } return this.cliquer() && this.froid > 0.4; }

  // ---------------------------------------------------------------- à chaque image
  scenario(dt: number, t: number) {
    const { a, b } = this, { r } = a, J = r.joueur, s0 = this.s; this.froid -= dt; this.ramer(dt); const s = this.s; J.p.copy(this.assise); if (s0 < 90 && s >= 90 && a.passe('iii_vide')) { r.son.acte('baleine', 0.5, 0.85, 1); r.plusTard(5, () => this.dire('« Regarde. Ça penche. C’est le bord du monde. »', 4)); }
    this.croiser(dt, s); this.silence(dt, s); this.vagues(dt, s); this.voler(dt, s); this.saisir(dt, s); this.derriere(dt, s); this.monter(dt, s); this.approche(dt, s);
    // sa voix, sa flamme : le seul endroit où regarder
    const E = a.elle, v = E.tete().sub(r.cam.position).normalize(), reg = V(0, 0, -1).applyQuaternion(r.cam.quaternion); this.ancre += ((E.la && E.aTorche && v.dot(reg) > 0.93 ? 1 : 0) - this.ancre) * Math.min(1, dt * 1.5); if (this.ancre > 0.4) r.peur.niveau = Math.max(0, r.peur.niveau - dt * 0.14 * this.ancre);
    void t; void b;
  }
  image(dt: number, _t: number) {
    const { a, o, b } = this, { r } = a, E = a.elle, c = r.cam.position; if (!this.sort) return; const s = this.s, [h, d, col, sang] = this.temps_(s), k = Math.min(1, dt * 0.7); this.air.lerp(col, k); this.densite += (d - this.densite) * k; MER.a.value += (h * (this.silT >= 0 ? 0.3 : 1) - MER.a.value) * Math.min(1, dt * 0.25); this.eclair = Math.max(this.plonge && this.plonge.t > 0.6 ? 0.13 : 0, this.eclair - dt * (this.plonge ? 0.75 : 1.7));
    if (!r.jouable() && !r.cine.enCours) { /* mort ou pause : la mer continue */ } if (r.jouable()) this.elle(dt); const F = this.m.feu; F.i = 6.5; F.on = E.la && E.aTorche && E.groupe.visible; if (F.on) F.p.copy(E.feu).add(V(0, 0.06, 0)); else F.p.y = -99; this.m.feu2.on = false;
    const P = this.plonge, sous = (!!P || this.noyade) && c.y < houle(c.x, c.z) - 0.05, f = r.scene.fog as THREE.FogExp2, e = this.eclair; MER.sous.value = sous ? 1 : 0; MER.e.value = e;
    if (sous) { this.tmpC.set('#170203').lerp(new THREE.Color('#8a1a14'), Math.min(1, e * 0.8)); f.color.copy(this.tmpC); f.density = mel(0.021, 0.0085, Math.min(1, e * 1.4)); r.scene.background = f.color; r.ciel.groupe.visible = false; r.soleil.intensity = 0.7 + 3.2 * e; r.hemi.intensity = 0.35 + 0.5 * e; r.hemi.color.set('#b0463a'); r.hemi.groundColor.set('#1a0505'); r.soleil.color.set('#ff9a80'); }
    else { if (r.scene.background) r.scene.background = null; r.ciel.groupe.visible = true; f.color.copy(this.air); if (e > 0) f.color.lerp(new THREE.Color('#b8564a'), e * 0.5); f.density = this.densite; r.ciel.teinter(this.air, true); r.ciel.saigner(sang); r.hemi.color.set('#c26a5e'); r.hemi.groundColor.set('#5a1410'); r.hemi.intensity = 0.62 + 1.2 * e; r.soleil.color.set('#ffcdb6'); r.soleil.intensity = 2.3 + 3 * e; }
    MER.fc.value.copy(f.color); MER.fd.value = f.density; r.part.brume(f.color, f.density); o.fond.visible = !!P; if (this.sousAvant !== sous) { this.sousAvant = sous; if (sous) r.son.couper(0.05); } const S = r.son; S.fond('f_large', sous ? 0 : this.silT >= 0 && this.silT < 60 ? 0.05 : 0.5 * (1 - lisse(MER.a.value, 0.3, 0.9)) + 0.1, 0.8); S.fond('f_houle', sous ? 0 : 0.75 * lisse(MER.a.value, 0.25, 0.9), 0.8); S.fond('f_dessous', sous ? 0.95 : 0, 0.25); S.fond('f_vide', sous ? 0.3 : 0.16 + 0.34 * this.menace, 2);
    o.avancer(dt, c, b, F.on ? F.p : null, 1); if (r.jouable()) this.suivreMains(dt);
  }
  private sousAvant = false; private noyade = false; private parStone = false;
  /** Mourir ici : on descend. Sa flamme, là-haut, penchée au bord ; et quelque chose passe entre elle et nous. */
  noyer(fin: () => void) {
    const { a, b, o } = this, { r } = a, c = r.cam, T = a.treize, E = a.elle, S = this.parStone, C = o.chose, i = [0, 0, 0]; this.plonge = null; this.noyade = true; for (const p of o.paumes) p.g.visible = false; if (!S) T.vider(); const x = b.x + 1.9, z = b.z + 0.6;
    r.cine.jouer([{ duree: 6.4, debut: () => { r.joueur.arme.groupe.visible = false; r.son.couper(0.05); r.son.acte('plonge', 1.4); r.paupieres(1); if (S) { T.poser(V(x, -1, z - 1), V(x, 0, z)); T.yeux(4); } }, image: (k, s, dt) => {
      this.tenir(dt); E.p.y = this.place().y; this.geste('assise'); E.regard = c.position; E.avancer(dt); const y = -0.9 - 12 * lisse(s, 0, 6.8) - s * 0.5; c.position.set(x + 0.2 * Math.sin(s * 0.7), y, z); c.up.set(Math.sin(s * 0.25) * 0.5, 1, 0).normalize(); c.lookAt(b.x, b.y + 0.3, b.z - 1); c.up.set(0, 1, 0); c.fov = mel(74, 52, doux(k)); c.updateProjectionMatrix(); this.eclair = Math.max(this.eclair, 0.42);
      if (S) { const d = 1.0 + 0.5 * k; T.p.set(x + (b.x - x) * 0.12 * d, y - 0.55 + d * 0.25, z + (b.z - 1 - z) * 0.5 * d); T.cap = Math.atan2(x - T.p.x, z - T.p.z); jouerPoses(T.s, [[0, { ...DEBOUT, tete: [0.5], ed: [-1.45, 0, -0.12], eg: [-1.4, 0, 0.12], cd: [-0.15], cg: [-0.15] }]], 0); T.habit.dt = dt; T.rafraichir(); if (s > 1.4 && !i[0]) { i[0] = 1; r.son.acte('respire13', 1.1, 0.5); } }
      else if (s > 2.4) { C.visible = true; const q = (s - 2.4) / 4; C.position.set(x + mel(46, -60, q), y + 13, z - 16); C.lookAt(C.position.clone().add(V(-10, -4, 1.5))); o.pupille.color.setRGB(1.5, 1, 0.5); if (!i[1]) { i[1] = 1; r.son.acte('abysse', 1.3, 0.7); } }
      if (s > 3 && !i[2]) { i[2] = 1; r.son.acte('coeur', 0.9, 0.7); } r.paupieres(1 - lisse(s, 4.9, 6.1)); } }] as Plan[], () => { this.noyade = false; C.visible = false; T.vider(); fin(); });
  }
  /** Dans l'éclat : ni elle, ni sa flamme. */
  refleter(oui: boolean) { const { a } = this, E = a.elle; if (oui) { this.vu0 = E.groupe.visible; E.groupe.visible = false; a.d.taire(this.m.feu, true); } else { E.groupe.visible = this.vu0; a.d.taire(this.m.feu, false); } }
  // ---------------------------------------------------------------- elle
  private geste(g: Geste, p?: THREE.Vector3) { const E = this.a.elle; if (E.geste !== g) E.faire(g, p); else if (p) E.cible.copy(p); }
  private elle(dt: number) {
    const { a, b } = this, E = a.elle, { r } = a, J = r.joueur; if (!E.la) return; const p = this.place(); E.socle = this.o.barque.localToWorld((E.socle ?? V()).set(0.1, 0.5, -1.95)); E.p.x = p.x; E.p.z = p.z; E.p.y = p.y; E.haut = p.y - niveauMer.y; this.m.parole -= dt; const avant = b.a + Math.PI; E.peur = this.plonge || this.stoneK > 0.5 ? 0.6 : 0;
    if (this.plonge) { this.geste('assise'); E.face = b.a; E.regard = r.cam.position; } // sous l'eau, sa flamme ne s'éteint pas
    else if (this.lame.on) { this.geste('blottie'); E.face = avant; E.regard = null; } else if (this.silT >= 0 && this.silT < 40) { this.geste(this.silT < 4 ? 'chut' : 'assise'); E.face = b.a; E.regard = this.silT < 6 ? r.cam.position : p.clone().add(V(1.6, -4, 0.5)); }
    else if (this.volT > 2 && this.volT < 13) { this.geste('oreilles'); E.face = avant; E.regard = V(this.o.chose.position.x, 40, this.o.chose.position.z); } else if (this.ombreT > 3 || this.stoneT > 0.5) { this.geste('assise'); E.face = b.a; E.regard = this.o.barque.localToWorld(V(0, 1, 2.6)); }
    else { // elle montre la route dès qu'on la perd
      const but = this.route(), w = Math.abs(tour(Math.atan2(-(but.x - b.x), -(but.z - b.z)) - b.a)); this.vitesseG += ((w > 0.34 ? 1 : 0) - this.vitesseG) * Math.min(1, dt * 1.4); if (this.vitesseG > 0.55) { this.geste('montre', but.clone().setY(b.y + 1.4)); E.face = Math.atan2(but.x - p.x, but.z - p.z); E.regard = but; } else if (this.vitesseG < 0.3) { this.geste('assise'); this.dit -= dt; if (this.dit < 0) this.dit = 7 + Math.random() * 9; const reg = this.dit < 3.2; E.face = reg ? b.a + 0.5 : avant; E.regard = reg ? J.p.clone().setY(J.p.y + 1.5) : null; } }
    E.avancer(dt); E.p.y = p.y;
  }
  /** Là où il faut aller : la passe suivante. */
  private route(): THREE.Vector3 { const s = this.s, l: [number, number][] = [[200, 4], [268, 12], [330, 4], [385, -16], [440, -22], [505, -62], [560, -30], [640, 0], [1440, 0], [1476, 3.4]]; for (const [q, x] of l) if (q > s + 9) return surMer(q > s + 90 ? s + 90 : q, x); return surMer(1481, 3.6); }

  // ---------------------------------------------------------------- 1. les mirages
  private croiser(dt: number, s: number) {
    const { a, b, o } = this, { r } = a, G = a.guide; if (a.passe('iii_mirages', s > 192)) { a.garder('mirages3'); r.son.acte('rire', 0.12, 0.7, 1); r.plusTard(2, () => { if (this.s < 300) this.dire('« Y a de la lumière. Faut pas y aller. »', 3.6); }); }
    let pire = 0; for (const m of o.mirages) {
      if (m.k <= 0) continue; const x = m.p.x - b.x, z = m.p.z - b.z, D = Math.hypot(x, z), i = o.mirages.indexOf(m); if (D < 95 && !m.vu) { m.vu = true; r.joueur.attirer(m.p.clone().setY(4), 2.6, 0.7, false); a.son(m.p.clone().setY(2), 130, i === 1 ? 'murmure' : 'fredon', 1.4, i === 1 ? 0.8 : 0.72); }
      // elle tire à elle, doucement : c'est comme ça qu'elle mange
      if (D < 80 && m.ferme < 0.05) { const f = (i === 2 ? 1.5 : 1.0) * (1 - D / 80); this.derive.x += (x / D) * f * dt; this.derive.z += (z / D) * f * dt; if (i === 1) for (const g of m.g.children) if (g.name === 'gens') g.rotation.y = Math.atan2(b.x - (m.p.x + g.position.x), b.z - (m.p.z + g.position.z)); }
      const L = m.r * (i === 2 ? 1.18 : 1.3); if (D < L + 22) pire = Math.max(pire, 1 - (D - L) / 22); if (D < L + 9 && m.ferme === 0) { m.ferme = 0.001; for (let q = 0; q < 4; q++) r.plusTard(q * 0.3, () => { m.k = Math.max(0.12, m.k - 0.24); }); r.son.couper(0.05); r.son.acte('coeur', 1, 1); r.peur.choc(0.4); G.but('Éloigne-toi. Force.'); this.dire('« Rame. Rame ! »', 2.2, 0.4); }
      if (m.ferme > 0) { m.ferme = Math.min(1, m.ferme + dt * (D < L ? 0.42 : 0.2)); o.serrer(m, m.ferme); m.main.position.y = -4.6 * (m.r / 13) + m.ferme * m.r * 0.34; if (Math.random() < dt * 3) a.son(m.p, 90, 'coque', 0.9, 0.5); if (D < L * 0.98 && m.ferme > 0.62 && !this.avale) { this.avale = true; a.tueur = 'mer'; r.son.acte('happe', 1.6, 0.6); r.son.acte('brise', 1.3, 0.6); r.joueur.secousse = 2; r.mourir('Elle tenait la lumière au bout de ses doigts.'); return; } if (m.ferme >= 1) { m.k = 0; a.son(m.p, 200, 'chute_mer', 0.7, 1.2); o.gerber(m.p.clone().setY(-1), 0.35); r.plusTard(1.5, () => { if (this.s < 560) G.but('Suis son doigt.'); }); } }
      if (s > avanceDe(m) + 60 && m.ferme === 0) { m.k = Math.max(0, m.k - dt * 0.5); if (m.k <= 0) a.son(m.p, 160, 'coque', 0.6, 0.6); } }
    if (s < 560) this.menace = 0.12 + 0.6 * pire;
  }
  // ---------------------------------------------------------------- 2. la mer se tait
  private silence(dt: number, s: number) {
    const { a, b, o } = this, { r } = a, J = r.joueur, G = a.guide, C = o.chose; if (a.passe('iii_silence', s > 566)) { a.garder('silence3'); G.but('Avance doucement.'); }
    if (s > 622 && !a.fait('iii_passe') && this.silT < 0) { this.silT = 0; this.bruit = 0; G.vider(); G.but('Lâche les rames. Éteins ta lampe.'); r.son.couper(0.6); a.elle.aTorche = false; a.son(a.elle.tete(), 10, 'souffle', 0.7); this.c0.set(b.x, 0, b.z); this.cote = Math.random() < 0.5 ? 1 : -1; } if (this.silT < 0) return;
    const t0 = this.silT, T = (this.silT += dt), q = (k: number) => t0 < k && T >= k; if (T < 41) { b.v *= Math.exp(-dt * 0.8); this.menace = 0.35 + 0.4 * lisse(T, 6, 16); o.vitre.set(b.x, b.z, 130 * lisse(T, 4, 10) * (1 - lisse(T, 36, 41))); }
    if (q(4.5)) a.son(V(b.x, -30, b.z - 60), 200, 'abysse', 0.8, 0.8); if (q(6)) J.attirer(V(b.x + this.cote * 15, -9.5, b.z - 15), 3.4, 0.5, false); if (q(9)) r.son.acte('coeur', 0.9, 0.9); for (const k of [13, 17, 21, 25, 29]) if (q(k)) { r.son.acte('coeur', 0.9, 0.8); J.secousse = 0.14; this.eclair = 0.6; } if (q(15)) r.son.acte('coque', 0.7, 0.9); if (q(24)) a.son(V(b.x, -20, b.z + 20), 200, 'abysse', 0.7, 0.65);
    // un visage passe sous la barque. Puis tout ce qu'il y a derrière
    if (T > 5 && T < 40) { const k = (T - 5) * 11.5, z = this.c0.z - 118 + k, x = this.c0.x + this.cote * (16 - 0.13 * k + 9 * Math.sin(k * 0.017)), y = -14.5 + 1.5 * Math.sin(T * 0.3), av = Math.min(k + 6, 400); o.poserChose(V(x, y, z), V(this.c0.x + this.cote * (16 - 0.13 * av + 9 * Math.sin(av * 0.017)), y + 1.5, z + 6), 0.4); o.pupille.color.setRGB(1.4, 0.95, 0.5); if (Math.random() < dt * 2) a.jet(V(b.x + (Math.random() - 0.5) * 7, 0.05, b.z + (Math.random() - 0.5) * 7), 5, '#6a1512', { taille: 0.05, vitesse: 0.5, poids: 2 }); }
    // il écoute
    if (T > 7 && T < 34 && r.jouable()) { const fait = b.rame > 0.25 ? 1 : 0, lum = r.lampe() ? 0.55 : 0; this.bruit = Math.max(0, this.bruit + dt * (fait + lum ? fait + lum : -0.25)); if (this.bruit > 0.5 && a.passe('iii_ecoute')) { a.son(C.position, 200, 'abysse', 1.2, 1.2); r.peur.choc(0.4); } if (this.bruit > 1.9 && !this.avale) { this.avaler(); return; } }
    if (q(41)) { C.visible = false; a.faits.add('iii_passe'); a.elle.aTorche = true; a.son(a.elle.tete(), 12, 'allume', 0.8); G.but('Suis son doigt.'); o.vitre.z = 0; this.dire('« Il était même pas en entier. »', 3.4, 1.6); } if (T > 46) this.silT = -1;
  }
  private c0 = V(); private cote = 1;
  /** Il a entendu. */
  private avaler() {
    const { a, b, o } = this, { r } = a, c = r.cam; this.avale = true; a.guide.vider(); r.son.couper(0.05); const p0 = V(b.x, 0, b.z), i = { v: false }; r.changer('cine'); r.cine.jouer([
      { duree: 2.3, debut: () => { r.son.acte('abysse', 1.5, 1.5); r.son.acte('coeur', 1.2, 1.3); }, image: (k, s, dt) => { this.tenir(dt); const y = mel(-60, -7, k ** 1.7); o.chose.visible = true; o.chose.position.set(p0.x, y, p0.z); o.chose.rotation.set(-Math.PI / 2, 0.3 + s * 0.2, 0, 'YXZ'); c.position.copy(this.assise).add(V(0.86, 1.3, -0.1)); c.lookAt(p0.x + 1.5, -20, p0.z - 1); c.fov = mel(64, 84, k); c.updateProjectionMatrix(); o.vitre.set(b.x, b.z, 150); r.joueur.secousse = k; } },
      { duree: 3.2, image: (k, s, dt) => { if (!i.v) { i.v = true; r.son.acte('happe', 1.8, 0.45); r.son.acte('lame', 1, 1.6); o.gerber(p0, 1.1); this.eclair = 1; } this.tenir(dt); const m = lisse(s, 0, 1.5), pl = lisse(s, 0.5, 2.6); if (s > 0.25) { o.barque.visible = false; a.elle.groupe.visible = false; } this.eclair = Math.max(this.eclair, 0.45); o.chose.position.set(p0.x, mel(-9, 30, m) - 3 * pl, p0.z + 9 * pl); o.chose.rotation.set(-Math.PI / 2 + 1.45 * pl, 0.1, 0.25 * pl, 'YXZ'); c.position.set(p0.x + 6, 2.2, p0.z + 46); c.lookAt(p0.x, mel(5, 24, m), p0.z); c.fov = mel(56, 48, k); c.updateProjectionMatrix(); r.paupieres(1 - lisse(k, 0.86, 0.97)); } },
    ] as Plan[], () => { r.changer('jeu'); a.tueur = 'nuit'; r.mourir('Il t’a entendu.'); });
  }
  // ---------------------------------------------------------------- 3. la mer se lève
  private lever_(genre: 1 | 2 | 3, h: number, loin = 175) { const L = this.lame, { a } = this, { r } = a; if (L.on || this.plonge) return; L.on = true; L.z = this.b.z - loin; L.h = h * 0.25; L.but = h; L.genre = genre; MER.l.value.z = 13 + h * 0.7; r.son.acte('lame', 0.4, 0.62); r.plusTard(1.2, () => { if (!L.on) return; r.joueur.attirer(V(this.b.x, 9, L.z), 2.4, 0.9, false); a.guide.but('Face à la vague.'); if (a.passe('iii_tiens')) a.guide.demander({ touches: ['Espace'], texte: 'Mets la proue face à la vague, et tiens-toi', progres: () => (this.plonge ? 1 : this.tient && Math.abs(tour(this.b.a)) < 0.6 ? 0.7 : 0), urgent: true }); }); }
  private vagues(dt: number, s: number) {
    const { a, b, o } = this, { r } = a, J = r.joueur, L = this.lame, G = a.guide; if (a.passe('iii_lames', s > 700)) { a.garder('lames3'); G.but('Suis son doigt.'); r.plusTard(3, () => a.son(V(0, 30, b.z - 200), 400, 'tonnerre', 0.6, 0.7)); }
    this.veiller(s); if (a.passe('iii_l1', s > 762)) this.lever_(1, 6.4); if (a.passe('iii_l3', s > 1196)) this.lever_(3, 8.4);
    if (L.on) { const v = 17.5; L.z += v * dt; L.h += (L.but - L.h) * Math.min(1, dt * 0.55); const D = b.z - L.z; this.menace = Math.max(this.menace, 0.45 + 0.4 * lisse(D, 120, 10)); J.secousse = Math.max(J.secousse, 0.1 * lisse(D, 60, 5)); if (D < 86 && D + v * dt >= 86) r.son.acte('lame', 1, 1.0); if (D < 26 && Math.random() < dt * 26) a.jet(V(b.x + (Math.random() - 0.5) * 16, L.h * 0.9, L.z + 3), 6, '#6a1512', { taille: 0.09, vitesse: 5, poids: 7, vie: 1.1 });
      if (D < 3.4 && !this.plonge) { const ok = this.tient && Math.abs(tour(b.a)) < 0.62; this.plonge = { t: 0, genre: L.genre, rate: !ok }; this.ouvrir(L.genre, ok); } }
    else if (L.h > 0) { L.z += 17 * dt; L.h *= Math.exp(-dt * 0.8); if (L.h < 0.05) L.h = 0; } MER.l.value.x = L.z; MER.l.value.y = L.h; void o;
    if (this.plonge) this.couler(dt, this.plonge);
  }
  /** Il passe la crête, et la crête passe au-dessus. */
  private ouvrir(g: 1 | 2 | 3, ok: boolean) {
    const { a, b, o } = this, { r } = a, J = r.joueur; this.lame.on = false; r.son.acte('plonge', 1.4); r.son.acte('sourd', 1.2, 0.7); J.secousse = 1.3; r.retro.acte.sale = 0.9; J.range = true; this.sortie = 0; if (!ok) { b.w += (Math.random() < 0.5 ? 1 : -1) * 1.6; if (r.mortel(3.4)) { this.froidMort = true; } else r.blesser(3.4, 0, -1); }
    o.debout.visible = g === 2; o.noyes.visible = g === 3; o.chose.visible = g !== 3; const C = V(b.x, 0, b.z); if (g === 1) { o.poserChose(C.clone().add(V(-34, -19, -46)), C.clone().add(V(60, -15, -26)), 1); o.pupille.color.setRGB(0, 0, 0); } if (g === 2) { o.entourer(C.clone().add(V(0, 0, -6)), -3.4, b.z); o.chose.visible = false; } if (g === 3) { o.noyes.position.set(b.x - 7, -14.6, b.z - 12); const T = a.treize; T.vider(); T.poser(V(b.x - 7, 0, b.z - 13), J.p); T.yeux(4); }
  }
  private froidMort = false;
  private couler(dt: number, P: Chute) {
    const { a, b, o } = this, { r } = a, J = r.joueur, t0 = P.t, T = (P.t += dt), q = (k: number) => t0 < k && T >= k, F = this.fin(P), c = r.cam.position; b.v *= Math.exp(-dt); J.secousse = Math.max(J.secousse, 0.08); r.retro.acte.sale = Math.max(0.25, r.retro.acte.sale - dt * 0.5); if (T < F - 0.6) this.menace = 0.9;
    if (P.genre === 1) { if (q(0.7)) J.attirer(V(b.x - 25, -9.5, b.z - 38), 2.8, 0.9, false); if (q(1.0)) { this.eclair = 0.5; r.son.acte('tonnerre', 0.4, 0.5); } if (q(2.5)) this.eclair = 0.9; if (q(1.9)) { this.eclair = 1; r.son.acte('abysse', 1.1, 0.8); } if (T > 1.5) { const k = lisse(T, 2.0, 2.7); o.pupille.color.setRGB(1.7 * k, 1.1 * k, 0.6 * k); o.chose.lookAt(o.chose.position.clone().lerp(c, 1).lerp(V(b.x + 60, -15, b.z - 26), 1 - lisse(T, 1.6, 3.4))); } }
    if (P.genre === 2) { if (q(0.8)) J.attirer(V(b.x - 6, -10, b.z - 26), 3.6, 0.7, false); if (q(1.1)) { this.eclair = 1; r.son.acte('choeur', 0.5, 0.6); } if (q(2.4)) { this.eclair = 0.7; r.son.acte('coeur', 1, 0.7); } if (q(3.5)) { this.eclair = 1; r.son.acte('abysse', 0.8, 0.6); } }
    if (P.genre === 3) { const S = a.treize, k = lisse(T, 0.6, 4.6); if (q(0.6)) J.attirer(V(b.x - 7, -11.6, b.z - 12), 4.6, 0.9, false); if (q(0.9)) this.eclair = 1; if (q(2.1)) { this.eclair = 0.8; r.son.acte('masque', 0.7, 0.5); } if (q(3.2)) { this.eclair = 1; r.son.acte('respire13', 1.2, 0.6); r.son.couper(0.05); } if (q(4.3)) { this.eclair = 0.9; r.son.acte('sursaut', 0.8, 0.8); r.peur.choc(0.4); } S.p.set(b.x - 7 + 3.6 * k ** 2, mel(-14.4, -10.0, k ** 3), b.z - 13 + 8.6 * k ** 2); S.cap = Math.atan2(c.x - S.p.x, c.z - S.p.z); const n = lisse(T, 3.4, 4.4); jouerPoses(S.s, [[0, { ...DEBOUT, tete: [-0.75], torse: [-0.12], ed: [-0.1 - 2.5 * n, 0, -0.1], eg: [-0.1 - 2.1 * n, 0, 0.1], cd: [-0.15], cg: [-0.15], hd: [0.1 * n] }]], 0); S.habit.dt = dt; S.rafraichir(); }
    if (T >= F) { this.plonge = null; o.debout.visible = false; o.noyes.visible = false; o.chose.visible = false; if (P.genre === 3) a.treize.vider(); this.eclair = 0; r.son.acte('emerge', 1.3); r.son.acte('halete13', 0.6, 1.2); J.secousse = 0.8; r.retro.acte.sale = 0.8; r.plusTard(1.6, () => { r.retro.acte.sale = 0; }); a.jet(r.cam.localToWorld(V(0, 0.1, -0.7)), 60, '#6a1512', { taille: 0.03, vitesse: 2.4, poids: 8 }); if (this.froidMort) { this.froidMort = false; a.tueur = 'mer'; r.mourir('La vague t’a pris de côté.'); return; } a.guide.but('Suis son doigt.'); const g = P.genre; if (g === 1) this.dire('« T’as vu ? Il t’a vu aussi. »', 3.4, 2); if (g === 2) this.dire('« Ils sont debout. Tous. »', 3.2, 2.4); if (g === 3) this.dire('« Il sait pas nager. Alors il marche. »', 3.8, 2.4); }
  }
  /** Au loin, un colosse, de l'eau jusqu'à la taille. Il ne bouge pas. Chaque fois qu'on le quitte des yeux, il est plus près. */
  private veiller(s: number) {
    const { a, b, o } = this, { r } = a, g = o.guetteur; if (s < 726 || s > 1000) { g.visible = false; return; } if (!g.visible) { g.visible = true; this.pas = 0; this.repos = 5; g.scale.setScalar(52); g.position.set(b.x - 150, 0, b.z - 290); } const c = r.cam.position, x = g.position.x - c.x, z = g.position.z - c.z, D = Math.hypot(x, z), vu = (x * r.regard.x + z * r.regard.z) / D > 0.55 && !this.plonge; if (vu) this.vuG = true;
    g.position.y = -58 - o.chute(g.position, c); g.rotation.y = Math.atan2(-x, -z); if (!vu && this.vuG && r.temps() > this.repos && D > 84) { this.vuG = false; this.repos = r.temps() + 5; const k = Math.max(82, D * 0.72), e = Math.atan2(x, z) + 0.12; g.position.x = c.x + Math.sin(e) * k; g.position.z = c.z + Math.cos(e) * k; this.pas++; a.son(V(g.position.x, 2, g.position.z), 500, 'chute_mer', 0.35, 0.7); }
    if (this.vuG && vu && this.pas >= 2 && a.passe('iii_debout')) { r.son.acte('frisson', 0.7); this.dire('« Le regarde pas trop. Il vient quand on arrête. »', 4, 0.8); }
  }
  private pas = 0; private repos = 0; private vuG = false;
  // ---------------------------------------------------------------- 4. les baleines, et ce qui les mange
  private voler(dt: number, s: number) {
    const { a, b, o } = this, { r } = a, W = o.baleines; W.forEach((w, i) => { const ou = i < 2 ? s > 60 && s < 540 : s > 800 && s < 1240; if (ou && !w.g.visible && !(i === 2 && a.fait('iii_vol'))) { w.g.visible = true; w.c.copy(surMer(s + 150 + i * 26, (i % 2 ? 1 : -1) * (30 + 20 * i))); if (i < 2) { w.h = 96 + i * 26; w.R = 150; } } if (!ou && w.g.visible) w.g.visible = false; });
    this.prochain -= dt; if (this.prochain < 0 && W.some((w) => w.g.visible) && this.silT < 0) { this.prochain = 15 + Math.random() * 14; const w = W.find((q) => q.g.visible)!; a.son(w.g.position, 700, 'baleine', 0.7, 0.8 + 0.3 * Math.random()); }
    if (s > 872 && !a.fait('iii_vol') && this.volT < 0 && !this.lame.on && !this.plonge) { this.volT = 0; a.faits.add('iii_vol'); W[2].g.visible = true; this.c0.set(b.x + 30, 0, b.z - 112); } if (this.volT < 0) return; o.chose.scale.setScalar(1.7); const t0 = this.volT, T = (this.volT += dt), q = (k: number) => t0 < k && T >= k, w = W[2], C = o.chose, P = this.c0, J = r.joueur;
    // elle passe, très lente, juste au-dessus. Et la mer s'ouvre
    const haut = V(P.x + mel(-70, 0, Math.min(1, T / 4.6)), 56 + 3 * Math.sin(T), P.z); if (T < 4.62) { w.g.position.copy(haut); w.g.rotation.set(0, -Math.PI / 2, 0.1, 'YXZ'); w.a = 0; } if (q(0.1)) { J.attirer(haut, 4.6, 0.8); a.son(haut, 700, 'baleine', 1.2, 1); } if (q(3.1)) { r.son.couper(0.3); }
    if (q(3.7)) { C.visible = true; o.pupille.color.setRGB(1.6, 1.0, 0.5); r.son.acte('abysse', 1.3, 1.3); r.son.acte('chute_mer', 1, 1.2); o.gerber(P, 1.9); J.attirer(V(P.x, 40, P.z), 6, 1.5); J.secousse = 0.6; }
    if (T > 3.7 && T < 13.5) { const m = lisse(T, 3.7, 4.9), f = lisse(T, 6.6, 9.6), y = mel(-110, 56, m) - f * f * 230, p = f * 1.0; C.position.set(P.x - 55 * Math.sin(p * 0.8), y, P.z + 12 * p); C.rotation.set(-Math.PI / 2, 0, 0); C.rotation.set(-Math.PI / 2 + 0.75 * p, 0, 0.7 * p, 'YXZ'); C.visible = T < 11.5; if (T > 4.5 && T < 11.5) { w.g.position.copy(o.gueule.localToWorld(V(0, -0.5, 3 - 5 * lisse(T, 4.6, 6.4)))); w.g.rotation.set(0.3 * Math.sin(T * 9) * (1 - lisse(T, 5.2, 6.4)), -Math.PI / 2 + 0.4 * lisse(T, 4.6, 6), 0.8 * lisse(T, 4.6, 5.6), 'YXZ'); } }
    if (q(4.75)) { r.son.acte('happe', 1.6, 0.4); r.son.acte('brise', 1.4, 0.5); a.son(P, 900, 'baleine', 1.5, 1.7); J.secousse = 1; r.peur.choc(0.45); this.eclair = 0.7; } if (q(6.2)) r.son.acte('dechire', 1, 0.5); if (q(8.7)) { r.son.acte('chute_mer', 1.5, 0.9); o.gerber(V(P.x - 40, 0, P.z + 8), 2.6); J.secousse = 1.1; } if (q(9.4)) { w.g.visible = false; } if (q(10.4)) this.lever_(2, 8.8, 150); if (T > 14) { C.visible = !!this.plonge && this.plonge.genre === 1; o.chose.scale.setScalar(1); this.volT = -1; }
    if (T < 12) this.menace = 0.85;
  }
  // ---------------------------------------------------------------- 5. les mains
  private saisir(dt: number, s: number) {
    const { a, o } = this, { r } = a, G = a.guide, l = o.paumes; if (a.passe('iii_mains', s > 1000)) { a.garder('mains3'); this.mainsT = 0; G.but('Suis son doigt.'); r.plusTard(1.5, () => { const p = l[2]; p.but = 1; p.t = 0; this.regarder(p.p, 1.6, 1.1); }); }
    if (this.mainsT < 0) return; this.mainsT += dt; const n = l.filter((p) => p.but).length, max = s > 1112 ? 0 : Math.min(8, 1 + Math.floor((s - 1000) / 14)); if (this.mainsT > 6 && n < max && Math.random() < dt * (0.5 + 0.012 * (s - 1000))) { const c = l.filter((q, i) => !q.but && q.k < 0.02 && (i < 8 || n > 3)), p = c[Math.floor(Math.random() * c.length)]; if (p) { p.but = 1; p.t = 0; } } if (n && a.passe('iii_cogne')) G.demander({ touches: ['Clic'], texte: 'Frappe les mains avec la rame', progres: () => (o.paumes.some((p) => p.but) ? 0 : 1) });
    const t = l.filter((p) => p.but && p.k > 0.85); this.menace = Math.max(this.menace, 0.3 + 0.1 * t.length); if (t.length >= 5) { this.poids += dt; r.joueur.secousse = Math.max(r.joueur.secousse, 0.2); if (this.poids > 3.2) { this.poids = 0; for (const p of l) { p.but = 0; } r.son.acte('plonge', 1); a.tueur = 'mer'; if (r.mortel(5.4)) { r.mourir('Elles étaient assez nombreuses.'); return; } r.blesser(5.4, 1, 0); this.b.roul += 0.5; } } else this.poids = Math.max(0, this.poids - dt); if (s > 1126) { for (const p of l) p.but = 0; if (n === 0) this.mainsT = -1; }
  }
  /** Regarder un point de la barque, qui avance. */ private suivi: { q: unknown; p: THREE.Vector3 } | null = null;
  private regarder(p: THREE.Vector3, d: number, f: number) { const J = this.a.r.joueur; J.attirer(this.o.barque.localToWorld(p.clone()), d, f, false); this.suivi = { q: J.appel, p: p.clone() }; }
  private poids = 0;
  private suivreMains(dt: number) {
    const { a } = this; for (const p of this.o.paumes) { const k0 = p.k; p.t += dt; p.k += Math.sign(p.but - p.k) * Math.min(Math.abs(p.but - p.k), dt * (p.but ? 0.75 : 2.6)); p.g.visible = p.k > 0.01; if (!p.g.visible) continue; const c = p.cap, k = lisse(p.k, 0, 1), pose = lisse(p.k, 0.72, 0.95), t = 0.14 * Math.sin(p.t * 2.1) * (1 - pose); if (k0 < 0.9 && p.k >= 0.9) { a.son(p.g.getWorldPosition(V()), 12, 'paume', 1, 0.9 + Math.random() * 0.3); a.r.joueur.secousse = Math.max(a.r.joueur.secousse, 0.12); this.b.roul -= c * 0.05; }
      p.g.position.set(p.p.x + c * (0.30 * (1 - k) + 0.05 * (1 - pose)), p.p.y - 1.05 * (1 - k) + 0.16 * Math.sin(k * Math.PI) + 0.01, p.p.z + t); const i = 0.88 - 0.5 * (1 - pose), z = V(c * Math.cos(i), -Math.sin(i), 0), x = V(c * Math.sin(i), Math.cos(i), 0); p.g.quaternion.setFromRotationMatrix(M4_.makeBasis(x, V(0, 0, c), z)); }
  }
  // ---------------------------------------------------------------- 6. derrière
  /** Quelque chose monte sans bruit. Il n'y a qu'elle qui le voit. */
  private derriere(dt: number, s: number) {
    const { a, o } = this, { r } = a, J = r.joueur, S = a.sereins[0]; if (s > 1136 && !a.fait('iii_ombre') && this.ombreT < 0 && !this.plonge && !this.lame.on) { a.faits.add('iii_ombre'); this.ombreT = 0; this.ombreV = 5; } if (this.ombreT < 0) return; const t0 = this.ombreT, T = (this.ombreT += dt), q = (k: number) => t0 < k && T >= k; const B = o.barque, dos = r.regard.dot(this.arriere());
    if (q(0.4)) a.son(B.localToWorld(V(0, 0.4, 2.4)), 9, 'paume', 0.4, 0.8); if (q(3.2)) a.son(B.localToWorld(V(0, 0.4, 2.4)), 9, 'goutte', 0.8, 0.8); if (q(3.4)) S.accrocher({ p: B.localToWorld(V(0, -1.4, 2.42)), n: this.arriere(), haut: V(0, 1, 0), dans: false }, { rayon: 0, patience: 999 }); if (q(4.6)) this.dire('« Y a quelqu’un derrière toi. »', 3);
    if (S.la && S.tenue && T > 3.4) { const k = lisse(T, 3.4, 8), avance = lisse(T, 12.4, 13); S.tenue.p.copy(B.localToWorld(V(0.12 * Math.sin(T * 1.3), mel(-1.5, 0.18, k) + 0.3 * avance, 2.42 - 0.5 * avance))); S.tenue.n.copy(this.arriere()); S.tenue.haut.set(0, 1, 0).addScaledVector(this.arriere(), -0.35 * k); S.p.copy(S.tenue.p); }
    this.menace = 0.35 + 0.4 * lisse(T, 4, 9); if (dos > 0.7 && S.la && a.passe('iii_vuOmbre')) { r.sursaut(0.35); a.son(S.tete(), 20, 'rale', 1.1); r.peur.choc(0.35); a.guide.demander({ touches: ['Clic'], texte: 'Repousse-la', progres: () => (this.ombreV > 0 ? 0 : 1), urgent: true }); }
    if (T > 13 && this.ombreV > 0 && r.jouable()) { const p = S.tenue!.p.clone(); this.ombreV = 0; this.ombreT = -1; S.poser(p.setY(this.b.y), J.p, 'guette'); a.mordu(S, 5.6, () => S.vider()); S.p.copy(p); }
  }
  private blesserOmbre(n: number, p: THREE.Vector3) { const { a } = this, S = a.sereins[0]; this.ombreV -= n * 1.3; a.son(p, 24, 'cri', 0.9, 1.2); a.gore.gicler(p, this.arriere().multiplyScalar(2).setY(1.2), 30, 1, 0.5); if (this.ombreV <= 0) { this.ombreV = 0; this.ombreT = -1; a.son(p, 30, 'plainte', 1); a.son(p, 30, 'emerge', 0.8); a.jet(p, 40, '#4a0a0a', { taille: 0.04, vitesse: 3, poids: 7 }); S.vider(); a.r.plusTard(1.6, () => a.guide.but('Suis son doigt.')); } }
  // ---------------------------------------------------------------- 7. celui qui marche au fond
  private monter(dt: number, s: number) {
    const { a, o } = this, { r } = a, J = r.joueur, T = a.treize; if (a.passe('iii_stone', s > 1240 && !this.plonge && !this.lame.on)) { a.garder('stone3'); a.guide.but('Suis son doigt.'); } if (s > 1296 && !a.fait('iii_grimpe') && !this.plonge) { a.faits.add('iii_grimpe'); this.stoneT = 0; this.stoneK = 0; }
    if (this.stoneT < 0) return; const t0 = this.stoneT, t = (this.stoneT += dt), q = (k: number) => t0 < k && t >= k, B = o.barque; if (q(0.05)) { r.son.acte('coque', 1.1, 0.7); r.son.acte('sourd', 1.1, 0.7); J.secousse = 0.9; this.b.v *= 0.2; } if (q(1.1)) { r.son.acte('masque', 0.9, 0.6); T.poser(B.localToWorld(V(0, 0, 2.7)), J.p); T.yeux(5); } if (q(2.2)) { this.regarder(V(0, 0.9, 2.5), 1.6, 1.4); a.guide.but('Force sur les rames. Fais-le lâcher.'); }
    if (t < 1.2) return; const v = 0.115 + 0.02 * Math.min(2, t / 20); this.stoneK = Math.min(1, this.stoneK + dt * v * (this.b.v > 5 ? 0.62 : 1)); const k = this.stoneK, w = Math.sin(t * 2.6); T.p.copy(B.localToWorld(V(0.05 * w, mel(-2.35, -0.42, k), 2.86 - 0.45 * k))); T.cap = this.b.a + Math.PI; jouerPoses(T.s, [[0, { ...DEBOUT, y: 0.95, torse: [0.32 + 0.3 * k, 0.12 * w], tete: [-0.4 - 0.15 * k, 0.1 * w], ed: [-2.35 + 0.9 * k, 0, -0.18 - 0.05 * w], eg: [-2.25 + 0.75 * k, 0, 0.2], cd: [-0.55 - 0.3 * k + 0.1 * w], cg: [-0.65 - 0.2 * k - 0.1 * w], hd: [-0.3 - 0.9 * lisse(k, 0.5, 1)], gd: [0.8 * lisse(k, 0.5, 1)] }]], 0); T.habit.dt = dt; T.rafraichir();
    this.menace = 0.55 + 0.4 * k; if (Math.floor(t / 3.1) !== Math.floor(t0 / 3.1)) a.son(T.p, 24, k > 0.5 ? 'rage' : 'respire13', 0.7 + 0.5 * k, 0.8); if (Math.floor(t * 0.8) !== Math.floor(t0 * 0.8)) a.son(T.p, 20, 'coque', 0.5 + 0.4 * k, 1.1);
    if (k >= 1 && r.jouable()) { this.stoneK = 0.12; a.tueur = 'mer'; r.son.acte('saisit', 1.3); r.son.acte('defonce', 1.2, 0.8); r.gicler(1, 1); r.gicler(-1, 0.8); J.retourner(T.p.clone().setY(this.b.y + 1.1), 0.6, 0); r.sursaut(0.6); if (r.mortel(6)) { this.parStone = true; r.mourir('Il ne sait pas nager.'); return; } r.blesser(6, 0, 1); this.b.v = 0; }
  }
  // ---------------------------------------------------------------- 8. le paquebot
  private approche(dt: number, s: number) {
    const { a, b, o } = this, { r } = a, N = o.paquebot; if (s < 1262) return; if (!N.visible) { N.visible = true; N.position.copy(surMer(1500, 21)); this.hublot = 0; r.plusTard(3, () => { a.son(N.position, 900, 'corne', 0.8, 0.8); }); } N.position.y = -0.4 - o.chute(N.position, r.cam.position);
    // les hublots s'allument. Un par un, puis tous
    const cible = o.hublots.n * lisse(s, 1300, 1440); this.hublot = Math.min(cible, this.hublot + dt * (4 + this.hublot * 0.3)); o.hublots.m.count = Math.floor(this.hublot); if (a.passe('iii_bateau', s > 1325)) { r.plusTard(1, () => a.guide.but('Rejoins le navire.')); if (this.stoneK < 0.5) r.joueur.attirer(V(N.position.x, 18, N.position.z), 2.8, 0.7); r.plusTard(2, () => a.son(N.position, 900, 'choeur', 0.35, 0.8)); }
    // on ne traverse pas la coque
    const x = N.position.x - 15.4, zq = b.z - N.position.z; if (Math.abs(zq) < 112 && b.x > x) { b.x = x; this.derive.x = -0.6; if (Math.abs(b.v) > 2) r.son.acte('coque', 0.8); } if (s > 1500) b.z = ZA - LARGE - 1500; const e = N.position.clone().add(o.echelle), D = Math.hypot(b.x - e.x, b.z - e.z); if (s > 1450) a.guide.montrer('iii_e', e.clone().setY(3), 'L’échelle', { loin: 60 }); if (D < 5.4 && !this.fini) this.embarquer(e);
  }
  private embarquer(e: THREE.Vector3) {
    const { a, b, o } = this, { r } = a, c = r.cam, N = o.paquebot, T = a.treize; this.fini = true; a.faits.add('iii_bord'); a.guide.vider(); a.guide.montrer('iii_e', null); this.stoneT = -1; r.changer('fin'); const B = o.barque, vue = (p: THREE.Vector3, m: THREE.Vector3, f: number) => { c.position.copy(p); c.lookAt(m); c.fov = f; c.updateProjectionMatrix(); }, i = [0, 0, 0]; let y0 = 0;
    r.cine.jouer([
      { duree: 5.2, debut: () => { r.son.acte('sourd', 0.9); r.joueur.arme.groupe.visible = false; y0 = b.y; }, image: (k, s, dt) => { b.v = 0; this.tenir(dt); this.elle(dt); const h = mel(1.3, 7.4, doux(k)); vue(V(e.x - 0.62, y0 + h + 0.05 * Math.abs(Math.sin(s * 3.4)), e.z + 0.05), V(e.x + 0.35, y0 + h + mel(1.6, 3.4, k), e.z), 66); if (Math.floor(s * 1.1) !== i[0]) { i[0] = Math.floor(s * 1.1); r.son.acte('corde', 0.6, 1.1); r.son.acte('coque', 0.3, 1.2); } } },
      // en bas, la barque est vide. Et elle s'enfonce
      { duree: 5.6, debut: () => { a.elle.vider(); T.vider(); this.m.feu.on = false; T.poser(V(b.x, b.y, b.z), V(e.x, 12, e.z)); T.yeux(5); }, image: (k, s, dt) => { this.tenir(dt); const q = lisse(s, 2.0, 4.6); T.p.copy(B.localToWorld(V(0, mel(-2.4, 0.05, q), 0.4))); T.cap = Math.atan2(e.x - b.x, e.z - b.z); jouerPoses(T.s, [[0, { ...DEBOUT, tete: [-0.6 * q - 0.15], torse: [0.05], ed: [-0.15 - 1.9 * lisse(s, 4.0, 5.2), 0, -0.1], eg: [-0.1, 0, 0.12], cd: [-0.2], cg: [-0.2] }]], 0); T.habit.dt = dt; T.rafraichir(); vue(V(e.x - 0.75, y0 + 8.4 + 0.5 * k, e.z + 0.2), V(mel(b.x, T.p.x, q), b.y + 0.6, b.z), mel(52, 34, doux(k))); r.joueur.arme.eclairer(V(e.x - 1.2, b.y + 4.2, e.z), 5, '#ffb070'); if (s > 2 && !i[1]) { i[1] = 1; r.son.acte('emerge', 0.8, 0.8); r.son.acte('coque', 1, 0.7); r.son.couper(0.5); } if (s > 4.2 && !i[2]) { i[2] = 1; r.son.acte('masque', 1, 0.6); } } },
      // de loin, il est entièrement allumé. Puis il ne l'est plus
      { duree: 7.4, debut: () => { r.joueur.arme.eclairer(null); T.vider(); r.son.acte('corne', 1, 0.7); r.son.acte('choeur', 0.4, 0.8); o.hublots.m.count = o.hublots.n; }, image: (k, s) => { N.position.y = -0.4; vue(V(N.position.x - 92 - 10 * k, 5.5, N.position.z + 96 + 8 * k), V(N.position.x - 4, 25, N.position.z + 2), 62); this.hublot = s > 4.4 ? 1 : o.hublots.n; o.hublots.m.count = this.hublot; if (s > 4.4 && i[2] < 2) { i[2] = 2; r.son.couper(0.05); r.son.acte('sourd', 1.3, 0.6); } r.paupieres(s < 0.15 ? 0 : 1 - lisse(s, 6.4, 7.2)); } },
      { duree: 6, debut: () => { r.paupieres(0); T.vider(); r.titre('Arc III', 'À suivre', 5.5); r.son.acte('corne', 0.7, 0.8); }, image: () => r.paupieres(0) },
    ] as Plan[], () => { this.quitter(); r.fin(); }); r.changer('cine'); void N;
  }
}
const M4_ = new THREE.Matrix4(), Q = new THREE.Quaternion(), E_ = new THREE.Euler();
const avanceDe = (m: Mirage) => ZA - LARGE - m.p.z;
void TERRE;
