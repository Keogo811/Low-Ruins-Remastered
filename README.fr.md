# Low Ruins Remastered

**Game made by Keogo** · [English](README.md)

![La rue](docs/images/street.jpg)

Le ciel s'est brisé comme un miroir. Derrière, un œil regarde et ne fait rien. Les gens ont durci là où ils étaient. Un soldat qui a perdu la raison, et presque toute sa peur, est certain que sa petite sœur est encore en vie.

**Low Ruins Remastered** est un jeu d'horreur à la première personne, refait depuis zéro d'après [Low Ruins](https://github.com/Keogo811/Low-Ruins). Il est repris arc par arc, et seul ce qui a été refait se trouve ici. **En cours de création.**

Pour jouer : télécharger [`dist/jeu.html`](dist/jeu.html) (environ 38 Mo) et double-cliquer dessus, dans Chrome, Edge ou Firefox. Il faut un clavier et une souris. Un casque aide.

**Attention :** sursauts, sons forts, flashs, sang et corps à corps violents. « Effets doux », dans les réglages, atténue les flashs et les déformations.

## Ce qu'il contient

- **Arc I : le sable.** Une tranchée, une plaine de soldats de pierre, une ferme trop calme, une église, une crypte, une tempête.
- **Arc II : le puits.** Une mine sous le sable, et quelqu'un à suivre. Il suit l'arc I ; le menu permet d'y aller directement. Compter une bonne demi-heure la première fois.
- **Démo Remastered.** Quelques minutes dans une rue sous la pluie, un immeuble, un marché sous des draps blancs.
- **Galerie.** Huit monstres du jeu d'origine, sculptés à nouveau. On tourne autour, et on juge.

## Ce qui te poursuit

**Stone.** Ton uniforme, en pierre. Les balles le ralentissent, rien ne le tue. Parfois, ce n'est qu'une statue aux yeux éteints. Il passe par les fenêtres, les murs et les toits, et ce que tu as vu au bout de la rue n'y était peut-être pas. Il ne t'attrape jamais, et ne fouille jamais ta cachette, deux fois de suite de la même façon. Glisse-toi sous un drap vide, près d'une bougie, et ne respire plus.

**L'Ombre.** Un visage de marbre calme, sur une bouche qui ne l'est pas. Elle se cache dans le sol, dans les murs, au plafond, et elle bondit. Deux de ses coups te tuent. Ton couteau a besoin de trois luttes : la gorge, le masque, la fin.

**Le Vitrier** (arc II). Il est fait du même cristal que la veine où il vit, et il ne bouge que si tu bouges. À l'œil, il n'y a rien. L'éclat de miroir le montre ; ensuite, tu le devines quelques secondes, puis il s'efface de nouveau.

**L'Appât** (arc II). Elle a la même robe, la même torche, les mêmes gestes. Rien ne la distingue à l'œil nu. La suivre coûte presque toute ta vie.

**La Couseuse** (arc II). On sent ses mains avant de la voir. Elle est aveugle et sourde. Ses fils sentent pour elle : touche-en un, elle vient. Une balle dans un fil, au loin, l'envoie là-bas.

**La Ronde** (arc II). Six sœurs de pierre, dans une salle sans lumière. Elles n'avancent que dans le noir, et ta pile est fatiguée. La sortie est derrière la pierre qui frappe trois coups.

**Le Géant** (arc II). Il joue aux petits soldats. Il ne sait pas que tu es là, et c'est tout le danger.

**Le Veilleur** (arc II). Il ne te poursuit pas. Il ne te regarde même pas.

## La petite sœur

Dans l'arc II, elle marche devant, sa torche à la main. Elle attend, s'ennuie, joue à la marelle, fait l'équilibre sur les rails, se bouche les oreilles quand tu tires. Elle remarque ce que tu fais : la lampe qui clignote, une blessure, un pansement de travers. Elle ne dit jamais deux fois la même chose. Elle ne touche à rien, les monstres ne la voient pas, aucun miroir ne la montre. Près de sa flamme, la pierre recule.

![Le Veilleur](docs/images/watcher.jpg)

| ![La salle de minerai](docs/images/minerals.jpg) | ![L'atelier de la Couseuse](docs/images/seamstress.jpg) |
|---|---|
| La salle de minerai | L'atelier de la Couseuse |
| ![Le géant qui joue](docs/images/giant.jpg) | ![La mer](docs/images/sea.jpg) |
| Le géant qui joue | La mer |

| ![La marelle](docs/images/hopscotch.jpg) | ![L'éclat](docs/images/mirror.jpg) |
|---|---|
| La marelle | Ce que l'éclat montre, et ce qu'il ne montre pas |

| ![Sous le drap](docs/images/hiding.jpg) | ![La lutte](docs/images/struggle.jpg) |
|---|---|
| Sous le drap | La lutte |

![La galerie](docs/images/monsters.jpg)

## Commandes

| Action | Touche |
|---|---|
| Marcher | ZQSD ou flèches |
| Courir, sauter | Maj, Espace |
| Tirer, viser | Clic gauche, clic droit |
| Recharger, désenrayer | R |
| Couteau, parer | F, quand le coup part |
| Éclat de miroir | E, maintenir |
| Bandage | H |
| Retenir son souffle, sous un drap | Espace, maintenir |
| Se baisser | Ctrl |
| Esquiver | Deux fois une direction, ou deux fois Maj pour bondir en avant, une fois le pouvoir obtenu |
| Agir, ramasser | A (Q en QWERTY) |
| Lampe, inspecter l'arme | L, T |
| Passer une scène | Entrée |
| Pause | Échap |

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `src/arc1.ts` | Le déroulé de l'arc I et de la démo |
| `src/arc2.ts` | Le déroulé de l'arc II : chemin de la petite sœur (`CHEMIN`), scènes, textes |
| `src/arc2b.ts` | L'atelier, la salle de minerai, le géant, les cent secondes |
| `src/acte/grottes.ts` | Le décor de ces quatre salles |
| `src/acte/reactions.ts` | Ce que la petite sœur remarque, une phrase à la fois |
| `src/acte/couseuse.ts`, `geant.ts`, `ronde.ts` | Leurs corps et leurs mouvements |
| `src/acte/soeur.ts` | La petite sœur : marche, gestes, regard, torche |
| `src/acte/mine.ts`, `plan.ts` | La mine en dur, et son tracé (`MINE`) |
| `src/acte/vitrier.ts`, `appat.ts`, `veilleur.ts` | Les monstres de l'arc II |
| `src/acte/prises2.ts` | Leurs prises et leurs morts, et les deux scènes avec elle |
| `src/acte/treizieme.ts` | Stone : marche, recherche, poursuite, surgissements |
| `src/acte/serein.ts` | L'Ombre |
| `src/acte/fouilles.ts` | Ce que Stone fait devant ta cachette |
| `src/acte/lutte.ts`, `prises.ts`, `variantes.ts` | Les corps à corps, les prises et les morts, filmés |
| `src/acte/allures.ts`, `scene.ts` | Le mouvement des corps et la caméra portée |
| `src/acte/galerie.ts`, `encre.ts` | La galerie, et le rendu à l'encre du Cou cassé |
| `src/acte/rendu.ts` | L'image : lumière, objectif, grain |
| `src/langue.ts` | Tous les textes, français et anglais |
| `outils/sculpture/` | Les scripts qui sculptent les monstres |
| `outils/peur.py` | Les sons de peur, de chair et de lame |

```
npm install
npm run verifier     # vérifie les types
npm run construire   # refait dist/jeu.html
```

## Règles à tenir pour la suite

- Les animations de l'arc I sont le minimum : lutte difficile, violente, caméra lisible mais jamais reposante.
- Stone revient dans tout le jeu : à chaque arc, une façon nouvelle d'arriver, d'attraper, de fouiller et de crier.
- Quand il sort du décor, le joueur doit le voir sortir.
- Le Sonneur ne voit pas : il cogne sa cloche, contre un mur ou de la main, et se repère à ce qu'elle lui renvoie.
- La petite sœur ne touche à rien, n'est vue par aucun monstre, et n'est dans aucun miroir. Son leurre ne doit jamais avoir d'indice.
- Le Veilleur n'est pas un adversaire.
- Le masque de statue brisé est la marque des monstres.

## Crédits

**Game made by Keogo** : direction, histoire, univers, conception et tests. Code écrit avec Claude (Anthropic).

Musiques : [`themes/SOURCES.md`](themes/SOURCES.md). Bruitages libres (CC0) : [`sons/SOURCES.md`](sons/SOURCES.md). Police : IM Fell Double Pica (OFL).
