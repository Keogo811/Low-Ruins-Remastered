// Chef d'orchestre : menu, boucle de jeu, image, commandes. L'histoire est dans arc1.ts.
import './acte/torsion';
import * as THREE from 'three';
import { Ciel, DIR_OEIL } from './ciel';
import { creerAlea, masque, type Obstacle } from './monde';
import { Joueur, VIE_MAX } from './joueur';
import { Son } from './son';
import { Retro } from './retro';
import { Cinema } from './cine';
import { Particules, Douilles } from './particules';
import { Peur } from './peur';
import { ARSENAL } from './arsenal';
import { Sang } from './sang';
import type { Objet } from './objets';
import { Decor } from './acte/decor';
import { lireMatieres } from './acte/matieres';
import { lireModeles } from './acte/modeles';
import { solActe } from './acte/plan';
import { Arc1, MIROIR, type Regie, type Reprise } from './arc1';
import { Accueil, reglage } from './accueil';
import { Musique, type Airs } from './musique';
import { changerLangue, garder, lire, surClavier, toucheAgir, tr, traduirePage } from './langue';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Une erreur doit toujours se voir. */
function erreur(m: string) { const e = $('erreur'); e.hidden = false; e.textContent = /WebGL/.test(m) ? tr('Ton navigateur n’a pas accès à la carte graphique. Active l’accélération matérielle dans ses réglages, ou essaie Chrome, Edge ou Firefox.') : tr('Le jeu a rencontré une erreur :') + ' ' + m; console.error(m); }
addEventListener('error', (e) => erreur(e.message));
addEventListener('unhandledrejection', (e) => erreur(String(e.reason)));

type Etat = 'menu' | 'cine' | 'jeu' | 'pause' | 'mort' | 'fin';

function lancer() {
  const rendu = new THREE.WebGLRenderer({ canvas: $<HTMLCanvasElement>('vue'), powerPreference: 'high-performance' });
  // petite puce graphique, ou carte déjà tombée une fois : on ménage la machine
  let puce = ''; try { const gl = rendu.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); puce = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { /* inconnu */ }
  const eco = lire('lr-eco') === '1' || /intel|iris|uhd graphics|radeon\(tm\) graphics|radeon graphics|basic render|mali|adreno|apple m1/i.test(puce);
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFShadowMap;
  const retro = new Retro(rendu); retro.neuf = true;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#1b2540', 0.026);
  const cam = new THREE.PerspectiveCamera(70, 1, 0.05, 3000); scene.add(cam);

  const obstacles: Obstacle[] = [], couvert = (a: THREE.Vector3, b: THREE.Vector3) => masque(obstacles, a, b);
  const ciel = new Ciel(creerAlea(1212)), part = new Particules(), son = new Son(), musique = new Musique(), decor = new Decor(); obstacles.push(...decor.obstacles); scene.add(ciel.groupe, decor.groupe); son.sobre = true;
  const regard = new THREE.Vector3(0, 0, -1);
  // le miroir : une seconde caméra, dans le dos
  const glace = new THREE.WebGLRenderTarget(520, 369, { samples: 4, type: THREE.HalfFloatType }), camDos = new THREE.PerspectiveCamera(56, 520 / 369, 0.3, 3000); camDos.layers.enable(MIROIR);
  const joueur = new Joueur(cam, obstacles, glace.texture), peur = new Peur(), douilles = new Douilles(), sang = new Sang($('sang'), $('douleur')); joueur.cinema = true; scene.add(part.points, joueur.corps.groupe, douilles.objet);

  // La lumière vient de l'œil.
  const hemi = new THREE.HemisphereLight('#6f86c4', '#2c2622', 0.5); scene.add(hemi);
  const soleil = new THREE.DirectionalLight('#b9caff', 2.7);
  soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.00025; soleil.shadow.normalBias = 0.012;
  Object.assign(soleil.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 230 });
  scene.add(soleil, soleil.target);
  // un peu de clarté sur l'arme et les mains, sinon à contre-jour
  const appoint = new THREE.PointLight('#c4e0dc', 0.42, 1.6, 1.2); appoint.position.set(-0.25, 0.3, 0.1); cam.add(appoint);
  // la tache d'une vieille lampe : un cœur chaud, des anneaux, un verre sale
  const verre = () => { const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d')!, g = x.createRadialGradient(256, 256, 0, 256, 256, 250); for (const [a, v] of [[0, 255], [0.12, 240], [0.3, 150], [0.42, 118], [0.5, 138], [0.58, 96], [0.72, 74], [0.8, 92], [0.88, 40], [1, 0]]) g.addColorStop(a, `rgb(${v},${v},${v})`); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, r = Math.random() * 230, q = 4 + Math.random() ** 3 * 60, X = 256 + Math.cos(a) * r, Y = 256 + Math.sin(a) * r, h = x.createRadialGradient(X, Y, 0, X, Y, q), v = 150 + Math.random() * 80; h.addColorStop(0, `rgb(${v},${v},${v * 0.96})`); h.addColorStop(1, '#fff'); x.fillStyle = h; x.fillRect(X - q, Y - q, q * 2, q * 2); } x.strokeStyle = 'rgba(150,150,150,.5)'; for (let i = 0; i < 6; i++) { x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(Math.random() * 512, Math.random() * 512); x.bezierCurveTo(Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512, Math.random() * 512); x.stroke(); } const c = new THREE.CanvasTexture(k); c.colorSpace = THREE.SRGBColorSpace; return c; };
  const lampe = new THREE.SpotLight('#e2f5e6', 0, 46, 0.56, 1, 0.62); lampe.position.set(0.05, 0.12, -1.1); lampe.target.position.set(0, -0.4, -12); lampe.castShadow = true; lampe.map = verre(); lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.camera.near = 0.25; lampe.shadow.bias = -0.0012; lampe.shadow.normalBias = 0.02; cam.add(lampe, lampe.target); let lampeOn = false, panne = 0;

  let etat: Etat = 'menu', t = 0, vie = VIE_MAX, sansCoup = 0, invincible = false, sens = 1, gachette = false, aFaire: { d: number; f: () => void }[] = [];

  // ---------------------------------------------------------- interface
  const texte = $('texte'); let finTexte = 0;
  const dire = (m: string, duree = 4.5) => { texte.textContent = tr(m); texte.classList.add('visible'); finTexte = t + duree; };
  const plusTard = (d: number, f: () => void) => { aFaire.push({ d, f }); };
  const changer = (e: Etat) => { etat = e; document.body.dataset.etat = e; if (e === 'pause') $('jouer').focus({ preventScroll: true }); else (document.activeElement as HTMLElement | null)?.blur(); };
  const cine = new Cinema(cam, dire); scene.add(cine.groupe); const { heros } = cine;
  const titre = (m: string, sous: string, d: number) => { const e = $('titre'); e.innerHTML = m ? `<span>${tr(m)}</span><small>${tr(sous)}</small>` : ''; e.classList.toggle('visible', !!m); if (m) setTimeout(() => e.classList.remove('visible'), d * 1000); };
  const paupieres = (k: number) => { const h = `${Math.max(0, 52 * (1 - k))}%`; for (const e of $('paupieres').children) (e as HTMLElement).style.height = h; };

  const encre = $<HTMLCanvasElement>('encre'), ctx = encre.getContext('2d')!; let derniereEncre = -1;
  /** Les coups reçus gribouillent les bords de l'écran. */
  const dessinerEncre = () => {
    const image = Math.floor(t * 9); if (image === derniereEncre) return; derniereEncre = image;
    const L = encre.width, H = encre.height, m = etat === 'mort' ? 1 : etat === 'jeu' ? Math.max(0, (VIE_MAX - vie) / VIE_MAX - 0.15) * 0.8 : 0; // jamais assez pour cacher le centre
    ctx.clearRect(0, 0, L, H); if (m <= 0) return;
    ctx.strokeStyle = '#030406'; ctx.lineJoin = 'bevel';
    for (let i = 0; i < 26 * m; i++) {
      const cote = i % 4, a = Math.random(), prof = (0.04 + (etat === 'mort' ? 0.22 : 0.12) * m * Math.random()) * Math.min(L, H);
      ctx.lineWidth = 1.5 + Math.random() * 4; ctx.beginPath();
      for (let k = 0; k < 16; k++) { const u = a + k * 0.012, v = (k & 1 ? 1 : 0) * prof * (0.6 + Math.random() * 0.7); ctx.lineTo(cote < 2 ? u * L : cote === 2 ? v : L - v, cote < 2 ? (cote ? H - v : v) : u * H); }
      ctx.stroke();
    }
  };

  // ---------------------------------------------------------- effets
  /** Place un son dans l'espace, autour de la tête. */
  const ici = (p: THREE.Vector3, portee: number, f: () => void) => { const dx = p.x - joueur.p.x, dz = p.z - joueur.p.z, d = Math.hypot(dx, dz); if (d > portee) return; const c = Math.cos(joueur.lacet), s = Math.sin(joueur.lacet); son.depuis([dx * c - dz * s, p.y - joueur.p.y - 1, dx * s + dz * c], (1 - d / portee) ** 1.3, f); };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), HAUT = V(0, 1, 0), POUSSIERE = '#b9ab90';
  joueur.surPas = (c) => { arc1.marcherSur(c, joueur.accroupi); if (arc1.poudreux) part.jet(V(joueur.p.x, joueur.p.y + 0.05, joueur.p.z), { n: c ? 7 : 3, couleur: POUSSIERE, taille: 0.07, vie: 0.9, vitesse: 0.4, etale: 0.6, dir: HAUT, poids: 0.3, frein: 2.4, rayon: 0.2 }); };
  joueur.surChute = (f) => { son.pas(true); part.jet(joueur.p.clone().setY(joueur.p.y + 0.05), { n: Math.min(26, f * 4), couleur: POUSSIERE, taille: 0.1, vie: 1, vitesse: 1.3, etale: 0.8, poids: 1, frein: 2, rayon: 0.4 }); };
  joueur.surSouffle = (i, genre, s) => son.respirer(i, genre, s);
  joueur.surCoeur = (s) => son.coeur(s);
  joueur.arme.surBruit = (n) => son.mecanique(n, joueur.arme.nom);
  joueur.arme.surEjection = () => { cam.updateMatrixWorld(true); const dr = V(Math.cos(joueur.lacet), 0, -Math.sin(joueur.lacet)); douilles.jeter(joueur.arme.ejection.getWorldPosition(V(0, 0, 0)), dr.multiplyScalar(1 + Math.random() * 0.8).add(V((Math.random() - 0.5) * 0.5, 2.4 + Math.random() * 0.9, (Math.random() - 0.5) * 0.5))); };
  douilles.surChoc = (p, f) => ici(p, 14, () => son.douille(f, false));
  const sursaut = (f: number) => { peur.choc(f); retro.bug = Math.max(retro.bug, 0.3 + f); joueur.secousse = Math.max(joueur.secousse, 0.35 + f); };

  // ---------------------------------------------------------- déroulé
  const nettoyer = () => { aFaire = []; retro.bug = retro.restes = 0; peur.vider(); joueur.pris = false; heros.groupe.visible = false; sang.vider(); };
  /** Prépare toutes les matières pendant l'écran noir : rien ne se compile plus en pleine partie. */
  const chauffer = () => { const lot = new THREE.Group(), l: THREE.Object3D[] = []; for (const g of [decor.groupe, joueur.arme.groupe]) g.traverse((o) => { if ((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Sprite).isSprite) l.push(o); }); lot.children = l; rendu.setRenderTarget(glace); void rendu.compileAsync(lot, cam, scene); rendu.setRenderTarget(null); };
  const ouvrir = (f: () => void) => { arc1.partir(lampe); nettoyer(); vie = VIE_MAX; joueur.arme.forcer('c96'); lampeOn = false; paupieres(1); f(); };
  /** Retour au dernier point de sauvegarde, depuis la pause. */
  const revenir = () => { agonie = false; nettoyer(); vie = VIE_MAX; arc1.reprendre(); changer('jeu'); };
  let agonie = false;
  const mourir = (mot = '') => {
    if (etat === 'mort' || agonie) return; agonie = true;
    arc1.agonie(mot, () => { agonie = false; paupieres(0); son.silence(2); changer('mort'); plusTard(2.6, () => { nettoyer(); vie = VIE_MAX; arc1.reprendre(); changer('jeu'); }); });
  };
  const lanceur = new THREE.Raycaster(), dirTir = V(0, 0, 0), bouche = V(0, 0, 0);
  const tirer = (tenu = false) => {
    if (etat !== 'jeu' || arc1.cache || arc1.soigne || joueur.pris) return; if (arc1.mine.large.enMer && (tenu || arc1.mine.large.cliquer())) return; const f = joueur.arme.fiche; if (tenu && f.mode !== 'auto') return; const r = joueur.tirer(); if (!r) return;
    if (r === 'vide') { if (!tenu || f.mode === 'auto') son.clic(); if (joueur.arme.poche <= 0) dire('Plus une balle. Cours, cache-toi, ou F.', 4); joueur.arme.recharger(joueur.stress); return; } if (r === 'enraye') { if (!tenu) son.clic(); peur.choc(0.06); dire('Enrayé ! R pour dégager la culasse.', 4); return; }
    cam.updateMatrixWorld(true); joueur.arme.bouche.getWorldPosition(bouche); cam.getWorldDirection(dirTir); son.tir(joueur.arme.nom, f.son, 1); retro.eclair = Math.min(1, 0.55 + f.flamme * 0.35);
    const gros = f.flamme, jet = (n: number, couleur: string, o: Partial<import('./particules').Jet>) => part.jet(bouche, { n: Math.round(n * gros), couleur, taille: 0.03, vie: 0.13, vitesse: 13, etale: 0.13, dir: dirTir, poids: 0, ...o });
    jet(16, '#ffc470', { eclat: 2.4, taille: 0.03 * gros }); jet(6, '#ff9a40', { taille: 0.018, vie: 0.5, vitesse: 6, etale: 0.35, poids: 7, eclat: 2 }); jet(f.mode === 'auto' ? 5 : 17, '#8fa09e', { taille: 0.1, vie: 1.5, vitesse: 2.1, etale: 0.2, poids: -0.4, frein: 3.4 });
    const visee = joueur.arme.visee, base = (1 - visee * 0.9) * (f.dispersion + joueur.vitesse * 0.003 + joueur.stress * 0.01), axe = dirTir.clone(), mur = () => { lanceur.set(cam.position, dirTir); lanceur.far = f.portee; return lanceur.intersectObjects(decor.cibles, false)[0]; };
    if (arc1.touche13(cam.position, axe, mur()?.distance ?? f.portee, f.degats)) { arc1.tirer(); return; }
    dirTir.x += (Math.random() - 0.5) * 2 * base; dirTir.y += (Math.random() - 0.5) * 2 * base; dirTir.z += (Math.random() - 0.5) * 2 * base; dirTir.normalize(); const m = mur();
    if (m) { part.jet(m.point, { n: 12, couleur: '#b9b6ae', taille: 0.05, vie: 0.7, vitesse: 2.4, etale: 0.7, dir: axe.clone().negate(), poids: 7 }); part.jet(m.point, { n: 4, couleur: '#8b8883', taille: 0.17, vie: 1.4, vitesse: 0.6, etale: 0.8, poids: 0.1, frein: 2.5 }); if (m.distance < 50) ici(m.point, 60, () => son.impact()); }
    arc1.tirer();
  };

  // ---------------------------------------------------------- l'arc I
  const regie: Regie = { lampe: () => lampeOn && panne <= 0, couperLampe: () => { if (lampeOn) { lampeOn = false; son.clic(); } }, allumer: () => { lampeOn = true; }, vie: () => vie, panne: (s) => { panne = s ? Math.max(panne, s) : 0; }, obstacles, couvert, cam, scene, joueur, cine, son, peur, part, retro, ciel, hemi, soleil, regard, dire, plusTard, ici, titre, paupieres, sursaut,
    mourir, gicler: (c, f) => sang.gicler(c, f), mortel: (d) => !invincible && vie <= d, soigner: (n) => { vie = Math.min(VIE_MAX, vie + n); }, retour: () => location.reload(), changer: (e) => changer(e),
    blesser: (d, x, z) => { if (!invincible) vie -= d; sansCoup = 0; sang.gicler(joueur.heurter(x, z, 1.6), 1); son.blesse(2); peur.choc(0.3); if (vie <= 0) mourir(); },
    fin: () => { document.exitPointerLock?.(); document.body.dataset.etat = 'credits'; }, jouable: () => etat === 'jeu', temps: () => t };
  const arc1: Arc1 = new Arc1(regie, decor), objets = arc1.objets;
  let vise_: Objet | null = null; const dirObj = V(0, 0, 0); let inviteVue = '';
  /** L'objet qu'on regarde, à portée de main. */
  const vivreObjets = () => {
    let m = 0.66; vise_ = null; if (etat === 'jeu' && !joueur.pris) { cam.getWorldDirection(dirObj); for (const o of objets) { if (!o.actif()) continue; const x = o.p.x - cam.position.x, y = o.p.y - cam.position.y, z = o.p.z - cam.position.z, l = Math.hypot(x, y, z); if (Math.hypot(x, z) > o.portee) continue; const c = (x * dirObj.x + y * dirObj.y + z * dirObj.z) / l; if (c > m) { m = c; vise_ = o; } } }
    const q = (vise_ as Objet | null)?.texte() ?? ''; if (q !== inviteVue) { inviteVue = q; if (q) $('invite').innerHTML = `<b>${toucheAgir()}</b>` + tr(q); $('invite').classList.toggle('visible', !!q); }
  };
  const interagir = () => { if (vise_ && etat === 'jeu') vise_.faire(); };

  // ---------------------------------------------------------- un pas de temps
  /** La musique du moment. La plupart du temps : rien. */
  const airs = (): Airs => { if (document.body.dataset.etat === 'credits') return { main: 0.9 }; if (etat === 'menu') return accueil.ouvert ? { menu: 0.8 } : {}; const l = arc1.airs(); if (etat === 'mort') for (const n of Object.keys(l) as (keyof Airs)[]) l[n]! *= 0.25; return l; };
  const avancer = (dt: number) => {
    if (etat === 'pause') return; t += dt;
    const dus = aFaire.filter((x) => (x.d -= dt) <= 0); aFaire = aFaire.filter((x) => x.d > 0); dus.forEach((x) => x.f());
    if (t > finTexte) texte.classList.remove('visible');
    cam.getWorldDirection(regard); regard.y = 0; regard.normalize();
    const libre = etat === 'jeu', mt = dt * arc1.allure; peur.avancer(dt, libre ? Math.min(1, 0.05 + (1 - vie / VIE_MAX) * 0.3 + arc1.menace + (lampeOn && panne <= 0 ? 0 : 0.12)) : 0, false); if (!libre) peur.niveau *= Math.exp(-dt * 1.5);
    joueur.stress = peur.niveau; joueur.miroir = libre && joueur.touches.has('KeyE') && joueur.aMiroir;
    joueur.avancer(dt, t, libre); if (gachette && libre) tirer(true); vivreObjets(); panne = Math.max(0, panne - dt);
    if (etat === 'mort') cam.rotation.z += 0.12;
    cine.avancer(dt); arc1.avancer(dt, t); const orage = etat === 'menu' ? arc1.accueillir(dt, t, lampe, accueil.curseur) : 0; if (etat === 'menu') accueil.eclairer(orage, dt); sansCoup += dt; if (sansCoup > 20 && vie < 2 && libre) { vie = 2; }
    son.zone = arc1.clos ? 'clos' : 'oasis'; son.tension = libre ? Math.min(1, peur.niveau * 0.55) : 0.15; son.avancer(dt, 99, 0); musique.avancer(dt, airs());
    // braises et cendres portées par le vent
    trainee -= dt; if (trainee < 0 && arc1.braises) { trainee = 0.09; const a = Math.random() * 6.283, d = 3 + Math.random() * 20; part.jet(V(cam.position.x + Math.cos(a) * d, cam.position.y - 1 + Math.random() * 4, cam.position.z + Math.sin(a) * d), { n: 1, couleur: Math.random() < 0.3 ? '#d9683a' : '#a89b84', taille: 0.045, vie: 5, vitesse: 0.6, etale: 0.6, dir: V(0.8, 0.5, 0.2), poids: -0.12, frein: 0.1, eclat: 1.3 }); }
    if (joueur.arme.chaleur > 0.35 && Math.random() < dt * 26 * joueur.arme.chaleur) { joueur.arme.bouche.getWorldPosition(bouche); part.jet(bouche, { n: 1, couleur: '#93a5a3', taille: 0.03, vie: 1.5, vitesse: 0.12, etale: 0.3, dir: HAUT, poids: -0.5, frein: 0.6 }); }
    part.avancer(mt); douilles.avancer(dt); ciel.suivi = etat === 'menu' ? accueil.regard(dt, cam, DIR_OEIL) : null; ciel.avancer(dt, t, cam.position, false);
    retro.bug = Math.max(retro.bug - dt * 1.5, 0); retro.peur = libre ? joueur.stress * (arc1.n > 6296 ? 0.45 : 1) : retro.peur * Math.exp(-dt * 3); retro.coeur = joueur.coeurBat; if (peur.niveau > 0.7 && Math.random() < dt * 0.22) retro.bug = 0.3; retro.avancer(dt);
    if (etat !== 'menu') lampe.intensity = lampeOn && panne <= 0 && (libre || etat === 'mort') ? 28 : panne > 0 && lampeOn && Math.random() < 0.06 ? 5 : 0;

    // la carte d'ombres suit la caméra, par crans pour éviter le scintillement
    soleil.target.position.set(Math.round(cam.position.x / 4) * 4, 0, Math.round((cam.position.z - 16) / 4) * 4); soleil.position.copy(DIR_OEIL).multiplyScalar(120).add(soleil.target.position);
    const A = joueur.arme; $('munitions').textContent = A.desarmee ? '' : (A.recharge ? '· · ·' : A.enraye ? '✕' : A.fiche.chargeur > 20 ? String(A.balles) : '❘'.repeat(A.balles) || '0') + (A.reserve ? `  / ${A.poche}` : '');
    const el = $('etat'); el.textContent = tr('Accroupi'); el.classList.toggle('visible', libre && joueur.accroupi && !arc1.cache);
    $('viseur').style.opacity = String(libre ? 0.6 * (1 - A.visee) * (1 - A.miroir) : 0);
    dessinerEncre();
  };
  let trainee = 0; /** Le reflet se dessine une image sur deux, sans refaire les ombres portées. */ let tourGlace = 0;
  const image = () => {
    arc1.mine.large.arc5.refletFin(rendu); if (joueur.arme.miroir <= 0.04) tourGlace = 0; else if (etat === 'jeu' && tourGlace++ % 2 === 0) { // reflet : on rend ce qu'il y a derrière
      const v = joueur.corps.groupe.visible, li = lampe.intensity; joueur.corps.groupe.visible = joueur.arme.groupe.visible = false; camDos.position.copy(cam.position); camDos.rotation.set(-cam.rotation.x * 0.5 - 0.03, cam.rotation.y + Math.PI + 0.1, 0, 'YXZ'); arc1.refleter(true); lampe.intensity = 0;
      rendu.shadowMap.autoUpdate = false; rendu.setRenderTarget(glace); rendu.render(scene, camDos); rendu.setRenderTarget(null); rendu.shadowMap.autoUpdate = true; arc1.refleter(false); lampe.intensity = li; joueur.corps.groupe.visible = v; joueur.arme.groupe.visible = true;
    }
    retro.dessiner(scene, cam, t);
  };

  const taille = () => { retro.redimensionner(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); encre.width = innerWidth; encre.height = innerHeight; };
  addEventListener('resize', taille); taille();

  // ---------------------------------------------------------- commandes
  const vue = rendu.domElement; let capture = false, glisse = false, avantPause: Etat = 'jeu';
  const capturer = async () => { try { await vue.requestPointerLock(); } catch { console.warn('Souris non capturée : maintiens le clic pour regarder.'); } };
  const pauser = () => { gachette = false; avantPause = etat; document.body.classList.toggle('sauve', etat === 'jeu'); joueur.touches.clear(); joueur.vise = false; changer('pause'); son.pause(); musique.pause(); };
  document.addEventListener('pointerlockchange', () => { const avait = capture; capture = document.pointerLockElement === vue; if (avait && !capture && (etat === 'jeu' || etat === 'cine')) pauser(); });
  const lancer = (id: string, f: () => void) => { $(id).onclick = () => { son.demarrer(); void capturer(); accueil.volet(''); f(); }; };
  lancer('jouer', () => changer(avantPause)); lancer('sauvegarde', revenir); lancer('arc1', () => ouvrir(() => arc1.commencer())); lancer('arc2', () => ouvrir(() => arc1.mine.commencer())); lancer('arc3', () => ouvrir(() => arc1.mine.large.commencer())); lancer('arc4', () => ouvrir(() => arc1.mine.large.arc4.commencer())); lancer('arc5', () => ouvrir(() => arc1.mine.large.arc5.commencer())); lancer('ville2', () => ouvrir(() => arc1.commencerDemo())); $('monstres').onclick = () => { son.demarrer(); accueil.volet(''); ouvrir(() => arc1.visiter()); };
  $('retour').onclick = () => location.reload(); for (const b of document.querySelectorAll<HTMLElement>('.fermer')) b.onclick = () => accueil.volet('');
  $('langue').onclick = changerLangue; surClavier.push(traduirePage);
  const force = () => { const v = +$<HTMLInputElement>('volume').value; son.regler(v); musique.volume = v * +$<HTMLInputElement>('volmus').value; };
  reglage('sens', (v) => { sens = +v; }); reglage('volume', force); reglage('volmus', force); reglage('doux', (v) => { retro.doux = !!v; }, 'change'); reglage('finesse', (v) => { retro.acte.hauteur = +v * 1.5; taille(); }, 'change');
  $<HTMLInputElement>('invincible').onchange = (e) => { invincible = (e.target as HTMLInputElement).checked; };
  // deux appuis rapprochés sur une direction : esquive
  const DIRS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], ShiftLeft: [0, -1], ShiftRight: [0, -1] }; let dernierAppui = '', quandAppui = -9, ctrlDepuis = 0;
  const appuyer = (c: string) => { const d = DIRS[c]; if (!d || !arc1.pouvoir) return; if (c === dernierAppui && t - quandAppui < 0.27) { quandAppui = -9; if (joueur.esquiver(d[0], d[1])) arc1.elancer(); } else { dernierAppui = c; quandAppui = t; } };
  // Ctrl + une lettre ferme ou recharge la page dans certains navigateurs : on demande avant de quitter
  addEventListener('beforeunload', (e) => { if (etat === 'jeu' && capture) e.preventDefault(); });
  let dernierCran = 0; addEventListener('wheel', (e) => { if (etat !== 'jeu' || Math.abs(e.deltaY) < 1 || e.timeStamp - dernierCran < 140) return; dernierCran = e.timeStamp; arc1.tourner(); }, { passive: true });
  addEventListener('keydown', (e) => {
    if (etat !== 'jeu' && etat !== 'cine') return; if (e.ctrlKey) e.preventDefault();
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (etat === 'jeu') { joueur.touches.add(e.code); if (!e.repeat) { if (e.code.startsWith('Control')) { joueur.accroupi = !joueur.accroupi; ctrlDepuis = joueur.accroupi ? e.timeStamp : 0; } if (e.code === 'KeyF') arc1.lamer(); if (e.code === 'KeyQ') interagir(); if (e.code === 'KeyH') arc1.soigner(); if (e.code === 'Digit1' || e.code === 'Digit2') arc1.choisir(+e.code[5] - 1); appuyer(e.code); } }
    if (e.code === 'KeyR' && etat === 'jeu') joueur.arme.recharger(joueur.stress);
    if (e.code === 'KeyL' && etat === 'jeu' && !e.repeat) { lampeOn = !lampeOn && arc1.eclairable; son.clic(); }
    if (e.code === 'KeyT' && etat === 'jeu') joueur.arme.jouer('inspecte');
    if (e.code === 'Enter' && etat === 'cine' && !e.repeat) cine.arreter();
    if (e.code === 'Escape' && !capture) pauser();
  });
  addEventListener('keyup', (e) => { joueur.touches.delete(e.code); if (e.code.startsWith('Control') && ctrlDepuis && e.timeStamp - ctrlDepuis > 350) joueur.accroupi = false; }); // bref : on reste accroupi ; maintenu : on se relève en lâchant
  addEventListener('blur', () => { joueur.touches.clear(); joueur.vise = false; gachette = false; });
  vue.addEventListener('contextmenu', (e) => e.preventDefault());
  vue.addEventListener('mousedown', (e) => { if (e.button === 2) { joueur.vise = etat === 'jeu'; return; } if (e.button) return; if (!capture) { glisse = true; void capturer(); } if (etat === 'jeu') { gachette = true; tirer(); } });
  addEventListener('mouseup', (e) => { if (e.button === 2) joueur.vise = false; else { glisse = false; gachette = false; } });
  addEventListener('mousemove', (e) => { if ((capture || glisse) && etat === 'jeu') joueur.tourner(e.movementX, e.movementY, 0.0021 * sens); });

  // ---------------------------------------------------------- la carte graphique peut lâcher : on ne perd rien
  rendu.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); manuel = true; garder('lr-eco', '1'); son.pause(); musique.pause(); if (document.pointerLockElement) document.exitPointerLock(); joueur.touches.clear(); changer('pause'); const p = $('panne'); p.hidden = false; const b = p.querySelector('button')!; b.onclick = () => { location.reload(); }; b.focus(); });
  const partie = Arc1.lire(), suite = $<HTMLButtonElement>('continuer'); if (partie) { suite.hidden = false; const n = +(/[2-5]$/.exec(partie.q)?.[0] ?? 1), nom = ['Arc I', 'Arc II', 'Arc III', 'Arc IV', 'Arc V'][n - 1]; suite.querySelector('span')!.textContent = nom; suite.dataset.propos = 'Reprends là où tu t’es arrêté.'; } lancer('continuer', () => ouvrir(() => arc1.continuer()));
  // jeu.html#theatre4 : reprendre l'arc IV à un endroit précis, sans partie enregistrée
  const lieu = /^#(ecole4|etages4|corniche4|place4|theatre4|sourire4|ciel5|ombre5|foule5|maison5|mere5|champ5|tenir5|fuite5|stone5|pupille5)$/.exec(location.hash)?.[1]; if (lieu) { suite.hidden = false; suite.querySelector('span')!.textContent = lieu.endsWith('5') ? 'Arc V' : 'Arc IV'; suite.dataset.propos = 'Reprends là où tu t’es arrêté.'; lancer('continuer', () => ouvrir(() => { if (lieu.endsWith('5')) arc1.mine.large.arc5.commencer(); else arc1.mine.large.arc4.commencer(); cine.arreter(); arc1.garder(lieu as Reprise); arc1.continuer(); })); }

  // ---------------------------------------------------------- accueil
  const accueil: Accueil = new Accueil({ reveiller: () => son.demarrer(), note: (m) => son.notes([m], 1, 0.35), ouvrirYeux: () => { document.body.classList.add('eveil'); paupieres(1); setTimeout(() => document.body.classList.remove('eveil'), 2800); } });

  // ---------------------------------------------------------- boucle
  let avant = performance.now(), lent = 0, manuel = false;
  const boucle = (n: number) => {
    if (manuel) return;
    requestAnimationFrame(boucle);
    const dt = Math.max(0, Math.min(0.05, (n - avant) / 1000)); avant = n; avancer(dt); image();
    decor.ombres = !eco && retro.acte.hauteur > 500;
    // machine lente : on baisse la définition plutôt que la fluidité
    lent = dt > 0.026 ? lent + dt : Math.max(0, lent - dt);
    if (lent > 3 && retro.acte.hauteur > 450) { retro.acte.hauteur -= 90; lent = 0; taille(); }
  };
  // Prise pour les tests automatiques et pour la console du navigateur
  (window as unknown as Record<string, unknown>).jeu = {
    arc1, decor, scene, lampe, joueur, rendu, cam, avancer, image, tirer, changer, ciel, cine, part, retro, monde: { obstacles, couvert }, peur, son, sang, objets, interagir, appuyer, plusTard, dire, accueil, musique, hauteur: solActe, mode: 'sable',
    commencer: () => ouvrir(() => arc1.commencer()), descendre: () => ouvrir(() => arc1.mine.commencer()), essayerRefonte: () => ouvrir(() => arc1.commencerDemo()), visiter: () => ouvrir(() => arc1.visiter()),
    set vie(n: number) { vie = n; }, get vie() { return vie; }, set gachette(b: boolean) { gachette = b; }, arreter: () => { manuel = true; }, get etat() { return etat; },
  };
  son.preparer('c96', ARSENAL.c96.son); arc1.entrer(); chauffer(); paupieres(0); changer('menu'); if (eco) { retro.acte.cible.samples = 0; rendu.setPixelRatio(1); if (!lire('finesse')) { retro.acte.hauteur = Math.min(retro.acte.hauteur, 560); } taille(); } requestAnimationFrame(boucle);
}

// Laisse l'écran de chargement s'afficher avant de bâtir le monde
traduirePage();
setTimeout(async () => { try { await Promise.all([lireMatieres(), lireModeles()]); lancer(); } catch (e) { erreur(e instanceof Error ? e.message : String(e)); } }, 60);
