// La démo. Un hospice, une nuit, quelques minutes. On y joue celui d'avant.
import * as THREE from 'three';
import { Drap, Hospice, H0, ici } from './acte/hospice';
import { CRIE, Hurleur, INSPIRE } from './acte/hurleur';
import { barre } from './acte/guide';
import { avance } from './acte/plan';
import type { Lampe } from './acte/decor';
import type { Arc1, Reprise } from './arc1';
import type { Airs } from './musique';
import { garder, tr } from './langue';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lisse = THREE.MathUtils.smoothstep, mel = THREE.MathUtils.lerp, doux = (k: number) => THREE.MathUtils.smootherstep(k, 0, 1);
/** Salle après salle : ce que la reprise suppose déjà fait. */ const AVANT: Record<string, string[]> = { hosp1: [], hosp2: ['h_lits', 'h_noir', 'h_debout', 'h_sorti'], hosp3: ['h_vu', 'h_passe'], hosp4: ['h_cle'], hosp5: ['h_volet'], hosp6: ['h_pied', 'h_barre'], hosp7: ['h_fui', 'h_tenu'] }, ORDRE = Object.keys(AVANT);
const CRAN = 8.5, BARRE = 4.4, TENIR = 2.6;

export class Demo {
  H!: Hospice; C!: Hurleur; bati = false; private t = 0; private foule: Drap[] = []; /** Depuis quand il a aspiré. */ private repos = 3; private cri = 0; private souffle = 0; private fond = 0; menace = 0; private air_: keyof Airs | '' = ''; private aC = V(); private entendu = V(); private errer = 0; private etrangles = 0;
  /** Le bras dans le ventre ; le volet ; la barre ; la porte qu'on tient. 0 à 1. */ private main = 0; private volet = 0; private barreK = 0; private tient = 0; private tenuT = -1; private bruitT = 0; private regardeT = 0; private roule = -1; private chasse = -1; private vient = -1; private coupe = false; private debout_: { d: Drap; v: number; s: number; /** Vidé d'une balle : il revient de loin. */ vide: number }[] = []; private son_ = 0; private passeT = -1; /** Dans le noir, on n'avance presque plus. */ private fige = 0; private fin_ = false; private lumieres: { l: Lampe; t: number }[] = [];
  constructor(readonly a: Arc1) {}
  get m() { return this.a.n - H0; }
  q(k: string, si = true) { return this.a.passe(k, si); }
  dire(s: string, d = 3) { this.a.r.dire(s, d); }

  batir() {
    if (this.bati) return; this.bati = true; const { a } = this, { r } = a, d = a.d, n0 = d.obstacles.length; d.batirTard(() => { this.H = new Hospice(d); }); r.obstacles.push(...d.obstacles.slice(n0)); const C = this.C = new Hurleur(), H = this.H; d.groupe.add(C.groupe); for (let i = 0; i < 4; i++) { const q = new Drap(50 + i, d.groupe); q.o.visible = false; this.foule.push(q); }
    C.surPas = (main) => { const l = C.p.distanceTo(r.joueur.p); a.son(C.p, 46, 'h_pas', main ? 1.2 : 0.7, 0.9 + Math.random() * 0.2); r.joueur.secousse = Math.max(r.joueur.secousse, 0.24 * Math.max(0, 1 - l / 12)); if (C.etat === 'court') r.joueur.secousse = Math.max(r.joueur.secousse, 0.5 * Math.max(0, 1 - l / 14)); }; C.craque = () => a.son(C.p.clone().setY(2.6), 16, 'nuque4', 0.7, 0.7 + Math.random() * 0.3);
    C.surEtat = (e) => { if (!r.jouable()) return; if (e === 'inspire') { r.son.couper(0.12); a.son(C.gueule(), 80, 'h_aspire', 2.0, 0.95 + Math.random() * 0.1, 0.2); } else if (e === 'crie') this.crier(); else if (e === 'touche') a.son(C.gueule(), 60, 'h_etrangle', 1.7); };
    const si = (f: () => boolean) => () => !!a.demo && a.n < -100 && f();
    const porte = (k: string, f: () => boolean, faire: () => void = () => {}) => { const p = a.porte(k); a.o(p.g.position.clone().add(V(0, 1.15, 0)), 'Ouvrir', si(() => p.but === 0 && a.poussee !== k && f()), () => a.pousserPorte(k, faire), 2.3); };
    porte('h_salle', () => a.fait('h_debout')); porte('h_couloir', () => a.fait('h_passe')); porte('h_amphi', () => a.fait('h_cle'));
    a.o(H.R.op, 'Maintenir : plonger la main', si(() => !a.fait('h_cle')), () => {}, 2.0); a.o(H.R.manivelle, 'Maintenir : lever le volet', si(() => this.volet < 1), () => {}, 2.0); a.o(H.R.pied, 'Prendre le pied-de-biche', si(() => !a.fait('h_pied')), () => { a.faits.add('h_pied'); H.pied.visible = false; r.son.mecanique('sec'); a.son(H.R.pied, 30, 'h_cran', 1.5, 0.6); this.entendu.copy(r.joueur.p); this.errer = 0; C.allure = 2; this.butBarre(); }, 2.4); a.o(H.R.barre, () => (a.fait('h_pied') ? 'Maintenir : forcer la barre' : 'Il faut de quoi faire levier'), si(() => !a.fait('h_barre')), () => {}, 2.2); a.o(ici(168.6, 0, 1.2), 'Maintenir : tenir la porte', si(() => this.tenuT >= 0), () => {}, 3.2); a.o(H.R.balles, 'Fouiller la caisse', si(() => !a.fait('h_balles')), () => { a.faits.add('h_balles'); a.trouver('balles', 6); a.trouver('pansement', 1); }, 2.2);
  }
  /** Aucune trace ailleurs : la partie en cours n'y perd rien. */
  commencer() {
    this.batir(); const { a } = this, { r } = a; a.sac = { balles: 10, poche: 14, stg: 0, pocheS: 0, pansements: 1, pile: 1, aLampe: true, arme: 'c96', miroir: false, pouvoir: false, cle: false, manivelle: false }; a.faits = new Set(['m_demo', 'soigne', 'lampe', 'seuil1', 'seuil2', 'plaie1', 'pare']); a.demo = true; for (const k of ['h_salle', 'h_couloir', 'h_amphi', 'h_chapelle']) a.porte(k).poser(0); for (const l of Object.values(a.d.feux)) { l.on = false; if (l.flamme) l.flamme.visible = false; }
    a.pierre.vider(); a.armer(); a.garder('hosp1'); a.reprendre(); this.reveil();
  }
  /** Un drap sur les yeux. Quelqu'un de petit derrière. Puis quelqu'un d'autre. */
  private reveil() {
    const { a, H } = this, { r } = a, c = r.cam, E = a.elle, A = r.retro.acte, L = H.lits[0], lit = ici(2.4, -3.45), tete = lit.clone().add(V(-0.62, 0.78, 0)); r.changer('cine'); const dit = new Set<number>(), q = (s: number, t: number, f: () => void) => { if (s >= t && !dit.has(t)) { dit.add(t); f(); } };
    L.o.visible = false; r.cine.jouer([
      { duree: 9.6, debut: () => { r.son.couper(0.02); r.paupieres(0); E.poser(ici(2.1, -1.5), lit); E.aTorche = false; H.L['salle5.6'].f = 2.2; }, image: (_k, s, dt) => {
        A.drap = 1; r.paupieres(lisse(s, 1.0, 2.2)); c.position.copy(tete).add(V(0.02 * Math.sin(s * 1.7), 0.01 * Math.sin(s * 1.9), 0)); { const o = ici(2.3, -1.2, 1.0); if (this.C.la) o.lerp(this.C.os.tete.getWorldPosition(V()), lisse(s, 8.25, 8.9)); c.lookAt(o); } r.joueur.arme.eclairer(this.C.la ? c.position.clone().add(V(0.5, 0.5, 0.5)) : s < 7.4 ? ici(1.6, -2.4, 1.9) : null, this.C.la ? 2.4 : 1.6, '#ffe9c0'); c.rotation.z += 0.08; c.fov = 50; c.updateProjectionMatrix(); E.regard = c.position; E.avancer(dt);
        q(s, 0.4, () => r.son.acte('halete13', 0.5, 0.7)); q(s, 2.4, () => this.dire('« Réveille-toi. »', 2.2)); q(s, 5.0, () => this.dire('« Il dort plus, lui non plus. »', 3)); q(s, 7.4, () => { r.panne(1); for (const l of Object.values(H.L)) l.f = 0; E.vider(); r.son.couper(0.03); }); q(s, 8.2, () => { for (const l of Object.values(H.L)) l.f = 1; this.C.placer(ici(2.4, -1.72), lit); this.C.tenirH(ici(2.4, -1.62), -Math.PI / 2, 0.016, 'pose', 0, 0.9, { torse: [0.42, 0, 0], cou: [0.7, 0, 0], cou2: [0.5, 0, 0] }); a.son(this.C.p, 20, 'h_gemit', 1.4, 0.8); });
        if (this.C.la) { this.C.vers = c.position; this.C.tenirH(ici(2.4, mel(-1.62, -2.05, lisse(s, 8.2, 9.3))), -Math.PI / 2, dt, 'pose', 0, 0.9, { torse: [0.42 + 0.12 * lisse(s, 8.4, 9.2), 0, 0], cou: [0.6, 0, 0], cou2: [0.3, 0, 0] }); } q(s, 9.3, () => { r.son.acte('h_crie', 1.5, 1.1); r.retro.negatif = 0.06; r.panne(1); }); } },
      { duree: 1.5, debut: () => { r.paupieres(0); r.joueur.arme.eclairer(null); this.C.cotes = null; this.C.plus = null; this.C.vers = null; this.C.vider(); r.son.couper(0.02); }, image: (_k, s) => { q(s, 9.9 - 9.6, () => r.son.acte('drap', 1.2, 0.8)); r.paupieres(0); } },
    ], () => { A.drap = 0; L.o.visible = true; L.mettre('vide'); E.vider(); r.paupieres(1); a.replacer(); r.changer('jeu'); r.allumer(); r.titre('Low Ruins', 'L’hospice', 5); this.annoncer('hosp1'); });
  }
  quitter() { if (!this.bati) return; this.C.vider(); for (const q of this.foule) q.o.visible = false; }

  // ---------------------------------------------------------------- se relever
  reprendre(k: Reprise) {
    if (!this.bati) return; const { a, H, C } = this, { r } = a; H.ranger(); C.vider(); this.debout_ = []; for (const q of this.foule) q.o.visible = false; this.repos = 4; this.cri = this.souffle = 0; this.menace = 0; this.air_ = ''; this.main = this.volet = this.barreK = this.tient = 0; this.tenuT = this.roule = this.chasse = this.vient = this.passeT = -1; this.coupe = false; this.fin_ = false; this.lumieres = []; this.errer = 0; this.regardeT = 0; r.joueur.entrave = 1;
    const i = ORDRE.indexOf(k); if (i < 0) return; for (let j = 0; j <= i; j++) for (const f of AVANT[ORDRE[j]]) a.faits.add(f); for (const p of ['h_salle', 'h_couloir', 'h_amphi', 'h_chapelle']) a.porte(p).poser(0);
    if (i >= 1) this.H.lits.forEach((q, j) => q.mettre(j % 3 ? 'vide' : 'assis')); if (i >= 2) { for (const l of H.couloir) l.on = false; for (const h of H.hublots) h.visible = false; } if (i >= 3) { H.operer.o.visible = false; H.descendus.visible = true; } if (k === 'hosp3') H.allumerOp(true); if (i >= 5) { H.ouvrirBattants(0); H.barre.visible = false; } if (i >= 6) for (const l of H.fuite) l.on = false; if (k === 'hosp6') this.chasse = -1;
  }
  annoncer(k: Reprise) {
    const { a, H } = this, G = a.guide; G.vider(); const sortie = (p: string, t = 'La porte') => G.montrer('h_s', a.porte(p).g.position.clone().add(V(0, 1.4, 0)), t, { loin: 60 });
    if (k === 'hosp1') { G.but('Retrouve-la.'); sortie('h_salle'); } if (k === 'hosp2') { G.but('Avance dans le couloir.'); G.montrer('h_s', null); } if (k === 'hosp3') { G.but('La porte est fermée.<small>Il a la clé dans le ventre.</small>'); G.montrer('h_s', H.R.op, 'La clé', { loin: 60 }); } if (k === 'hosp4') { G.but('Lève le volet.'); G.montrer('h_s', H.R.manivelle, 'La manivelle', { loin: 60 }); }
    if (k === 'hosp5') { G.but('La sortie est barrée. Trouve un levier.<small>Quand il aspire, cache-toi derrière un pilier. Ou tire dans sa poitrine.</small>'); G.montrer('h_s', H.R.pied, 'Un pied-de-biche', { loin: 80 }); this.lacher(); } if (k === 'hosp6') { G.but('Avance.'); } if (k === 'hosp7') { G.but('Rejoins-la.'); this.chapelle(); }
  }
  private point(k: Reprise) { this.a.garder(k); this.annoncer(k); }
  private butBarre() { const G = this.a.guide; G.but('Force la barre de la sortie.<small>Il va t’entendre.</small>'); G.montrer('h_s', this.H.R.barre, 'La sortie', { loin: 80 }); }
  /** Il est dans la salle aux rideaux. */
  private lacher() { const { C, a } = this; a.chemins.zone(-9, 9, H0 + 94, H0 + 124, 0.55); C.placer(ici(113.5, 5.4), ici(100), 'marche'); C.allure = 1.15; this.repos = 5; this.entendu.copy(ici(104, -3)); }

  // ---------------------------------------------------------------- lui
  private vu() { const { a, C } = this, J = a.r.joueur, d = C.p.distanceTo(J.p); return d < 24 && !a.r.couvert(C.gueule(), J.p.clone().setY(J.p.y + J.yeux - 0.1)); }
  /** Le cri : tout ce qui est en face le prend. */
  private crier() {
    const { a, C, H } = this, { r } = a, J = r.joueur, g = C.gueule(); a.son(g, 120, 'h_crie', 2.2, 0.94 + Math.random() * 0.12, 0.25); this.cri = CRIE; J.secousse = 1; r.retro.bug = Math.max(r.retro.bug, 0.8);
    for (const h of H.hublots) if (h.visible && h.getWorldPosition(V()).distanceTo(C.p) < 26) { const p = h.getWorldPosition(V()); r.plusTard(Math.random() * 0.7, () => { h.visible = false; a.jet(p, 16, '#9fb3ad', { taille: 0.03, vitesse: 3.6, poids: 7, eclat: 0.8 }); if (Math.random() < 0.3) a.son(p, 26, 'h_verre', 0.9, 0.9 + Math.random() * 0.3); }); }
    for (const l of [...Object.values(H.L), ...H.couloir, ...H.fuite]) if (l.on && l !== H.L.rouge && l.p.distanceTo(C.p) < 15) { l.f = 0.05; this.lumieres.push({ l, t: 3.5 + Math.random() * 3 }); }
    if (this.vu()) this.subir(); else { r.peur.choc(0.25); r.panne(0.8); }
  }
  private subir() {
    const { a, C } = this, { r } = a, J = r.joueur, dx = C.p.x - J.p.x, dz = C.p.z - J.p.z, l = Math.hypot(dx, dz) || 1, d = l < 9 ? 3.4 : 2.4; r.retro.negatif = 0.08; r.panne(2.2); r.sursaut(0.5); a.pierre.ajouter(0.2); if (a.pierre.k >= 1) return; if (r.mortel(d)) { a.tueur = 'pierre'; r.mourir(); return; } r.blesser(d, dx / l, dz / l); if (this.q('h_lecon')) r.plusTard(0.8, () => this.dire('Il aspire, puis il crie. Ne reste pas en face.', 5));
  }
  /** Une balle. Vrai si elle l'a trouvé. */
  viser(o: THREE.Vector3, d: THREE.Vector3, max: number) {
    if (!this.bati) return false; for (const q of this.debout_) { const p = q.d.o.position, c = V(p.x, 1.15, p.z).sub(o), l = c.dot(d); if (q.vide > 0 || l < 0 || l > max || Math.hypot(c.x - d.x * l, c.z - d.z * l) > 0.34 || Math.abs(c.y - d.y * l) > 0.75) continue; q.vide = 3.2; q.d.lacher(); this.a.son(p, 24, 'drap', 1.5, 0.8); this.a.son(p, 24, 'souffle', 1.4, 0.7); this.a.jet(o.clone().addScaledVector(d, l), 18, '#8f897c', { taille: 0.09, vitesse: 1.2, poids: 0.6 }); return true; }
    if (!this.C.la) return false; const { a, C } = this, [m, g] = C.viser(o, d, max); if (m < 0) return false; const p = o.clone().addScaledVector(d, m); this.entendu.copy(a.r.joueur.p);
    if (g && C.etat === 'inspire' && C.e > 0.3 && this.vient < 0) { a.gore.gicler(p, d.clone().multiplyScalar(-0.5).setY(0.4), 40, 1.3); this.souffle = 0; C.passer('touche'); this.repos = 7; this.etrangles++; a.r.retro.gel = 0.06; a.r.joueur.secousse = 0.6; if (this.q('h_gorge')) this.dire('Il s’étrangle. Dans la poitrine, quand il aspire.', 4); }
    else { a.gore.gicler(p, d.clone().multiplyScalar(-0.3).setY(0.3), 12, 0.8); a.son(p, 30, 'chair', 0.9); } return true;
  }
  private attraper() {
    const { a, C } = this, { r } = a; a.guide.taire(); a.tueur = 'hurleur'; if (r.mortel(4)) { r.mourir(); return; } const court = C.etat === 'court'; this.H.ecarter(r.joueur.p); a.prises.saisieH(C, () => { this.H.ecarter(null); a.tueur = ''; r.blesser(4, 0, 0); this.repos = 6; if (court) { C.p.z += 5; C.passer('court'); } else { const J = r.joueur.p, l = [ici(98, 6), ici(98, -6), ici(120, -6), ici(120, 6), ici(109, 0)].sort((p, q) => q.distanceTo(J) - p.distanceTo(J))[0]; r.plusTard(0.1, () => { C.but = l; this.errer = 6; }); } });
  }
  mourir(f: () => void, cri = false) { this.H.ecarter(this.a.r.joueur.p); if (cri) this.a.prises.mortCri(this.C, f); else this.a.prises.mortH(this.C, f); }
  /** Il chasse à l'oreille. */
  private chasser(dt: number) {
    const { a, C } = this, { r } = a, J = r.joueur, d = C.p.distanceTo(J.p), vu = this.vu(); this.repos -= dt; this.errer -= dt; if (J.bruit > 2) { this.entendu.copy(J.p); this.errer = 0; C.allure = 2.3; } else if (this.errer <= 0 && (J.vitesse > 4.4 || (d < 8 && J.vitesse > 1.9) || (vu && d < 11))) { this.entendu.copy(J.p); C.allure += ((J.vitesse > 4.4 ? 2.0 : 1.45) - C.allure) * Math.min(1, dt); } else C.allure += (1.1 - C.allure) * Math.min(1, dt * 0.5);
    if (this.errer <= 0) { C.but = this.entendu; if (C.p.distanceTo(this.entendu) < 1.6 && d > 3) { const w = Math.random() * 6.283; this.entendu.copy(J.p).add(V(Math.sin(w) * 6, 0, Math.cos(w) * 6)); this.entendu.x = Math.max(-7.6, Math.min(7.6, this.entendu.x)); this.entendu.z = Math.max(ici(122.5).z, Math.min(ici(95.5).z, this.entendu.z)); } } C.vers = vu && d < 12 ? r.cam.position : null;
    if (C.etat === 'marche' && vu && this.repos <= 0 && d < 17 && d > 2.2) { C.passer('inspire'); this.repos = 6.5; if (this.q('h_regle2')) this.montrerPilier(); } if (!C.agit && d < 1.75 && !J.pris && C.etat !== 'absent') this.attraper(); this.menace = Math.max(0.2, 0.75 * (1 - d / 18));
  }
  private montrerPilier() { const { a, C } = this, J = a.r.joueur.p, G = a.guide; G.demander({ touches: [], texte: 'Passe derrière un pilier !', urgent: true, progres: () => (C.etat === 'inspire' && this.vu() ? 0 : 1) }); void J; }
  /** Son souffle prend tout : les rideaux, les papiers, et lui. */
  private aspirer(dt: number) {
    const { a, C } = this, { r } = a, J = r.joueur; const I = C.etat === 'inspire' ? lisse(C.e, 0.1, 0.8) * (1 - lisse(C.e, INSPIRE - 0.12, INSPIRE)) : 0, K = C.etat === 'crie' ? -1.1 * (1 - lisse(C.e, 0.3, CRIE)) : 0; this.souffle = Math.max(I, this.chasse >= 0 ? this.fond : 0) + K; if (!r.jouable()) return; const k = Math.max(I, this.chasse >= 0 ? this.fond : 0); if (k > 0.02 && this.vu()) { const d = C.p.clone().sub(J.p).setY(0), l = d.length(); d.normalize(); J.v.addScaledVector(d, dt * k * (this.chasse >= 0 ? 15 : 12) * Math.max(0.25, 1 - l / 30)); J.secousse = Math.max(J.secousse, 0.22 * k); if (Math.random() < dt * 50 * k) { const p = J.p.clone().add(V((Math.random() - 0.5) * 3, 0.2 + Math.random() * 2, (Math.random() - 0.5) * 3)); r.part.jet(p, { n: 1, couleur: '#a7a292', taille: 0.035, vie: 0.9, vitesse: 7, etale: 0.12, dir: d, poids: 0, frein: 0.2 }); } }
  }

  // ---------------------------------------------------------------- à chaque image, toujours
  image(dt: number, t: number) {
    if (!this.bati || this.a.n > -100) return; const { a, H, C } = this, { r } = a; this.t += dt; if (r.jouable()) { C.avancer(dt, this.chasse >= 0 || this.vient >= 0 || this.passeT >= 0 ? null : a.chemins); } H.avancer(dt, t, this.souffle ? { p: C.p, k: this.souffle } : this.aC.y ? { p: this.aC, k: 0.9 } : null); for (const q of this.foule) q.avancer(dt); this.cri = Math.max(0, this.cri - dt);
    this.lumieres = this.lumieres.filter((q) => { q.t -= dt; if (q.t > 0) { q.l.f = q.t < 0.7 && Math.random() < 0.5 ? 0.8 : 0.05; return true; } q.l.f = 1; return false; }); r.son.fond('f_hospice', r.jouable() && C.etat !== 'inspire' ? 0.5 : 0, C.etat === 'inspire' ? 0.15 : 2); const E = a.elle; if (r.jouable() && E.la) E.avancer(dt);
  }
  airs(): Airs { return this.air_ ? { [this.air_]: 0.8 } : {}; }
  jauge() { return this.main > 0 && this.main < 1 ? barre(tr('La clé'), this.main, 'grand') : this.volet > 0 && this.volet < 1 ? barre(tr('Le volet'), this.volet, 'grand') : this.barreK > 0 && this.barreK < 1 ? barre(tr('La barre'), this.barreK, 'grand') : this.tenuT >= 0 ? barre(tr('La porte'), this.tient, 'grand') : ''; }
  /** On garde la touche, devant la chose. */
  private tenir(p: THREE.Vector3, d = 2) { const J = this.a.r.joueur; return !J.pris && J.touches.has('KeyQ') && Math.hypot(p.x - J.p.x, p.z - J.p.z) < d; }
  private regarde(p: THREE.Vector3) { const { r } = this.a, J = r.joueur, x = p.x - J.p.x, z = p.z - J.p.z, l = Math.hypot(x, z) || 1; return (x * r.regard.x + z * r.regard.z) / l > 0.62 && !r.couvert(r.cam.position, p.clone().setY(1.4)); }
  private noirs(l: Lampe[], d: number, f: () => void) { const { r } = this.a; this.fige = d; r.son.acte('coupure', 0.9); for (const q of l) q.f = 0; r.panne(d); r.plusTard(d * 0.55, f); r.plusTard(d, () => { for (const q of l) q.f = 1; }); }

  // ---------------------------------------------------------------- le déroulé
  scenario(dt: number, _t: number) {
    if (this.fin_) return; const { a, C } = this, m = this.m; this.menace = Math.max(0, this.menace - dt * 0.1); this.aspirer(dt); if (this.fige > 0) { this.fige -= dt; a.r.joueur.entrave = Math.min(a.r.joueur.entrave, 0.2); } if (this.vient < 0) a.pierre.vider(Math.max(0, a.pierre.k - dt * 0.011)); if (this.a.r.joueur.pris) return;
    if (m < 22.6 && !a.fait('h_sorti')) this.salle(m); else if (m < 58.6) this.couloir(dt, m); else if (m < 76.6) this.amphi(dt, m); else if (m < 94.6) this.morgue(dt, m); else if (m < 124.8 && this.chasse < 0) this.rideaux(dt); else if (m < 168.9 && !a.fait('h_dedans')) this.fuir(dt, m); else this.nef(dt, m); void C;
  }
  // A. Les lits
  private salle(m: number) {
    const { a, H } = this, { r } = a, J = r.joueur, L = H.lits, toutes = [H.L['salle5.6'], H.L['salle12.2'], H.L['salle18.8']];
    if (this.q('h_lits', m > 4.6)) { const q = L[5]; a.son(q.p0, 20, 'lit', 1.3, 0.8); r.plusTard(0.5, () => { q.mettre('assis'); a.son(q.p0, 26, 'surgit', 1.1, 1.1); a.son(q.p0, 20, 'drap', 1.4); r.peur.choc(0.3); J.secousse = 0.5; }); r.plusTard(2.5, () => { if (this.m < 20) { q.lacher(); a.son(q.p0, 20, 'drap', 1.2, 0.7); a.son(q.p0, 20, 'souffle', 1.2); } }); }
    if (this.q('h_noir', m > 9.6 && a.fait('h_lits'))) this.noirs(toutes, 1.0, () => { L.forEach((q, i) => { if (i > 1 && i !== 5) { q.mettre('assis'); } }); for (const i of [2, 7, 8, 11]) a.son(L[i].p0, 30, 'lit', 1.1, 0.8 + 0.07 * i); r.son.acte('h_gemit', 0.5, 1.3); r.peur.choc(0.35); });
    if (this.q('h_debout', m > 15.4 && a.fait('h_noir'))) { this.noirs(toutes, 1.7, () => { const J0 = J.p.z; L.forEach((q, i) => { if (i < 2 || i === 5) return; const k = i % 2 ? 1 : -1, n = Math.floor(i / 2), c = i > 7 ? V(k * (0.62 + 0.25 * (n % 2)), 0, J0 - 1.9 - (n - 4) * 1.5 - 0.6 * (i % 2)) : V(k * (1.1 + 0.3 * (n % 2)), 0, J0 + 1.7 + (3 - n) * 1.3); c.z = Math.max(ici(20.9).z, Math.min(ici(1).z, c.z)); q.mettre('debout', c); q.vers(J.p); }); }); for (const t of [0.25, 0.5, 0.7, 0.85]) r.plusTard(t, () => a.son(J.p.clone().add(V((Math.random() - 0.5) * 5, 0, (Math.random() - 0.5) * 5)), 16, 'main', 1.2, 0.8)); r.plusTard(1.72, () => { r.son.acte('coup', 1); r.sursaut(0.45); this.menace = 0.8; }); r.plusTard(3.4, () => this.dire('« Par ici. Vite. »', 2.4)); }
    if (a.fait('h_debout')) { // ils suivent, quand on ne les regarde pas
      for (const [i, q] of L.entries()) { if (q.forme !== 'debout') continue; const p = q.o.position, d = Math.hypot(p.x - J.p.x, p.z - J.p.z); if (d > 1.0 && d < 9 && !this.regarde(p)) { const k = (1.1 * 0.033) / d; if (p.z > J.p.z - 0.3) { p.x += (J.p.x - p.x) * k; p.z += (J.p.z - p.z) * k; } q.vers(J.p); if (Math.random() < 0.02) a.son(p, 12, i % 2 ? 'drap' : 'main', 0.8, 0.9); } } this.menace = Math.max(this.menace, 0.55); }
    if (this.q('h_sorti', m > 22.5 && a.fait('h_debout'))) { const p = a.porte('h_salle'); p.vite = 6; p.but = 0; a.son(p.g.position.clone().setY(1), 34, 'claque', 1.3); J.secousse = 0.5; this.point('hosp2'); for (const [t, g] of [[0.9, 1], [1.3, 1.3], [1.6, 1.6]]) r.plusTard(t, () => { a.son(ici(22, 0, 1.3), 30, 'h_porte', g); J.secousse = Math.max(J.secousse, 0.35 * g); }); r.plusTard(2.6, () => r.son.couper(0.05)); }
  }
  // B. Le couloir : la première fois
  private couloir(dt: number, m: number) {
    const { a, H, C } = this, { r } = a, J = r.joueur, G = a.guide; if (m < 22.7) J.p.z = ici(22.7).z;
    if (this.q('h_visage', m > 28.6)) { const p = ici(33, -1.5, 1.6), S = a.sereins[0]; S.poser(ici(33, -2.0), ici(33, 2)); S.p.y = 0; r.plusTard(0.05, () => { a.son(p, 30, 'frappe', 1.5); a.son(p, 30, 'cri', 1.2, 1.1); r.sursaut(0.35); }); S.vider(); this.face(p); }
    if (this.q('h_roule', m > 32.4)) { this.roule = 0; a.son(H.fauteuil.position, 40, 'h_roue', 1.2); } if (this.roule >= 0 && this.roule < 9) { const o = H.fauteuil, v = this.roule < 3.2 ? 1.25 * lisse(this.roule, 0, 0.8) * (1 - lisse(this.roule, 2.3, 3.2)) : 0, a0 = Math.floor(this.roule / 1.6); this.roule += dt; if (Math.floor(this.roule / 1.6) !== a0 && this.roule < 3.4) a.son(o.position, 40, 'h_roue', 1.1, 0.9); if (o.position.z < J.p.z - 1.1) o.position.z += v * dt; o.position.x += (0.95 - o.position.x) * dt * 0.5 * (v ? 1 : 0); for (const w of o.children) if (w.name === 'roue') w.rotation.x += (v * dt) / 0.3; if (this.roule > 3.6) o.rotation.y += (Math.atan2(J.p.x - o.position.x, J.p.z - o.position.z) - o.rotation.y) * Math.min(1, dt * 1.2); }
    // elle passe au fond. Et ce n'est pas elle qui revient
    if (this.q('h_elle', m > 33.4)) { const E = a.elle; E.aTorche = false; E.poser(ici(44.2, -0.35), J.p); E.regard = r.cam.position; r.plusTard(0.3, () => this.dire('« Cache-toi. »', 2.6)); r.plusTard(1.9, () => { r.panne(0.5); H.couloir[3].f = H.couloir[4].f = 0; E.vider(); r.plusTard(0.9, () => { if (!a.fait('h_passe')) this.montrer(); }); }); }
    if (this.passeT >= 0) this.passer(dt);
    if (!a.fait('h_passe') && a.fait('h_elle') && m > 43.4) J.p.z = ici(43.4).z; if (a.fait('h_passe')) { if (this.q('h_fond', m > 52)) { a.son(ici(44, 0, 1), 40, 'h_pas', 1.3); r.plusTard(0.5, () => a.son(ici(47, 0, 1), 40, 'h_pas', 1.5)); this.menace = 0.7; } }
    if (this.q('h_amphi', m > 58.4 && a.fait('h_passe'))) { this.fermer('h_couloir'); C.vider(); this.point('hosp3'); H.allumerOp(false); r.plusTard(1.2, () => { H.allumerOp(true); a.son(H.L.op.p, 40, 'h_lampe', 1.6); }); } void G;
  }
  private fermer(k: string) { const { a } = this, p = a.porte(k); p.vite = 6; p.but = 0; a.son(p.g.position.clone().setY(1), 34, 'claque', 1.3); a.r.joueur.secousse = 0.5; }
  /** Un visage, derrière un hublot, le temps de comprendre que c'en est un. */
  private face(p: THREE.Vector3) { const { a } = this, { r } = a, S = a.sereins[1]; S.accrocher({ p: p.clone().add(V(-0.09, 0, 0)), n: V(1, 0, 0), haut: V(0, 1, 0), dans: true }, { rayon: 0, patience: 1e9 }); r.plusTard(1.0, () => { r.panne(0.25); S.vider(); }); }
  private montrer() {
    const { a, H, C } = this, { r } = a, J = r.joueur, G = a.guide; C.placer(ici(50.5, 0), J.p); C.vers = r.cam.position; C.allure = 1.3; r.son.couper(0.03); this.passeT = 0; r.plusTard(0.25, () => { H.couloir[4].f = 1.3; H.couloir[3].f = 0.5; a.son(C.p, 60, 'h_pas', 1.6); r.peur.choc(0.4); }); r.plusTard(1.5, () => { G.but('Il aspire, puis il crie.<small>Sors de sa vue.</small>'); G.montrer('h_abri', H.R.abri, 'La chambre', { loin: 40 }); G.demander({ touches: [], texte: 'Cache-toi dans la chambre ouverte', urgent: true, progres: () => (J.p.x > 2 || a.fait('h_passe') ? 1 : 0) }); });
  }
  /** Il remonte le couloir, et il passe devant la porte. */
  private passer(dt: number) {
    const { a, H, C } = this, { r } = a, J = r.joueur, G = a.guide, t0 = this.passeT; this.passeT += dt; const T = this.passeT, q = (k: number) => t0 < k && T >= k, abri = J.p.x > 2.0; this.menace = 0.8; if (q(1.9)) C.passer('inspire'); if (q(1.9 + INSPIRE + CRIE + 0.05)) { C.etat = 'marche'; C.but = ici(20, 0); } if (q(8)) { if (this.vu()) { C.passer('inspire'); this.passeT = 2.4; } }
    if (C.etat === 'marche') { C.but = ici(20, 0); const pres = Math.abs(avance(C.p.z) - H0 - 39.2); C.allure = pres < 1.3 ? 0.5 : 2.3; C.vers = pres < 2.4 && abri ? r.cam.position : null; if (pres < 1.1 && this.q('h_sent')) { a.son(C.p.clone().setY(2), 20, 'renifle', 1.6, 0.7); r.son.couper(0.4); r.plusTard(1.1, () => a.son(C.p.clone().setY(2), 20, 'h_gemit', 1.3, 0.9)); } if (pres < 1.2 && abri && (J.vitesse > 2.2 || J.bruit > 2) && this.repos < 0) { C.passer('inspire'); this.repos = 6; } this.repos -= dt;
      if (C.p.distanceTo(J.p) < 1.7) this.attraper(); }
    if (C.la && avance(C.p.z) - H0 < 30.5) { r.panne(0.6); for (const l of H.couloir) l.f = 0; r.son.couper(0.05); C.vider(); this.passeT = -1; a.faits.add('h_passe'); G.montrer('h_abri', null); r.plusTard(1.2, () => { H.couloir[4].f = 1; a.son(H.couloir[4].p, 40, 'h_lampe', 1.2); G.but('Sors par le fond du couloir.'); G.montrer('h_s', a.porte('h_couloir').g.position.clone().add(V(0, 1.4, 0)), 'La porte', { loin: 60 }); }); }
  }
  // C. Le bras dans le ventre
  private amphi(dt: number, m: number) {
    const { a, H } = this, { r } = a, J = r.joueur, G = a.guide; if (m < 58.8) J.p.z = ici(58.8).z; if (!a.fait('h_cle')) {
      const regarde = r.cam.getWorldDirection(V()).y < 0.05; this.regardeT += dt; if (this.regardeT > 2.2 && m > 61 && (regarde || this.main > 0)) { this.regardeT = 0; H.tourner(J.p, 0.06 + 0.3 * this.main); if (this.q('h_tourne')) { r.son.acte('tourne', 1, 0.7); r.plusTard(1.6, () => this.dire('Ils ne regardaient pas par ici.', 3)); } }
      if (this.tenir(H.R.op, 1.9)) { const p0 = this.main; this.main += dt / 6.2; J.geste = 0.2; J.arme.pousser(); J.secousse = Math.max(J.secousse, 0.08); J.tangage += (-0.55 - J.tangage) * Math.min(1, dt * 3); this.bruitT -= dt; if (this.bruitT < 0) { this.bruitT = 0.55; a.son(H.R.op, 10, 'h_chair', 1.3, 0.8 + Math.random() * 0.3); a.gore.gicler(H.R.op, V((Math.random() - 0.5) * 0.6, 0.9, 0.6), 5, 0.5); } const q = (k: number) => p0 < k && this.main >= k; if (q(0.3)) { a.son(H.R.op, 12, 'souffle', 1.5, 0.8); H.operer.o.scale.y = 1.06; } if (q(0.52)) { H.L.op.f = 0.15; r.son.acte('tourne', 1.2, 0.8); r.plusTard(0.5, () => { H.L.op.f = 1; }); } if (q(0.74)) { a.son(H.R.op, 12, 'coeur', 1.6, 0.9); r.plusTard(0.5, () => a.son(H.R.op, 12, 'coeur', 1.8, 1)); this.dire('Son cœur bat.', 2); }
        if (this.main >= 1) { a.faits.add('h_cle'); G.vider(); this.main = 1; const S = a.sereins[0]; a.tueur = ''; a.prises.operation(S, H, () => this.cle()); } } else if (this.main > 0 && this.main < 1) this.main = Math.max(0.001, this.main - dt * 0.05); }
    else { this.menace = Math.max(this.menace, 0.5); }
    if (this.q('h_morgue', m > 76.5 && a.fait('h_cle'))) { this.fermer('h_amphi'); this.point('hosp4'); this.ouvrirTiroirs(); }
  }
  /** La lumière revient. Ils sont descendus. */
  private cle() {
    const { a, H } = this, { r } = a, S = a.sereins[0], J = r.joueur; S.vider(); r.son.mecanique('sec'); H.operer.o.visible = false; H.allumerOp(false); H.L.amphi1.on = H.L.amphi2.on = false; r.panne(1.9); r.son.couper(0.05); for (const t of [0.3, 0.55, 0.75, 0.95, 1.1, 1.25, 1.35]) r.plusTard(t, () => a.son(J.p.clone().add(V((Math.random() - 0.5) * 6, 0, (Math.random() - 0.5) * 6)), 20, 'racle', 1.1, 0.7 + Math.random() * 0.5)); r.plusTard(1.4, () => { H.descendus.visible = true; for (const p of H.public_) p.o.visible = false; }); r.plusTard(1.95, () => { H.allumerOp(true); H.L.amphi2.on = true; a.son(H.L.op.p, 40, 'h_lampe', 1.6); r.son.acte('coup', 1); r.sursaut(0.4); this.menace = 0.8; a.guide.but('Sors.'); a.guide.montrer('h_s', a.porte('h_amphi').g.position.clone().add(V(0, 1.4, 0)), 'La porte', { loin: 60 }); });
  }
  // D. La morgue
  private ouvrirTiroirs() { const { a, H } = this, { r } = a; r.plusTard(1.4, () => r.son.couper(0.1)); [...H.tiroirs].sort((p, q) => p.g.position.z - q.g.position.z).forEach((q, i) => r.plusTard(2.2 + i * 0.27 - 0.008 * i * i, () => { if (this.m > 95) return; q.but = 1; a.son(q.g.position, 50, 'h_tiroir', 1.5, 0.85 + Math.random() * 0.3); r.joueur.secousse = Math.max(r.joueur.secousse, 0.35); r.peur.choc(0.05); })); }
  private morgue(dt: number, m: number) {
    const { a, H } = this, { r } = a, J = r.joueur, G = a.guide; if (m < 76.9) J.p.z = ici(76.9).z;
    if (this.volet < 1 && this.tenir(H.R.manivelle, 1.7)) { if (this.q('h_leve')) { r.son.couper(0.05); H.L.morgue.on = H.L.morgue2.on = false; H.L.rouge.on = true; r.son.acte('coupure', 1); r.panne(0.8); [[78.4, -0.6, 1.0], [80, 1.3, 1.12], [83.2, 0.1, 0.92]].forEach(([n, x, v], i) => { const d = this.foule[i]; d.mettre('debout', ici(n, x)); d.vers(J.p); this.debout_.push({ d, v, s: 0, vide: 0 }); }); for (const q of H.tiroirs.slice(0, 3)) { const o = q.g.getObjectByName('drap'); if (o) o.visible = false; } r.plusTard(1.0, () => { a.son(ici(80), 40, 'lit', 1.2, 0.7); a.son(ici(79), 40, 'main', 1.4); G.but('Lève le volet.<small>Ils avancent quand tu ne les regardes pas. Une balle les vide.</small>'); }); }
      const v0 = this.volet; this.volet = Math.min(1, this.volet + dt / CRAN); H.manivelle.rotation.z -= dt * 3.4; H.volet.k = 0.5 * this.volet; J.geste = 0.15; this.bruitT -= dt; if (this.bruitT < 0) { this.bruitT = 0.42; a.son(H.R.manivelle, 30, 'h_cran', 1.2, 0.9 + Math.random() * 0.2); } if (v0 < 0.55 && this.volet >= 0.55) { this.volet = 0.55; r.panne(0.9); H.L.rouge.f = 0; r.son.acte('coupure', 1); r.plusTard(0.7, () => { H.L.rouge.f = 1; }); const l = this.debout_[0]; if (l && l.vide <= 0) { l.d.o.position.copy(ici(Math.min(m - 3.6, 89.6), 0.4)); r.plusTard(0.3, () => a.son(l.d.o.position, 16, 'drap', 1.6)); } }
      if (this.volet >= 1) { a.faits.add('h_volet'); G.taire(); G.but('Passe dessous !'); G.montrer('h_s', ici(94, 0, 0.8), 'Dessous'); G.demander({ touches: ['Ctrl'], texte: 'Baisse-toi pour passer dessous', urgent: true, progres: () => (this.m > 94.6 ? 1 : J.accroupi ? 0.5 : 0) }); } }
    for (const q of this.debout_) { if (q.vide > 0) { q.vide -= dt; if (q.vide <= 0) { q.d.mettre('debout', ici(77.6 + Math.random(), (Math.random() - 0.5) * 3)); q.d.vers(J.p); } continue; } const p = q.d.o.position, x = J.p.x - p.x, z = J.p.z - p.z, l = Math.hypot(x, z) || 1, vu = this.regarde(p); if (vu) { q.s = 0; continue; } const v = q.v * (1 + 0.45 * this.volet) * (m > 92 ? 1 : 1.3); p.x += (x / l) * v * dt; p.z += (z / l) * v * dt; if (Math.abs(p.x) < 1.9) p.x += (p.x < 0 ? 0 : 0); q.d.o.rotation.y = Math.atan2(x, z); q.d.o.rotation.z = 0.06 * Math.sin(this.t * 9 + q.v * 20); q.s += dt; if (q.s > 0.75) { q.s = 0; a.son(p, 20, 'main', 1.2, 0.8); if (Math.random() < 0.5) a.son(p, 14, 'drap', 1); }
      if (l < 0.95) { const S = a.sereins[0]; q.d.o.visible = false; S.poser(p.clone(), J.p); a.mordu(S, 3.2, () => { S.vider(); q.d.mettre('debout', ici(78, 0.5)); q.d.vers(J.p); for (const o of this.debout_) if (o !== q && o.d.o.position.distanceTo(J.p) < 5) o.d.o.position.copy(ici(80, -1)); }); return; } this.menace = Math.max(this.menace, 0.7 * (1 - l / 16)); }
    if (this.q('h_rideaux', m > 94.5 && a.fait('h_volet'))) { H.volet.k = 0; this.volet = 1; a.son(ici(94, 0, 1), 40, 'h_volet', 1.5); J.secousse = 1; for (const q of this.debout_) q.d.o.visible = false; this.debout_ = []; for (const [t, g] of [[0.8, 1.2], [1.15, 1.4], [1.9, 1.7]]) r.plusTard(t, () => { a.son(ici(94, 0, 1), 40, 'h_porte', g); J.secousse = Math.max(J.secousse, 0.3 * g); }); J.accroupi = false; this.point('hosp5'); r.plusTard(3.2, () => this.dire('« Il entend tout. »', 3)); }
  }
  // E. Les rideaux
  private rideaux(dt: number) {
    const { a, H, C } = this, { r } = a, J = r.joueur, m = this.m; if (m < 95) J.p.z = ici(95).z; this.chasser(dt); if (J.pris) return;
    if (this.q('h_ombre', m > 103)) { H.L.r2.f = 0; a.son(ici(m - 6, 3, 1), 30, 'drap', 1.5); r.plusTard(0.9, () => { H.L.r2.f = 1; }); }
    if (!a.fait('h_barre') && a.fait('h_pied') && this.tenir(H.R.barre, 2.1)) { this.barreK += dt / BARRE; J.geste = 0.2; J.bruit = Math.max(J.bruit, 1); H.barre.position.y = 1.15 + 0.4 * this.barreK; H.barre.rotation.z = 0.04 * Math.sin(this.t * 17); this.bruitT -= dt; if (this.bruitT < 0) { this.bruitT = 0.7; a.son(H.R.barre, 40, 'craque', 1.3, 0.8); this.entendu.copy(J.p); this.errer = 0; C.allure = Math.max(C.allure, 2.0); } if (this.barreK >= 1) { a.faits.add('h_barre'); H.barre.visible = false; r.son.acte('claque', 1.3, 0.8); this.ouvrirK = 0; a.guide.but('Cours !'); a.guide.montrer('h_s', null); this.chasse = 0; this.point6(); } } else if (this.barreK > 0 && this.barreK < 1) this.barreK = Math.max(0.001, this.barreK - dt * 0.12);
  }
  private ouvrirK = -1;
  private point6() { const { a, C } = this; C.vers = null; if (!C.agit) { C.passer('marche'); } a.r.plusTard(0.1, () => {}); }
  // F. La fuite
  private fuir(dt: number, m: number) {
    const { a, H, C } = this, { r } = a, J = r.joueur; if (this.ouvrirK >= 0) { this.ouvrirK += dt * 2.4; H.ouvrirBattants(Math.min(1, this.ouvrirK)); if (this.ouvrirK >= 1) this.ouvrirK = -1; } if (this.chasse < 0) this.chasse = 0;
    if (!a.fait('h_ferme')) { if (this.bati && C.la && C.etat !== 'court') { if (!C.agit && C.p.distanceTo(J.p) < 1.75 && m < 125) { this.attraper(); return; } C.but = J.p.clone(); } if (m > 125.6) { a.faits.add('h_ferme'); this.ouvrirK = -1; H.ouvrirBattants(0); a.son(ici(124, 0, 1), 40, 'claque', 1.5); C.vider(); r.son.couper(0.05); J.secousse = 0.5; this.point('hosp6'); } return; }
    if (m < 125.4) J.p.z = ici(125.4).z; if (this.q('h_calme', m > 129)) { r.plusTard(0.4, () => this.dire('« Ici ! La chapelle ! »', 3)); }
    if (this.q('h_enfonce', m > 133.4)) { for (const b of H.battants) { b.g.visible = false; b.b.bas = 900; b.b.haut = 901; } const p = ici(124, 0, 1.4); a.son(p, 90, 'h_porte', 2); a.son(p, 90, 'defonce', 1.5); a.son(p, 90, 'h_crie', 1.8, 1.1); for (let i = 0; i < 3; i++) a.gore.eclater(p.clone().add(V((i - 1) * 0.5, 0, 0)), V(0, 1.5, -5), 40, '#6e7368', 0.07); a.jet(p, 60, '#8f897c', { taille: 0.3, vitesse: 5, dir: V(0, 0.2, -1), poids: 1.2, vie: 1.8 }); J.secousse = 1; r.sursaut(0.6); C.placer(ici(123, 0), J.p, 'court'); C.allure = 5; this.chasse = 0.01; this.air_ = 'fuite'; a.guide.but('Cours !'); a.guide.montrer('h_s', ici(168, 0, 1.4), 'La chapelle', { loin: 80 }); a.porte('h_chapelle').vite = 1.4; a.guide.demander({ touches: ['Maj', '+', 'avant'], texte: 'Cours ! Contourne les brancards', urgent: true, progres: () => (J.vitesse > 4.8 ? 1 : 0) }); }
    if (!a.fait('h_enfonce')) return; this.chasse += dt; this.menace = 1; const d = C.p.distanceTo(J.p), c = this.chasse % 5.6; C.but = J.p; C.allure = 4.5 + Math.max(0, d - 8) * 0.7 - (d < 3.2 ? 0.7 : 0); const f0 = this.fond; this.fond = lisse(c, 2.6, 3.1) * (1 - lisse(c, 4.3, 4.6)); if (f0 === 0 && this.fond > 0) a.son(C.gueule(), 80, 'h_aspire', 1.9, 1.15); this.C.cotes = this.fond > 0.1 ? 1.2 : 0.3; if (Math.random() < dt * 0.9) a.son(C.gueule(), 60, 'h_gemit', 1.5, 1.2);
    for (const l of H.fuite) if (l.on && l.p.z > C.p.z - 1.5) { l.on = false; a.son(l.p, 50, 'eclat', 1.1); a.jet(l.p.clone(), 14, '#ffce8a', { taille: 0.02, vitesse: 3, eclat: 2.5 }); } if (d < 1.7) { this.fond = 0; this.attraper(); return; }
    const p = a.porte('h_chapelle'); if (m > 158 && p.but === 0) { p.but = 1; a.son(ici(168, 0, 1), 40, 'porte', 1.2); const E = a.elle; E.aTorche = false; E.poser(ici(171, 0.9), J.p); E.regard = r.cam.position; this.dire('« Vite ! »', 1.6); } if (this.q('h_dedans', m > 168.7)) { p.vite = 5; p.but = 0; this.fond = 0; a.elle.aller(ici(186.4, 0.2), 3.0); a.son(ici(168, 0, 1), 40, 'claque', 1.4); J.secousse = 0.8; this.tenuT = 0; this.tient = 0; this.air_ = 'fuite'; C.passer('pose'); C.cotes = null; C.p.copy(ici(166.3)); this.chasse = -1; a.guide.montrer('h_s', null); a.guide.but('Tiens la porte !'); a.guide.demander({ touches: ['agir'], texte: 'Reste appuyé : tiens la porte', urgent: true, progres: () => this.tient }); }
  }
  // G. La chapelle
  private chapelle() { const { a, H } = this, E = a.elle; E.aTorche = false; E.poser(H.R.elle, ici(170)); E.regard = null; this.air_ = ''; a.guide.montrer('h_s', H.R.place.clone().setY(1.2), 'Elle', { loin: 60 }); }
  private nef(dt: number, m: number) {
    const { a, H, C } = this, { r } = a, J = r.joueur, E = a.elle; if (m < 168.9 && this.vient < 0) J.p.z = ici(168.9).z;
    if (this.tenuT >= 0) { this.tenuT += dt; this.menace = 1; const ok = this.tenir(ici(168.6), 3); this.tient = ok ? Math.min(1, this.tient + dt / TENIR) : Math.max(0, this.tient - dt * 0.35); if (ok) { J.geste = 0.2; J.arme.pousser(); } this.bruitT -= dt; const p = a.porte('h_chapelle'); if (this.bruitT < 0) { this.bruitT = 0.62; a.son(ici(168, 0, 1.3), 40, 'h_porte', 1.7, 0.9 + Math.random() * 0.2); J.secousse = 0.8; a.jet(ici(168, 0, 1.6), 14, '#8a7a64', { taille: 0.08, poids: 2 }); if (!ok) { p.vite = 9; p.k = 0.16; } else p.k = Math.max(p.k, 0.05); }
      if (this.tient >= 1) { this.tenuT = -1; a.faits.add('h_tenu'); this.air_ = ''; C.vider(); a.guide.taire(); r.son.couper(0.1); this.point('hosp7'); } else if (this.tenuT > 7.5) { this.tenuT = -1; a.faits.delete('h_dedans'); p.poser(1); C.p.copy(ici(167.4)); a.tueur = 'hurleur'; r.mourir(); } return; }
    if (this.vient < 0) { if (this.q('h_bougies', m > 171)) r.plusTard(0.6, () => { r.son.acte('h_berce', 0.5); }); if (this.q('h_ruban', a.fait('h_tenu') && J.p.distanceTo(E.p) < 2.5 && E.la)) { a.guide.vider(); const D = ['« Tu trembles. »', '« Tiens. C’est mon ruban. »', '« Si tu m’oublies, tu le regardes. »', '« Il arrive. On joue à la statue ? »', '« Le premier qui bouge a perdu. »']; a.prises.donner(E, (n) => this.dire(D[n], n === 2 ? 3.6 : 3), (k) => { this.aC.copy(ici(168)).setY(k > 0 ? 1 : 0); for (const l of H.cierges) l.f = 1 - 0.55 * k * (0.7 + 0.3 * Math.random()); }, () => this.entrer()); } return; }
    // il vient. On ne peut plus rien, et on l'a encore en main
    this.vient += dt; const d = C.p.distanceTo(J.p), g = lisse(this.vient, 0, 13); C.but = J.p; C.allure = 1.0; C.vers = r.cam.position; J.entrave = mel(0.75, 0.04, g); a.pierre.vider(0.28 + 0.6 * g); J.arme.petrifier(0.28 + 0.6 * g); this.menace = 1; r.peur.niveau = Math.max(r.peur.niveau, 0.55 + 0.35 * g); H.cierges.forEach((l, i) => { if (l.on && i > 3 && l.p.z > C.p.z - 2.5) { l.on = false; if (l.flamme) l.flamme.visible = false; a.son(l.p, 30, 'souffle', 1.1, 0.8); } }); if ((this.bruitT -= dt) < 0) { this.bruitT = 2.6 - 1.2 * g; r.son.acte('craque', 0.5 + 0.5 * g, 0.5); } if (this.q('h_gele', this.vient > 8)) this.dire('Tes jambes ne répondent plus.', 3);
    if (d < 2.5 || this.vient > 19) this.fin();
  }
  private entrer() {
    const { a, H, C } = this, { r } = a, J = r.joueur, p = ici(168, 0, 1.4); this.aC.set(0, 0, 0); this.vient = 0; J.lacet = Math.PI; J.p.copy(H.R.place); J.p.y = 0; a.elle.faire('rien'); a.elle.face = 0; a.guide.but('Ne bouge plus.'); r.plusTard(0.9, () => { const q = a.porte('h_chapelle'); q.vite = 8; q.poser(1); a.son(p, 90, 'defonce', 1.8, 0.8); a.son(p, 90, 'h_porte', 2); J.secousse = 0.9; r.sursaut(0.4); a.jet(p, 60, '#8a7a64', { taille: 0.25, vitesse: 4, dir: V(0, 0.2, -1), poids: 1.2, vie: 1.8 }); }); C.placer(ici(166), J.p); r.plusTard(1.7, () => { C.passer('marche'); });
  }
  private fin() {
    const { a, H, C } = this, { r } = a; this.fin_ = true; a.guide.vider(); this.menace = 0; const D = ['« T’as gagné. »', '« T’as même pas bougé. »', '« … On peut arrêter, maintenant. »', '« Je reste un peu. »'];
    a.prises.statue(C, a.elle, (n) => this.dire(D[n], 3.4), (n) => { this.air_ = n as never; }, (s) => { const k = lisse(s, 4, 6.5); H.cierges.forEach((l, i) => { l.f = Math.max(0, 1 - lisse(s, 2.5 + i * 0.2, 4.5 + i * 0.2)); if (l.f < 0.02) { l.on = false; if (l.flamme) l.flamme.visible = false; } }); r.hemi.intensity = mel(0.3, 0.75, k); }, () => { r.changer('fin'); r.paupieres(0); r.son.couper(0.03); garder('demo', '1'); r.titre('Low Ruins', 'Il la cherche encore.', 7); r.plusTard(8.5, () => r.retour()); });
  }
}
void doux;
