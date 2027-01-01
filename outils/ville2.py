"""Les sons de la seconde moitié de la ville, entièrement synthétisés : la craie, des paupières, du papier qui marche, un mur qui geint, des dents.
Usage : python3 outils/ville2.py   -> sons/ville2.ogg et src/ville2.json"""
import json, subprocess, numpy as np
src = open('outils/ville.py').read(); exec(src[src.index('src = open'):src.index('# un corps de pierre')]); r = np.random.default_rng(909); u = r.uniform; G = {}
env = lambda t, *p: np.interp(t, [a for a, _ in p], [b for _, b in p])
def voix(d, f, formes, jit=.02, souffle=.05, k=0):
    """Une gorge : f(t) la hauteur, `formes` les résonances."""
    t = T(d); ph = np.cumsum(f * (1 + jit * np.cumsum(r.normal(size=len(t))) / np.sqrt(np.arange(1, len(t) + 1)) * .3)) / SR; g = pouls(ph) + bande(br(d), 300, 5000) * souffle; return res(g, formes)
def rebond(d, n, a, b, m, f0, f1, k0=30, k1=80):
    o = np.zeros(int(d * SR))
    for i in range(n): q = a + (b - a) * (i / max(1, n - 1)) ** m; s = T(.16); y = bande(br(.16), f0, f1) * np.exp(-s * u(k0, k1)) * u(.5, 1); j = int(q * SR); y = y[:max(0, len(o) - j)]; o[j:j + len(y)] += y
    return o
# la craie : des traits courts, secs, appuyés ; et celle qui casse
for k in range(5):
    d = (.9, 1.1, .7, 1.3, .8)[k]; t = T(d); e = np.zeros_like(t); q = .02
    while q < d - .12: L = u(.05, .17); m = (t > q) & (t < q + L); e[m] = np.sin(np.pi * (t[m] - q) / L) ** .6 * u(.5, 1); q += L + u(.03, .09)
    x = bande(br(d), 1800, 7000) * e * .8 + res(br(d) * e, [(2900 + 200 * k, 28, .5), (4700, 30, .3)]) + np.diff(e > 0, prepend=0).clip(0) * 6; met('craie', dans(n1(x), RUE, .05), .55)
d = 1.6; t = T(d); x = res(br(d) * env(t, (0, 0), (.1, .7), (.5, 1), (.56, 0), (d, 0)), [(3300, 60, 1), (5100, 70, .5)]); x[int(.56 * SR):] += eclats(d, 12, 0, .5, 1800, 7000)[:len(x) - int(.56 * SR)] * 1.6; met('craie_casse', dans(n1(x), RUE, .12), .85)
# des paupières : dix, l'une après l'autre
for k in range(2): d = 1.3; x = rebond(d, 10, .03, .75, 1.3, 260, 2600, 26, 60) + res(rebond(d, 10, .03, .75, 1.3, 400, 1600), [(620, 6, 1), (1400, 8, .6)]); met('paupieres', dans(n1(x), RUE, .1), .9)
# la cloche de l'école, tenue à la main
d = 4.2; x = np.zeros(int(d * SR))
for i in range(11):
    q = .02 + i * .21 + u(-.02, .02); s = T(1.6); y = sum(np.sin(S2 * f * s + u(0, 6)) * a * np.exp(-s * kk) for f, a, kk in ((1180, 1, 3), (1191, .7, 3.4), (2390, .6, 5), (3540, .5, 7), (4870, .3, 11), (610, .3, 2.4))) * u(.7, 1); j = int(q * SR); y = y[:max(0, len(x) - j)]; x[j:j + len(y)] += y
met('cloche_ecole', dans(np.tanh(n1(x) * 1.6), LARGE, .22), .95)
# un pupitre ; une chaise qu'on tire ; une règle sur du bois
d = .7; t = T(d); met('pupitre', heurt(d, 150, 22) + bande(br(d), 300, 3000) * np.exp(-t * 34) * 1.6, .85)
for k in range(2): d = 1.; t = T(d); x = res(pouls(np.cumsum(env(t, (0, 50), (.5, 120), (d, 60))) / SR) + br(d) * .4, [(360, 9, 1), (910, 14, .8), (2100, 18, .4)]) * env(t, (0, 0), (.06, 1), (.7, .6), (d, 0)); met('chaise', n1(x), .75)
d = .9; t = T(d); met('regle', dans(bande(br(d), 700, 8000) * np.exp(-t * 60) * 3 + heurt(d, 210, 30), RUE, .3), .98)
# le papier : il se décolle, il claque, il marche
for k in range(4): d = .8; t = T(d); x = bande(br(d), 900, 9000) * np.abs(np.sin(S2 * u(5, 9) * t + u(0, 6))) ** 3 * env(t, (0, 0), (.03, 1), (.4, .5), (d, 0)) + rebond(d, 9, .02, .6, 1, 1500, 8000, 50, 120) * 1.4; met('papier', n1(x), .8)
# la nuque, longue
for k in range(3): d = 1.5; x = np.zeros(int(d * SR)); n = (9, 12, 7)[k]; x += rebond(d, n, .02, 1.05, .7, 250, 2800, 40, 90) * 2 + eclats(d, n * 2, .02, 1.1, 500, 4000) * .8; x += heurt(d, 95, 30) * .8; met('nuque4', dans(np.tanh(n1(x) * 2), RUE, .12), .95)
# elle fredonne, la bouche fermée, et la note tombe
for k in range(2): d = 4.4; t = T(d); nt = [(0, 392), (.55, 392), (.6, 440), (1.15, 440), (1.2, 349), (2.1, 349), (2.2, 330), (d, (150, 120)[k])]; x = voix(d, env(t, *nt) * (1 + .012 * np.sin(S2 * 5.2 * t)), [(300, 7, 1), (900, 10, .35), (2700, 14, .08)], .03, .08) * env(t, (0, 0), (.2, 1), (3.6, .8), (d, 0)); met('encre', dans(np.tanh(n1(x) * 1.3), LARGE, .3), .8)
# la truelle, le mortier, un corps qu'on pose dans le mur
for k in range(3): d = 1.1; t = T(d); x = bande(br(d), 1200, 6000) * env(t, (0, 0), (.1, .6), (.7, 1), (.8, 0), (d, 0)) * (1 + .6 * np.sin(S2 * 90 * t)) + res(br(d) * env(t, (0, 0), (.1, .6), (.7, 1), (.8, 0), (d, 0)), [(1900 + 200 * k, 22, .9)]); met('truelle', dans(n1(x), RUE, .15), .85)
for k in range(3): d = 1.4; t = T(d); x = heurt(d, (58, 66, 52)[k], 8) * 1.4 + bas(br(d), 700) * np.exp(-t * 12) * 3 + res(br(d), [(330, 5, .8), (900, 7, .4)]) * np.exp(-t * 9) + eclats(d, 24, .04, .9) * .5; met('mur_corps', dans(np.tanh(n1(x) * 2), LARGE, .2), .95)
# ceux du mur : plusieurs gorges, pleines
for k in range(3):
    d = 3.6; t = T(d); x = np.zeros_like(t)
    for j in range(6): f0 = u(70, 190); a = u(0, 1.2); x += voix(d, f0 * env(t, (0, 1), (1.4, u(1.05, 1.3)), (d, u(.6, .85))), [(u(280, 420), 7, 1), (u(700, 1000), 9, .5)], .05, .05) * env(t, (0, 0), (a, 0), (a + .7, 1), (2.6, .7), (d, 0)) * u(.4, 1)
    met('murmur', dans(bas(np.tanh(n1(x) * 1.6), 1900), LARGE, .35), .85)
# un pas de maçon, et sa charge
for k in range(3): d = 1.2; t = T(d); x = heurt(d, (44, 48, 41)[k], 7) * 1.6 + eclats(d, 18, .06, .7, 200, 2500) * .6 + res(br(d), [(170, 12, .5)]) * np.exp(-t * 4); met('pas_macon', dans(np.tanh(n1(x) * 2), RUE, .14), .9)
# les dents : elles claquent, elles grincent, elles mordent ; et le rire, qui n'a pas de souffle
for k in range(3): d = .9; x = rebond(d, (11, 16, 8)[k], .01, .7, 1, 1400, 6500, 90, 180) * 1.6 + res(rebond(d, (11, 16, 8)[k], .01, .7, 1, 800, 4000), [(1900, 14, 1), (3300, 18, .7)]); met('dents', n1(x), .85)
for k in range(2): d = 2.2; t = T(d); x = res(pouls(np.cumsum(env(t, (0, 60), (1, 110), (d, 45)) * (1 + .3 * np.sin(S2 * 3 * t))) / SR), [(1300, 22, .8), (2350, 26, 1), (3900, 30, .5)]) * env(t, (0, 0), (.3, 1), (1.7, .8), (d, 0)); met('grince_dents', dans(n1(x), RUE, .15), .8)
for k in range(2): d = 1.8; t = T(d); x = heurt(d, 52, 6) * 2 + np.roll(bande(br(d), 600, 7000) * np.exp(-t * 40) * 4, int(.01 * SR)) + res(br(d), [(240, 5, 1), (700, 6, .6)]) * np.exp(-t * 7) + eclats(d, 26, .02, .6, 700, 6000); met('mord', dans(np.tanh(n1(x) * 2.6), LARGE, .2), .98)
for k in range(3):
    d = 2.6; t = T(d); w = (5.2, 6.4, 4.1)[k]; f = (96, 78, 120)[k] * (1 - .25 * t / d) * (1 + .18 * np.abs(np.sin(np.pi * w * t))); x = voix(d, f, [(520, 6, 1), (1150, 8, .8), (2600, 12, .25)], .03, .12) * np.abs(np.sin(np.pi * w * t)) ** 1.4 * env(t, (0, 0), (.1, 1), (1.9, .8), (d, 0)) + rebond(d, int(w * 2), .05, 2.2, 1, 1500, 6000, 90, 160) * .4
    met('rit', dans(np.tanh(n1(x) * 1.6), LARGE, .3), .9)
# la salle : ils chuchotent sans bouger ; ils applaudissent, et ce sont des mains de pierre
d = 5.5; t = T(d); x = np.zeros_like(t)
for i in range(420): q = u(0, .5) + i / 420 * 4.6; s = T(.14); y = (bande(br(.14), 500, 5200) * np.exp(-s * 60) + np.sin(S2 * u(300, 900) * s) * np.exp(-s * 70) * .6) * u(.1, 1); j = int(q * SR); y = y[:max(0, len(x) - j)]; x[j:j + len(y)] += y
met('applaudit', dans(np.tanh(n1(x * env(t, (0, .2), (1, 1), (4, .8), (d, 0))) * 1.8), LARGE, .3), .85)
# le verre qui retient quelque chose
for k in range(2): d = 2.; t = T(d); x = eclats(d, 34, .0, 1.8, 2500, 9500, .8) + res(br(d), [(3100, 60, .6), (5200, 70, .4)]) * env(t, (0, 0), (1.6, 1), (d, 0)) + heurt(d, 120, 20) * .5; met('glace', n1(x), .85)
# le souffle d'un géant qui dort : il prend, il rend
d = 6.; t = T(d); x = (bas(br(d), 420) * 2 + bande(br(d), 120, 900)) * env(t, (0, 0), (2.4, 1), (3.0, .1), (d, 0)) + res(br(d), [(95, 12, 1), (180, 12, .6)]) * env(t, (0, 0), (2.4, .8), (3., 0), (d, 0)); met('inspire', dans(n1(x), RUE, .3), .8)
d = 6.; t = T(d); x = (bas(br(d), 700) * 2 + bande(br(d), 200, 1800) * .8) * env(t, (0, 0), (.5, 1), (3.2, .8), (d, 0)) + voix(d, env(t, (0, 42), (3, 36), (d, 30)), [(130, 8, 1), (310, 9, .5)], .05, .0) * env(t, (0, 0), (.5, .8), (3.5, .5), (d, 0)); met('expire', dans(np.tanh(n1(x) * 1.5), RUE, .3), .92)
# un théâtre vide, et une école où l'on a couru
def boucle(nom, x, g): n = int(1.2 * SR); y = x[n:-n].copy() if False else x; f = np.linspace(0, 1, n); y = x[:-n].copy(); y[:n] = y[:n] * f + x[-n:] * (1 - f); met(nom, y, g)
d = 13.; t = T(d); x = bas(br(d), 190) * 1.6 + np.zeros_like(t)
for j in range(9): f0 = u(330, 620); x += voix(d, f0 * (1 + .1 * np.sin(S2 * u(.1, .4) * t + u(0, 6))), [(u(700, 1100), 8, 1), (u(1500, 2500), 9, .6)], .05, .3) * np.clip(np.sin(S2 * u(.06, .2) * t + u(0, 6)), 0, 1) ** 3 * .25
boucle('f_ecole', bas(dans(n1(x), LARGE, .6), 1100), .6)
d = 13.; t = T(d); x = bas(br(d), 130) * 2
for j in range(14): x += bande(br(d), u(900, 1800), u(2600, 5200)) * np.clip(np.sin(S2 * u(.7, 2.4) * t + u(0, 6)) * np.sin(S2 * u(.07, .2) * t + u(0, 6)), 0, 1) ** 2 * .14
boucle('f_salle', dans(n1(x), LARGE, .4), .6)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/ville2.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/ville2.wav -ac 1 -c:a libvorbis -q:a 2 sons/ville2.ogg', shell=True, check=True); json.dump(M, open('src/ville2.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, round(p / SR), 's')
