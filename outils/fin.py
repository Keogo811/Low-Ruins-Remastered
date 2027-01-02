"""Les sons de la fin : des ombres gribouillées, une mère, un œil qui se ferme. Entièrement synthétisés.
Usage : python3 outils/fin.py   -> sons/fin.ogg et src/fin.json"""
import json, subprocess, numpy as np
src = open('outils/ville.py').read(); exec(src[src.index('src = open'):src.index('# un corps de pierre')]); r = np.random.default_rng(515); u = r.uniform; G = {}
env = lambda t, *p: np.interp(t, [a for a, _ in p], [b for _, b in p])
def voix(d, f, formes, jit=.02, souffle=.05):
    t = T(d); ph = np.cumsum(f * (1 + jit * np.cumsum(r.normal(size=len(t))) / np.sqrt(np.arange(1, len(t) + 1)) * .3)) / SR; return res(pouls(ph) + bande(br(d), 300, 5000) * souffle, formes)
def crayon(d, f0=1800, f1=7500, v=14): # une mine qui appuie trop fort
    t = T(d); q = np.abs(np.sin(np.pi * np.cumsum(v * (1 + .5 * np.sin(S2 * 1.7 * t + u(0, 6)))) / SR)); return bande(br(d), f0, f1) * q ** .7 * (1 + .5 * np.sin(S2 * 210 * t)) + res(br(d) * q, [(2600, 22, .5), (1100, 9, .4)])
# elles crient : un trait, pas une voix
for k in range(6):
    d = (.9, 1.2, .8, 1.4, 1., 1.1)[k]; t = T(d); f = (620, 480, 760, 390, 540, 690)[k] * env(t, (0, .7), (.08, 1.5), (d * .6, 1.2), (d, .5)) * (1 + .09 * np.sin(S2 * u(38, 70) * t)); x = voix(d, f, [(1250, 7, 1), (2700, 9, .9), (4300, 14, .6)], .08, .5) * env(t, (0, 0), (.02, 1), (d * .6, .8), (d, 0)) + crayon(d, 2500, 9000, 26) * env(t, (0, 1), (d, 0)) * .5
    met('ombre_cri', dans(np.tanh(n1(x) * 2.6), RUE, .16), .95)
for k in range(4): d = 1.1; t = T(d); x = crayon(d, 900, 8000, 40) * np.exp(-t * 3.2) * 1.4 + bas(br(d), 500) * np.exp(-t * 14) * 3 + voix(d, 300 * np.exp(-t * 2) + 60, [(900, 6, 1), (2100, 9, .5)], .1, .4) * np.exp(-t * 4); met('ombre_meurt', dans(np.tanh(n1(x) * 2), RUE, .18), .95)
for k in range(4): d = .5; x = rebond_(d) if False else sum(np.pad(bande(br(.05), 700, 5200) * np.exp(-T(.05) * 90), (int((.02 + .07 * i + u(0, .02)) * SR), 0))[:int(d * SR)].copy() if False else np.concatenate([np.zeros(int((.02 + .07 * i) * SR)), bande(br(.05), 700, 5200) * np.exp(-T(.05) * 90), np.zeros(int(d * SR))])[:int(d * SR)] for i in range(5)); met('ombre_pas', n1(x), .7)
for k in range(3): d = (1.2, .8, 1.5)[k]; met('crayon', n1(crayon(d, v=(11, 17, 8)[k]) * env(T(d), (0, 0), (.05, 1), (d - .1, 1), (d, 0))), .7)
# la pierre qui explose ; la masse qui tombe ; un pan qui part dans le vide
for k in range(3): d = 2.2; t = T(d); x = heurt(d, (48, 56, 42)[k], 6) * 2.4 + bande(br(d), 200, 6000) * np.exp(-t * 16) * 3 + eclats(d, 60, .01, 1.5, 300, 6000) * 1.2; met('roc', dans(np.tanh(n1(x) * 3), LARGE, .2), .98)
for k in range(2): d = 3.4; t = T(d); x = bas(br(d), 260) * env(t, (0, 0), (.3, 1), (2, .7), (d, 0)) * 3 + eclats(d, 70, .1, 2.6, 180, 3000) + res(br(d), [(70, 6, 1), (130, 7, .6)]) * env(t, (0, 0), (.4, 1), (d, 0)); met('gouffre', dans(np.tanh(n1(x) * 2.2), LARGE, .3), .95)
# lames contre lames ; une arme de pierre
for k in range(3): d = .9; t = T(d); x = res(br(d) * np.exp(-t * 90) * 6 + br(d) * np.exp(-t * 5) * .05, [(1700 + 210 * k, 60, 1), (2950, 70, .8), (4600, 80, .6), (7200, 60, .4)]) + heurt(d, 170, 40); met('fer_fer', dans(np.tanh(n1(x) * 2), RUE, .18), .98)
for k in range(2): d = 1.5; t = T(d); x = bande(br(d), 120, 5000) * np.exp(-t * 42) * 5 + heurt(d, 62, 14) * 2 + eclats(d, 14, .02, .5); met('tir_pierre', dans(np.tanh(n1(x) * 4), LARGE, .28), .98)
# lui : il gronde sous la pierre ; il hurle
for k in range(3): d = (2.2, 1.7, 2.6)[k]; t = T(d); f = (68, 82, 60)[k] * env(t, (0, .8), (.3, 1.25), (d, .7)) * (1 + .12 * np.sin(S2 * 27 * t)); x = voix(d, f, [(430, 6, 1), (980, 8, .8), (2200, 10, .35)], .07, .25) * env(t, (0, 0), (.15, 1), (d - .4, .8), (d, 0)) + res(br(d), [(95, 7, .7)]) * env(t, (0, 0), (.3, .5), (d, 0)); met('stone_gronde', dans(bas(np.tanh(n1(x) * 3.5), 3200), LARGE, .22), .95)
for k in range(2): d = 2.6; t = T(d); f = (150, 128)[k] * env(t, (0, .7), (.18, 1.7), (1.5, 1.45), (d, .6)) * (1 + .1 * np.sin(S2 * 43 * t)); x = voix(d, f, [(760, 6, 1), (1350, 7, .9), (2900, 9, .6)], .09, .45) * env(t, (0, 0), (.06, 1), (1.7, .9), (d, 0)); met('stone_hurle', dans(np.tanh(n1(x) * 5), LARGE, .3), .98)
# elle : elle appelle à table, elle sanglote, elle crie comme quelqu'un
d = 1.5; t = T(d); x = voix(d, env(t, (0, 250), (.2, 262), (.5, 300), (.9, 280), (1.3, 205), (d, 190)) * (1 + .012 * np.sin(S2 * 5 * t)), [(700, 7, 1), (1250, 9, .6), (2700, 12, .2)], .03, .2) * env(t, (0, 0), (.06, 1), (.22, .15), (.36, 1), (.95, .9), (d, 0)); met('mere_table', dans(bas(n1(x), 2600), LARGE, .4), .85)
for k in range(3): d = (2.2, 1.9, 2.6)[k]; t = T(d); w = (2.1, 2.6, 1.8)[k]; x = voix(d, (310, 340, 290)[k] * env(t, (0, 1.1), (d, .8)) * (1 + .05 * np.sin(S2 * 7.5 * t)), [(640, 7, 1), (1500, 9, .5), (2800, 12, .2)], .05, .5) * np.clip(np.sin(S2 * w * t), 0, 1) ** .6 * env(t, (0, 0), (.1, 1), (d, 0)); met('mere_pleure', dans(bas(n1(x), 2900), LARGE, .35), .8)
for k in range(2): d = 2.3; t = T(d); x = voix(d, (560, 610)[k] * env(t, (0, .8), (.1, 1.25), (1.2, 1.15), (d, .55)) * (1 + .03 * np.sin(S2 * 9 * t)), [(900, 6, 1), (1500, 8, .9), (3100, 11, .5)], .05, .3) * env(t, (0, 0), (.04, 1), (1.5, .8), (d, 0)); met('mere_crie', dans(np.tanh(n1(x) * 2), LARGE, .35), .95)
# la cloche du porteur, dans sa poitrine ; l'œil, qui se ferme
d = 5.; t = T(d); x = sum(np.sin(S2 * f * t + u(0, 6)) * a * np.exp(-t * k) for f, a, k in ((58, 1, .7), (59.1, .8, .8), (117, .6, 1.3), (146, .5, 1.5), (233, .4, 2.4), (391, .2, 4))) + heurt(d, 80, 20) * .6; met('glas5', dans(np.tanh(n1(x) * 1.8), LARGE, .3), .95)
d = 7.; t = T(d); x = bas(br(d), 120) * env(t, (0, 0), (3, 1), (3.6, .5), (d, 0)) * 3 + res(br(d), [(34, 9, 1), (52, 9, .8)]) * env(t, (0, 0), (3, 1), (d, 0)); j = int(3.2 * SR); y = heurt(d - 3.2, 30, 2.4) * 4 + bas(br(d - 3.2), 300) * np.exp(-T(d - 3.2) * 4) * 2; x[j:j + len(y)] += y[:len(x) - j]; met('oeil_ferme', dans(np.tanh(n1(x) * 2), LARGE, .4), .98)
# elles sont des centaines
def boucle(nom, x, g): n = int(1.2 * SR); f = np.linspace(0, 1, n); y = x[:-n].copy(); y[:n] = y[:n] * f + x[-n:] * (1 - f); met(nom, y, g)
d = 13.2; t = T(d); x = np.zeros_like(t)
for j in range(16): x += crayon(d, u(700, 2200), u(4000, 9000), u(5, 20)) * np.clip(np.sin(S2 * u(.1, .5) * t + u(0, 6)), 0, 1) ** 2 * u(.3, 1)
for j in range(9): x += voix(d, u(260, 700) * (1 + .2 * np.sin(S2 * u(.2, .9) * t + u(0, 6))), [(u(900, 1700), 8, 1), (u(2200, 3600), 10, .6)], .08, .5) * np.clip(np.sin(S2 * u(.15, .5) * t + u(0, 6)), 0, 1) ** 4 * .3
boucle('f_ombres', dans(n1(x + bas(br(d), 160) * 1.5), LARGE, .25), .75)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/fin.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/fin.wav -ac 1 -c:a libvorbis -q:a 2 sons/fin.ogg', shell=True, check=True); json.dump(M, open('src/fin.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, p / SR)
