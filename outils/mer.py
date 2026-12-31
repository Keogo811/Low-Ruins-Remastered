"""Les sons du large, entièrement synthétisés : la rame, la houle, les baleines, et ce qu'il y a dessous.
Usage : python3 outils/mer.py   -> sons/mer.ogg et src/mer.json"""
import json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, iirpeak, lfilter
from scipy.io import wavfile
SR = 44100; r = np.random.default_rng(23); u = r.uniform; G = {}
T = lambda d: np.arange(int(d * SR)) / SR
def bas(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x)
def haut(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x)
def bande(x, a, b): return bas(haut(x, a), b)
def br(d): return r.normal(size=int(d * SR))
def n1(x, g=.9): return x / (np.abs(x).max() + 1e-9) * g
def env(x, *p): t = np.linspace(0, 1, len(x)); return x * np.interp(t, [a for a, _ in p], [b for _, b in p])
def res(x, F):
    o = 0
    for f, q, g in F: b, a = iirpeak(f, q, fs=SR); o = o + lfilter(b, a, x) * g
    return o
def salle(d, f, h=0): x = br(d) * np.exp(-T(d) * 6.9 / d); return n1(bas(haut(x, 40 + h), f))
def dans(x, S, k): y = fftconvolve(x, S); y[:len(x)] = y[:len(x)] / np.abs(y).max() * k + n1(x) * (1 - k); y[len(x):] *= k / np.abs(y).max(); return y
def met(n, x, g=.9): x = n1(x, g); m = min(400, len(x) // 4); x[:m] *= np.linspace(0, 1, m); q = min(3000, len(x) // 4); x[-q:] *= np.linspace(1, 0, q); G.setdefault(n, []).append(x)
def boucle(x, f=2.5):
    m = int(f * SR); k = np.linspace(0, 1, m); y = x[:-m].copy(); y[:m] = y[:m] * np.sqrt(k) + x[-m:] * np.sqrt(1 - k); return y
GOUFFRE, LARGE, COQUE = salle(6, 420), salle(4.5, 1500), salle(1.1, 1800, 120)
def bulles(d, n, a, b):
    o = np.zeros(int(d * SR))
    for _ in range(n): f, l = u(a, b), u(.02, .07); t = T(l); x = np.sin(2 * np.pi * f * (t + t * t * u(3, 9))) * np.exp(-t * 55); i = int(u(0, d - l) * SR); o[i:i + len(x)] += x * u(.2, 1)
    return o
# la rame : le bois tourne dans le fer, la pale entre, l'eau suit
for k in range(5):
    d = 1.25; t = T(d); eau = bande(br(d), 260, 2600) * np.interp(t, [0, .16, .24, .6, 1.25], [0, 0, 1, .4, 0]) + bas(br(d), 380) * np.interp(t, [0, .2, .4, 1, 1.25], [0, .1, 1.6, .3, 0]) + bulles(d, 34, 380, 1300) * .3 * np.interp(t, [0, .2, .5, 1.25], [0, .4, 1, 0])
    f0 = u(210, 290); g = np.zeros_like(t); p = np.cumsum(np.interp(t, [0, .22, 1.25], [34, 58, 20])) / SR; g = np.where(np.diff(np.floor(p), prepend=0) > 0, 1., 0.); gr = res(g + br(d) * .004, [(f0, 18, 1), (f0 * 2.3, 22, .7), (f0 * 4.1, 26, .4)]) * np.interp(t, [0, .05, .3, .34, 1.25], [0, 1, .7, 0, 0])
    met('rame', dans(n1(eau) + n1(gr) * .28, COQUE, .12), .8)
# la main mouillée qui se pose sur le bois
for k in range(4):
    d = .6; t = T(d); met('paume', dans(bas(br(d), 900) * np.exp(-t * 26) + np.sin(2 * np.pi * (95 * t - 40 * t * t)) * np.exp(-t * 18) + bulles(d, 14, 300, 900) * .25 * np.exp(-t * 5), COQUE, .3))
# la coque travaille
for k in range(3):
    d = u(1.8, 2.6); t = T(d); p = np.cumsum(13 + 16 * np.abs(np.sin(t * u(1.5, 2.6))) + 3 * bas(br(d), 5) * 30) / SR; g = np.where(np.diff(np.floor(p), prepend=0) > 0, 1., 0.) * u(.6, 1, len(t)); f = u(120, 170); met('coque', dans(env(res(g, [(f, 16, 1), (f * 2.1, 20, .9), (f * 3.7, 24, .5), (f * 6.2, 24, .2)]), (0, 0), (.2, 1), (.8, .8), (1, 0)), COQUE, .3))
# une baleine : une voix qui descend, reprise par toute la mer
for k, (a, m, b, d) in enumerate(((190, 260, 84, 6.5), (120, 96, 210, 5.4), (310, 180, 66, 7.8), (92, 140, 58, 8))):
    t = T(d); f = np.interp(t, [0, d * .25, d * .6, d], [a, m, b * 1.3, b]) * (1 + .012 * np.sin(2 * np.pi * 4.3 * t) * np.interp(t, [0, d * .3, d], [0, 1, .5])); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * h) / h ** 1.35 for h in (1, 2, 3, 4, 5)) + .18 * bande(br(d), 90, 700); met('baleine', dans(env(res(x, [(170, 3, 1), (420, 4, .6), (900, 6, .25)]) + x * .3, (0, 0), (.12, 1), (.7, .8), (1, 0)), GOUFFRE, .72))
# celui d'en dessous : une gorge trop grande
for k in range(4):
    d = u(5, 7.5); t = T(d); f = u(23, 31) * (1 + .25 * np.sin(2 * np.pi * t / d * u(.8, 1.4) + u(0, 6)) + .05 * bas(br(d), 9) * 30); ph = np.cumsum(f) / SR; g = np.where(np.diff(np.floor(ph), prepend=0) > 0, 1., 0.); x = res(g + bas(br(d), 200) * .03, [(58, 5, 1.3), (121, 6, 1), (233, 8, .5), (420, 9, .22)]); x = np.tanh(n1(x) * 3.2); met('abysse', dans(env(x + bas(br(d), 70) * 1.4, (0, 0), (.25, .7), (.5, 1), (.8, .6), (1, 0)), GOUFFRE, .5), .95)
# la grande lame : elle gronde de loin, elle se dresse, elle tombe
for k in range(2):
    d = 7.5; t = T(d); q = np.interp(t, [0, 3.6, 4.4, 4.62, 5.4, 7.5], [0, .3, .5, 1, .5, 0]); met('lame', bas(br(d), 130) * q * 3.4 + bas(br(d), 900) * q ** 1.6 * 1.1 + haut(br(d), 1800) * np.interp(t, [0, 3.8, 4.4, 4.66, 5.6, 7.5], [0, 0, .12, .5, .16, 0]) + np.sin(2 * np.pi * 34 * t) * np.interp(t, [0, 4.5, 4.62, 6, 7.5], [0, .1, 1.3, .1, 0]), .98)
# sous l'eau, et retour
t = T(3); met('plonge', bas(br(3), 260) * np.interp(t, [0, .03, .5, 3], [0, 1.8, .6, 0]) + bulles(3, 160, 160, 700) * np.interp(t, [0, .1, 1, 3], [0, 1, .6, 0]) * .7 + np.sin(2 * np.pi * (52 * t - 7 * t * t)) * np.exp(-t * 2.2), .98)
t = T(2.4); met('emerge', bande(br(2.4), 240, 5200) * np.interp(t, [0, .05, .3, 1.1, 2.4], [0, 1, .7, .25, 0]) + bulles(2.4, 90, 500, 2100) * np.interp(t, [0, .2, 2.4], [0, .7, 0]) * .5)
# un cœur qui n'est pas le sien
for k in range(2):
    d = 2.6; t = T(d); x = np.zeros_like(t)
    for a, g in ((.05, 1), (.62, .75)): s = np.clip(t - a, 0, None); x += (t > a) * np.sin(2 * np.pi * (44 * s - 9 * s * s)) * np.exp(-s * 5.5) * g
    met('coeur', dans(x + bas(br(d), 60) * .2, GOUFFRE, .35))
# la corne, très loin
t = T(7); x = sum(np.sign(np.sin(2 * np.pi * f * t)) * .5 + np.sin(2 * np.pi * f * t) for f in (61, 61.6, 92.3)); met('corne', dans(env(res(x, [(180, 3, 1), (330, 4, .7), (640, 6, .3)]), (0, 0), (.1, 1), (.72, .95), (.86, 0), (1, 0)), LARGE, .55))
# le tonnerre sourd d'une chose qui retombe
t = T(8); met('chute_mer', dans(bas(br(8), 90) * np.interp(t, [0, .1, 1.2, 4, 8], [0, 3, 2, .8, 0]) + bas(br(8), 700) * np.interp(t, [0, .3, 1.5, 5, 8], [0, .8, 1, .4, 0]), LARGE, .35), .98)
# les fonds
d = 22; t = T(d); h = lambda f, p: .5 + .5 * np.sin(2 * np.pi * t * f + p); met('f_large', boucle(bas(br(d), 190) * (1 + 1.3 * h(.09, 0)) * 1.5 + bande(br(d), 260, 1500) * h(.11, 2) ** 2 * .5 + bande(br(d), 1400, 4200) * h(.13, 4) ** 4 * .16 + bas(br(d), 60) * 1.6), .8)
met('f_houle', boucle(bas(br(d), 240) * (1.2 + 1.6 * h(.16, 0)) * 2 + bande(br(d), 300, 2400) * h(.19, 1) ** 1.4 * .9 + haut(bande(br(d), 900, 7000), 1500) * h(.23, 3) ** 3 * .35 + res(br(d), [(410, 30, .8), (437, 40, .6)]) * h(.07, 1) * .5), .9)
met('f_dessous', boucle(bas(br(d), 85) * 3 * (1 + .5 * h(.1, 0)) + bulles(d, 130, 90, 380) * .4 + sum(np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * .05 * t)) for f in (36, 36.7, 54.3)) * .5), .9)
met('f_vide', boucle(sum(np.sin(2 * np.pi * f * t + p) * (.5 + .5 * np.sin(2 * np.pi * t * v + p)) for f, p, v in ((55, 0, .045), (58.3, 1, .06), (82.4, 2, .05), (110.7, 4, .07), (27.5, 3, .09))) + bas(br(d), 130) * .9), .7)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/mer.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/mer.wav -ac 1 -c:a libvorbis -q:a 2 sons/mer.ogg', shell=True, check=True); json.dump(M, open('src/mer.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, round(p / SR), 's')
