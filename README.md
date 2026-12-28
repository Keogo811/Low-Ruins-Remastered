# Low Ruins Remastered

**Game made by Keogo** · [Français](README.fr.md)

![The street](docs/images/street.jpg)

The sky has shattered like a mirror. Behind it, an eye watches and does nothing. People have turned to stone where they stood. A soldier who has lost his reason, and most of his fear, is certain that his little sister is still alive.

**Low Ruins Remastered** is a first-person horror game, rebuilt from nothing after [Low Ruins](https://github.com/Keogo811/Low-Ruins). It is being remade arc by arc, and only what has been remade is here. **Work in progress.**

To play, download [`dist/jeu.html`](dist/jeu.html) (about 37 MB) and double-click it, in Chrome, Edge or Firefox. You need a computer with a keyboard and a mouse. Headphones help.

**Warning:** jump scares, loud sounds, flashes, blood and violent close-quarters fights. “Soft effects” in the settings tones down flashes and distortion.

## What is in it

- **Arc I: The Sand.** A trench, a plain full of stone soldiers, a farmhouse that is too quiet, a church, a crypt, a storm.
- **Remastered Demo.** A few minutes in a street in the rain, a building, and a market under white sheets.
- **Monster gallery.** Eight monsters of the original game, sculpted again. They barely move yet: turn around them and judge.

## What hunts you

**Stone.** Your uniform, in stone. Bullets slow him down, nothing kills him. Sometimes he is only a statue with his eyes off. He comes through windows, walls and roofs, and what you saw at the end of the street may not have been there. He never grabs you, or searches your hiding place, the same way twice in a row. Slip under an empty sheet, by a candle, and stop breathing.

**The Shadow.** A calm marble face over a mouth that is not. Three of its blows kill you. Your knife needs three struggles: the throat, the mask, the end.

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
| Dodge | Double-tap a direction, once you have the power |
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
