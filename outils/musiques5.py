"""Les musiques de l'arc V. Une seule berceuse, originale, du début à la fin : boîte à musique dans la maison, tordue quand elle chasse, entière quand elle pardonne,
criée par les choeurs pendant le combat, et rendue au piano à la dernière image. Tout est synthétisé.
Usage : python3 outils/musiques5.py [nom...]   -> themes/*.ogg"""
import sys, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100; r = np.random.default_rng(5); u = r.uniform; S2 = 2 * np.pi
N = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
def hz(n): return 440 * 2 ** ((N[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def flt(x, f, k='low', o=2): return sosfilt(butter(o, np.array(f) / (SR / 2), k, output='sos'), x)
def n1(x): return x / (np.abs(x).max() + 1e-9)
class Piste:
    def __init__(s, d): s.d = d; s.x = np.zeros((2, int((d + 6) * SR)))
    def met(s, y, t, g=1., p=0.):
        i = int(t * SR); 
        if i < 0: y = y[-i:]; i = 0
        n = min(len(y), s.x.shape[1] - i)
        if n > 0: a = (p + 1) * np.pi / 4; s.x[0, i:i + n] += y[:n] * g * np.cos(a) * 1.41; s.x[1, i:i + n] += y[:n] * g * np.sin(a) * 1.41
    def salle(s, d=3.2, g=.3, f=5200):
        t = T(d); h = np.stack([flt(r.normal(size=len(t)) * np.exp(-t * 6.9 / d) * np.clip(t / .012, 0, 1), f) for _ in (0, 1)]); h /= np.sqrt((h ** 2).sum(1, keepdims=True)); s.x = s.x + g * np.stack([fftconvolve(s.x[i], h[i])[:s.x.shape[1]] for i in (0, 1)]); return s
def notes(l, b, t0=0.):
    """« E5:2 C5 -:1 » : hauteur, temps."""
    t = t0
    for q in l.split():
        n, *k = q.split(':'); k = float(k[0]) if k else 1.
        if n != '-': yield n, t, k * b
        t += k * b
A = 'E5:2 C5 A4:2 B4 C5 D5 C5 B4:3 D5:2 B4 G4:2 A4 B4 C5 B4 A4:3'; B = 'F5:2 E5 D5:2 C5 D5 E5 F5 E5:3 C5:2 D5 E5:2 C5 B4 A4 G#4 A4:3'
AC = [('A2', 'C4', 'E4'), ('F2', 'A3', 'C4'), ('C3', 'E4', 'G4'), ('E2', 'G#3', 'B3'), ('G2', 'B3', 'D4'), ('E2', 'G3', 'B3'), ('E2', 'G#3', 'D4'), ('A2', 'C4', 'E4')]
BC = [('F2', 'A3', 'C4'), ('D3', 'F3', 'A3'), ('A#2', 'D4', 'F4'), ('C3', 'E4', 'G4'), ('F2', 'A3', 'C4'), ('G2', 'C4', 'E4'), ('E2', 'G#3', 'D4'), ('A2', 'C4', 'E4')]
# ------------------------------------------------------------------ instruments
def piano(f, d, v=.7, vieux=0.):
    d = min(d + 1.6, 7); t = T(d); x = np.zeros_like(t); B_ = .00035 * (f / 220) ** 1.1
    for c in (-.6, .5):
        for k in range(1, 15):
            fk = f * 2 ** ((c * (1 + 9 * vieux)) / 1200) * k * np.sqrt(1 + B_ * k * k)
            if fk > 9000: break
            x += np.sin(S2 * fk * t + u(0, 6)) * (v ** (k * .22)) / k ** 1.25 * (.75 * np.exp(-t * (1.2 + .22 * k + f / 500)) + .25 * np.exp(-t * (.35 + .07 * k + f / 2200)))
    x += flt(r.normal(size=len(t)), 1400) * np.exp(-t * 90) * .35 * v; return x * np.clip(t / .003, 0, 1) * np.clip((d - t) / .35, 0, 1) * v * .5
def boite(f, d=2.6, faux=0.):
    t = T(d); f *= 2 ** (faux / 1200); x = sum(np.sin(S2 * f * m * t + u(0, 6)) * a * np.exp(-t * k) for m, a, k in ((1, 1, 2.2), (2.01, .22, 3.5), (3.98, .2, 7), (6.27, .16, 13), (9.1, .06, 22))); return (x + flt(r.normal(size=len(t)), (2500, 8000), 'band') * np.exp(-t * 160) * .5) * .4
def scie(f, t, n=40): # f peut être un tableau
    f = np.broadcast_to(np.asarray(f, float), t.shape); ph = np.cumsum(f) / SR + u(0, 1); m = f.max(); x = np.zeros_like(t)
    for k in range(1, min(n, int(9000 / m)) + 1): x += np.sin(S2 * k * ph) / k
    return x
def cordes(f, d, att=.5, rel=.8, br=2200, nb=5, tr=0.):
    t = T(d + rel); x = np.zeros_like(t)
    for _ in range(nb): x += scie(f * 2 ** (u(-9, 9) / 1200) * (1 + .0035 * np.sin(S2 * u(4.6, 6) * t + u(0, 6)) * np.clip(t / .7, 0, 1)), t, 24)
    e = np.clip(t / att, 0, 1) ** 1.3 * np.clip((d + rel - t) / rel, 0, 1); x = flt(x, min(br * (1 + f / 900), 9000)) * e
    if tr: x *= .55 + .45 * np.abs(np.sin(np.pi * tr * t + u(0, 1)))
    return x / nb * .42
def choeur(f, d, att=.6, rel=1., vo='a', nb=6):
    t = T(d + rel); x = np.zeros_like(t)
    for _ in range(nb): x += scie(f * 2 ** (u(-13, 13) / 1200) * (1 + .006 * np.sin(S2 * u(4.8, 6.2) * t + u(0, 6)) * np.clip(t / .5, 0, 1)), t, 30)
    x += r.normal(size=len(t)) * .25; F = {'a': ((720, 90, 1), (1150, 110, .6), (2750, 160, .25), (3500, 200, .12)), 'o': ((420, 70, 1), (820, 90, .45), (2600, 150, .08)), 'm': ((260, 60, 1), (900, 120, .12), (2200, 200, .04))}[vo]
    y = sum(flt(x, (max(60, c - b), c + b), 'band') * a for c, b, a in F); return y / nb * np.clip(t / att, 0, 1) ** 1.2 * np.clip((d + rel - t) / rel, 0, 1) * 1.5
def cuivre(f, d, v=1., att=.09):
    t = T(d + .35); e = np.clip(t / att, 0, 1) * np.clip((d + .35 - t) / .35, 0, 1); x = sum(scie(f * 2 ** (c / 1200), t, 30) for c in (-7, 0, 6)); a, b = flt(x, 500 + f), flt(x, 2600 + f * 2); return np.tanh((a * (1 - e * v * .8) + b * e * v * .8) * .7) * e * .5
def taiko(f=62, d=1.3, v=1.):
    t = T(d); p = np.cumsum(f * (1 + 1.3 * np.exp(-t * 34))) * S2 / SR; return np.tanh((np.sin(p) * np.exp(-t * 4.4) * 1.5 + flt(r.normal(size=len(t)), 900) * np.exp(-t * 30) * 2.2) * v)
def fer(d=1.6): t = T(d); return sum(np.sin(S2 * f * u(.97, 1.03) * t) * np.exp(-t * k) for f, k in ((310, 3), (523, 4), (847, 5), (1370, 7), (2210, 9), (3570, 12))) * .25 + flt(r.normal(size=len(t)), 5000, 'high') * np.exp(-t * 45) * .6
def coeur(): t = T(.9); return sum(np.where(t > o, np.sin(S2 * 46 * (t - o) * (1 + .6 * np.exp(-(t - o) * 40))) * np.exp(-np.clip(t - o, 0, 9) * 15) * g, 0) for o, g in ((0, 1), (.27, .65))) * 1.3
def gliss(f0, f1, d, br=3000): t = T(d); return flt(sum(scie(np.geomspace(f0, f1, len(t)) * 2 ** (u(-30, 30) / 1200), t, 20) for _ in range(5)) / 5, br) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6 * .5
def souffle(d, a=200, b=1800): t = T(d); return flt(r.normal(size=len(t)), (a, b), 'band') * (t / d) ** 2.5 * 1.5
# ------------------------------------------------------------------ sortie
def sortie(nom, p, boucle=True, g=.86, sat=1.25):
    x = p.x; n = int(p.d * SR)
    if boucle: y = x[:, :n].copy(); q = x[:, n:n + min(n, x.shape[1] - n)]; y[:, :q.shape[1]] += q; x = y
    else: x = x[:, :n]; m = int(1.5 * SR); x[:, -m:] *= np.linspace(1, 0, m) ** 1.5
    x = np.stack([flt(c, 28, 'high') for c in x]); x = np.tanh(x / np.percentile(np.abs(x), 99.7) * sat * .8); x *= g / np.abs(x).max(); wavfile.write(f'/tmp/{nom}.wav', SR, (x.T * 32000).astype(np.int16)); subprocess.run(f'ffmpeg -y -loglevel error -i /tmp/{nom}.wav -c:a libopus -b:a 64k themes/{nom}.ogg', shell=True, check=True); print(nom, round(x.shape[1] / SR, 1), 's', flush=True)
# ------------------------------------------------------------------ les morceaux
def boite_(): # un ressort fatigué : il manque des dents, et elle ralentit
    b = .62; p = Piste(62); t = 1.5
    for k, l in enumerate((A, A, B)):
        q = list(notes(l, 1.)); fin = 0
        for n, a, d in q:
            lent = 1 + .9 * max(0, (k * 24 + a) / 72 - .55) ** 1.5; tt = t + a * b * lent
            if u() > .1: p.met(boite(hz(n) * 2, 2.8, u(-16, 10) - 35 * max(0, k - 1)), tt + u(-.02, .03), .5, .15 + u(-.15, .15))
            if int(a) % 3 == 0 and u() > .25: p.met(boite(hz((AC if k < 2 else BC)[int(a) // 3 % 8][1]), 3, -20 + u(-10, 10)), tt + .02, .3, -.25)
            fin = a * b * lent
        t += fin + 2.3
    for i in range(18): p.met(flt(r.normal(size=int(.05 * SR)), (1800, 5200), 'band') * np.exp(-T(.05) * 90), u(0, 60), .05, u(-.5, .5)) # le mécanisme
    t_ = T(62); p.met(flt(r.normal(size=len(t_)), 300) * .05, 0, .5); p.met(choeur(hz('A2'), 58, 9, 3, 'm') * .35, 1, .35, -.3); p.met(cordes(hz('G#5') * .995, 20, 9, 7, 2000), 34, .05, .5); sortie('boite', p.salle(2.2, .28, 3800), True, .7, 1.)
def mere_(): # la même, à l'envers et dans les graves
    b = .5; p = Piste(36); q = list(notes(A, b)); 
    for z in range(3):
        for n, a, d in q:
            y = piano(hz(n) / 4, d * 1.5, .95, 3); p.met(y, z * 12 + 12 - a - .4, .55, -.3); p.met(piano(hz(n) / 4 * 2 ** (1 / 12), d, .8, 3), z * 12 + 12 - a - .36, .4, .3)
        for a in (0, 3.1, 7.4): p.met(boite(hz(('E6', 'D#6', 'A#5')[z]), 2, -60)[::-1], z * 12 + a + u(0, 1), .28, u(-.7, .7))
        p.met(gliss(*((420, 190), (160, 900), (1400, 300))[z], 7), z * 12 + 3, .33, (-.5, .5, 0)[z]); p.met(cordes(hz('A1'), 11.5, 1, 1, 700, 6), z * 12, .8); p.met(cordes(hz('A#1'), 11.5, 3, 1, 700, 6), z * 12, .6)
        for i in range(12): p.met(cordes(hz(('A5', 'A#5', 'B5', 'E5')[(i + z) % 4]), .16, .01, .1, 6000, 3), z * 12 + 6 + i * .25 + (.5 if i > 5 else 0), .22, u(-.8, .8))
    for i in range(40): p.met(coeur(), i * .9, .75)
    for z in (0, 11.2, 20.6, 29): p.met(taiko(44, 2, 1), z, .9); p.met(fer(2.2), z, .22)
    sortie('mere', p.salle(3.4, .4, 4200), True)
def calin_(): # entière, pour une fois
    b = .92; p = Piste(62)
    for k, (l, C) in enumerate(((A, AC), (B, BC))):
        t0 = 1 + k * 24 * b
        for n, a, d in notes(l, b, t0): p.met(piano(hz(n), d * 1.3, .55), a + u(-.012, .02), .8, .1); k and p.met(choeur(hz(n), d * .96, .25, .5, 'm', 5), a, .34, -.1); k and p.met(cordes(hz(n) * 2, d * .96, .4, .7, 3000), a, .09, .3)
        for i, c in enumerate(C):
            t = t0 + i * 3 * b
            for j, n in enumerate((c[0], c[1], c[2])): p.met(piano(hz(n), 2.4, .36), t + j * b + u(0, .02), .55, -.25)
            if k or i > 3:
                for j, n in enumerate(c): p.met(cordes(hz(n), 3 * b, .9, 1.2, 1500), t, .3 if k else .17, (-.5, 0, .5)[j])
    t = 1 + 48 * b; [p.met(boite(hz(n) * 2, 3, -12), t + .6 + i * (.95 + .22 * i), .4, .2) for i, n in enumerate(('E5', 'C5', 'A4', 'B4', 'C5'))]; sortie('calin', p.salle(3.8, .42, 4600), False, .8, 1.05)
def tambours(p, d, bp, motif, v=1., f=58):
    s = 60 / bp / 4; n = int(round(d / s))
    for i in range(n):
        c = motif[i % len(motif)]
        if c != '.': g = {'X': 1, 'x': .55, 'o': .32}[c]; p.met(taiko(f * (1 if c == 'X' else 1.5 if c == 'x' else 2.1), .9 if c == 'X' else .45, g), i * s + u(0, .006), v * g, {'X': 0, 'x': -.35, 'o': .4}[c])
def survie_(): # 132 : on tient, ou pas
    bp = 132; b = 60 / bp; p = Piste(64 * b); tambours(p, p.d, bp, 'X..xo.x.X.oxo.xx', .9); tambours(p, p.d, bp, 'X' + '.' * 31, .9, 40)
    R = ['D', 'D', 'D#', 'D', 'D', 'F', 'D#', 'C#'] * 2
    for m in range(16):
        f = hz(R[m] + '2'); t = m * 4 * b
        for i in range(16): p.met(cordes(f * (2 if i % 8 in (3, 6) else 1), b / 4 * .8, .008, .05, 2400, 4), t + i * b / 4, .5 if i % 4 else .75, -.35); 
        for i in range(8): m % 4 > 1 and p.met(cordes(f * (6 if i % 2 else 2 ** (20 / 12) * 2), b / 2 * .8, .01, .06, 4500, 3), t + i * b / 2, .2, .5)
        if m % 2 == 1: p.met(cuivre(f, b * 2.4, 1), t + b * 1.5, .55, .1); p.met(cuivre(f * 2 ** (6 / 12), b * 2.4, .9), t + b * 1.5, .32, .3)
        if m % 4 == 3: p.met(souffle(4 * b), t, .5); p.met(gliss(f * 4, f * 8.3, 4 * b), t, .25, -.6)
        if m % 4 == 0: p.met(fer(3), t, .5)
        if m >= 8: p.met(choeur(f * 2, 4 * b, .15, .3, 'a'), t, .45, -.4); p.met(choeur(f * 3, 4 * b, .15, .3, 'a'), t, .28, .4)
    sortie('survie', p.salle(2.2, .22, 5200))
def fuite_(): # 176 : elles arrivent
    bp = 176; b = 60 / bp; p = Piste(96 * b); tambours(p, p.d, bp, 'X.xoX.xoX.xoXxxx', .85, 64)
    R = [('A', 'C', 'E'), ('A', 'C', 'F'), ('G#', 'B', 'E'), ('A', 'C#', 'E'), ('A#', 'D', 'F'), ('A#', 'C#', 'F#')]
    for m in range(24):
        c = R[m // 4 % 6]; t = m * 4 * b
        for i in range(16): n = c[(0, 1, 2, 1, 0, 2, 1, 2)[i % 8]]; p.met(cordes(hz(n + ('4' if i % 8 < 5 else '5')), b / 4 * .85, .005, .04, 5200, 3), t + i * b / 4, .34 if i % 4 else .5, -.5 + i / 16); p.met(cordes(hz(c[0] + '2'), b / 4 * .8, .005, .04, 1800, 3), t + i * b / 4, .5, .1)
        p.met(cuivre(hz(c[0] + '2'), b * .9, 1), t, .7); p.met(cuivre(hz(c[0] + '2'), b * .5, 1), t + 1.5 * b, .5)
        if m % 2 == 0:
            for j, n in enumerate(c): p.met(choeur(hz(n + '4'), 6.5 * b, .08, .3, 'a'), t, .34, (-.6, 0, .6)[j])
        if m % 4 == 3: p.met(gliss(hz(c[0] + '4'), hz(c[0] + '6') * 1.06, 4 * b, 6000), t, .4, 0); p.met(souffle(4 * b, 400, 5000), t, .6)
        if m % 8 == 0: p.met(fer(3), t, .6)
    sortie('fuite', p.salle(2., .2, 6000))
def duel_(): # 112 : la berceuse, hurlée
    bp = 112; b = 60 / bp; p = Piste(96 * b); tambours(p, p.d, bp, 'X.....x.x...X.xx....o.x.', 1., 48); tambours(p, p.d, bp, '............x.x.........', .6, 90)
    for z in range(2):
        C = AC + BC; l = list(notes(A, b)) + list(notes(B, b, 24 * b))
        for n, a, d in l: t = a + z * 48 * b; p.met(cuivre(hz(n) / 4, d * .95, 1), t, .6, -.2); p.met(cuivre(hz(n) / 2, d * .95, .9), t, .42 + .15 * z, .2); z and p.met(choeur(hz(n), d, .06, .25, 'a', 7), t, .55); z and p.met(cordes(hz(n) * 2, d, .04, .2, 6000), t, .16, .5)
        for i, c in enumerate(C):
            t = (i * 3 + z * 48) * b
            for j in range(12): p.met(cordes(hz(c[0]) * (1, 1, 2, 1)[j % 4], b / 4 * .85, .006, .05, 2200, 4), t + j * b / 4, .5 if j % 4 else .8, -.25)
            p.met(choeur(hz(c[0]) * 2, 3 * b, .1, .3, 'o', 7), t, .5, -.5); p.met(choeur(hz(c[1]), 3 * b, .1, .3, 'o', 7), t, .35, .5); i % 4 == 3 and p.met(souffle(3 * b, 300, 4000), t, .45); i % 8 == 0 and p.met(fer(3.5), t, .55)
    sortie('duel', p.salle(2.8, .28, 5200))
def choix_(): # le temps presse, et rien ne change
    p = Piste(48); [p.met(coeur(), t, .9) for t in np.arange(0, 48, .8)]
    for z in range(4): t = z * 12; p.met(cordes(hz('A1'), 12, 1, 1, 600, 6), t, .7); p.met(choeur(hz(('A3', 'A#3', 'A3', 'G#3')[z]), 11, 4, 1.5, 'o', 7), t, .5, -.5); p.met(choeur(hz(('E4', 'E4', 'F4', 'E4')[z]), 11, 5, 1.5, 'o', 7), t, .4, .5); p.met(cordes(hz('E6') * (1, 1.06, 1, .945)[z], 12, 5, 1, 4000, 6, 7), t, .12, .3); p.met(gliss(120, 480, 11, 1500), t, .3); p.met(taiko(38, 2.5), t, 1)
    for i, (n, a, d) in enumerate(notes(A, 1.9, 1)): a < 44 and p.met(boite(hz(n) * 2, 3, -25), a, .28, .5 * (-1) ** i)
    sortie('choix', p.salle(4, .4, 4200))
def finB_(): # quatre-vingt-dix secondes. Piano seul, puis tout
    b = .9; p = Piste(96)
    for n, a, d in notes(A, b, 1.): p.met(piano(hz(n), d * 1.3, .5), a, .8, .1)
    for i, c in enumerate(AC): [p.met(piano(hz(n), 2.6, .34), 1 + (i * 3 + j) * b, .5, -.25) for j, n in enumerate(c)]
    t1 = 1 + 24 * b
    for n, a, d in notes(B, b, t1): p.met(piano(hz(n), d * 1.3, .65), a, .8, .1); p.met(choeur(hz(n), d * .96, .25, .5, 'm', 6), a, .4, 0)
    for i, c in enumerate(BC): t = t1 + i * 3 * b; [(p.met(piano(hz(n), 2.6, .4), t + j * b, .5, -.25), p.met(cordes(hz(n), 3 * b, .8, 1.1, 1700), t, .34, (-.5, 0, .5)[j])) for j, n in enumerate(c)]
    t2 = t1 + 24 * b; p.met(souffle(4 * b, 200, 5000), t2 - 4 * b, .6); [p.met(taiko(52, 1.2, .5 + .1 * i), t2 - 2 * b + i * b / 4, .2 + .09 * i) for i in range(8)]
    M = [('A2', 'C#4', 'E4'), ('F#2', 'A3', 'C#4'), ('D3', 'F#4', 'A4'), ('E2', 'G#3', 'B3'), ('G2', 'B3', 'D4'), ('D3', 'F#3', 'A3'), ('E2', 'G#3', 'D4'), ('A2', 'C#4', 'E4')] # elle devient majeure
    for n, a, d in notes(A.replace('C5', 'C#5').replace('G4', 'F#4'), b, t2):
        for m, g in ((1, .55), (2, .3)): p.met(choeur(hz(n) * m, d, .12, .5, 'a', 8), a, g, 0); p.met(cordes(hz(n) * m * 1, d, .15, .5, 5000, 6), a, g * .6, .4)
        p.met(cuivre(hz(n) / 2, d * .95, .8), a, .4, -.3); p.met(piano(hz(n) * 2, d * 1.3, .8), a, .5, .2)
    for i, c in enumerate(M):
        t = t2 + i * 3 * b; p.met(taiko(42, 2.4), t, .9); i % 4 == 0 and p.met(fer(4), t, .4)
        for j, n in enumerate(c): p.met(cordes(hz(n), 3 * b, .2, .8, 2600, 6), t, .5, (-.6, 0, .6)[j]); p.met(choeur(hz(n) * (2 if j == 0 else 1), 3 * b, .2, .6, 'a', 7), t, .34, (.5, -.5, 0)[j]); p.met(cuivre(hz(n), 2.8 * b, .6), t, .25)
    t3 = t2 + 24 * b; [p.met(cordes(hz(n), 9, .3, 5, 2200, 6), t3, .4, q) for n, q in (('A2', -.5), ('E3', .5), ('C#4', 0), ('A4', .3))]; p.met(choeur(hz('A4'), 8, .3, 5, 'o', 7), t3, .4)
    for n, a, d in notes(' '.join(A.split()[:10]).replace('C5', 'C#5'), b * 1.15, t3 + 5): p.met(piano(hz(n), d * 1.6, .42), a, .75, .1)
    [p.met(piano(hz(n), 6, .4), t3 + 5 + 12 * b * 1.15, .6) for n in ('A2', 'E3', 'C#4', 'E4', 'A4')]; sortie('finB', p.salle(4.2, .42, 5200), False, .92, 1.15)
def finM_(): # la boîte, un violoncelle, et personne
    b = 1.02; p = Piste(92)
    for n, a, d in notes(A, b, 2): p.met(boite(hz(n) * 2, 3.4, -10), a, .42, .15)
    t1 = 2 + 24 * b
    for n, a, d in notes(A, b, t1): p.met(cordes(hz(n) / 2, d, .3, .7, 1500, 2), a, .95, -.1); p.met(piano(hz(n), d, .3), a + .03, .3, .3)
    for i, c in enumerate(AC): t = t1 + i * 3 * b; [p.met(cordes(hz(n), 3 * b, 1, 1.2, 1100, 5), t, .22, (-.5, 0, .5)[j]) for j, n in enumerate(c)]
    t2 = t1 + 24 * b
    for n, a, d in notes(B, b, t2): p.met(cordes(hz(n), d, .3, .8, 2600, 5), a, .5, .1); p.met(cordes(hz(n) / 2, d, .3, .8, 1500, 3), a, .6, -.2); p.met(choeur(hz(n), d, .3, .7, 'o', 7), a, .4)
    for i, c in enumerate(BC): t = t2 + i * 3 * b; [(p.met(cordes(hz(n), 3 * b, .6, 1.2, 1600, 5), t, .36, (-.5, 0, .5)[j]), p.met(choeur(hz(n), 3 * b, .8, 1, 'm', 6), t, .3, (.5, 0, -.5)[j])) for j, n in enumerate(c)]; i in (0, 4) and p.met(taiko(38, 3), t, .7)
    t3 = t2 + 24 * b + .6
    for i, n in enumerate(('E5', 'C5', 'A4', 'B4', 'C5', 'D5')): p.met(boite(hz(n) * 2, 3.5, -12 - 9 * i), t3 + i * 1.0 + .17 * i * i, .5, .15)
    sortie('finM', p.salle(4.2, .45, 4200), False, .82, 1.05)
Q = dict(boite=boite_, mere=mere_, calin=calin_, survie=survie_, fuite=fuite_, duel=duel_, choix=choix_, finB=finB_, finM=finM_)
for n in sys.argv[1:] or Q: Q[n]()
