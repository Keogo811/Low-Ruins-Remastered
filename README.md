# Low Ruins Remastered

**Game made by Keogo** · [Français](README.fr.md)

![The street](docs/images/street.jpg)

The sky has shattered like a mirror. Behind it, an eye watches and does nothing. People have turned to stone where they stood. A soldier who has lost his reason, and most of his fear, is certain that his little sister is still alive.

**Low Ruins Remastered** is a first-person horror game, rebuilt from nothing after [Low Ruins](https://github.com/Keogo811/Low-Ruins). It is being remade arc by arc, and only what has been remade is here. **Work in progress.**

To play, download [`dist/jeu.html`](dist/jeu.html) (about 38 MB) and double-click it, in Chrome, Edge or Firefox. You need a computer with a keyboard and a mouse. Headphones help.

**Warning:** jump scares, loud sounds, flashes, blood and violent close-quarters fights. “Soft effects” in the settings tones down flashes and distortion.

## What is in it

- **Arc I: The Sand.** A trench, a plain full of stone soldiers, a farmhouse that is too quiet, a church, a crypt, a storm.
- **Arc II: The Shaft.** A mine under the sand, and someone to follow. It comes after Arc I; the menu also takes you straight there. Allow a good half hour the first time.
- **Remastered Demo.** A few minutes in a street in the rain, a building, and a market under white sheets.
- **Monster gallery.** Eight monsters of the original game, sculpted again. Turn around them and judge.

## What hunts you

**Stone.** Your uniform, in stone. Bullets slow him down, nothing kills him. Sometimes he is only a statue with his eyes off. He comes through windows, walls and roofs, and what you saw at the end of the street may not have been there. He never grabs you, or searches your hiding place, the same way twice in a row. Slip under an empty sheet, by a candle, and stop breathing.

**The Shadow.** A calm marble face over a mouth that is not. It hides in the floor, in the walls, on the ceiling, and it leaps. Two of its blows kill you. Your knife needs three struggles: the throat, the mask, the end.

**The Glazier** (Arc II). He is made of the same crystal as the vein he lives in, and he only moves when you move. To the eye there is nothing. The mirror shard shows him; you can make him out for a few seconds after that, then he fades again.

**The Lure** (Arc II). It has the same dress, the same torch, the same gestures. Nothing sets it apart to the naked eye. Following it costs almost your whole life.

**The Seamstress** (Arc II). You feel her hands before you see her. She is blind and deaf. Her threads feel for her: touch one, and she comes. A bullet through a distant thread sends her over there.

**The Round** (Arc II). Six stone sisters in a room with no light. They only move in the dark, and your battery is tired. The way out is behind the stone that knocks three times.

**The Giant** (Arc II). He is playing with toy soldiers. He does not know you are there, and that is the whole danger.

**The Watcher** (Arc II). It does not hunt you. It does not even look at you.

## The little sister

In Arc II she walks ahead, torch in hand. She waits, gets bored, plays hopscotch, balances on the rails, covers her ears when you shoot. She notices what you do: a flickering lamp, a wound, a crooked bandage. She never says the same thing twice. She can touch nothing, monsters cannot see her, and no mirror shows her. Near her flame, the stone in you retreats.

![The Watcher](docs/images/watcher.jpg)

| ![The crystal hall](docs/images/minerals.jpg) | ![The Seamstress's workshop](docs/images/seamstress.jpg) |
|---|---|
| The crystal hall | The Seamstress's workshop |
| ![The giant at play](docs/images/giant.jpg) | ![The sea](docs/images/sea.jpg) |
| The giant at play | The sea |

| ![Hopscotch](docs/images/hopscotch.jpg) | ![The shard](docs/images/mirror.jpg) |
|---|---|
| Hopscotch | What the shard shows, and what it does not |

| ![Under the sheet](docs/images/hiding.jpg) | ![The struggle](docs/images/struggle.jpg) |
|---|---|
| Under the sheet | The struggle |

![The gallery](docs/images/monsters.jpg)

## Controls

| Action | Control |
|---|---|
| Walk | WASD or arrows |
| Run, jump | Shift, Space |
| Shoot, aim | Left click, right click |
| Reload, clear a jam | R |
| Knife, parry | F, as the blow comes |
| Mirror shard | E, hold |
| Bandage | H |
| Hold your breath, under a sheet | Space, hold |
| Crouch | Ctrl |
| Dodge | Double-tap a direction, or double-tap Shift to dash forward, once you have the power |
| Interact, pick up | Q |
| Flashlight, inspect weapon | L, T |
| Skip a scene | Enter |
| Pause | Esc |

Keys follow your keyboard (QWERTY or AZERTY). The game is in English by default; the **Français** button in the menu switches language.

## How it is made

TypeScript and [Three.js](https://threejs.org), on a budget of €0. Places are built by code when the game starts. The soldier, the little sister and the statues are models Keogo made for his game Ruins Wrath; the monsters are sculpted from them by the scripts in `outils/sculpture/`. Everything ships as one HTML file.

- **Music**: original themes, see [`themes/SOURCES.md`](themes/SOURCES.md).
- **Sounds**: free recordings (CC0), listed in [`sons/SOURCES.md`](sons/SOURCES.md), and synthesis.
- **Font**: IM Fell Double Pica (OFL).

```
npm install
npm run verifier     # type check
npm run construire   # rebuilds dist/jeu.html
```

## Credits

**Game made by Keogo**: direction, story, universe, design and testing. Code written with Claude (Anthropic).
