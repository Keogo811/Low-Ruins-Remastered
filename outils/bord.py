"""Les sons du paquebot, entièrement synthétisés : une valse écrite pour le jeu, la sonnette, le glas, les machines, et une nuque trop longue.
Usage : python3 outils/bord.py   -> sons/bord.ogg et src/bord.json"""
import json, subprocess, re, numpy as np
src = open('outils/mer.py').read(); exec(src[src.index('import json'):src.index('# la rame')]); r = np.random.default_rng(71); u = r.uniform; G = {}
TOLE, CABINE, CALE = salle(2.6, 2600, 90), salle(.45, 3200, 160), salle(4.2, 1500, 60)
S2 = 2 * np.pi
# ---------------------------------------------------------------- la valse : trente-deux mesures, un ressort fatigué
N = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def hz(s): m = re.match(r'([A-G]#?)(\d)', s); return 440 * 2 ** ((N[m[1]] - 9) / 12 + int(m[2]) - 4)
ACC = {'Dm': ('D3', 'F4 A4'), 'Gm': ('G2', 'G4 A#4'), 'A7': ('A2', 'G4 C#4'), 'D7': ('D3', 'F#4 C4'), 'C': ('C3', 'E4 G4'), 'F': ('F2', 'A4 C4'), 'Bb': ('A#2', 'D4 F4'), 'Eo': ('E3', 'G4 A#4')}
GRILLE = 'Dm Dm Gm Gm A7 A7 Dm Dm Dm Dm Gm Gm A7 A7 Dm D7 Gm Gm Dm Dm Eo A7 Dm D7 Gm C F Bb Eo A7 Dm Dm'.split()
AIR = ['A5:2 F5:1', 'E5:2 F5:1', 'D5:2 A#4:1', 'G5:3', 'G5:2 E5:1', 'C#5:2 E5:1', 'F5:2 D5:1', 'A4:3', 'D5:1 F5:1 A5:1', 'D6:2 C6:1', 'A#5:2 A5:1', 'G5:3', 'E5:1 G5:1 A#5:1', 'A5:2 G5:1', 'F5:2 E5:1', 'D5:2 C5:1',
       'A#4:1 D5:1 G5:1', 'A#5:2 A5:1', 'A5:2 F5:1', 'D5:3', 'E5:1 G5:1 A#5:1', 'C#6:2 A5:1', 'D6:2 A5:1', 'F#5:3', 'G5:2 A#5:1', 'E5:2 G5:1', 'F5:2 A5:1', 'D5:2 F5:1', 'G5:1 F5:1 E5:1', 'C#5:2 E5:1', 'D5:3', 'D5:2 -:1']
B = .42; D = 96 * B; w = np.zeros(int((D + 3) * SR))
def note(f, t0, d, g, genre):
    t = T(min(d + (1.1 if genre != 'corde' else .18), 3)); a = np.interp(t, [0, .008, d, t[-1]], [0, 1, .55, 0])
    if genre == 'boite': x = sum(np.sin(S2 * f * k * t) * np.exp(-t * c) * q for k, c, q in ((1, 2.6, 1), (2.76, 5, .3), (5.4, 9, .12)))
    elif genre == 'corde': vib = 1 + .006 * np.sin(S2 * 5.4 * t) * np.clip(t * 4, 0, 1); p = np.cumsum(f * vib) / SR; x = sum(np.sin(S2 * p * k) / k ** 1.25 for k in range(1, 9)) * np.interp(t, [0, .07, d, t[-1]], [0, 1, .8, 0]) * .5
    else: x = sum(np.sin(S2 * f * k * t) / k ** 1.6 for k in range(1, 6)) * np.exp(-t * 3.4)
    i = int(t0 * SR); x = x * (a if genre != 'corde' else 1) * g; w[i:i + len(x)] += x[:len(w) - i]
for m, (c, l) in enumerate(zip(GRILLE, AIR)):
    b, h = ACC[c]; t0 = m * 3 * B; note(hz(b), t0, B * .9, .62, 'basse'); note(hz(b) / 2, t0, B, .3, 'basse')
    for k in (1, 2):
        for q in h.split(): note(hz(q) / 2 if int(q[-1]) > 4 else hz(q), t0 + k * B + u(0, .015), B * .5, .2, 'basse')
    p = 0
    for q in l.split():
        n, d = q.split(':'); d = int(d)
        if n != '-': note(hz(n), t0 + p * B, d * B * .96, .40, 'corde'); note(hz(n) * 2, t0 + p * B + .01, d * B, .10, 'boite')
        p += d
w[:3 * SR] += w[int(D * SR):int(D * SR) + 3 * SR]; w = w[:int(D * SR)]; t = T(D)[:len(w)]; pos = np.arange(len(w)) + SR * .0026 * np.sin(S2 * round(.55 * D) / D * t) + SR * .0007 * np.sin(S2 * round(3.1 * D) / D * t); w = np.interp(pos % len(w), np.arange(len(w)), w)
cr = np.zeros(len(w)); ii = r.integers(0, len(w), 900); cr[ii] = u(-1, 1, 900) ** 3; w = np.tanh(n1(bande(w, 260, 3400)) * 1.7) + res(bande(w, 200, 3000), [(1150, 2, .5), (2300, 3, .3)]) * .4 + bande(cr, 700, 5200) * 1.1 + bande(r.normal(size=len(w)), 900, 4200) * .022 * (1 + .5 * np.sin(S2 * round(1.3 * D) / D * t)); x = n1(w, .72); G['valse'] = [x]
# le ressort lâche : la musique tombe
t = T(1.5); v = np.interp(t, [0, .2, 1.5], [1, .92, 0]); i = np.cumsum(v).astype(int) + int(9 * 3 * B * SR); met('ressort', w[i % len(w)] * np.interp(t, [0, 1.1, 1.5], [1, .7, 0]), .72)
# ---------------------------------------------------------------- ce qui sonne
def cloche(f, d, P, coup): t = T(d); return sum(a * np.sin(S2 * f * k * t + u(0, 6)) * np.exp(-t * q) for k, a, q in P) + bande(br(d), 900, 6000) * np.exp(-t * 90) * coup
for f in (2093, 2110): met('sonnette', dans(cloche(f, 2.4, ((1, 1, 1.9), (1.004, .6, 2.1), (2.74, .5, 4), (5.2, .3, 8)), .5), CABINE, .2), .7)
for k in range(3):
    f = (58, 55, 61)[k]; x = cloche(f, 7, ((.5, .5, .5), (1, 1, .55), (1.012, .8, .6), (1.19, .7, .9), (1.52, .5, 1.1), (2.02, .6, 1.4), (2.71, .4, 2), (3.9, .3, 3), (5.4, .2, 5)), .5); t = T(7); x += np.sin(S2 * (46 * t - 5 * t * t)) * np.exp(-t * 4) * 1.6; met('glas', dans(np.tanh(n1(x) * 1.8), CALE, .5), .98)
for k in range(3):
    d = 1.9; o = np.zeros(int(d * SR))
    for q in np.sort(u(0, 1.6, 26)): f = u(900, 3400); s = T(.12); y = (np.sin(S2 * f * s) + .6 * np.sin(S2 * f * 1.51 * s)) * np.exp(-s * 48) * u(.2, 1); i = int(q * SR); o[i:i + len(y)] += y
    met('chaine', dans(o + bas(br(d), 260) * env(np.ones(int(d * SR)), (0, 0), (.3, 1), (1, 0)) * .8, CALE, .35), .8)
# ---------------------------------------------------------------- la carcasse
for k in range(4):
    d = u(4.5, 7); t = T(d); f0 = u(46, 78); f = f0 * (1 + u(.1, .5) * np.sin(S2 * t / d * u(.4, .9)) + .02 * bas(br(d), 6) * 40); ph = np.cumsum(f) / SR; g = np.where(np.diff(np.floor(ph), prepend=0) > 0, 1., 0.); q = u(150, 240); x = res(g + bas(br(d), 500) * .01, [(q, 14, 1), (q * 1.9, 18, .8), (q * 3.3, 22, .5), (q * 5.6, 26, .25)]); met('navire', dans(env(x, (0, 0), (.2, .8), (.55, 1), (.8, .4), (1, 0)), CALE, .6), .85)
for k in range(2):
    d = 6; t = T(d); x = bas(br(d), 110) * np.interp(t, [0, .06, 1, 6], [0, 4, 1.6, 0]) + res(br(d), [(212, 30, 1), (388, 34, .9), (611, 40, .6), (1240, 40, .3)]) * np.interp(t, [0, .1, 2.6, 6], [0, 1.2, .8, 0]) * 3 + np.sin(S2 * (39 * t - 2.4 * t * t)) * np.exp(-t * 1.2) * 1.6; met('abordage', dans(np.tanh(n1(x) * 2.4), CALE, .4), .98)
for k in range(3):
    d = u(1.7, 2.6); t = T(d); x = bande(br(d), 120, 1400) * (1 + .7 * np.sin(S2 * 23 * t)) + res(br(d), [(330, 20, .8), (720, 24, .5)]) * 2; met('glisse', dans(env(x, (0, 0), (.15, .6), (.86, 1), (.9, 1.6), (1, 0)), TOLE, .25), .9)
# la poignée, le volant, la vapeur, l'horloge
for k in range(2):
    d = 1.6; t = T(d); o = np.zeros(int(d * SR))
    for q, g in ((.05, .5), (.62, .3), (.95, .8)): s = T(.09); y = (np.sin(S2 * u(1500, 2300) * s) + bande(br(.09), 800, 5000)) * np.exp(-s * 70) * g; i = int(q * SR); o[i:i + len(y)] += y
    p = np.cumsum(np.interp(t, [0, .1, .7, 1.6], [0, 24, 38, 0])) / SR; met('poignee', dans(o + res(np.where(np.diff(np.floor(p), prepend=0) > 0, 1., 0.), [(1240, 20, .8), (2610, 24, .5)]) * .5, CABINE, .3), .75)
d = 3.2; t = T(d); p = np.cumsum(22 + 20 * np.abs(np.sin(t * 2.2))) / SR; met('volant', dans(res(np.where(np.diff(np.floor(p), prepend=0) > 0, 1., 0.) + br(d) * .003, [(620, 26, 1), (1390, 30, .8), (2720, 34, .4), (230, 14, .7)]) * np.interp(t, [0, .1, 2.9, 3.2], [0, 1, 1, 0]), TOLE, .4), .85)
for k in range(2): d = 2.2; t = T(d); met('vapeur', haut(bande(br(d), 900, 11000), 1600) * np.interp(t, [0, .04, .5, 2.2], [0, 1, .5, 0]) + bas(br(d), 300) * np.exp(-t * 4), .8)
s = T(.35); 
for f in (1900, 1650): met('tic', dans((np.sin(S2 * f * s) * np.exp(-s * 130) + np.sin(S2 * f * .31 * s) * np.exp(-s * 60) * .7 + bande(br(.35), 1500, 7000) * np.exp(-s * 260)), CABINE, .2), .6)
# ---------------------------------------------------------------- la Penchée
for k in range(5): # une nuque, vertèbre après vertèbre
    d = u(.9, 1.5); o = np.zeros(int(d * SR))
    for q in np.sort(u(0, d - .15, r.integers(5, 11))): s = T(.05); y = (bande(br(.05), 500, 4200) + np.sin(S2 * u(240, 420) * s) * .9) * np.exp(-s * u(90, 170)) * u(.35, 1); i = int(q * SR); o[i:i + len(y)] += y
    met('nuque', dans(o, CABINE, .22), .8)
for k in range(2): # les ressorts d'un petit lit
    d = 1.5; t = T(d); f = u(520, 700) * (1 + .25 * np.sin(S2 * 1.1 * t + k)); p = np.cumsum(np.interp(t, [0, .3, 1.5], [70, 46, 24])) / SR; met('lit', dans(res(np.where(np.diff(np.floor(p), prepend=0) > 0, 1., 0.), [(560 + 90 * k, 26, 1), (1430, 30, .7), (2900, 30, .3)]) * np.interp(t, [0, .06, .8, 1.5], [0, 1, .5, 0]) + bas(br(d), 500) * np.interp(t, [0, .2, 1.5], [0, .5, 0]), CABINE, .25), .7)
def souffle(d, a, b, f): t = T(d); e = np.interp(t, [0, a * .4, a, a + .12, b * .8, d], [0, 1, 0, 0, .8, 0]); return res(bande(br(d), 300, 7000), [(f, 3, 1), (f * 2.6, 4, .7), (f * 4.6, 5, .3)]) * e
met('dort', dans(np.concatenate([souffle(3.6, 1.3, 2.9, u(760, 840)) for _ in range(5)]), CABINE, .15), .5) # un enfant dort
for k in range(3): x = souffle(2.8, 1.0, 2.2, 640 + 60 * k); x += bulles(2.8, 40, 500, 1500) * np.interp(T(2.8), [0, 1.2, 2, 2.8], [0, .1, .5, 0]) * .5; met('haleine', dans(x, CABINE, .06), .85) # tout contre l'oreille
# ---------------------------------------------------------------- les semelles
for k in range(4): d = .32; t = T(d); met('pas_moquette', bas(br(d), 520) * np.interp(t, [0, .012, .07, .32], [0, 1, .3, 0]) + np.sin(S2 * (82 * t - 60 * t * t)) * np.exp(-t * 30) * .8 + bande(br(d), 1200, 3000) * np.interp(t, [0, .05, .1, .32], [0, .05, .03, 0]), .6)
for k in range(4): d = .9; t = T(d); f = u(300, 380); met('pas_fer', dans(sum(np.sin(S2 * f * q * t) * np.exp(-t * c) * a for q, c, a in ((1, 9, .8), (2.31, 14, .6), (3.77, 20, .4), (6.1, 30, .2))) + bande(br(d), 300, 4000) * np.exp(-t * 70), TOLE, .3), .7)
for k in range(4): d = .8; t = T(d); met('pas_eau', bande(br(d), 260, 3800) * np.interp(t, [0, .03, .16, .8], [0, 1, .35, 0]) + bas(br(d), 260) * np.exp(-t * 14) + bulles(d, 26, 400, 1500) * np.interp(t, [0, .1, .8], [0, .7, 0]), .8)
# ---------------------------------------------------------------- la corne répond. Puis autre chose apprend la corne
t = T(8); f = np.interp(t, [0, 1.4, 6, 8], [40, 58, 60.5, 44]) * (1 + .02 * np.sin(S2 * 3.1 * t)); ph = np.cumsum(f) / SR; g = np.where(np.diff(np.floor(ph), prepend=0) > 0, 1., 0.); x = res(g + bas(br(8), 200) * .03, [(118, 6, 1.2), (183, 7, 1), (331, 9, .6), (640, 10, .25)]); met('imite', dans(env(np.tanh(n1(x) * 3), (0, 0), (.16, .9), (.7, 1), (.86, .5), (1, 0)), GOUFFRE, .4), .95)
# ---------------------------------------------------------------- les fonds
d = 20; t = T(d); h = lambda f, p: .5 + .5 * np.sin(S2 * t * f + p)
met('f_bord', boucle(sum(np.sin(S2 * f * t + p) for f, p in ((49, 0), (49.6, 1), (98.4, 2))) * .4 * (.7 + .3 * h(.1, 0)) + bas(br(d), 160) * 1.6 + bande(br(d), 200, 900) * .06 * h(.15, 1) + res(br(d), [(171, 60, .5), (263, 70, .4)]) * h(.08, 3) ** 3), .55)
met('f_cale', boucle(bas(br(d), 220) * (1 + h(.21, 0)) * 1.4 + bande(br(d), 240, 1300) * h(.24, 1) ** 2 * .5 + bulles(d, 110, 300, 1100) * .5), .7)
cy = 1.9; p = (t * cy) % 1; q = (t * cy * 2 + .3) % 1; met('f_machine', boucle(np.tanh(bas(br(d), 120) * 2.4 + np.sin(S2 * 38 * t) * np.exp(-p * 7) * 2.6 + np.sin(S2 * 61 * t) * np.exp(-q * 9) * 1.3 + haut(bande(br(d), 700, 5200), 900) * np.exp(-((p - .45) / .1) ** 2) * .9 + res(br(d), [(214, 30, .9), (442, 34, .6), (890, 40, .3)]) * (.6 + .9 * np.exp(-q * 6)) * 1.4), 2.105), .92)
met('f_lift', boucle(sum(np.sin(S2 * f * t) * a for f, a in ((62, .8), (124.6, .5), (187, .25), (371, .12))) + bande(br(d), 250, 1600) * .22 * (.6 + .4 * np.sin(S2 * 7 * t)) + bas(br(d), 90)), .6)
o, M, p = [], {}, 0
for n, l in G.items():
    for x in l: M.setdefault(n, []).append([round(p / SR, 4), round(len(x) / SR, 4)]); o += [x, np.zeros(int(.06 * SR))]; p += len(x) + int(.06 * SR)
wavfile.write('/tmp/bord.wav', SR, (np.concatenate(o) * 32000).astype(np.int16)); subprocess.run('ffmpeg -y -loglevel error -i /tmp/bord.wav -ac 1 -c:a libvorbis -q:a 2 sons/bord.ogg', shell=True, check=True); json.dump(M, open('src/bord.json', 'w'), separators=(',', ':')); print({k: len(v) for k, v in M.items()}, round(p / SR), 's')
