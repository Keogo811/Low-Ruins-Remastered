# Low Ruins Remastered

**Game made by Keogo** · [English](README.md)

![La rue](docs/images/street.jpg)

Le ciel s'est brisé comme un miroir. Derrière, un œil regarde et ne fait rien. Les gens ont durci là où ils étaient. Un soldat qui a perdu la raison, et presque toute sa peur, est certain que sa petite sœur est encore en vie.

**Low Ruins Remastered** est un jeu d'horreur à la première personne, refait depuis zéro d'après [Low Ruins](https://github.com/Keogo811/Low-Ruins). Il est repris arc par arc, et seul ce qui a été refait se trouve ici. **En cours de création.**

Pour jouer : télécharger [`dist/jeu.html`](dist/jeu.html) (environ 37 Mo) et double-cliquer dessus, dans Chrome, Edge ou Firefox. Il faut un clavier et une souris. Un casque aide.

**Attention :** sursauts, sons forts, flashs, sang et corps à corps violents. « Effets doux », dans les réglages, atténue les flashs et les déformations.

## Ce qu'il contient

- **Arc I : le sable.** Une tranchée, une plaine de soldats de pierre, une ferme trop calme, une église, une crypte, une tempête.
- **Démo Remastered.** Quelques minutes dans une rue sous la pluie, un immeuble, un marché sous des draps blancs.
- **Galerie.** Huit monstres du jeu d'origine, sculptés à nouveau. Ils bougent à peine : on tourne autour, et on juge.

## Ce qui te poursuit

**Stone.** Ton uniforme, en pierre. Les balles le ralentissent, rien ne le tue. Parfois, ce n'est qu'une statue aux yeux éteints. Il passe par les fenêtres, les murs et les toits, et ce que tu as vu au bout de la rue n'y était peut-être pas. Il ne t'attrape jamais, et ne fouille jamais ta cachette, deux fois de suite de la même façon. Glisse-toi sous un drap vide, près d'une bougie, et ne respire plus.

**L'Ombre.** Un visage de marbre calme, sur une bouche qui ne l'est pas. Trois de ses coups te tuent. Ton couteau a besoin de trois luttes : la gorge, le masque, la fin.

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
| Esquiver | Deux fois une direction, une fois le pouvoir obtenu |
| Agir, ramasser | A (Q en QWERTY) |
| Lampe, inspecter l'arme | L, T |
| Passer une scène | Entrée |
| Pause | Échap |

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `src/arc1.ts` | Le déroulé de l'arc I et de la démo |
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
- Le masque de statue brisé est la marque des monstres.

## Crédits

**Game made by Keogo** : direction, histoire, univers, conception et tests. Code écrit avec Claude (Anthropic).

Musiques : [`themes/SOURCES.md`](themes/SOURCES.md). Bruitages libres (CC0) : [`sons/SOURCES.md`](sons/SOURCES.md). Police : IM Fell Double Pica (OFL).
