"""Les sons de la ville, entièrement synthétisés : la pierre qui tombe, le temps qui la reprend, une tour qui se redresse, une rame.
Usage : python3 outils/ville.py   -> sons/ville.ogg et src/ville.json"""
import json, subprocess, numpy as np
src = open('outils/mer.py').read(); exec(src[src.index('import json'):src.index('# la rame')]); r = np.random.default_rng(404); u = r.uniform; G = {}
S2 = 2 * np.pi; pouls = lambda ph: np.where(np.diff(np.floor(ph), prepend=0) > 0, 1., 0.)
def eclats(d, n, a, b, f0=300, f1=4000, m=1.4):
    o = np.zeros(int(d * SR))
    for q in a + (b - a) * u(0, 1, n) ** m: s = T(.22); y = (bande(br(.22), f0, f1) * np.exp(-s * u(30, 90)) + np.sin(S2 * u(140, 700) * s) * np.exp(-s * u(20, 60)) * .7) * u(.1, 1); i = int(q * SR); y = y[:max(0, len(o) - i)]; o[i:i + len(y)] += y
    return o
def heurt(d, f, k=9): t = T(d); return np.sin(S2 * (f * t + f * .35 * (1 - np.exp(-t * 22)) / 22)) * np.exp(-t * k) * 1.6 + bas(br(d), 420) * np.exp(-t * k * 1.6) * 3
RUE = GOUFFRE
# un corps de pierre qui s'effondre
for k in range(3): d = 1.7; x = heurt(d, (74, 62, 86)[k]) + eclats(d, 60, .01, 1.1) * .8; met('effondre', dans(np.tanh(n1(x) * 2.2), LARGE, .22), .95)
# le même, repris par le temps : tout revient, et s'arrête net
for k in range(3):
    d = 1.9; t = T(d); x = (heurt(d, 60) + eclats(d, 90, .02, 1.6) * .9)[::-1]; x = x * np.interp(t, [0, .4, d - .03, d], [0, .5, 1, 0]); x += res(pouls(np.cumsum(34 + 60 * (t / d) ** 3) / SR), [(310, 9, .6), (720, 12, .5)]) * (t / d) ** 2 * .8
    met('reprend', np.tanh(n1(x) * 2), .92)
# leur pas : un pied qu'on traîne, une articulation qui casse
for k in range(4): d = .62; t = T(d); x = bande(br(d), 180, 2400) * np.interp(t, [0, .06, .24, .4, d], [0, .5, .3, .05, 0]) * (1 + .7 * np.sin(S2 * u(38, 60) * t)) + eclats(d, 7, .22, .34, 500, 5000) * 1.5 + heurt(d, u(80, 120), 26) * .5; met('pas_releve', x, .8)
# une gorge pleine de poussière, dite à l'envers
for k in range(3):
    d = 1.5; t = T(d); f = np.interp(t, [0, .5, 1.1, d], [(62, 74, 55)[k], (96, 82, 120)[k], (70, 130, 88)[k], 50]) * (1 + .05 * np.sin(S2 * 7 * t)); g = pouls(np.cumsum(f) / SR) + pouls(np.cumsum(f * 1.03) / SR) * .7 + bande(br(d), 300, 3000) * .05
    x = res(g, [((430, 560, 380)[k], 7, 1), ((1050, 880, 1300)[k], 9, .7), (2500, 10, .4)]) * np.interp(t, [0, .25, 1.2, d], [0, 1, .7, 0]); met('envers', dans(np.tanh(n1(x) * 1.8)[::-1], LARGE, .3), .9)
# il saisit
d = .9; t = T(d); met('agrippe', eclats(d, 30, 0, .3) + heurt(d, 90, 14) + bande(br(d), 200, 1500) * np.exp(-t * 6) * .6, .95)
# chute : ce qui vient d'en haut
d = 1.5; t = T(d); met('siffle', bande(br(d), 260, 1500) * (t / d) ** 2.4 + res(br(d), [(420, 30, .7)]) * (t / d) ** 3, .8)
# un pas de géant, dans une rue
for k in range(2): d = 5; t = T(d); x = heurt(d, 31, 1.7) * 2 + bas(br(d), 90) * np.exp(-t * 1.4) * 4 + eclats(d, 120, .1, 3.4, 200, 3000, 1.8) * .5; met('pas_geant', dans(np.tanh(n1(x) * 2.4), RUE, .4), .98)
# l'acier d'une tour entière
for k in range(2):
    d = 7; t = T(d); f = 46 * (1 + .5 * np.sin(S2 * t * (.13 + .05 * k) + k)); x = res(pouls(np.cumsum(f) / SR), [(168 + 20 * k, 20, 1), (390, 26, .8), (870, 30, .4), (1560, 40, .2)]) * np.interp(t, [0, .8, 5, 7], [0, 1, .7, 0]); x += eclats(d, 60, .5, 6.5, 300, 5000, 1) * .4 + bas(br(d), 80) * 1.4 * np.interp(t, [0, 1, 6, 7], [0, 1, 1, 0]); met('acier', dans(np.tanh(n1(x) * 2), RUE, .35), .95)
# une vitre qui se fend sous les pieds
for k in range(3): d = .8; met('fissure', eclats(d, (10, 18, 34)[k], 0, .5, 2400, 9000, 1.2), .75)
# les portes de la rame ; le frein ; les lampes qui sautent
d = 1.5; t = T(d); met('portes_rame', bande(br(d), 900, 6000) * np.interp(t, [0, .04, .5, .9, d], [0, .7, .35, 0, 0]) + np.sin(S2 * 170 * t) * np.interp(t, [0, .1, .85, .9, d], [0, .25, .25, 0, 0]) + np.roll(heurt(d, 120, 18), int(.9 * SR)) * (t > .9), .85)
d = 5.5; t = T(d); f = 2900 - 210 * t; x = sum(np.sin(S2 * np.cumsum(f * m) / SR + p) * a for m, a, p in ((1, .5, 0), (1.013, .5, 1), (1.51, .3, 2), (.5, .4, 0))) * np.interp(t, [0, .25, 4.4, d], [0, 1, .5, 0]) * (1 + .3 * np.sin(S2 * 31 * t)) + bas(br(d), 200) * np.interp(t, [0, .3, 4.8, d], [0, 2, 1, 0]); met('frein', dans(np.tanh(x), LARGE, .3), .9)
for k in range(2): d = .5; t = T(d); met('coupure', np.sign(np.sin(S2 * 100 * t)) * np.exp(-t * 26) * .5 + bande(br(d), 1500, 8000) * np.exp(-t * 60) + heurt(d, 70, 14) * .7, .85)
d = 6.5; t = T(d); x = bas(br(d), 260) * np.interp(t, [0, 4.6, d], [0, 1.6, .3]) + res(br(d), [(220, 14, .8), (640, 20, .5)]) * np.interp(t, [0, 4.8, d], [0, 1, .1]) + pouls(np.cumsum(np.interp(t, [0, 4.8, d], [9, 7, 1])) / SR) * 0; met('arrive_rame', dans(np.tanh(n1(x) * 1.5), LARGE, .35), .92)
# le sol de la rame, joint après joint ; la ville, vide
def tourne(x, d, f=1.4): n, m = int(d * SR), int(f * SR); k = np.linspace(0, 1, m); o = x[:n].copy(); o[:m] = x[:m] * np.sqrt(k) + x[n:n + m] * np.sqrt(1 - k); return o
d = 9.4; t = T(d); x = bas(br(d), 190) * 1.5 + res(br(d), [(96, 10, .8), (310, 16, .35), (1240, 26, .1)])
for q in np.arange(0, d - .5, .8):
    for e in (0, .13): i = int((q + e) * SR); y = heurt(.3, 105, 24) * .5; y = y[:len(x) - i]; x[i:i + len(y)] += y
met('f_rame', tourne(np.tanh(n1(x) * 1.6), 8), .8)
d = 19.4; t = T(d); h = lambda f, p: .5 + .5 * np.sin(S2 * t * f + p); x = bande(br(d), 90, 420) * (.25 + .75 * h(1 / 9, 0) ** 2) * .9 + res(br(d), [(233, 70, .9), (277, 80, .7), (466, 90, .35)]) * h(1 / 6, 2) ** 3 + np.sin(S2 * 50 * t) * .06 + np.sin(S2 * 49.5 * t) * .06 + bas(br(d), 60) * 1.4
met('f_ville', tourne(np.tanh(n1(x) * 1.3), 18), .75)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/ville.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/ville.wav -ac 1 -c:a libvorbis -q:a 2 sons/ville.ogg', shell=True, check=True); json.dump(M, open('src/ville.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, round(p / SR), 's')
