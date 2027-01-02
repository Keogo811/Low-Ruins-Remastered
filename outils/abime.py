"""Les sons de l'abîme, entièrement synthétisés : ce qui appelle d'en bas, un œil qui s'ouvre, un visage qui se fend, une ville qui sonne.
Usage : python3 outils/abime.py   -> sons/abime.ogg et src/abime.json"""
import json, subprocess, numpy as np
src = open('outils/mer.py').read(); exec(src[src.index('import json'):src.index('# la rame')]); r = np.random.default_rng(97); u = r.uniform; G = {}
S2 = 2 * np.pi; pouls = lambda ph: np.where(np.diff(np.floor(ph), prepend=0) > 0, 1., 0.)
# une voix, cent fois trop grande : une gorge humaine ralentie, dans une eau sans fond
for k in range(3):
    d = 9; t = T(d); f = np.interp(t, [0, 2, 5.5, 9], [(22, 27, 19)[k], (31, 24, 34)[k], (28, 36, 26)[k], 17]) * (1 + .03 * np.sin(S2 * .9 * t + k)); g = pouls(np.cumsum(f) / SR) + pouls(np.cumsum(f * 1.503) / SR) * .6 + bas(br(d), 300) * .02
    v = np.interp(t, [0, 3, 6, 9], [0, 1, .4, 0]); x = res(g, [(142, 6, 1.2), (236, 8, 1)]) + res(g, [(301, 9, .9), (512, 12, .6)]) * v; met('gouffre', dans(env(np.tanh(n1(x) * 2.6), (0, 0), (.2, 1), (.7, .8), (1, 0)), GOUFFRE, .6), .97)
# une paupière grande comme une barque
for k in range(2): d = 2.8; t = T(d); x = bulles(d, 240, 90, 520) * np.interp(t, [0, .3, 1.4, 2.8], [0, 1, .5, 0]) * 1.6 + bas(br(d), 340) * (1 + np.sin(S2 * (9 * t + 3 * t * t))) * np.interp(t, [0, .2, 1.6, 2.8], [0, 1.1, .5, 0]) + np.sin(S2 * (44 * t - 6 * t * t)) * np.interp(t, [0, .1, 1.4, 2.8], [0, .9, .3, 0]); met('paupiere', dans(x, GOUFFRE, .35), .95)
# le masque se fend
d = 4.2; t = T(d); o = np.zeros(int(d * SR))
for q in np.concatenate([[0.02, .1], np.sort(u(.2, 3, 60) ** 1.2 / 1.3)]): s = T(.3); y = (bande(br(.3), 260, 5200) * np.exp(-s * u(26, 70)) + np.sin(S2 * u(130, 380) * s) * np.exp(-s * 18)) * u(.15, 1); i = int(q * SR); o[i:i + len(y)] += y[:len(o) - i]
met('fendre', dans(o + bas(br(d), 90) * np.interp(t, [0, .3, 4.2], [2, 1.4, 0]), GOUFFRE, .3), .97)
# toutes les fenêtres, ensemble, une fois
for k in range(2): d = 1.6; t = T(d); met('clin', dans(bande(br(d), 90, 900) * np.exp(-t * 15) + np.sin(S2 * (70 * t - 40 * t * t)) * np.exp(-t * 9) + bulles(d, 60, 160, 900) * np.exp(-t * 4), LARGE, .35), .9)
# trois coups sous le bois
for k in range(3): 
    d = 1.3; o = np.zeros(int(d * SR))
    for q in ((.02,), (.02, .4), (.02, .34, .66))[k]: s = T(.4); y = (np.sin(S2 * u(96, 112) * s) * np.exp(-s * 20) + np.sin(S2 * u(260, 300) * s) * np.exp(-s * 34) * .5 + bande(br(.4), 200, 1800) * np.exp(-s * 80) * .5); i = int(q * SR); o[i:i + len(y)] += y
    met('cogne', dans(o, COQUE, .3), .9)
# une paume grande comme une rue, sur de l'acier
d = 7; t = T(d); x = bas(br(d), 140) * np.interp(t, [0, .03, .7, 7], [0, 5, 1.2, 0]) + np.sin(S2 * (36 * t - 1.8 * t * t)) * np.exp(-t * 1.1) * 2 + res(br(d), [(96, 24, 1), (173, 30, .9), (291, 36, .6), (702, 40, .3)]) * np.interp(t, [0, .05, 1.4, 7], [0, 2.4, 1, 0]) * 3
f = 58 * (1 + .7 * np.sin(S2 * t * .16)); x += res(pouls(np.cumsum(f) / SR), [(190, 16, 1), (420, 20, .7), (980, 26, .3)]) * np.interp(t, [0, .8, 2.6, 7], [0, .2, 1.4, 0]) * 1.4; met('geant', dans(np.tanh(n1(x) * 2.6), LARGE, .3), .98)
# le disque saute
for k in range(2): d = .5; t = T(d); met('saute', bande(br(d), 500, 5000) * np.exp(-t * 60) + np.sin(S2 * (900 - 700 * t) * t) * np.exp(-t * 26) * .6 + bande(br(d), 900, 3000) * .05, .8)
# une ville entière qui sonne, et pas une cloche d'accord
d = 15; o = np.zeros(int((d + 5) * SR))
for i in range(34):
    q = u(0, d) * (.35 + .65 * i / 34); f = [41, 55, 58, 73.4, 87.3, 98, 110][r.integers(0, 7)] * u(.985, 1.02); s = T(5); y = sum(a * np.sin(S2 * f * m * s + u(0, 6)) * np.exp(-s * c) for m, a, c in ((.5, .5, .5), (1, 1, .7), (1.19, .7, 1), (1.52, .5, 1.3), (2.02, .6, 1.7), (2.71, .3, 2.4), (4.1, .2, 4))) * u(.3, 1) * (.4 + .6 * q / d); a = int(q * SR); o[a:a + len(y)] += y[:len(o) - a]
t = T(d + 5)[:len(o)]; met('cloches', dans(np.tanh(n1(o) * 1.8) * np.interp(t, [0, 3, 17, 20], [.4, 1, 1, 0]), GOUFFRE, .45), .97)
# un pouce qui soulève une paupière ; une porcelaine qui sourit
met('pouce', (lambda t: bande(br(.7), 300, 3600) * np.interp(t, [0, .05, .3, .7], [0, .7, .3, 0]) * (1 + np.sin(S2 * 60 * t)) + bulles(.7, 30, 500, 2200) * .8)(T(.7)), .8)
for k in range(2):
    d = 1.4; o = np.zeros(int(d * SR))
    for q in np.sort(u(0, 1.1, 22)): s = T(.09); y = (np.sin(S2 * u(1900, 5200) * s) + bande(br(.09), 1500, 9000) * .7) * np.exp(-s * u(60, 140)) * u(.1, 1); i = int(q * SR); o[i:i + len(y)] += y
    met('sourit', dans(o, COQUE, .2), .8)
# la pression : tout le poids d'en haut
d = 16; t = T(d); h = lambda f, p: .5 + .5 * np.sin(S2 * t * f + p); x = bas(br(d), 70) * 2.4 * (.7 + .3 * h(.125, 0)) + sum(np.sin(S2 * f * t + p) for f, p in ((33, 0), (33.5, 1), (66.4, 2))) * .5 + res(br(d), [(118, 60, .7), (177, 70, .5)]) * h(.12, 2) ** 4 * 1.6; met('f_pression', boucle(x), .95)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/abime.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/abime.wav -ac 1 -c:a libvorbis -q:a 2 sons/abime.ogg', shell=True, check=True); json.dump(M, open('src/abime.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, round(p / SR), 's')
