"""Les sons de la démo : l'hospice, et le Hurleur. Entièrement synthétisés.
Usage : python3 outils/hospice.py   -> sons/hospice.ogg et src/hospice.json"""
import json, subprocess, numpy as np
src = open('outils/fin.py').read(); exec(src[src.index('src = open'):src.index('# elles crient')]); r = np.random.default_rng(1616); u = r.uniform; G = {}
haut = lambda x, f: x - bas(x, f)
def decale(x, s, d): o = np.zeros(int(d * SR)); i = int(s * SR); y = x[:max(0, len(o) - i)]; o[i:i + len(y)] += y; return o
# il aspire : tout l'air de la pièce passe par des gorges trop étroites
for k in range(3):
    d = 2.55; t = T(d); m = env(t, (0, 0), (.25, .25), (1.6, .8), (2.42, 1), (2.5, 0), (d, 0)); g = br(d); x = np.zeros_like(t)
    for a, b, q in ((260, 900, 5), (520, 1700, 7), (980, 3100, 9)):
        for i in range(6): f0 = a + (b - a) * (i / 5) ** 1.3; w = env(t, (0, 0), (max(.01, d * (i - 1) / 6), 0), (d * (i + .5) / 6 + .01, 1), (min(d, d * (i + 2) / 6) + .02, 0), (d + .05, 0)); x += res(g, [(f0 * u(.95, 1.05), q, 1)]) * w
    for f in (71, 84, 103, 131): x += voix(d, f * env(t, (0, .8), (d, 1.7)) * (1 + .13 * np.sin(S2 * u(11, 24) * t)), [(520 * u(.8, 1.2), 6, 1), (1300 * u(.8, 1.2), 8, .6)], .1, .7) * .28
    x = n1(x) * m + bas(g, 90) * m * 5 + res(g, [(2900, 30, .25), (3650, 34, .2)]) * m ** 3; met('h_aspire', dans(np.tanh(n1(x) * 2.4), LARGE, .2), .98)
# il crie : cinq bouches, et la sienne
for k in range(3):
    d = 2.9; t = T(d); m = env(t, (0, 0), (.015, 1), (1.25, .92), (1.55, .35), (d, 0)); x = np.zeros_like(t)
    for f, a in ((233, 1), (311, .9), (466, .9), (587, .8), (740, .7), (98, 1.1)):
        b = env(t, (0, .55), (.07, 1.35), (.5, 1.18), (1.2, 1.28), (d, .45)) * (1 + .11 * np.sin(S2 * u(34, 71) * t + u(0, 6)) + .05 * np.sin(S2 * u(5, 9) * t)); x += a * voix(d, f * u(.94, 1.06) * b, [(u(780, 1100), 5, 1), (u(1500, 2100), 7, 1), (u(2900, 3700), 10, .9), (u(5000, 6200), 12, .4)], .12, .6)
    x = np.tanh(n1(x) * 5) * m; x += haut(br(d), 2500) * m * .25 + bas(br(d), 120) * m * 2.2 + heurt(d, 44, 3) * 1.5; met('h_crie', dans(np.tanh(n1(x) * 2.6), LARGE, .35), .99)
# on lui a tiré dans la gorge : il s'étrangle
for k in range(2): d = 2.1; t = T(d); f = (190, 160)[k] * env(t, (0, 1.9), (.12, .8), (.3, 1.5), (.6, .7), (1.2, 1), (d, .5)) * (1 + .3 * np.sin(S2 * 19 * t)); x = voix(d, f, [(900, 6, 1), (1900, 8, .8), (3100, 9, .5)], .2, .9) * np.clip(np.sin(S2 * (4.3 + k) * t) + .55, 0, 1) * env(t, (0, 1), (1.4, .7), (d, 0)) + res(br(d), [(330, 14, 1), (510, 18, .8)]) * np.clip(np.sin(S2 * 12 * t), 0, 1) ** 3 * env(t, (0, 0), (.4, 1), (d, 0)) * .8; met('h_etrangle', dans(np.tanh(n1(x) * 3), LARGE, .25), .96)
# ses échasses : de l'os sur du carrelage, puis les doigts qui se posent, un par un
for k in range(5):
    d = .75; x = heurt(d, u(88, 130), 26) * 1.1 + res(br(d) * np.exp(-T(d) * 120) * 5, [(u(900, 1500), 20, 1), (u(2400, 3600), 26, .6)])
    for i in range(4): x += decale(res(br(.09) * np.exp(-T(.09) * 150), [(u(1800, 3400), 22, 1), (u(700, 1100), 12, .7)]), .07 + .045 * i + u(0, .02), d) * (.9 - .15 * i) * 2.2
    met('h_pas', dans(n1(x), LARGE, .25), .9)
# dedans, ils gémissent encore
for k in range(3): d = (3.2, 2.6, 3.8)[k]; t = T(d); x = sum(voix(d, f * u(.9, 1.1) * env(t, (0, 1.1), (d * .5, 1.25), (d, .8)) * (1 + .04 * np.sin(S2 * u(4, 8) * t)), [(u(500, 800), 7, 1), (u(1100, 1700), 9, .4)], .06, .6) * np.clip(np.sin(S2 * u(.3, .8) * t + u(0, 6)), 0, 1) for f in (147, 196, 262, 330, 392)); met('h_gemit', dans(bas(n1(x), 2400) * env(t, (0, 0), (.4, 1), (d - .5, 1), (d, 0)), LARGE, .35), .8)
# les choses de l'hospice
for k in range(3): d = 1.3; x = heurt(d, (92, 78, 104)[k], 11) * 1.6 + res(br(d) * np.exp(-T(d) * 9), [(430, 30, 1), (1120, 44, .9), (1890, 52, .7), (3260, 60, .4)]) * 2.2 + decale(res(br(.3) * np.exp(-T(.3) * 30), [(610, 20, 1), (1500, 24, .6)]), .11, d); met('h_tiroir', dans(np.tanh(n1(x) * 2.4), LARGE, .25), .97)
for k in range(2): d = .9; x = res(br(d) * np.exp(-T(d) * 60) * 5, [(1300, 24, 1), (2700, 30, .6)]) + heurt(d, 120, 30) + bande(np.sin(S2 * 100 * T(d)) ** 9, 90, 3000) * np.exp(-T(d) * 3) * .5; met('h_lampe', dans(n1(x), LARGE, .2), .85)
for k in range(4): d = .34; x = res(br(d) * np.exp(-T(d) * 80) * 4, [(u(700, 900), 20, 1), (u(1700, 2300), 26, .8)]) + heurt(d, 140, 40) * .5 + res(br(d), [(u(2500, 3100), 50, .2)]) * env(T(d), (0, 0), (.1, 1), (d, 0)); met('h_cran', n1(x), .8)
d = 2.2; x = heurt(d, 52, 6) * 2 + eclats(d, 70, .01, .9, 500, 6000) + res(br(d) * np.exp(-T(d) * 7), [(320, 24, 1), (910, 34, .8), (2100, 40, .5)]) * 2; met('h_volet', dans(np.tanh(n1(x) * 2.6), LARGE, .3), .98)
for k in range(2): d = (1.5, 1.9)[k]; t = T(d); q = np.clip(np.sin(S2 * 1.15 * t), 0, 1) ** 2; x = res(br(d) * .3 + pouls(np.cumsum(620 + 180 * q + 30 * np.sin(S2 * 3 * t)) / SR), [(1250, 24, 1), (2500, 30, .7), (3900, 34, .3)]) * q + res(br(d), [(300, 5, .4)]) * .3; met('h_roue', dans(n1(x) * env(t, (0, 0), (.1, 1), (d - .2, 1), (d, 0)), LARGE, .25), .7)
for k in range(4):
    d = .8; x = np.zeros(int(d * SR))
    for i in range(14): s = u(0, .6); L = u(.03, .11); x += decale(bande(br(L), u(180, 500), u(900, 2600)) * np.sin(np.pi * T(L) / L) ** 2, s, d) * u(.3, 1)
    met('h_chair', np.tanh(n1(x + bas(br(d), 200) * .5) * 2), .9)
for k in range(2): d = 1.9; x = eclats(d, 150, .0, 1.1, 1800, 9000, 2.2) * 1.6 + bande(br(d), 2500, 11000) * np.exp(-T(d) * 13) * 2 + sum(decale(np.sin(S2 * u(2600, 7200) * T(.5)) * np.exp(-T(.5) * u(9, 26)), u(0, 1.1) ** 1.6, d) * u(.05, .3) for _ in range(40)); met('h_verre', dans(np.tanh(n1(x) * 2), LARGE, .22), .95)
# la pierre le gagne : ça craque de partout, lentement, et ça se tait
d = 6.5; t = T(d); x = eclats(d, 230, .05, 5.6, 260, 5200, 1.0) * np.interp(t, [0, 1, 4.5, 6, d], [.3, .7, 1, .5, 0]) + bas(br(d), 110) * env(t, (0, 0), (2, .8), (5.5, 1), (d, 0)) * 2 + res(pouls(np.cumsum(env(t, (0, 9), (4, 34), (6, 3), (d, 3))) / SR), [(210, 9, 1), (640, 14, .6), (1700, 20, .3)]) * 1.6; met('h_petrifie', dans(np.tanh(n1(x) * 1.9), LARGE, .25), .97)
for k in range(3): d = .5; x = res(br(d) * np.exp(-T(d) * 130) * 6, [((1900, 1500, 2300)[k], 34, 1), (3900, 40, .5)]) + heurt(d, 210, 44) * .5; met('h_tape', dans(n1(x), LARGE, .3), .85)
# la porte qu'on tient ; ce qui pousse derrière
for k in range(3): d = 1.1; x = heurt(d, (58, 66, 50)[k], 9) * 2.4 + eclats(d, 50, .0, .5, 200, 3400) * 1.2 + res(br(d) * np.exp(-T(d) * 14), [(180, 8, 1), (420, 10, .6)]); met('h_porte', dans(np.tanh(n1(x) * 2.6), LARGE, .25), .98)
# elle compte, très loin : juste un souffle qui tient une note
d = 7.; t = T(d); x = np.zeros_like(t)
for i, f in enumerate((392, 392, 440, 392, 330, 349, 330, 294)): L = .95; s = .8 * i; T_ = T(L); x += decale(voix(L, f * (1 + .01 * np.sin(S2 * 5.4 * T_)), [(620, 7, 1), (1150, 9, .3)], .02, .35) * env(T_, (0, 0), (.09, 1), (.6, .8), (L, 0)), s, d)
met('h_berce', dans(bas(n1(x), 2100), LARGE, .5), .6)
def boucle(nom, x, g): n = int(1.2 * SR); f = np.linspace(0, 1, n); y = x[:-n].copy(); y[:n] = y[:n] * f + x[-n:] * (1 - f); met(nom, y, g)
# l'hospice : un tube au néon qui n'existe pas, des tuyaux, quelqu'un qui respire derrière chaque cloison
d = 15.2; t = T(d); x = bas(br(d), 130) * (1.4 + .5 * np.sin(S2 * .07 * t)) + bande(np.sin(S2 * 50 * t) ** 7, 80, 1500) * .12 + sum(res(br(d), [(f, 60, .18)]) * np.clip(np.sin(S2 * u(.05, .16) * t + u(0, 6)), 0, 1) ** 2 for f in (212, 317, 471, 689))
for i in range(7): w = np.clip(np.sin(S2 * (.19 + .021 * i) * t + u(0, 6)), 0, 1) ** 1.5; x += bande(br(d), 400 + 90 * i, 1700 + 200 * i) * w * .11
for i in range(9): x += decale(np.sin(S2 * u(800, 1500) * T(.25)) * np.exp(-T(.25) * 38), u(0, d - .5), d) * .3
boucle('f_hospice', dans(n1(x), LARGE, .4), .75)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/hospice.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/hospice.wav -ac 1 -c:a libvorbis -q:a 2 sons/hospice.ogg', shell=True, check=True); json.dump(M, open('src/hospice.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, p / SR)
