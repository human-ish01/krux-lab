"""Makes every sound of an episode from maths, so nothing needs a licence. Needs numpy and ffmpeg.
  python studio/sound.py s01e01"""
import shutil, subprocess, sys
from pathlib import Path
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
T = lambda s: np.arange(int(s * SR)) / SR


def band(n, lo, hi):
    """Noise between two pitches. Made in a circle, so it can loop with no seam."""
    F = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR)
    F *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6) / np.sqrt(1 + (f / hi) ** 6)
    y = np.fft.irfft(F, n)
    return y / y.std()


def put(L, s, at, g=1.0, pan=.5):
    i = int(at * SR); s = s[:max(0, len(L) - i)]
    L[i:i + len(s), 0] += g * s * np.cos(pan * np.pi / 2) * 1.414
    L[i:i + len(s), 1] += g * s * np.sin(pan * np.pi / 2) * 1.414


def room(L, wet=.25, size=1.4):
    n = int(size * SR); t = T(size)
    out = L.copy()
    for c in (0, 1):
        ir = band(n, 200, 5000) * np.exp(-t * 6.9 / size); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
        m = len(L) + n
        out[:, c] += wet * np.fft.irfft(np.fft.rfft(L[:, 1 - c], m) * np.fft.rfft(ir, m), m)[:len(L)]
    return out


def bell(f, d, bright=1.0):
    t = T(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + q)) for k, a, q in
               ((1, 1, 0), (2, .35 * bright, 1.5), (3.01, .12 * bright, 3), (4.2, .05 * bright, 6))) * np.minimum(t / .008, 1)


def pluck(f, d=4.0, soft=.5):
    """A plucked string: a loop of noise that loses its edge each time round."""
    n = int(SR / f); x = rng.uniform(-1, 1, n)
    for _ in range(int(3 + soft * 6)): x = .5 * (x + np.roll(x, 1))
    x -= x.mean(); out = np.empty(int(d * SR)); keep = .9985 ** (220 / f)
    for i in range(0, len(out), n):
        m = min(n, len(out) - i); out[i:i + m] = x[:m]; x = keep * .5 * (x + np.roll(x, 1))
    return out / np.abs(out).max() * np.minimum(T(len(out) / SR + .01)[:len(out)] / .002, 1)


def grains(d, n, steel, shape):
    """Rice falling. steel=1 rings on the empty bowl, steel=0 is rice on rice."""
    L = np.zeros((int((d + .5) * SR), 2))
    when = np.interp(rng.random(n), np.linspace(0, 1, 50), np.interp(np.linspace(0, 1, 50), *shape)) * d
    for a in when:
        s = steel * (1 - .75 * a / d); m = int((.012 + .06 * s) * SR); t = np.arange(m) / SR
        tick = rng.normal(size=m) * np.exp(-t * rng.uniform(900, 2200)) * .5
        ring = sum(np.sin(2 * np.pi * f * rng.uniform(.99, 1.01) * t + rng.random() * 6) * np.exp(-t * q) for f, q in ((2310, 60), (3870, 90), (6120, 140)))
        put(L, tick + s * .35 * ring, a, rng.uniform(.15, 1) ** 2 * .22, rng.uniform(.3, .7))
    n2 = len(L); e = np.interp(np.arange(n2) / SR, [0, .1, d * .8, d + .3], [0, 1, .8, 0])
    for c in (0, 1): L[:, c] += .05 * band(n2, 2500, 9000) * e
    return room(L, .12, .5)


def bird(kind):
    if kind == 0:
        t = T(.16); f = 3300 + 900 * np.sin(2 * np.pi * t / .16) - 900 * t / .16
    elif kind == 1:
        t = T(.09); f = 4600 - 1500 * t / .09
    else:
        t = T(.42); f = 1500 + 260 * np.sin(np.pi * t / .42) ** 2
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.maximum(np.sin(np.pi * t / t[-1]), 0) ** 1.3


def rejected_button():
    o = {}
    n = 12 * SR; t = np.arange(n) / SR; L = np.zeros((n, 2))
    for c in (0, 1):
        L[:, c] = .10 * band(n, 60, 260) + .012 * band(n, 1500, 6000)
        L[:, c] += .16 * np.sin(2 * np.pi * 55 * t) * (.75 + .25 * np.sin(2 * np.pi * t / 6)) + .06 * np.sin(2 * np.pi * (110.25 if c else 110) * t)
    o["room"] = L, .35
    t = T(.35); L = np.zeros((len(t), 2))
    put(L, np.sin(2 * np.pi * (150 * t + 40 * (1 - np.exp(-t * 60)) / 60)) * np.exp(-t * 34) + .5 * rng.normal(size=len(t)) * np.exp(-t * 600), 0, .8)
    t2 = T(.1); put(L, rng.normal(size=len(t2)) * np.exp(-t2 * 900), .085, .28); o["click"] = room(L, .12, .4), .7
    L = np.zeros((int(2.6 * SR), 2)); put(L, bell(392, 2.4), 0, .5, .42); put(L, bell(587.33, 2.4), .17, .5, .58); o["yes"] = room(L, .35, 1.6), .5
    t = T(.9); L = np.zeros((len(t), 2)); put(L, np.sin(2 * np.pi * np.cumsum(196 * 2 ** (-t * .35)) / SR) * np.exp(-t * 5) * np.minimum(t / .02, 1), 0, .6); o["no"] = room(L, .2, .8), .4
    o["rice1"] = grains(2.2, 420, 1, ([0, 1], [0, 1])), .75
    o["rice2"] = grains(2.4, 900, .16, ([0, 1], [0, 1])), .6
    o["flood"] = grains(5.2, 4200, .12, ([0, .3, 1], [0, .45, 1])), .85
    n = 4 * SR; L = np.zeros((n, 2))
    for b in range(4):
        for off, g in ((0, .9), (.27, .55)):
            t = T(.5); put(L, np.sin(2 * np.pi * (44 * t + 1.1 * (1 - np.exp(-t * 26)))) * np.exp(-t * 11) * np.minimum(t / .006, 1), b + off, g)
    o["pulse"] = L, .75
    t = T(3.2); L = np.zeros((len(t), 2))
    put(L, np.sin(2 * np.pi * (31 * t + 60 * (1 - np.exp(-t * 9)) / 9)) * np.exp(-t * 1.7) * np.minimum(t / .003, 1), 0, 1)
    put(L, band(len(t), 80, 900) * np.exp(-t * 14), 0, .3); o["cutdown"] = room(L, .25, 2.5), .95
    d = 18; n = d * SR; t = np.arange(n) / SR; L = np.zeros((n, 2))
    for c in (0, 1):
        slow = .8 + .2 * np.sin(2 * np.pi * t / 5.3 + c * 2)
        L[:, c] += (.030 * band(n, 350, 1500) + .017 * band(n, 1800, 7000)) * slow
        L[:, c] += .02 * band(n, 90, 300)
    for a, k, reps, p, g in ((.9, 0, 3, .2, .05), (2.6, 1, 5, .8, .035), (4.4, 2, 2, .65, .045), (5.9, 0, 2, .15, .05), (7.8, 1, 6, .85, .03), (9.3, 0, 3, .3, .04), (11.2, 2, 2, .7, .045), (12.9, 1, 4, .2, .03), (14.6, 0, 3, .75, .045)):
        for r in range(reps): put(L, bird(k), a + r * (.2 if k < 2 else .6) * rng.uniform(.9, 1.15), g * rng.uniform(.6, 1), p)
    for a, f, g in ((1.6, 146.83, .5), (1.62, 220, .3), (2.5, 293.66, .55), (3.3, 369.99, .5), (4.1, 440, .6), (5.5, 392, .45), (6.2, 369.99, .5), (7.4, 293.66, .5), (7.42, 110, .4),
                    (9.0, 329.63, .5), (9.8, 369.99, .55), (10.7, 293.66, .5), (12.2, 220, .5), (12.22, 146.83, .5), (13.4, 293.66, .4)):
        put(L, pluck(f, 4.5), a, g * .26, rng.uniform(.38, .62))
    L = room(L, .3, 1.9); L *= np.interp(t, [0, 1.5, d - 2, d], [0, 1, 1, 0])[:, None]; o["dawn"] = L, .6
    return o


def felt(f, d=5.0, v=1.0):
    """A soft piano with felt on the strings: slightly sharp overtones, a quiet hammer."""
    t = T(d); s = np.zeros(len(t))
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk < 6000: s += (.62 ** (k - 1)) * np.sin(2 * np.pi * fk * t + k) * (np.exp(-t * (.55 + .35 * k)) * .7 + .3 * np.exp(-t * (2.2 + k)))
    return v * (s * np.minimum(t / .006, 1) + .05 * band(len(t), 150, 900) * np.exp(-t * 60))


def people(d, near=.5, joy=0.0, n=90):
    """A crowd: many small voices made of vowels, with no words. joy lifts them into a roar."""
    m = int(d * SR); L = np.zeros((m, 2)); vow = ((700, 1150), (420, 1900), (520, 900), (320, 2300))
    for _ in range(n):
        dur = rng.uniform(.25, .9) * (1 + joy); t = T(dur); f0 = rng.uniform(95, 250) * (1 + .7 * joy) * (1 + .12 * np.sin(2 * np.pi * rng.uniform(1, 4) * t + rng.random() * 6))
        ph = 2 * np.pi * np.cumsum(f0) / SR; a, b = vow[rng.integers(4)]; v = np.zeros(len(t))
        for k in range(1, 22):
            fk = f0.mean() * k; v += np.sin(ph * k) * (np.exp(-((fk - a) / 170) ** 2) + .6 * np.exp(-((fk - b) / 240) ** 2) + .05) / k ** .3
        put(L, v * np.sin(np.pi * t / dur) ** .6, rng.uniform(0, max(.01, d - dur)), rng.uniform(.03, .12), rng.random())
    for c in (0, 1): L[:, c] += (.03 + .16 * joy) * band(m, 500, 3500) + .03 * band(m, 150, 600)
    return room(L, .6 - .3 * near, 2.4)


def shape(L, pts):
    t = np.arange(len(L)) / SR; return L * np.interp(t, *zip(*pts))[:, None]


def s01e01():
    o = {}
    n2 = lambda name: 440 * 2 ** ((dict(C=-9, D=-7, E=-5, F=-4, G=-2, A=0, B=2)[name[0]] + (1 if "#" in name else 0)) / 12 + int(name[-1]) - 4)
    # the comfortable morning: four chords that never finish. It is cut off by the episode, not here
    d = 80; L = np.zeros((d * SR, 2)); at = 1.0
    bars = [("D2", "F#4 A4 E5"), ("B1", "F#4 D5 E5"), ("G2", "D4 B4 F#5"), ("A2", "E4 A4 D5")]
    for r in range(5):
        for k, (bass, top) in enumerate(bars):
            put(L, felt(n2(bass), 6), at, .30, .4); put(L, felt(n2(bass) * 2, 5), at + .02, .12, .45)
            for j, x in enumerate(top.split()):
                put(L, felt(n2(x), 5, rng.uniform(.8, 1.05)), at + .95 * j + rng.uniform(-.02, .03), .17 + .02 * r, .45 + .08 * j)
                if r > 1: put(L, felt(n2(x) * 2, 3), at + .95 * j + .48, .045, .75 - .1 * j)
            at += 3.8
    t = np.arange(len(L)) / SR
    for f, g in ((n2("D3"), .012), (n2("A3"), .010), (n2("E4"), .006)):
        for c in (0, 1): L[:, c] += g * np.sin(2 * np.pi * f * (1 + .0008 * (c - .5)) * t) * np.interp(t, [0, 12, 60, 80], [0, .7, 1.6, 1.6])
    o["morning"] = room(L, .3, 2.2), .55
    # places
    d = 14; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))
    for c in (0, 1): L[:, c] = .05 * band(m, 60, 240)
    for a in np.arange(.2, d - 1, .37):
        q = T(.34); f = 240 + 160 * np.sin(np.pi * q / .34); put(L, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q / .34) ** 2 + .3 * band(len(q), 900, 3000) * np.sin(np.pi * q / .34) ** 4, a, .05 * rng.uniform(.4, 1), rng.random())
        q = T(.12); put(L, rng.normal(size=len(q)) * np.exp(-q * 70) * .4 + np.sin(2 * np.pi * 190 * q) * np.exp(-q * 40), a + .33, .06 * rng.uniform(.3, 1), rng.random())
    o["factory"] = shape(room(L, .5, 2.8), [(0, 0), (.6, 1), (d - 1, 1), (d, 0)]), .5
    L = np.zeros((14 * SR, 2)); m = len(L); t = np.arange(m) / SR
    for c in (0, 1): L[:, c] = .13 * band(m, 45, 200) + .03 * band(m, 400, 2500) * (.7 + .3 * np.sin(2 * np.pi * t / 3))
    for a in np.arange(.3, 13, 1.32):
        for off in (0, .15):
            q = T(.2); put(L, band(len(q), 90, 700) * np.exp(-q * 26), a + off, .16, .5 + .2 * np.sin(a))
    o["train"] = shape(room(L, .15, .6), [(0, 0), (.5, 1), (13, 1), (14, 0)]), .5
    q = T(.09); L = np.zeros((int(.35 * SR), 2)); put(L, rng.normal(size=len(q)) * np.exp(-q * 700) + .5 * np.sin(2 * np.pi * 1250 * q) * np.exp(-q * 260), 0, .6); put(L, rng.normal(size=len(q)) * np.exp(-q * 900), .07, .2)
    o["tap"] = room(L, .15, .4), .45
    # the arena
    o["arena"] = shape(people(16, .1, 0, 230), [(0, 0), (2, 1), (15, 1), (16, 0)]), .3
    o["roar"] = shape(people(9, .5, 1, 420), [(0, 0), (.25, .8), (1, 1), (5, .75), (9, 0)]), .8
    o["laugh"] = shape(people(3, .4, .35, 120), [(0, 0), (.3, 1), (1.4, .7), (3, 0)]), .4
    q = T(.35); L = np.zeros((int(3 * SR), 2)); put(L, band(len(q), 300, 1800) * np.exp(-q * 16), 0, .5, .7); put(L, band(len(q), 300, 1500) * np.exp(-q * 18), .32, .35, .7); o["cough"] = room(L, .9, 2.6), .16
    # it wakes: one note so low it is felt, one so high it is a question
    d = 7; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))
    for c in (0, 1): L[:, c] = .6 * np.sin(2 * np.pi * 36.7 * t) + .2 * np.sin(2 * np.pi * (73.4 + .3 * c) * t) + .015 * np.sin(2 * np.pi * (2349 + 2 * c) * t)
    o["wake"] = shape(L, [(0, 0), (.15, 1), (2, .7), (7, 0)]), .8
    d = 26; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))
    for f, g in ((36.7, .5), (55.05, .22), (73.8, .2), (77.6, .12), (233.1, .02), (246.9, .02)):
        for c in (0, 1): L[:, c] += g * np.sin(2 * np.pi * f * (1 + .001 * c) * t + c) * (.8 + .2 * np.sin(2 * np.pi * t / 5 + f))
    o["dread"] = shape(L, [(0, 0), (6, .5), (18, 1), (24, 1), (26, 0)]), .6
    # one switch, one city
    q = T(1.6); L = np.zeros((int(1.8 * SR), 2)); put(L, rng.normal(size=int(.05 * SR)) * np.exp(-T(.05) * 500), 0, .6); f = 120 * 2 ** (-q * 1.6) + 28; put(L, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 2.2) * np.minimum(q / .004, 1), .01, .8); o["city"] = room(L, .5, 2.6), .7
    L = np.zeros((5 * SR, 2)); put(L, sum(felt(n2(x), 5) for x in ("D2",)), 0, .5); m = len(L)
    q = np.arange(m) / SR
    for c in (0, 1): L[:, c] += .25 * np.sin(2 * np.pi * 29 * q) * np.exp(-q * .8)
    o["end"] = room(L, .4, 3), .7
    return o


def s01e01_sharp():
    """Part 2, the world before: a street that hums, a car with nobody in it, a kitchen."""
    o = {}
    d = 16; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))
    for c in (0, 1): L[:, c] = .20 * band(m, 50, 260) * (.8 + .2 * np.sin(2 * np.pi * t / 8 + c)) + .035 * band(m, 500, 2600)
    B = np.zeros((m, 2))
    for a in np.sort(rng.uniform(.5, d - 2, 20)):
        k = rng.integers(3); pan = rng.random()
        for j in range(rng.integers(1, 4)): put(B, bird(k), a + .17 * j, .035 * rng.uniform(.4, 1), pan)
    for a, p in ((3.1, .2), (10.4, .8)):                                    # two short horns, far away
        q = T(.16); put(B, sum(np.sign(np.sin(2 * np.pi * f * q)) for f in (415, 523)) * np.minimum(q / .01, 1) * np.minimum((.16 - q) / .02, 1) * .3, a, .035, p)
    o["street"] = L + room(B, .7, 1.8), .30
    d = 9; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2)); near = np.exp(-((t - 6.6) / 2.3) ** 2)
    f = 190 + 34 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
    hum = np.sin(ph) + .5 * np.sin(2.01 * ph) + .22 * np.sin(5.03 * ph)
    for c in (0, 1): L[:, c] = near * (.22 * hum + .3 * band(m, 250, 1500))
    o["car"] = shape(room(L, .2, .8), [(0, 0), (.5, 1), (7.4, 1), (9, 0)]), .34
    d = 12; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))
    for c in (0, 1): L[:, c] = .05 * band(m, 60, 300) + .012 * band(m, 2500, 8000) * (.8 + .2 * np.sin(2 * np.pi * t / 3))
    for a in rng.uniform(.1, d - .2, 60): q = T(.05); put(L, np.sin(2 * np.pi * (380 + 900 * q / .05 + rng.uniform(0, 200)) * q) * np.sin(np.pi * q / .05), a, .02 * rng.uniform(.3, 1), .72)
    for a in np.arange(.5, d, 1.0): q = T(.03); put(L, rng.normal(size=len(q)) * np.exp(-q * 500) + .6 * np.sin(2 * np.pi * 2100 * q) * np.exp(-q * 220), a, .05 if int(a) % 2 else .035, .3)
    o["kitchen"] = room(L, .2, .6), .20
    d = 16; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))          # winter wind along a wall
    for c in (0, 1):
        g = .55 + .3 * np.sin(2 * np.pi * t / 8 + c) + .15 * np.sin(2 * np.pi * t * 3 / 16 + 2 * c)
        L[:, c] = .3 * band(m, 70, 380) * g + .05 * band(m, 700, 1500) * g ** 3
    o["wind"] = L, .30
    L = np.zeros((int(3.2 * SR), 2))                                         # three polite knocks on an old wooden door
    for a in (0, .62, 1.24):
        q = T(.3); put(L, (np.sin(2 * np.pi * 118 * q) + .5 * np.sin(2 * np.pi * 203 * q)) * np.exp(-q * 26) + .35 * band(len(q), 300, 2200) * np.exp(-q * 90), a, .8, .32)
    o["knock"] = room(L, .3, 1.1), .6
    q = T(2.6); L = np.zeros((int(3.4 * SR), 2)); f = 150 + 70 * np.sin(2 * np.pi * .45 * q) + 25 * np.sin(2 * np.pi * 7 * q)
    put(L, np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * band(len(q), 400, 2600) * np.sin(np.pi * q / 2.6) ** 1.5 * (.5 + .5 * np.sin(2 * np.pi * 23 * q)), 0, .4, .3)
    o["creak"] = room(L, .35, 1.4), .16
    d = 8; L = np.zeros((d * SR, 2))                                         # a heart, close; eight even seconds so it loops
    for a in np.arange(0, d, 1.0):
        for at, g in ((.05, 1), (.33, .7)): q = T(.24); put(L, np.sin(2 * np.pi * (46 * q + 30 * .03 * (1 - np.exp(-q / .03)))) * np.exp(-q * 17) * np.minimum(q / .006, 1), a + at, g, .5)
    o["heart"] = L, .5
    d = 12; L = np.zeros((d * SR, 2))                                        # two walkers on dry earth: one heavy and slow, one small and quick
    for a in np.arange(.2, d - .6, 1.2): q = T(.4); put(L, np.sin(2 * np.pi * 62 * q) * np.exp(-q * 20) + .25 * band(len(q), 200, 1200) * np.exp(-q * 16), a, .8 * (1 - a / d * .6), .42)
    for a in np.arange(.5, d - .4, .6): q = T(.14); put(L, band(len(q), 700, 3600) * np.exp(-q * 34) * np.minimum(q / .008, 1), a + rng.uniform(-.03, .03), .13 * (1 - a / d * .6), .6)
    o["steps"] = room(L, .3, 1.6), .34
    d = 7; L = np.zeros((d * SR, 2))                                         # bare feet running
    for k, a in enumerate(np.arange(.1, d - .4, .29)): q = T(.16); put(L, .6 * np.sin(2 * np.pi * 88 * q) * np.exp(-q * 34) + .5 * band(len(q), 400, 2600) * np.exp(-q * 30), a + rng.uniform(-.015, .015), .6 * rng.uniform(.8, 1), .45 + .1 * (k % 2))
    o["running"] = room(L, .25, 1.2), .36
    return o


def s01e02():
    """Fire: a cave that drips, wood on wood, one careful breath, and a fire that catches."""
    o = {k: v for k, v in s01e01_sharp().items() if k in ("wind", "steps", "heart")}
    d = 16; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))          # the mine: low air and slow drops
    for c in (0, 1): L[:, c] = .16 * band(m, 40, 160) * (.8 + .2 * np.sin(2 * np.pi * t / 8 + c)) + .012 * band(m, 300, 900)
    B = np.zeros((m, 2))
    for a, f, p in ((1.3, 1180, .3), (4.9, 1420, .7), (5.25, 1660, .7), (8.8, 990, .2), (12.6, 1310, .8)):
        q = T(.22); put(B, np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-q * 40))) / SR) * np.exp(-q * 30) * np.minimum(q / .002, 1), a, .16, p)
    o["cave"] = L + room(B, 1.1, 2.4), .24
    d = 4; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # a stick spun between two palms, eight strokes
    w = np.abs(np.sin(2 * np.pi * t)) ** .6
    for c in (0, 1): L[:, c] = w * (.5 * band(m, 500, 2300) + .3 * band(m, 160, 420) * (1 + .7 * np.sin(2 * np.pi * 38 * t))) + .1 * band(m, 2600, 6000) * w ** 2
    o["rub"] = L, .5
    d = 4; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # breath
    for c in (0, 1): L[:, c] = band(m, 500, 2400) * (.85 + .15 * np.sin(2 * np.pi * t / 2 + c)) + .3 * band(m, 3000, 7000)
    o["breath"] = L, .3
    d = 14; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))          # fire: a low flutter and many small cracks
    for c in (0, 1): L[:, c] = .20 * band(m, 60, 330) * (.7 + .3 * np.interp(t * 9 % 126, np.arange(127), np.r_[rng.random(126), 0])) + .035 * band(m, 900, 4200)
    for a in rng.uniform(0, d - .1, 210): q = T(rng.uniform(.006, .03)); put(L, rng.normal(size=len(q)) * np.exp(-q * rng.uniform(180, 700)), a, rng.uniform(.1, 1) ** 3 * .9, rng.uniform(.25, .75))
    o["fire"] = L, .42
    q = T(.5); L = np.zeros((int(.7 * SR), 2)); put(L, band(len(q), 1800, 7000) * np.sin(np.pi * q / .5) ** 2 * (.5 + .5 * np.sin(2 * np.pi * 31 * q)), 0, .5)
    o["grass"] = L, .28
    q = T(2.2); L = np.zeros((int(3.6 * SR), 2)); put(L, band(len(q), 70, 900) * np.minimum(q / .16, 1) * np.exp(-q * 2.2) + .7 * np.sin(2 * np.pi * (52 * q + 6 * np.exp(-q * 5))) * np.exp(-q * 3), 0, .8)
    o["catch"] = room(L, .4, 2), .7
    L = np.zeros((int(2.6 * SR), 2)); put(L, felt(293.66, 2.4, .7), .01, .7); o["note"] = room(L, .35, 1.8), .4
    d = 32; L = np.zeros((d * SR, 2)); N = lambda k: 220 * 2 ** (k / 12)      # home: a slow tune on a soft piano
    tune = [(0, 12), (1.5, 15), (2, 17), (4, 19), (6, 17), (7, 15), (8, 12), (10, 10), (12, 12), (16, 15), (17.5, 17), (18, 19), (20, 24), (22, 22), (23, 19), (24, 17), (26, 15), (28, 12)]
    for a, k in tune: put(L, felt(N(k), 4.5, .75), a * .98 + .05, .5, .56)
    for a, ks in ((0, (-12, 0, 7)), (4, (-9, 3, 7)), (8, (-14, -2, 5)), (12, (-12, 0, 3)), (16, (-9, 3, 10)), (20, (-4, 3, 8)), (24, (-7, 0, 5)), (28, (-12, 0, 7))):
        for i, k in enumerate(ks): put(L, felt(N(k), 5.5, .5), a * .98 + .05 + i * .5, .34, .42)
    o["home"] = room(L, .5, 2.6), .42
    d = 12; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))          # something listens: two low notes that rub against each other
    for c in (0, 1): L[:, c] = sum(np.sin(2 * np.pi * f * t + c) for f in (49, 49.5, 73.5, 78)) * (.6 + .4 * np.sin(2 * np.pi * t / 12 - 1.57)) * .3 + .05 * band(m, 80, 300)
    o["dread"] = L, .42
    return o


def s01e03():
    """The First Mark: black water, a voice that isn't hers, scratches on rock, and four notes of which one is missing."""
    o = {k: v for k, v in s01e02().items() if k in ("cave", "dread", "heart", "wind", "steps", "fire", "note")}
    N = lambda k: 220 * 2 ** (k / 12)
    q = T(1.6); L = np.zeros((int(2.2 * SR), 2)); put(L, band(len(q), 2200, 9000) * np.exp(-q * 3.4) * (.6 + .4 * band(len(q), 5, 30)), 0, .8)
    o["hiss"] = room(L, .4, 1.4), .5                                          # a fire dies
    L = np.zeros((int(3.4 * SR), 2)); q = T(1.4); put(L, band(len(q), 120, 1500) * np.minimum(q / .02, 1) * np.exp(-q * 4), 0, 1)
    for a in rng.uniform(.15, 1.7, 26): z = T(.12); put(L, np.sin(2 * np.pi * np.cumsum(rng.uniform(260, 800) * (1 + 1.1 * z / .12)) / SR) * np.exp(-z * 26), a, rng.uniform(.05, .28), rng.uniform(.2, .8))
    o["plunge"] = room(L, .6, 2.2), .6                                        # two people slide into deep water
    d = 12; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # under the surface: your own blood and slow bubbles
    for c in (0, 1): L[:, c] = .5 * band(m, 30, 170) * (.75 + .25 * np.sin(2 * np.pi * t / 6 + c)) + .05 * band(m, 200, 480)
    for a in rng.uniform(0, d - .4, 13): z = T(.2); put(L, np.sin(2 * np.pi * np.cumsum(rng.uniform(140, 330) * (1 + .9 * z / .2)) / SR) * np.exp(-z * 17), a, .5, rng.uniform(.2, .8))
    o["under"] = L, .36
    d = 10; L = np.zeros((d * SR, 2))                                         # it walks in the water: four steps, each one nearer
    for i, a in enumerate((.1, 2.5, 4.9, 7.3)):
        g = .4 + .2 * i; z = T(1.5); put(L, np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-z * 16)) / SR) * np.exp(-z * 4.2), a, g * 1.3); put(L, band(len(z), 180, 1700) * np.minimum(z / .05, 1) * np.exp(-z * 3.6), a + .05, g * .33, .42 + .16 * (i % 2))
        z = T(.5); put(L, sum(np.sin(2 * np.pi * f * z) for f in (311, 467, 733)) * np.exp(-z * 14) * .1, a + 1.1, g * .5)
    o["wade"] = room(L, .8, 3), .7
    L = np.zeros((int(.9 * SR), 2)); z = T(.34); e = np.sin(np.pi * np.minimum(z / .34, 1)) ** .5 * (.5 + .5 * band(len(z), 20, 90)); put(L, band(len(z), 1600, 5200) * e + .5 * band(len(z), 600, 1500) * e, .01, .7)
    o["scratch"] = room(L, .3, .9), .42                                       # a sharp stone on rock
    def click(f, g): z = T(.12); return g * (sum(np.sin(2 * np.pi * f * k * z) * np.exp(-z * (60 + 30 * k)) for k in (1, 1.63, 2.41)) + .4 * rng.normal(size=len(z)) * np.exp(-z * 420))
    L = np.zeros((int(.7 * SR), 2)); put(L, click(1240, .8), .005); put(L, click(980, .3), .07); o["stone"] = room(L, .2, .5), .4
    L = np.zeros((int(1.6 * SR), 2)); z = T(.5); put(L, np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-z * 40)) / SR) * np.exp(-z * 11), 0, 1.2); put(L, click(420, .8), 0); put(L, felt(N(7), 1.4, .7), .04, .5); o["big"] = room(L, .3, 1.2), .6
    L = np.zeros((int(1.8 * SR), 2)); z = T(1.4)                                  # the loudspeaker wakes up
    put(L, np.sign(np.sin(2 * np.pi * 50 * z)) * .1 + band(len(z), 900, 3200) * .25 * (rng.random(len(z)) > .4), 0); z = T(.5); put(L, np.sin(2 * np.pi * np.cumsum(1900 + 500 * z) / SR) * np.sin(np.pi * z / .5) ** 2, .5, .35)
    o["speaker"] = room(L, .7, 2.6), .26
    d = 16; L = np.zeros((d * SR, 2))                                         # many tired feet
    for i in range(110): z = T(.16); put(L, band(len(z), 160, 1300) * np.minimum(z / .02, 1) * np.exp(-z * 28), rng.uniform(0, d - .2), rng.uniform(.15, .6), rng.uniform(.2, .8))
    o["feet"] = room(L, .35, 1.4), .22
    plates = (7, 10, 12, 15)                                                  # one note for each plate: father, mother, brother, and hers
    def song(full, d, slow=1.0, low=True):
        L = np.zeros((int(d * SR), 2))
        for r in range(int(d // (8 * slow))):
            for i, k in enumerate(plates):
                if i < 3 or full: put(L, felt(N(k), 4.5, .8), (r * 8 + i * 1.5) * slow + .05, .55, .42 + .06 * i)
                if full and i == 3: put(L, bell(N(k + 12), 4, .5), (r * 8 + i * 1.5) * slow + .05, .13, .7)
            if low:
                for i, k in enumerate(((-12, -5, 3), (-9, -2, 3), (-16, -4, 0), (-14, -2, 5))[r % 4]): put(L, felt(N(k), 6.5, .45), (r * 8 + i * .75) * slow + .05, .36, .36)
        return room(L, .55, 2.8)
    o["three"] = song(False, 32), .42                                         # the fourth note is missing, and you hear the hole
    L = song(True, 34); m = len(L); t = np.arange(m) / SR; e = np.minimum(t / 9, 1) * np.clip((34 - t) / 6, 0, 1)
    for ks, a in (((-12, 3, 7), 0), ((-9, 3, 10), 8), ((-16, 0, 8), 16), ((-14, 2, 10), 24)):
        w = np.clip((t - a) / 2.2, 0, 1) * np.clip((a + 9.5 - t) / 2, 0, 1)
        for k in ks:
            for c, v in ((0, -.35), (1, .35)): L[:, c] += e * w * .055 * sum(np.sin(2 * np.pi * N(k) * h * t * (1 + v * .002) + .5 * np.sin(2 * np.pi * 4.8 * t + h)) / h for h in (1, 2, 3, 4))
    o["four"] = L, .5                                                         # and here it comes back, with strings
    d = 24; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2)); rise = (t / d) ** 1.4   # something is coming: a pulse that gets closer
    a, step = .0, .75
    while a < d - .5:
        g = .3 + .9 * a / d; z = T(.4); put(L, np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-z * 30)) / SR) * np.exp(-z * 9), a, g); put(L, np.sin(2 * np.pi * np.cumsum(46 + 50 * np.exp(-z * 30)) / SR) * np.exp(-z * 11), a + step * .28, g * .55); a += step; step = max(.42, step * .985)
    for c in (0, 1): L[:, c] += rise * .16 * sum(np.sin(2 * np.pi * f * t * (1 + .06 * rise) + c) for f in (55, 58.3, 82.4, 87.3)) + rise * .05 * band(m, 2000, 7000)
    o["coming"] = room(L, .3, 1.6), .62
    L = np.zeros((int(5 * SR), 2)); z = T(4.6)                                    # the hit on the last word
    put(L, np.sin(2 * np.pi * np.cumsum(34 + 50 * np.exp(-z * 6)) / SR) * np.exp(-z * 1.1), 0, 1.1); put(L, band(len(z), 60, 2600) * np.exp(-z * 5), 0, .35); put(L, sum(np.sin(2 * np.pi * N(k) * z) for k in (-12, -11, 6)) * np.exp(-z * 1.6), .02, .16); o["hit"] = room(L, .7, 3.4), .8
    d = 20; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # crickets over a poor village
    for i, (f, r) in enumerate(((4100, 2.0), (4650, 2.5), (3720, 1.5))): L[:, 0] += .05 * np.sin(2 * np.pi * f * t) * np.maximum(np.sin(2 * np.pi * 32 * t), 0) * (np.sin(2 * np.pi * r * t / 2) > .2) * (1 - .3 * i); L[:, 1] += .05 * np.sin(2 * np.pi * f * t + 1) * np.maximum(np.sin(2 * np.pi * 32 * t), 0) * (np.sin(2 * np.pi * r * t / 2 + .2) > .2) * (.5 + .25 * i)
    for c in (0, 1): L[:, c] += .10 * band(m, 60, 400)
    o["crickets"] = L, .13
    return o


def s01e04():
    """The Shadow: a shed on fire, an idea that climbs, a lullaby that is slightly wrong, and a rope in the wind."""
    o = {k: v for k, v in s01e03().items() if k in ("heart", "dread", "wind", "fire", "note", "stone", "big", "speaker", "hit", "coming", "crickets", "three", "four")}
    o["catch"] = s01e02()["catch"]; N = lambda k: 220 * 2 ** (k / 12)
    L = np.zeros((int(.5 * SR), 2)); z = T(.2); put(L, band(len(z), 140, 1100) * np.minimum(z / .012, 1) * np.exp(-z * 24), 0, .8); put(L, band(len(z), 1500, 5000) * np.exp(-z * 40), .03, .16); o["step"] = room(L, .2, .6), .38
    d = 9; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # three people run over dry ground
    for i in range(52):
        z = T(.18); put(L, band(len(z), 120, 1200) * np.minimum(z / .01, 1) * np.exp(-z * 26), .05 + i * .165 + rng.uniform(-.03, .03), rng.uniform(.3, .7), .3 + .2 * (i % 3))
        if i % 4 == 0: z = T(.3); put(L, band(len(z), 700, 3200) * np.sin(np.pi * z / .3) ** 2, .1 + i * .165, .13, .3 + .2 * (i % 3))
    o["running"] = L, .4
    d = 24; L = np.zeros((d * SR, 2)); step = .25                             # the idea: four plates become a climb that will not stop
    for r in range(6):
        root = (0, -4, 3, -2, 0, 5)[r]
        for i in range(16):
            k = root + (0, 7, 12, 14, 16, 12, 7, 14)[i % 8] + (12 if r > 2 and i % 4 == 2 else 0); put(L, pluck(N(k), 1.6, .3), (r * 16 + i) * step, .16 + .04 * r, .3 + .4 * (i % 4) / 3)
        for k in (root - 12, root - 5, root + 4): put(L, felt(N(k), 5, .5), r * 4, .3 + .03 * r, .45)
        if r > 1:
            for i in range(8): z = T(.3); put(L, np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-z * 40)) / SR) * np.exp(-z * 12), r * 4 + i * .5, .3 + .06 * r)
    for r, (a, k) in enumerate(((8, 7), (9.5, 10), (11, 12), (12.5, 16), (16, 7), (17.5, 12), (19, 14), (20.5, 19))): put(L, felt(N(k + 12), 4, .8), a, .32, .6)
    o["idea"] = room(L, .4, 2.0), .46
    d = 28; L = np.zeros((d * SR, 2)); t = np.arange(d * SR) / SR             # its lullaby: a music box, sweet, and every eighth note a hair too low
    for i, k in enumerate((12, 16, 19, 16, 12, 16, 19, 23, 21, 17, 14, 17, 19, 16, 12, 11, 12, 16, 19, 16, 12, 16, 19, 24, 23, 19, 16, 14, 12)):
        if i * .92 < d - 3: put(L, bell(N(k) * (2 ** (-.55 / 12) if i % 8 == 7 else 1), 3.4, .5), i * .92 + .05, .34, .4 + .02 * (i % 10))
    for c in (0, 1): L[:, c] += .05 * sum(np.sin(2 * np.pi * f * t + c) for f in (55, 55.4, 82.4)) * (.7 + .3 * np.sin(2 * np.pi * t / 7)) * np.minimum(t / 3, 1) * np.minimum((d - t) / 3, 1)
    o["lullaby"] = room(L, 1.0, 3.2), .34
    d = 8; L = np.zeros((d * SR, 2))                                          # a rope that carries more than it should
    for a in (.2, 1.7, 2.9, 4.6, 5.8, 7.0):
        z = T(.55); f = rng.uniform(170, 260) * (1 + .25 * z / .55); saw = 2 * ((np.cumsum(f) / SR) % 1) - 1; put(L, saw * (rng.random(len(z)) > .35) * np.sin(np.pi * z / .55) ** 2 * .3 + .2 * band(len(z), 500, 2200) * np.sin(np.pi * z / .55) ** 4, a, rng.uniform(.4, .9), rng.uniform(.35, .65))
    o["rope"] = room(L, .3, 1.2), .3
    d = 15; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2)); rise = np.minimum(t / 6, 1) ** 1.6 * np.clip((d - t) / 4, 0, 1)      # towers to the end of the sky
    for f, g in ((27.5, 1), (41.2, .6), (55, .6), (65.4, .4), (82.4, .3), (103.8, .22)):
        for c in (0, 1): L[:, c] += rise * g * .3 * sum(np.sin(2 * np.pi * f * h * t * (1 + (c - .5) * .003)) / h for h in (1, 2, 3, 4, 5))
    for a in (6.2, 9.2, 12.2): put(L, bell(98, 2.6, 1.6), a, .5)
    o["vast"] = room(L, .6, 3.4), .72
    return o


def s01e05():
    """The Wheel: a cart, a forge, and a waltz that counts three and a little more. In the morning it stops in the middle of a bar."""
    o = {k: v for k, v in s01e04().items() if k in ("heart", "wind", "fire", "note", "stone", "big", "speaker", "hit", "step", "crickets", "coming", "catch", "running", "dread", "three")}
    o["hiss"] = s01e03()["hiss"]; N = lambda k: 220 * 2 ** (k / 12)
    L = np.zeros((int(.8 * SR), 2)); z = T(.45); f = 330 + 90 * np.sin(np.pi * z / .45); put(L, (2 * ((np.cumsum(f) / SR) % 1) - 1) * (rng.random(len(z)) > .3) * np.sin(np.pi * z / .45) ** 2 * .3 + .15 * band(len(z), 500, 1800) * np.sin(np.pi * z / .45) ** 3, 0, .8); o["creak"] = room(L, .25, .8), .3   # a wooden axle
    L = np.zeros((int(2.6 * SR), 2)); z = T(2.2); put(L, sum(a * np.sin(2 * np.pi * f * z) * np.exp(-z * q) for f, a, q in ((523, .5, 2.2), (811, .4, 3), (1377, .3, 4.5), (2130, .2, 7), (3010, .12, 11))) + band(len(z), 1500, 7000) * np.exp(-z * 90) * .5, 0, .7); z = T(.5); put(L, sum(np.sin(2 * np.pi * f * z) for f in (811, 1377)) * np.exp(-z * 9) * .3, .34, .5); o["clang"] = room(L, .4, 1.8), .5
    d = 8; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2))           # iron on stones, too fast
    for c in (0, 1): L[:, c] = .35 * band(m, 40, 260) * (.7 + .3 * np.sin(2 * np.pi * 3 * t + c)) + .08 * band(m, 700, 3000)
    for a in rng.uniform(0, d - .3, 70): z = T(.1); put(L, band(len(z), 200, 1600) * np.exp(-z * 40) + .4 * np.sin(2 * np.pi * rng.uniform(600, 1500) * z) * np.exp(-z * 60), a, rng.uniform(.2, .9), rng.uniform(.2, .8))
    o["cart"] = L, .5
    L = np.zeros((int(4.5 * SR), 2)); z = T(4); put(L, band(len(z), 1400, 9000) * np.exp(-z * 1.5) * (.6 + .4 * band(len(z), 5, 26)), .02, .8); put(L, band(len(z), 90, 700) * np.exp(-z * 3), 0, .5)
    for a in rng.uniform(.1, 2.2, 40): z = T(.08); put(L, np.sin(2 * np.pi * rng.uniform(300, 900) * z * (1 + 4 * z)) * np.exp(-z * 45), a, rng.uniform(.05, .25), rng.uniform(.2, .8))
    o["steam"] = room(L, .4, 1.8), .55
    bar, chords = 1.5, ((-12, (0, 4, 7)), (-5, (-1, 2, 7)), (-3, (0, 4, 9)), (-7, (0, 5, 9)))   # the wheel waltz: one, two, three, and a grace note that is a little more
    tune = (12, 16, 19, 21, 19, 16, 14, 11, 12, 16, 21, 24, 23, 19, 17, 14)
    def waltz(rounds, slow=1.0, drums=True, full=True, cut=None):
        d = rounds * 4 * bar * slow; L = np.zeros((int((d if cut is None else cut + 6) * SR), 2))
        for r in range(rounds * 4):
            a = r * bar * slow
            if cut is not None and a > cut: break
            root, ch = chords[r % 4]; put(L, felt(N(root), 2.6, .8), a, .5, .42)
            for i in (1, 2):
                for k in ch: put(L, pluck(N(k), 1.0, .5), a + i * bar / 3 * slow, .13, .3 + .2 * i)
            put(L, pluck(N(ch[2] + 12), .7, .2), a + (bar - .11) * slow, .15, .74)
            if drums: z = T(.25); put(L, np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-z * 40)) / SR) * np.exp(-z * 14), a, .55); put(L, band(int(.05 * SR), 900, 4000) * np.exp(-T(.05) * 80), a + bar / 3 * slow, .10, .6); put(L, band(int(.05 * SR), 900, 4000) * np.exp(-T(.05) * 80), a + 2 * bar / 3 * slow, .10, .6)
            if full or r % 8 > 3: put(L, felt(N(tune[r % 16]), 2.6, .8), a, .42, .58); put(L, felt(N(tune[(r + 1) % 16] - (1 if r % 2 else 0)), 1.4, .5), a + 2 * bar / 3 * slow, .22, .6)
        return room(L, .35, 1.8)
    o["waltz"] = waltz(5), .44
    d = 24.0; L = waltz(4, 1.0, True, True); m = len(L); t = np.arange(m) / SR                                           # and the same tune when they run
    for i in range(int(d / .25)): z = T(.2); put(L, np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-z * 45)) / SR) * np.exp(-z * 16), i * .25, .5 if i % 3 == 0 else .3)
    for c in (0, 1): L[:, c] += .11 * sum(np.sin(2 * np.pi * N(k) * t * (1 + .002 * c)) for k in (-24, -12, -5, 0)) * (.6 + .4 * np.sin(2 * np.pi * 4 * t))
    o["chase"] = L, .52
    o["goodbye"] = waltz(4, 1.9, False, False, 21.0), .4                      # slower, no drum; it does not reach the end
    d = 14; L = np.zeros((d * SR, 2)); m = d * SR                              # a morning that doesn't know
    for c in (0, 1): L[:, c] = .035 * band(m, 200, 1400)
    for a in rng.uniform(.2, d - 1, 24):
        b = bird(int(rng.integers(3))); g = rng.uniform(.05, .22); p_ = rng.uniform(.1, .9)
        for q in range(int(rng.integers(1, 4))): put(L, b, a + q * .2, g, p_)
    o["birds"] = room(L, .8, 2.6), .22
    d = 10; m = d * SR; t = np.arange(m) / SR; L = np.zeros((m, 2)); w = np.interp(t, np.linspace(0, d, 41), np.r_[rng.random(40), .5]) ** 2     # a small radio looking for someone
    for c in (0, 1): L[:, c] = band(m, 700, 3600) * (.25 + .5 * w) * .5 + .05 * np.sign(np.sin(2 * np.pi * 50 * t)) + .05 * np.sin(2 * np.pi * np.cumsum(900 + 700 * w) / SR) * (w > .5)
    o["radio"] = L, .16
    return o


def s01e06():
    """The Shortest Way: a voice in a small box, a run counted in steps, and a trust that breaks."""
    o = {k: v for k, v in s01e05().items() if k in ("heart", "wind", "note", "stone", "big", "speaker", "hit", "step", "crickets", "coming", "running", "radio", "dread", "three", "birds")}
    o["idea"] = s01e04()["idea"]; N = lambda k: 220 * 2 ** (k / 12)
    z = T(.6); L = np.zeros((int(1.2 * SR), 2)); put(L, band(len(z), 1200, 5200) * (np.minimum(1, z / .05) * np.exp(-z * 6)) * (.5 + .5 * np.sin(2 * np.pi * 11 * z)), 0, .5); o["chalk"] = room(L, .2, .6), .28   # coal on stone
    z = T(.16); L = np.zeros((int(.5 * SR), 2)); put(L, band(len(z), 900, 6000) * np.exp(-z * 32) + .5 * np.sin(2 * np.pi * 95 * z) * np.exp(-z * 30), 0, .7); o["click"] = L, .35                                       # the radio goes dead
    d = 24.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); k_ = np.arange(48) * .5                                                                                                                           # the count: two steps a second, every tenth one heavy, and it climbs
    for i, a in enumerate(k_):
        z = T(.3); top = i % 10 == 9; put(L, np.sin(2 * np.pi * np.cumsum((44 if top else 58) + 80 * np.exp(-z * 40)) / SR) * np.exp(-z * (7 if top else 15)), a, .75 if top else .4); put(L, band(int(.05 * SR), 1500, 7000) * np.exp(-T(.05) * 70), a + .25, .12 + .1 * i / 48, .3 + .4 * (i % 2))
        put(L, pluck(N((-12, -12, -9, -12, -5, -12, -4, -5)[i % 8] + (12 if i % 16 > 11 else 0)), .7, .3), a, .22, .4 + .2 * (i % 2)); put(L, pluck(N((0, 3, 7, 3)[i % 4]), .4, .1), a + .25, .10, .6)
    for c in (0, 1): L[:, c] += .10 * sum(np.sin(2 * np.pi * N(k) * t * (1 + .0015 * c)) for k in (-24, -17, -12)) * (.55 + .45 * np.sin(2 * np.pi * t / 6 - 1.5))
    o["count"] = L, .5
    d = 26.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2)); t = np.arange(len(L)) / SR                                                                                                                                      # broken: the friendly tune, each phrase missing its last note
    for r, (root, ph) in enumerate(((-12, (12, 11, 7)), (-16, (12, 8, 7)), (-7, (8, 7, 3)), (-5, (7, 5, None)))):
        a = r * 6.4; put(L, felt(N(root), 6, 1.2), a, .5, .4); put(L, felt(N(root + 7), 5, 1.0), a + .8, .25, .6)
        for i, k in enumerate(ph):
            if k is not None: put(L, felt(N(k), 3.6, .9), a + 1.2 + i * 1.5, .46 - .06 * i, .5 + .1 * (i - 1)); put(L, felt(N(k + 12), 3, .4), a + 1.24 + i * 1.5, .1, .6)
    for c in (0, 1): L[:, c] += .06 * sum(np.sin(2 * np.pi * N(k) * t * (1 + .002 * c)) for k in (-12, -9, -5)) * np.minimum(1, t / 5) * (.7 + .3 * np.sin(2 * np.pi * .13 * t + c))
    o["broken"] = room(L, .45, 2.6), .42
    d = 6.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                                                                                                                                    # it was waiting: all the lights turn at once
    for c in (0, 1): L[:, c] = .5 * np.sin(2 * np.pi * np.cumsum(110 * 2 ** (-t / 4)) / SR) * np.exp(-t * .5) + .2 * band(m, 40, 200) * np.exp(-t * .8) + .16 * sum(np.sin(2 * np.pi * f * t * (1 + .003 * c)) for f in (466, 494, 622)) * np.minimum(1, t / 1.2) * np.exp(-t * .55)
    o["caught"] = room(L, .4, 2.2), .6
    return o


def s01e07():
    """The Turning Light: a voice built from five pure tones, a lamp that breathes, and a girl who walks into it."""
    e6 = s01e06(); o = {k: e6[k] for k in ("heart", "wind", "stone", "big", "hit", "step", "crickets", "running", "dread", "three", "idea", "caught", "broken")}; N = lambda k: 220 * 2 ** (k / 12)
    o["creak"] = s01e05()["creak"]
    d = 8.0; m = int(d * SR); t = np.arange(m) / SR; f0 = 262.0                                                                                                                                                              # five pure tones: together they are nearly a child's "ah". Whole cycles in 8 s, so they loop
    for i, (h, g) in enumerate(((1, .5), (2, .4), (3, .3), (5, .16), (7, .10))):
        ph = 2 * np.pi * f0 * h * t + h * .55 * np.sin(2 * np.pi * 5 * t); o[f"tone{i + 1}"] = np.stack([g * np.sin(ph), g * np.sin(ph + .12 * i)], 1), g
    d = 5.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); env = np.minimum(1, t / .5) * np.clip((d - t) / 1.2, 0, 1)                                                                                              # an old man hums with a hand on his throat
    for h, g in ((1, .5), (2, .34), (3, .16), (4, .10), (5, .05), (6, .03)):
        w = g * np.sin(2 * np.pi * 98 * h * t + h * .5 * np.sin(2 * np.pi * 4.6 * t)) * env * (.9 + .1 * np.sin(2 * np.pi * 9 * t)); L[:, 0] += w; L[:, 1] += w
    o["hum"] = room(L, .15, .8), .4
    d = 6.0; m = int(d * SR); t = np.arange(m) / SR; w = 2 * np.pi * t / 1.5; L = np.zeros((m, 2)); n1 = band(m, 700, 3800); n2 = band(m, 90, 300)                                                                                  # coal on cloth, up and down, and a wooden wheel that creaks once a turn
    for c in (0, 1): L[:, c] = .34 * n1 * np.abs(np.cos(w)) ** 1.4 + .3 * n2 * (.6 + .4 * np.sin(w))
    for a in np.arange(.2, d - .4, 1.5): z = T(.32); put(L, np.sin(2 * np.pi * np.cumsum(420 + 130 * np.sin(z * 11)) / SR) * np.sign(np.sin(2 * np.pi * 47 * z)) * np.sin(np.pi * z / .32) ** 2, a, .10, .6)
    o["wheel"] = room(L, .15, .7), .26
    d = 10.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); br = .5 + .5 * np.sin(2 * np.pi * t / 5 - 1.6)                                                                                                         # the lamp: a cold electric hum that swells when it comes round
    for c in (0, 1): L[:, c] = (.2 + .5 * br ** 2) * sum(g * np.sin(2 * np.pi * f * t * (1 + .0004 * c)) for f, g in ((100, .5), (200, .3), (300, .12), (400, .14), (1200, .03))) + .10 * band(m, 2000, 7000) * br ** 3
    o["lamp"] = L, .3
    z = T(.4); L = np.zeros((int(.9 * SR), 2)); put(L, band(len(z), 300, 2600) * np.exp(-z * 26) + .8 * np.sin(2 * np.pi * 150 * z) * np.exp(-z * 22), 0, .8); o["catch"] = room(L, .15, .5), .4                                    # a stone lands in two hands
    d = 34.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2)); t = np.arange(len(L)) / SR; b = 1.0                                                                                                                              # her walk: a nursery tune that grows until it is as big as the wall
    ch = ((-12, -5, 0, 3), (-16, -9, -4, 0), (-9, -2, 3, 7), (-14, -7, -2, 2)) * 2; tune = ((12, 0), (15, 1), (19, 2), (19, 3), (20, 4), (19, 5), (15, 6), (12, 7), (15, 8), (19, 9), (22, 10), (24, 11), (22, 12), (19, 13), (17, 14), (14, 15))
    for r in (0, 1):
        for k, a in tune: at = (a + 16 * r) * b; put(L, felt(N(k), 3.4, 1.0 + .3 * r), at, .34 + .16 * r, .5); put(L, felt(N(k + 12), 2.6, .5), at + .02, .05 + .16 * r, .62)
    for i, c4 in enumerate(ch):
        a = i * 4 * b; put(L, felt(N(c4[0]), 5, 1.1), a, .4, .4)
        for j in range(8): put(L, felt(N(c4[(j * 2 + 1) % 4] + (12 if j % 4 == 3 else 0)), 2.2, .5), a + j * .5, .06 + .02 * i, .3 + .4 * (j % 2))
        z = T(4.6); e = np.minimum(1, z / .8) * np.clip((4.6 - z) / .9, 0, 1); g = .012 + .085 * (i / 7) ** 1.6
        for k in c4:
            for dt in (-.003, .0025): put(L, sum(np.sin(2 * np.pi * N(k + 12) * (1 + dt) * h * z + .02 * np.sin(2 * np.pi * 5 * z)) / h ** 1.5 for h in (1, 2, 3, 4)) * e, a, g, .3 if dt < 0 else .7)
        if i >= 4:
            for j in (0, 1.5, 2): z = T(.7); put(L, np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-z * 26)) / SR) * np.exp(-z * 6), a + j, .16 + .1 * (i - 4))
    o["walk"] = room(L, .4, 2.4), .6
    d = 6.0; m = int(d * SR); L = np.zeros((m, 2))                                                                                                                                                                            # she falls asleep: the tune, three notes, slower and slower
    for k, a, g in ((19, 0, .5), (15, 1.1, .4), (12, 2.7, .32)): put(L, felt(N(k), 3.3, .8), a, g); put(L, felt(N(k + 12), 2.8, .3), a + .03, g * .3, .65)
    o["asleep"] = room(L, .5, 3.0), .42
    return o


def s01e08():
    """The Machine With One Rule: a door that thinks, a hall of a million small machines, the man who built it, and a boy who begins."""
    e6 = s01e06(); o = {k: e6[k] for k in ("heart", "wind", "note", "stone", "big", "hit", "step", "dread", "three", "idea", "birds", "running")}; N = lambda k: 220 * 2 ** (k / 12)
    d = 5.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); e = np.minimum(1, t / .4) * np.clip((4.2 - t) / .5, 0, 1); g = band(m, 40, 420) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 7 * t + 2 * np.sin(2 * np.pi * .7 * t))))   # a wall-high door slides on stone and lands
    for c in (0, 1): L[:, c] = .7 * g * e + .12 * np.sin(2 * np.pi * np.cumsum(74 + 9 * np.sin(2 * np.pi * .9 * t)) / SR) * e
    z = T(.8); put(L, np.sin(2 * np.pi * np.cumsum(38 + 80 * np.exp(-z * 24)) / SR) * np.exp(-z * 5), 4.15, .9); o["door"] = room(L, .35, 2.2), .55
    L = np.zeros((int(1.6 * SR), 2))                                                                                                                                                                                           # an iron eye opens: five plates click, a hum wakes
    for i in range(5): z = T(.09); put(L, band(len(z), 1400, 7000) * np.exp(-z * 60) + .6 * np.sin(2 * np.pi * (420 + 90 * i) * z) * np.exp(-z * 45), .06 + i * .085, .5, .35 + .07 * i)
    z = T(1.0); put(L, np.sin(2 * np.pi * np.cumsum(60 + 50 * np.minimum(1, z * 2)) / SR) * np.sin(np.pi * z) ** 2, .45, .5); o["eye"] = room(L, .25, 1.0), .4
    d = 20.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); rng = np.random.default_rng(8)                                                                                                                      # a million small machines: rain made of clicks, over a chord that never moves
    for a in np.sort(rng.uniform(0, d - .06, 2600)): z = T(.03); far = rng.uniform(.15, 1) ** 2; put(L, np.sin(2 * np.pi * rng.choice([1760, 2093, 2637, 3136, 3520]) * z) * np.exp(-z * 190), a, .10 * far, rng.uniform(.05, .95))
    for c in (0, 1): L[:, c] += .07 * sum(np.sin(2 * np.pi * round(N(k) * d) / d * t + c * k * .3) * (.7 + .3 * np.sin(2 * np.pi * (1 + i) / d * t + c)) for i, k in enumerate((-24, -17, -10, -5, 2)))
    o["million"] = room(L, .4, 2.6)[:m], .4
    d = 32.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2)); t = np.arange(len(L)) / SR                                                                                                                                        # the student: a polite waltz in a music box, one note always wrong, over a floor that sinks
    for r in range(4):
        a = r * 8.0; low = (-24, -25, -26, -29)[r]; put(L, felt(N(low + 12), 7, .7), a, .45, .4)
        for i, k in enumerate((12, 15, 19, 18, 15, 12, 11, 12, 15, 20, 19, 13)): put(L, bell(N(k + 12), 2.4, .5) if r % 2 == 0 or i % 3 else felt(N(k), 2.4, .6), a + i * .62, .15 if i != 3 else .19, .35 + .3 * (i % 2))
        z = T(8.4); e = np.minimum(1, z / 2) * np.clip((8.4 - z) / 1.6, 0, 1)
        for k in (low, low + 7, low + 12 + 3): put(L, sum(np.sin(2 * np.pi * N(k) * (1 + q) * h * z) / h ** 1.3 for h in (1, 2, 3, 5) for q in (-.002, .002)) * e, a, .05, .5)
    o["student"] = room(L, .4, 2.6), .42
    d = 26.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2))                                                                                                                                                                    # she is alive: the nursery tune, whole this time
    for (k, a), c4 in zip(((12, 0), (15, 1.6), (19, 3.2), (20, 4.8), (19, 6.4), (24, 8.0), (22, 11.2), (19, 12.8), (15, 14.4), (17, 16.0), (19, 17.6), (12, 19.2)), (0, 3, 7, 0, 3, 8, 0, 3, 10, -2, 2, 0)):
        put(L, felt(N(k), 4.5, .9), a, .44, .5); put(L, felt(N(k + 12), 3.4, .3), a + .03, .11, .62); put(L, felt(N(c4 - 12), 4.6, .8), a, .26, .4); put(L, felt(N(c4 - 5), 3.6, .5), a + .8, .16, .55)
    o["alive"] = room(L, .45, 2.6), .42
    d = 40.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2))                                                                                                                                                                    # one: a single low note, then the whole story starts to climb
    ch = ((-12, -5, 0, 3), (-16, -9, -4, 0), (-9, -2, 3, 7), (-14, -7, -2, 2), (-12, -5, 0, 3), (-7, 0, 5, 8), (-5, 2, 7, 11), (-12, -5, 0, 4)); tune = ((12, 0), (15, 1), (19, 2), (24, 3), (22, 5), (20, 6), (19, 7), (22, 8), (19, 9), (15, 10), (17, 12), (19, 13), (14, 14), (12, 16), (19, 17), (24, 18), (27, 19), (26, 21), (24, 22), (20, 23), (23, 24), (26, 25), (31, 26), (28, 28))
    for i, c4 in enumerate(ch):
        a = i * 4.8; put(L, felt(N(c4[0] - (12 if i > 3 else 0)), 6, 1.2), a, .5, .4)
        for j in range(8): put(L, felt(N(c4[(0, 2, 3, 2, 1, 2, 3, 2)[j]] + 12), 2.2, .5), a + j * .6, .07 + .012 * i, .3 + .4 * (j % 2))
        z = T(5.6); e = np.minimum(1, z / .9) * np.clip((5.6 - z) / 1.0, 0, 1); g = .012 + .10 * (i / 7) ** 1.4
        for k in c4:
            for q in (-.003, .0025): put(L, sum(np.sin(2 * np.pi * N(k + 12) * (1 + q) * h * z + .02 * np.sin(2 * np.pi * 5 * z)) / h ** 1.5 for h in (1, 2, 3, 4)) * e, a, g, .3 if q < 0 else .7)
        if i >= 3:
            for j in (0, 1.8, 2.4, 3.6): z = T(.8); put(L, np.sin(2 * np.pi * np.cumsum(44 + 70 * np.exp(-z * 26)) / SR) * np.exp(-z * 5.5), a + j, .10 + .07 * (i - 3))
    for k, b in tune: g = .30 + .012 * b; put(L, felt(N(k), 3.6, 1.0), b * 1.2, g, .5); put(L, felt(N(k + 12), 2.8, .4), b * 1.2 + .02, .06 + .007 * b, .62)
    o["begin"] = room(L, .42, 2.6), .6
    return o


def s02e09():
    """The Frozen Moment: a steel ball, a second that stops, numbers that get calm, and a catch."""
    e6 = s01e06(); e8 = s01e08(); o = {k: e6[k] for k in ("wind", "note", "stone", "big", "hit", "step", "dread", "birds", "three", "idea")}; o["student"] = e8["student"]; o["million"] = e8["million"]; N = lambda k: 220 * 2 ** (k / 12)
    d = 1.1; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); e = np.exp(-((t - .34) / .13) ** 2)                                                                                                                  # thrown: air torn open, from far to right past the ear
    for c in (0, 1): L[:, c] = band(m, 300, 5200) * e * (.4 + .6 * np.clip(t / .5 if c else 1.2 - t / .5, 0, 1)) + .3 * np.sin(2 * np.pi * np.cumsum(520 - 330 * np.clip(t / .7, 0, 1)) / SR) * e
    o["throw"] = room(L, .15, .7), .6
    L = np.zeros((int(1.4 * SR), 2)); z = T(.12); put(L, band(len(z), 200, 2600) * np.exp(-z * 46), .0, .9)                                                                                                                     # caught: skin slaps steel, and the steel sings a little
    z = T(1.2); put(L, sum(a * np.sin(2 * np.pi * f * z) * np.exp(-z * q) for f, a, q in ((1310, .22, 5), (2740, .12, 7), (4160, .06, 10))), .01, .8); z = T(.4); put(L, np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-z * 30)) / SR) * np.exp(-z * 9), 0, .9); o["catch"] = room(L, .2, .9), .65
    d = 4.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); w = .5 + .5 * np.sin(2 * np.pi * 6 * t) ** 2                                                                                                         # steel rolling on wood
    for c in (0, 1): L[:, c] = band(m, 90, 900) * w + .25 * band(m, 1500, 3800) * w ** 3
    o["roll"] = L, .4
    L = np.zeros((int(.7 * SR), 2)); z = T(.3); put(L, np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-z * 34)) / SR) * np.exp(-z * 12), 0, 1); put(L, np.sin(2 * np.pi * np.cumsum(42 + 44 * np.exp(-z * 34)) / SR) * np.exp(-z * 14), .2, .6); o["thump"] = L, .7
    L = np.zeros((int(.2 * SR), 2)); z = T(.1); put(L, np.sin(2 * np.pi * 1760 * z) * np.exp(-z * 60) + .3 * band(len(z), 3000, 8000) * np.exp(-z * 120), 0, .6); o["tick"] = L, .35
    d = 24.0; m = int(d * SR); L = np.zeros((m + 2 * SR, 2))                                                                                                                                                                    # the hunt: a clock under a low string, and the four notes played too fast
    for r in range(6):
        a = r * 4.0; low = (-24, -24, -21, -28, -24, -25)[r]
        for j in range(16): z = T(.07); put(L, np.sin(2 * np.pi * (1500 if j % 4 else 2100) * z) * np.exp(-z * 90) + .4 * band(len(z), 2500, 7000) * np.exp(-z * 150), a + j * .25, .10 if j % 4 else .2, .3 + .4 * (j % 2))
        for j in (0, 1.5, 2.25, 3): z = T(.6); put(L, np.sin(2 * np.pi * np.cumsum(42 + 70 * np.exp(-z * 28)) / SR) * np.exp(-z * 7), a + j, .5)
        z = T(4.4); e = np.minimum(1, z / .5) * np.clip((4.4 - z) / .6, 0, 1); put(L, sum(np.sin(2 * np.pi * N(low + k) * h * (1 + q) * z) / h ** 1.2 for k in (0, 7, 13) for h in (1, 2, 3, 4) for q in (-.003, .003)) * e * (.7 + .3 * np.sin(2 * np.pi * 4 * z)), a, .05)
        for i, k in enumerate((12, 15, 19, 24)): put(L, felt(N(k + (1 if r == 5 else 0)), 1.6, .7), a + 2 + i * .25, .16, .4 + .1 * i)
    o["hunt"] = room(L, .25, 1.6), .5
    d = 20.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                                                                                                                                      # a second that has stopped: one high glass chord that never moves, and one drop
    for i, k in enumerate((12, 19, 26, 31, 38)):
        f = round(N(k) * d) / d
        for c in (0, 1): L[:, c] += .12 / (1 + .4 * i) * np.sin(2 * np.pi * f * t + c * i * .5) * (.6 + .4 * np.sin(2 * np.pi * (1 + i % 3) / d * t + i))
    for a, k in ((3, 31), (9.5, 26), (15, 34)): put(L, bell(N(k), 3.4, .5), a, .16, .3 + .05 * a / 2)
    o["frozen"] = room(L, .45, 2.8)[:m], .4
    d = 16.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2)); a = .0; k = 0                                                                                                                                                    # getting calm: a note that jumps around one pitch, less each time, until it stays
    while a < d - .4: gap = 9 * np.exp(-a / 3.6); put(L, felt(N(12 + (gap if k % 2 == 0 else -gap)), 2.2, .7), a, .3, .5 + (.3 if k % 2 else -.3) * np.exp(-a / 5)); a += .4; k += 1
    t = np.arange(len(L)) / SR; e = np.clip(t / 6, 0, 1) * np.clip((d + 1 - t) / 2, 0, 1)
    for c in (0, 1): L[:, c] += .05 * e * sum(np.sin(2 * np.pi * N(q) * t + c * q) for q in (-12, -5, 0, 7))
    o["settle"] = room(L, .35, 2.2), .45
    d = 27.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2)); ch = ((0, 4, 7), (-3, 0, 4), (5, 9, 12), (7, 11, 14), (0, 4, 7), (-7, -3, 0), (-5, -1, 2), (0, 4, 7))                                                               # he laughs: the first time the tune is in major
    for i, c3 in enumerate(ch):
        a = i * 3.2; put(L, felt(N(c3[0] - 12), 5, 1.1), a, .45, .4)
        for j in range(8): put(L, felt(N(c3[(0, 1, 2, 1, 2, 1, 2, 1)[j]] + 12), 1.8, .5), a + j * .4, .13, .3 + .4 * (j % 2))
        z = T(3.8); e = np.minimum(1, z / .8) * np.clip((3.8 - z) / .8, 0, 1)
        for k in c3: put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * z) / h ** 1.6 for h in (1, 2, 3) for q in (-.002, .002)) * e, a, .03 + .006 * i)
    for k, b in ((12, 0), (16, 1), (19, 2), (24, 3), (23, 4.5), (19, 5), (16, 6), (21, 8), (24, 9), (28, 10), (26, 12), (23, 13), (19, 14), (24, 16), (28, 17), (31, 18), (28, 20), (24, 21), (21, 22), (19, 24), (23, 25), (26, 26), (24, 28)): put(L, felt(N(k), 3.4, 1), b * .8, .38, .5); put(L, bell(N(k + 12), 1.6, .4), b * .8 + .01, .05, .6)
    o["laugh"] = room(L, .4, 2.4), .5
    return o


def s02e10():
    """The Curve: fog that swallows everything, two hearts, a cliff, the stars, and a lullaby that comes too close."""
    e6 = s01e06(); e9 = s02e09(); o = {k: e6[k] for k in ("note", "stone", "step", "hit", "dread", "three", "idea")}; o["catch"] = e9["catch"]; o["tick"] = e9["tick"]; o["thump"] = e9["thump"]; N = lambda k: 220 * 2 ** (k / 12)
    d = 20.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                                                                                                                                      # fog: breath without a mouth, and one far bell that nobody rings
    for c in (0, 1): L[:, c] = .5 * band(m, 120, 700) * (.55 + .45 * np.sin(2 * np.pi * 2 / d * t + c * 1.3)) + .12 * sum(np.sin(2 * np.pi * round(N(k) * d) / d * t + c) for k in (-36, -29, -24)) * (.7 + .3 * np.sin(2 * np.pi / d * t))
    for a, k in ((4, 14), (12.5, 7)): put(L, bell(N(k), 5, .3), a, .05, .3 if k > 8 else .75)
    o["fog"] = room(L, .5, 3.0)[:m], .4
    d = 12.0; m = int(d * SR); L = np.zeros((m, 2)); z = T(.35)                                                                                                                                                                 # two hearts: a young one on the left, a tired one on the right that sometimes forgets
    for i in range(16):
        for q, g in ((0, 1), (.17, .6)): put(L, np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-z * 34)) / SR) * np.exp(-z * 12), i * .75 + q, .5 * g, .25)
    for i, late in enumerate((0, .05, .3, .1, 0, .42, .1)):
        for q, g in ((0, 1), (.26, .5)): put(L, np.sin(2 * np.pi * np.cumsum(38 + 40 * np.exp(-z * 26)) / SR) * np.exp(-z * 8), min(11.2, i * 1.65 + late + q), .8 * g, .75)
    o["hearts"] = L, .6
    L = np.zeros((int(4.5 * SR), 2)); z = T(1.1)                                                                                                                                                                                # the ground ends: a pull of air, nothing, then stones that never land
    put(L, band(len(z), 80, 1800) * (z / 1.1) ** 3, 0, .8); q = T(1.2); put(L, np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-q * 9)) / SR) * np.exp(-q * 3), 1.1, 1.0)
    for i in range(9): z = T(.12); put(L, band(len(z), 900, 5000) * np.exp(-z * 50) + .5 * np.sin(2 * np.pi * (900 - 60 * i) * z) * np.exp(-z * 60), 1.5 + i * .26 + .05 * (i % 3), .5 * .72 ** i, .4 + .05 * i)
    o["cliff"] = room(L, .5, 3.2), .65
    d = 24.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2))                                                                                                                                                                    # climbing blind: small careful steps upward, one slips back, the next goes higher
    run = (0, 3, 2, 5, 3, 7, 5, 8, 7, 10, 8, 12, 10, 14, 12, 15); 
    for r in range(3):
        for i, k in enumerate(run): a = r * 8 + i * .5; put(L, pluck(N(k + (0, 0, 3)[r]), 2.0, .6), a, .34, .3 + .03 * i); put(L, felt(N(k - 12 + (0, 0, 3)[r]), 1.4, .5), a, .16, .5) if i % 2 == 0 else None
        z = T(8.4); e = np.minimum(1, z / 2.5) * np.clip((8.4 - z) / 1.4, 0, 1)
        for k in ((-24, -17, -12), (-24, -17, -9), (-21, -14, -9))[r]: put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * z) / h ** 1.4 for h in (1, 2, 3) for q in (-.002, .002)) * e, r * 8, .05)
    o["climb"] = room(L, .35, 2.2), .45
    d = 36.0; m = int(d * SR); L = np.zeros((m + 5 * SR, 2)); ch = ((-12, 0, 4, 7), (-8, -1, 4, 7), (-7, 0, 5, 9), (-7, -4, 0, 5), (-12, 0, 4, 7), (-10, -3, 2, 6), (-5, 2, 7, 11), (-12, 0, 4, 12))                              # above the fog: the sky opens, wide and slow
    for i, c4 in enumerate(ch):
        a = i * 4.4; put(L, felt(N(c4[0] - 12), 7, 1.2), a, .5, .4); z = T(5.4); e = np.minimum(1, z / 1.3) * np.clip((5.4 - z) / 1.3, 0, 1)
        for k in c4: put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * z + .015 * np.sin(2 * np.pi * 5.2 * z)) / h ** 1.4 for h in (1, 2, 3, 4) for q in (-.003, .002)) * e, a, .034 + .004 * i, .3 + .1 * (k % 5))
        for j in range(11): put(L, bell(N(c4[1 + j % 3] + 24 + 12 * (j % 2)), 1.6, .6), a + j * .4, .028, .15 + .07 * j)
    for k, b in ((12, 0), (19, 2), (24, 3), (28, 5), (26, 7), (24, 8), (23, 9), (19, 10), (21, 12), (24, 13), (29, 15), (28, 17), (24, 18), (26, 20), (30, 22), (31, 24), (28, 26), (36, 28)): put(L, felt(N(k), 5, 1.0), b * 1.1, .42, .5)
    o["stars"] = room(L, .45, 3.0), .55
    d = 24.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2)); t = np.arange(len(L)) / SR                                                                                                                                        # come home, father: a cradle song from a thing that has never slept
    for i, k in enumerate((12, 15, 19, 15, 12, 15, 20, 15, 12, 14, 17, 14, 11, 14, 17, 11)): put(L, bell(N(k + 12), 3.0, .35), i * 1.5, .2, .35 + .3 * (i % 2)); put(L, felt(N(k), 3, .4), i * 1.5 + .02, .12, .5)
    e = np.clip(t / 5, 0, 1) * np.clip((d + 2 - t) / 3, 0, 1)
    for c in (0, 1): L[:, c] += .11 * e * sum(np.sin(2 * np.pi * N(k) * t * (1 + .001 * c) + c) for k in (-36, -24, -17, -11)) * (.75 + .25 * np.sin(2 * np.pi * .25 * t))
    o["lullaby"] = room(L, .5, 3.0), .5
    return o


def s02e11():
    """The Growing Square: rain on mud, rain on tin, hammers that turn into music, forty hands, and a warm roof."""
    e10 = s02e10(); e9 = s02e09(); o = {k: e10[k] for k in ("note", "stone", "step", "hit", "dread", "three", "idea", "tick", "lullaby")}; o["big"] = e9["big"]; o["settle"] = e9["settle"]; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(11)
    tin = lambda s=.5, f=1.0: (lambda z: sum(a * np.sin(2 * np.pi * f * q * z + i) * np.exp(-z * r) for i, (q, a, r) in enumerate(((412, .5, 9), (987, .4, 13), (1630, .3, 17), (2741, .22, 24), (4180, .15, 34)))) + .5 * band(len(z), 1500, 7000) * np.exp(-z * 60))(T(s))
    d = 18.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                                                                                                                                      # rain in the open: soft, wide, on mud
    for c in (0, 1): L[:, c] = .5 * band(m, 400, 6500) * (.8 + .2 * np.sin(2 * np.pi * 2 / d * t + c * 2)) + .35 * band(m, 90, 400)
    for a in rng.uniform(0, d - .2, 260): z = T(.05); put(L, np.sin(2 * np.pi * rng.uniform(700, 1900) * z * (1 + 3 * z)) * np.exp(-z * 90), a, rng.uniform(.05, .2), rng.uniform(.05, .95))
    o["rain"] = L, .34
    L = np.zeros((m, 2))                                                                                                                                                                                                        # rain on a tin roof: under it
    for c in (0, 1): L[:, c] = .22 * band(m, 300, 2600)
    for a in rng.uniform(0, d - .3, 1100): z = T(.14); f = rng.uniform(.7, 1.6); put(L, (np.sin(2 * np.pi * 640 * f * z) * np.exp(-z * 60) + .5 * np.sin(2 * np.pi * 1730 * f * z) * np.exp(-z * 80)), a, rng.uniform(.04, .22), rng.uniform(.05, .95))
    o["roof"] = room(L, .25, .9)[:m], .36
    L = np.zeros((int(1.1 * SR), 2)); put(L, tin(.8), 0, .8); z = T(.2); put(L, np.sin(2 * np.pi * np.cumsum(90 + 160 * np.exp(-z * 40)) / SR) * np.exp(-z * 22), 0, .8); o["hammer"] = room(L, .15, .5), .5
    L = np.zeros((int(5.5 * SR), 2)); z = T(5); put(L, band(len(z), 25, 180) * (np.exp(-z * 1.1) + .6 * np.exp(-((z - 1.1) / .4) ** 2) + .3 * np.exp(-((z - 2.4) / .6) ** 2)), 0, 1.4); z = T(.5); put(L, band(len(z), 200, 3000) * np.exp(-z * 14), 0, .4); o["thunder"] = room(L, .4, 2.6), .7
    d = 19.2; m = int(d * SR); L = np.zeros((m + 3 * SR, 2)); b = .3                                                                                                                                                            # building: hammers find a beat, strings run after them
    for r in range(4):
        root = (0, -4, 3, -2)[r]; a = r * 16 * b
        for i in range(16):
            if i % 4 == 0 or i in (6, 10, 14): put(L, tin(.5, 1 + .05 * (i % 3)), a + i * b, .26 if i % 4 else .4, .3 + .4 * (i % 2))
            if i % 8 in (0, 3, 6): z = T(.5); put(L, np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-z * 30)) / SR) * np.exp(-z * 9), a + i * b, .6)
            put(L, pluck(N(root + (12, 15, 19, 24, 22, 19, 15, 19)[i % 8]), 1.2, .6), a + i * b, .24, .25 + .5 * (i % 4) / 3)
        z = T(5.2); e = np.minimum(1, z / 1.2) * np.clip((5.2 - z) / .8, 0, 1)
        for k in (-12, 0, 7, 12): put(L, sum(np.sin(2 * np.pi * N(root + k) * h * (1 + q) * z) / h ** 1.3 for h in (1, 2, 3) for q in (-.002, .003)) * e, a, .045)
    o["build"] = room(L, .25, 1.6), .5
    d = 14.4; m = int(d * SR); L = np.zeros((m + 2 * SR, 2))                                                                                                                                                                    # holding it up: drums under a chord that keeps climbing
    for i in range(48): z = T(.5); put(L, np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-z * 26)) / SR) * np.exp(-z * 8), i * .3, .75 if i % 4 == 0 else .35, .4 + .2 * (i % 2)); put(L, tin(.3, .8), i * .3, .12) if i % 2 else None
    for i, k in enumerate((-12, -10, -9, -7, -5, -4, -2, 0)): z = T(2.3); e = np.minimum(1, z / .2) * np.clip((2.3 - z) / .5, 0, 1); put(L, sum(np.sin(2 * np.pi * N(k + j) * h * (1 + q) * z) / h ** 1.1 for j in (0, 7, 12) for h in (1, 2, 3, 4) for q in (-.003, .003)) * e, i * 1.8, .06 + .006 * i)
    o["strain"] = room(L, .2, 1.4), .55
    d = 28.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2)); ch = ((0, 4, 7), (-3, 0, 4), (-7, -3, 0), (-5, -1, 2), (0, 4, 7), (4, 7, 11), (5, 9, 12), (0, 4, 7))                                                               # dry: a small warm song for people who had forgotten
    for i, c3 in enumerate(ch):
        a = i * 3.5; put(L, felt(N(c3[0] - 12), 5, 1), a, .42, .4)
        for j in range(7): put(L, pluck(N(c3[j % 3] + (12 if j > 2 else 0)), 2.4, .5), a + j * .5, .17, .3 + .06 * j)
        z = T(4.4); e = np.minimum(1, z / 1.2) * np.clip((4.4 - z) / 1.1, 0, 1)
        for k in c3: put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * z + .012 * np.sin(2 * np.pi * 5 * z)) / h ** 1.5 for h in (1, 2, 3) for q in (-.003, .002)) * e, a, .05, .5 + .04 * (k % 3))
    for k, a in ((16, 0), (19, 1.5), (24, 2.5), (23, 3.5), (19, 5), (16, 7), (17, 8.5), (21, 9.5), (19, 10.5), (14, 12), (16, 14), (19, 15.5), (24, 16.5), (28, 17.5), (26, 19), (24, 21), (21, 22), (24, 24.5)): put(L, felt(N(k), 4, .9), a, .34, .55)
    o["dry"] = room(L, .4, 2.6), .5
    return o


def s02e12():
    """The Fall: wind on a high bridge, a chase, claps that count, an old engine coming, a drop, and straw."""
    e11 = s02e11(); e9 = s02e09(); o = {k: e11[k] for k in ("note", "stone", "step", "hit", "dread", "three", "idea", "tick", "lullaby", "big")}; o["thump"] = e9["thump"]; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(12)
    d = 16.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); g = lambda c: .55 + .3 * np.sin(2 * np.pi * 2 / d * t + c * 1.6) + .15 * np.sin(2 * np.pi * 5 / d * t + c)
    for c in (0, 1):                                                                        # high open wind: low body, and a thin whistle over the stone edge
        L[:, c] = .8 * band(m, 60, 520) * g(c) + .16 * band(m, 700, 1500) * g(c) ** 3
        L[:, c] += .035 * np.sin(2 * np.pi * 740 * t + 9 * np.sin(2 * np.pi * 3 / d * t)) * g(c + 1) ** 4
    o["high"] = L, .3
    drum = lambda f=46, s=.5, q=8: (lambda z: np.sin(2 * np.pi * np.cumsum(f + 90 * np.exp(-z * 26)) / SR) * np.exp(-z * q))(T(s))
    d = 16.0; m = int(d * SR); L = np.zeros((m + 2 * SR, 2)); b = .25                       # the chase: running drums, a string that cannot sit still
    for i in range(64):
        put(L, drum(), i * b, (.9, .25, .45, .3)[i % 4] * (1 if i % 16 < 14 else 1.2), .4 + .2 * (i % 2))
        z = T(.06); put(L, band(len(z), 3000, 9000) * np.exp(-z * 70), i * b, .1 if i % 2 else .05, .7)
        k = (0, 0, 3, 0, 1, 0, 3, 5)[i % 8] + (0, 0, -2, -4)[i // 16]; z = T(.22)
        put(L, sum(np.sin(2 * np.pi * N(k - 12) * h * (1 + q) * z) / h for h in range(1, 7) for q in (-.004, .004)) * np.exp(-z * 9) * np.minimum(1, z / .006), i * b, .1, .3 + .4 * (i % 2))
    for r, k in enumerate((12, 15, 13, 11)): z = T(4.2); e = np.minimum(1, z / 2.5) * np.clip((4.2 - z) / .5, 0, 1); put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * z + .02 * np.sin(2 * np.pi * 6 * z)) / h ** 1.2 for h in (1, 2, 3, 4) for q in (-.004, .003)) * e, r * 4, .07)
    o["chase"] = room(L, .2, 1.2), .55
    L = np.zeros((int(1.3 * SR), 2))                                                        # one clap, two old palms, in open air
    for a, w in ((0, 1), (.007, .7), (.013, .5)): z = T(.12); put(L, band(len(z), 700, 3800) * np.exp(-z * 65), a, w)
    z = T(.1); put(L, np.sin(2 * np.pi * 210 * z) * np.exp(-z * 50), 0, .5); put(L, .16 * L[:int(.3 * SR), 0].copy(), .34, 1, .8); o["clap"] = room(L, .22, .9), .62
    d = 6.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); f = 13            # an old diesel: thirteen knocks a second, a rattle, a loose board
    kn = np.maximum(0, np.sin(2 * np.pi * f * t)) ** 6 * (1 + .25 * np.sin(2 * np.pi * f / 2 * t))
    for c in (0, 1): L[:, c] = band(m, 45, 260) * (.35 + 1.1 * kn) + .22 * band(m, 500, 1900) * kn + .3 * np.sin(2 * np.pi * 52 * t) * (.6 + .4 * kn) + .1 * band(m, 2200, 4200) * (kn * (np.sin(2 * np.pi * 1 * t + c) > .3))
    o["engine"] = L, .4
    d = 2.6; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); u = np.clip(t / 1.9, 0, 1); e = u ** 2 * (t < 1.9) + 0 * t   # falling: the air gets louder by odd numbers, then nothing
    for c in (0, 1): L[:, c] = band(m, 200, 3400) * e + .4 * band(m, 60, 300) * e + .22 * np.sin(2 * np.pi * np.cumsum(760 - 520 * u) / SR + c * .3) * np.sqrt(u) * (t < 1.9)
    o["fall"] = L, .62
    L = np.zeros((int(3.0 * SR), 2)); put(L, drum(40, .7, 6), 0, 1.2)                       # straw takes them
    z = T(1.2); put(L, band(len(z), 500, 7000) * (np.exp(-z * 7) + .25 * np.exp(-((z - .35) / .16) ** 2)), 0, .55)
    for a in rng.exponential(.45, 170): z = T(.03); put(L, band(len(z), 2200, 9000) * np.exp(-z * 160), min(a, 2.5), rng.uniform(.05, .3), rng.uniform(.1, .9))
    o["straw"] = room(L, .12, .7), .7
    L = np.zeros((int(1.6 * SR), 2))                                                        # a hand moving in straw
    for a in rng.uniform(0, 1.3, 120): z = T(.035); put(L, band(len(z), 1800, 8000) * np.exp(-z * 130), a, rng.uniform(.05, .35) * np.sin(np.pi * a / 1.3), rng.uniform(.3, .7))
    o["rustle"] = room(L, .1, .5), .32
    d = 19.2; m = int(d * SR); L = np.zeros((m + 3 * SR, 2))                                # alive: a road song, plucked, rolling with the wheels
    for i in range(32):
        r = (0, 5, 7, 0)[i // 8]; a = i * .6; put(L, pluck(N(r - 12), 1.6, .6), a, .34 if i % 2 == 0 else .18, .4); put(L, drum(52, .3, 14), a, .22 if i % 2 == 0 else .1)
        for j, k in enumerate(((12, 16, 19), (16, 19, 24))[i % 2]): put(L, pluck(N(r + k), 1.4, .5), a + j * .2, .15, .3 + .2 * j)
    for k, a in ((19, 0), (21, .6), (24, 1.2), (28, 2.4), (26, 3.6), (24, 4.8), (21, 6), (24, 7.2), (29, 8.4), (28, 9.6), (26, 10.8), (23, 12), (26, 13.2), (24, 14.4), (28, 15.6), (24, 16.8)): put(L, felt(N(k), 3, .9), a, .3, .55)
    o["alive"] = room(L, .3, 1.8), .45
    d = 20.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m + 3 * SR, 2))         # what is under the straw: one low note, and a cradle song that has lost its way
    for k, w in ((-24, .2), (-17, .09), (-23, .05)): put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * t) / h for h in (1, 2, 3) for q in (-.003, .004)) * np.minimum(1, t / 3) * np.clip((d - t) / 3, 0, 1), 0, w)
    for i, k in enumerate((12, 15, 14, 12, 7, 8, 7, 3, 12, 15, 14, 11)): z = bell(N(k + 12), 3.2, .5); put(L, z, 1.5 + i * 1.5 + rng.uniform(-.06, .1), .1, .35 + .3 * (i % 2)); put(L, bell(N(k + 12) * 1.012, 3.2, .3), 1.55 + i * 1.5, .05, .7)
    o["cargo"] = room(L, .5, 3.0), .55
    return o


def s02e13():
    """The Top: a stone through the air, a rope across the dark, wind that comes in bursts, a heart, and a town that is too happy."""
    o = {k: "s02e12" for k in ("note", "stone", "step", "hit", "dread", "three", "idea", "tick", "lullaby", "big", "thump", "high", "engine", "cargo", "rustle")}; o["roll"] = "s02e09"; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(13)
    L = np.zeros((int(.9 * SR), 2)); z = T(.6); e = np.exp(-((z - .16) / .11) ** 2)          # an arm and a stone through cold air
    for c in (0, 1): put(L, band(len(z), 500, 2600) * e + .4 * band(len(z), 2600, 6000) * np.roll(e, int(.03 * SR)), .02 * c, 1, c)
    o["whoosh"] = room(L, .15, .8), .5
    d = 2.2; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); e = np.minimum(1, t / .35) * np.clip((d - t) / 1.1, 0, 1)   # one burst of wind
    for c in (0, 1): L[:, c] = (band(m, 90, 900) + .35 * band(m, 900, 2600) * e) * e + .16 * np.sin(2 * np.pi * np.cumsum(420 + 260 * e + 8 * np.sin(2 * np.pi * 5 * t + c)) / SR) * e ** 2
    o["gust"] = L, .6
    L = np.zeros((int(.7 * SR), 2))                                                          # a hand closes on old rope, and the rope answers
    z = T(.09); put(L, band(len(z), 300, 1800) * np.exp(-z * 45), 0, .9, .45)
    for i in range(9): z = T(.03); put(L, band(len(z), 700, 3200) * np.exp(-z * 120), .07 + i * .035 + rng.uniform(0, .01), .3 * np.exp(-i * .22), .5)
    z = T(.4); put(L, np.sin(2 * np.pi * np.cumsum(190 + 60 * z) / SR) * band(len(z), 20, 60) * np.exp(-z * 8), .06, .35); o["rope"] = room(L, .1, .5), .5
    L = np.zeros((int(1.8 * SR), 2)); lub = lambda f: (lambda z: np.sin(2 * np.pi * np.cumsum(f + 40 * np.exp(-z * 40)) / SR) * np.exp(-z * 16))(T(.3))
    for a in (0, .9): put(L, lub(52), a, 1); put(L, lub(44), a + .24, .65)
    o["heart"] = L, .6
    L = np.zeros((int(1.0 * SR), 2)); z = T(.16); put(L, band(len(z), 180, 1200) * np.exp(-z * 34), 0, 1); z = T(.1); put(L, np.sin(2 * np.pi * 120 * z) * np.exp(-z * 40), 0, .8)
    for i, a in enumerate((.16, .27, .35)): z = T(.03); put(L, band(len(z), 900, 3000) * np.exp(-z * 130), a, .3 - .07 * i, .6)
    o["foot"] = room(L, .1, .5), .55                                                         # a small stone lands on an old man's foot
    d = 16.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2))                                 # the throws: plucked, curious, it keeps climbing and coming back down
    for i in range(32):
        a = i * .5; r = (0, 0, 5, 7)[i // 8]; put(L, pluck(N(r - 12), 1.2, .6), a, .3 if i % 4 == 0 else .12, .4)
        k = (0, 4, 7, 12, 16, 12, 7, 4)[i % 8]; put(L, pluck(N(r + k), 1.3, .45), a, .22, .3 + .05 * (i % 8))
        if i % 4 == 2: z = T(.05); put(L, band(len(z), 2500, 7000) * np.exp(-z * 80), a, .08, .6)
    for a, k in ((0, 19), (3, 21), (4, 23), (7, 24), (8, 28), (11, 24), (12, 23), (14, 19)): put(L, felt(N(k), 3, .7), a, .16, .6)
    o["throws"] = room(L, .28, 1.6), .4
    d = 20.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m + 4 * SR, 2))          # the top: everything stops climbing and rings on one still chord
    for i, (k, w) in enumerate(((-12, .3), (0, .2), (7, .16), (12, .13), (16, .1), (23, .05))): put(L, sum(np.sin(2 * np.pi * N(k) * h * (1 + q) * t) / h ** 1.6 for h in (1, 2, 3) for q in (-.0015, .002)) * np.minimum(1, np.maximum(0, t - i * .8) / 2.5) * np.clip((d - t) / 4, 0, 1), 0, w, .3 + .08 * i)
    for a, k in ((0, 24), (2.5, 28), (5, 31), (7.5, 35), (10, 36), (13, 35), (15, 31)): put(L, bell(N(k), 4, .6), a, .12, .4 + .03 * k % .3)
    o["top"] = room(L, .5, 3.2), .5
    d = 24.0; m = int(d * SR); L = np.zeros((m + 4 * SR, 2))                                 # the happy town: a music box waltz, clean, perfect, and the same again and again
    for r in range(4):
        for i, k in enumerate((12, 16, 19, 24, 19, 16, 17, 21, 24, 19, 16, 14)): put(L, bell(N(k + 12) * (1 - .003 * (r == 3)), 2.2, .8), r * 6 + i * .5, .3 if i % 3 == 0 else .18, .35 + .3 * (i % 2))
        for i, k in enumerate((0, 5, 5, 7)): put(L, felt(N(k), 3, .6), r * 6 + i * 1.5, .22, .5)
    t = np.arange(m) / SR; put(L, sum(np.sin(2 * np.pi * N(k) * (1 + q) * t) for k in (-24, -23) for q in (-.002, .002)) * np.clip((t - 9) / 9, 0, 1) * np.clip((d - t) / 3, 0, 1), 0, .05)
    o["town"] = room(L, .45, 2.8), .42
    L = np.zeros((int(14 * SR), 2))                                                          # she does not know him: the mother's song, one hand, almost no strength
    for a, k in ((0, 12), (1.1, 15), (2.2, 19), (3.6, 17), (5.0, 15), (6.4, 14), (7.8, 12), (9.6, 7)): put(L, felt(N(k), 5, .8), a, .5, .45); put(L, felt(N(k - 12), 5, .5), a + .02, .14, .4)
    o["bread"] = room(L, .5, 3.0), .5
    return o


def s02e14():
    """The River: slow black water, a truck with nobody in it, doors going by, paper being cut, and a hall full of people who whisper together."""
    o = {k: "s02e13" for k in ("note", "stone", "step", "hit", "dread", "three", "idea", "tick", "lullaby", "big", "thump", "cargo", "rustle", "bread", "top", "rope", "high")}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(14)
    d = 8.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); w = lambda f: np.sin(2 * np.pi * round(f * d) / d * t)   # the electric truck: a hum with wheels under it, loops
    for c in (0, 1): L[:, c] = .3 * w(58) + .2 * w(116.5) + .08 * w(233) * (1 + .4 * w(3)) + .05 * w(702) * (1 + .5 * w(5)) + .1 * band(m, 60, 420) * (1 + .3 * w(6))
    o["truck"] = L, .4
    L = np.zeros((int(.35 * SR), 2)); z = T(.2); put(L, band(len(z), 250, 1500) * np.sin(np.pi * np.clip(z / .2, 0, 1)) ** 2, 0, .6, .7); z = T(.12); put(L, np.sin(2 * np.pi * 330 * z) * np.exp(-z * 40), .06, .5, .5)
    o["door"] = room(L, .12, .5), .4                                                         # one more door goes by
    L = np.zeros((int(.7 * SR), 2)); z = T(.16); put(L, band(len(z), 2200, 9000) * np.clip(z / .12, 0, 1) ** 2 * np.exp(-np.maximum(0, z - .12) * 90), 0, .8, .4); z = T(.5); put(L, pluck(N(24), .5, .4)[:len(z)], .12, .5, .6)
    o["cut"] = room(L, .15, .7), .5                                                          # paper, cut in two
    d = 20.0; m = int(d * SR); L = np.zeros((m, 2)); t = np.arange(m) / SR                   # the river at night
    for c in (0, 1): L[:, c] = band(m, 120, 700) * (.5 + .2 * np.sin(2 * np.pi * 2 / d * t + c)) + .18 * band(m, 900, 3200) * (.5 + .3 * np.sin(2 * np.pi * 5 / d * t + 2 * c))
    for i in range(46): z = T(.09); f = rng.uniform(420, 1100); put(L, np.sin(2 * np.pi * np.cumsum(f * (1 + 2.4 * z)) / SR) * np.exp(-z * 40), rng.uniform(0, d - .3), .1, rng.uniform(.1, .9))
    o["river"] = L, .3
    d = 24.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2))                                  # the search: low plucks that flow without stopping, one voice over them
    for i in range(96):
        a = i * .25; r = (0, -4, 3, -2)[i // 24]; put(L, pluck(N(r - 12 + (0, 7, 12, 15, 19, 15, 12, 7)[i % 8]), 1.1, .4), a, .2 if i % 8 else .32, .3 + .4 * (i % 8) / 8)
    for a, k in ((0, 24), (2, 22), (4, 19), (6, 20), (8, 19), (10, 15), (12, 19), (14, 22), (16, 27), (18, 26), (20, 22), (22, 19)): put(L, felt(N(k), 3.5, .7), a, .2, .6)
    o["flow"] = room(L, .3, 1.8), .4
    d = 16.0; m = int(d * SR); L = np.zeros((m + 3 * SR, 2)); hush = np.zeros((int(1.1 * SR), 2)); z = T(1.1)   # forty sleepers whisper one word, together, again and again
    for v in range(14):
        e = np.exp(-((z - .32 - rng.uniform(0, .03)) / .13) ** 2) + .8 * np.exp(-((z - .68 - rng.uniform(0, .03)) / .16) ** 2); f = rng.uniform(.88, 1.14)
        put(hush, sum(band(len(z), q * f * .93, q * f * 1.07) * g for q, g in ((620, .8), (1180, .6), (2500, .35))) * e, 0, .35, .06 + .88 * v / 13); put(hush, band(len(z), 4000, 8500) * np.exp(-((z - .14) / .05) ** 2), 0, .07, .06 + .88 * v / 13)
    for i in range(8): put(L, hush[:, 0], i * 2, .7, .3); put(L, hush[:, 1], i * 2 + .012, .7, .7)
    o["whisper"] = room(L, .5, 3.0), .4
    d = 14.0; L = np.zeros((int(d * SR), 2))                                                  # she wakes: the stone girl's four notes, very high, very careful
    for a, k in ((0, 24), (1.2, 28), (2.4, 31), (3.6, 36), (5.6, 33), (6.8, 31), (8.4, 28), (10.4, 24)): put(L, bell(N(k), 4, .6), a, .3, .5 + .02 * (k - 28)); put(L, felt(N(k - 12), 4, .6), a + .02, .3, .45)
    o["wake"] = room(L, .5, 2.8), .45
    L = np.zeros((int(5.0 * SR), 2)); z = T(3.5)                                             # everybody sits up at once: cloth, forty beds, then a chord that should not be there
    for i in range(24): q = T(.3); put(L, band(len(q), 300, 2400) * np.sin(np.pi * np.clip(q / .3, 0, 1)) ** 2, .02 + rng.uniform(0, .05), .25, rng.uniform(.05, .95))
    put(L, sum(np.sin(2 * np.pi * N(k) * (1 + g) * z) for k in (-24, -12, -11, 1, 7) for g in (-.002, .002)) * np.exp(-z * .9) * np.minimum(1, z / .03), .3, .12); o["situp"] = room(L, .4, 2.4), .7
    return o


def s02e15():
    """Two Sides of One Coin: running for the truck, a small fire, and four notes that are walked up, walked back, and then both at once."""
    o = {k: "s02e14" for k in ("note", "stone", "step", "hit", "dread", "three", "idea", "tick", "lullaby", "big", "thump", "cargo", "rustle", "bread", "top", "high", "truck", "cut", "river", "door", "whisper", "flow")}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(15)
    d = 12.0; m = int(d * SR); L = np.zeros((m + 2 * SR, 2))                                  # run: a low drum in fives, breath, one string that climbs and never arrives
    for i in range(48):
        a = i * .25; z = T(.3); f = 62 * np.exp(-z * 9) + 40; put(L, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-z * 11), a, .75 if i % 5 in (0, 3) else .28)
        if i % 2: z = T(.05); put(L, band(len(z), 2500, 8000) * np.exp(-z * 70), a, .1, .3 + .4 * (i % 4 > 1))
    for i in range(24): z = T(.5); g = N(-12 + i % 12 + (12 if i >= 12 else 0) * .5); put(L, sum(np.sin(2 * np.pi * g * q * z + .4 * np.sin(2 * np.pi * 6 * z)) / q for q in (1, 2, 3)) * np.sin(np.pi * np.clip(z / .5, 0, 1)), i * .5, .13, .35 + .3 * (i % 2))
    o["run"] = room(L, .15, .8), .6
    d = 16.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                   # a small fire: breath of the flame and dry cracks, loops
    for c in (0, 1): L[:, c] = .22 * band(m, 60, 380) * (1 + .4 * np.sin(2 * np.pi * 5 / d * t + c) + .2 * np.sin(2 * np.pi * 13 / d * t)) + .05 * band(m, 900, 3500)
    for i in range(120): z = T(.03); put(L, band(len(z), 1200, 9000) * np.exp(-z * rng.uniform(120, 400)), rng.uniform(0, d - .1), rng.choice([.12, .2, .55], p=[.6, .3, .1]), rng.uniform(.25, .75))
    o["fire"] = L, .32
    up, back = (0, 4, 7, 12), (12, 7, 4, 0); L = np.zeros((int(35 * SR), 2))                 # the coin: up, back, then both together. It is one tune
    def voice(seq, a, k, pan, f=felt): [put(L, f(N(q + k), 3.6, .7), a + i * .8, .32, pan) for i, q in enumerate(seq)]
    voice(up, 0, 0, .35); voice(back, 4, 0, .65); voice(up, 8, 3, .35); voice(back, 12, 3, .65)
    for a, k in ((16, 0), (20, -2), (24, 3), (28, 0)): voice(up, a, k, .3); voice(back, a, k, .7); voice(up, a, k + 12, .4, bell); put(L, felt(N(k - 12), 4, .7), a, .4)
    o["coin"] = room(L, .4, 2.4), .45
    L = np.zeros((int(20 * SR), 2))                                                           # he can not see: the tune again, with the last note missing every time
    for a, k in ((0, 0), (5, -4), (10, -7), (15, -5)): voice(up[:3], a, k, .5); put(L, felt(N(k - 12), 4.5, .8), a + .02, .35)
    o["blind"] = room(L, .5, 3.2), .42
    L = np.zeros((int(4 * SR), 2)); z = T(3.4); put(L, sum(np.sin(2 * np.pi * N(k) * z) * np.exp(-z * 1.2) for k in (-12, -11, 6)) * np.minimum(1, z / .4), 0, .25); z = T(.5); put(L, band(len(z), 1500, 6000) * np.exp(-((z - .2) / .09) ** 2), 0, .12, .7)
    o["ink"] = room(L, .5, 2.6), .5                                                           # wet ink on a thumb
    return o


def s02e16():
    """The Spread: a red lamp that hums, one note that doubles until it is a storm, and the same doubling again as something warm."""
    o = {k: "s02e15" for k in ("note", "stone", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "high", "truck", "door", "ink", "river")}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(16)
    o.update(knock="s01e01-sharp", street="s01e01-sharp")
    d = 12.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                   # the red lamp: a low electric hum with two notes that rub, loops
    for c in (0, 1): L[:, c] = sum(np.sin(2 * np.pi * f * t + c) * g for f, g in ((55, .5), (110, .35), (110.5, .3), (165, .12), (220.25, .08))) * (1 + .25 * np.sin(2 * np.pi * 3 / d * t + c)) + .03 * band(m, 3000, 7000) * (np.sin(2 * np.pi * 100 * t) > .6)
    o["hum"] = L, .34
    d = 32.0; L = np.zeros((int((d + 3) * SR), 2)); n = 0                                      # the doubling: every four seconds twice as many notes, over the same four
    for q in range(8):
        for i in range(2 ** q):
            a = q * 4 + i * 4 / 2 ** q; k = (0, 3, 7, 12)[i % 4] + (0, 0, 5, 3)[q % 4] - 12 * (q < 2); g = .34 / 2 ** (q * .36); z = T(min(2.4, 6 / 2 ** q + .12))
            put(L, felt(N(k), min(3, 5 / 2 ** q + .3), .7) if q < 4 else sum(np.sin(2 * np.pi * N(k) * h * z) / h for h in (1, 2, 3)) * np.exp(-z * (6 + 2 * q)), a, g, .5 + .4 * np.sin(n * 2.1)); n += 1
    o["double"] = room(L, .3, 1.8), .5
    d = 24.0; L = np.zeros((int((d + 3) * SR), 2)); tune = (0, 4, 7, 12)                        # the lamps: the four notes, first one voice, then two, then four
    for r, a in enumerate((0, 6, 12, 18)):
        for w in range(min(4, 2 ** r)):
            for i, q in enumerate(tune): put(L, (felt if w % 2 == 0 else bell)(N(q + (0, 5, 7, 0)[r] + (0, 7, 12, -12)[w]), 3.4, .7), a + i * .75 + w * .375, .3 / (1 + .35 * w), .5 + .12 * (w - 1.5))
        z = T(6); put(L, sum(np.sin(2 * np.pi * N(k + (0, 5, 7, 0)[r] - 12) * z) for k in (0, 7, 12)) * np.sin(np.pi * z / 6) ** 2, a, .06)
    o["lamps"] = room(L, .45, 2.6), .46
    d = 10.0; m = int(d * SR); L = np.zeros((m, 2))                                            # many bare feet on stony ground, loops
    for i in range(150): z = T(.09); put(L, band(len(z), 200, 2200) * np.exp(-z * 45), rng.uniform(0, d - .12), rng.uniform(.1, .4), rng.uniform(.1, .9))
    o["feet"] = L, .26
    return o


def s02e17():
    """The Gears: iron that grinds, a gate that opens and shuts, a tooth that cracks a stone, and a farewell on the four notes that ends in silence."""
    o = {k: "s02e16" for k in ("note", "stone", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "high", "door", "ink", "feet", "hum")}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(17)
    iron = lambda f, d, g=1: sum(np.sin(2 * np.pi * f * r * T(d) + i) * np.exp(-T(d) * (1.4 + 1.1 * i)) / (1 + .6 * i) for i, r in enumerate((1, 1.48, 2.09, 2.83, 3.91, 5.3))) * g
    d = 8.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                     # iron turning on iron: a low groan and a rough scrape, loops
    for c in (0, 1): L[:, c] = sum(np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * k / d * t + c)) * g for f, k, g in ((48, 2, .5), (72, 3, .35), (121, 5, .16), (187.5, 4, .08))) + band(m, 150, 900) * (.1 + .16 * np.maximum(0, np.sin(2 * np.pi * 12 / d * t)) ** 3)
    o["grind"] = L, .4
    d = 6.5; L = np.zeros((int(d * SR), 2)); z = T(5.2); w = np.minimum(1, z / .5) * np.minimum(1, (5.2 - z) / .6)     # the gate: it lets go, rolls, and stops
    put(L, iron(62, 3.5), 0, .8); put(L, band(len(z), 40, 420) * w, .25, .5, .35); put(L, band(len(z), 60, 700) * w * (.6 + .4 * np.sin(2 * np.pi * 7 * z)), .25, .3, .65); put(L, iron(41, 1.4), 5.0, .9)
    o["gate"] = room(L, .3, 2.0), .8
    L = np.zeros((int(5.5 * SR), 2)); put(L, iron(38, 5), 0, 1); put(L, iron(57, 4), .01, .6, .4); z = T(.5); put(L, band(len(z), 30, 260) * np.exp(-z * 9), 0, 1.2)     # it shuts: one blow that rings for a long time
    o["shut"] = room(L, .5, 3.2), .92
    L = np.zeros((int(1.6 * SR), 2))                                                          # a stone breaks between two teeth
    for i in range(16): z = T(.12); put(L, band(len(z), 500, 6500) * np.exp(-z * 50), .0 if i < 3 else .02 + rng.exponential(.16), .9 if i < 3 else rng.uniform(.1, .5), rng.uniform(.3, .7))
    z = T(.4); put(L, band(len(z), 60, 400) * np.exp(-z * 16), 0, .9); o["crack"] = room(L, .15, .8), .7
    d = 40.0; L = np.zeros((int((d + 3) * SR), 2)); base = (0, -4, -7, -5, -9, -4, -2, 0); tune = (0, 7, 12, 4)          # the farewell: the four notes in another order, and each time around one of them is missing longer
    for r in range(8):
        a = r * 5; z = T(6); put(L, sum(np.sin(2 * np.pi * N(k + base[r] - 12) * z) for k in (0, 7, 16)) * np.sin(np.pi * z / 6) ** 2, a, .05 + .008 * r)
        for i, q in enumerate(tune):
            if r > 5 and i == 3 or r == 7 and i == 2: continue
            put(L, felt(N(q + base[r]), 4.2, .7), a + i * .9 + .1 * (i == 3), .28 + .02 * r, .42 + .05 * i)
        if 2 <= r <= 6: put(L, felt(N((12, 11, 7, 9, 12)[r - 2] + 12), 4, .5), a + 2.3, .14, .6)
    o["farewell"] = room(L, .45, 2.8), .5
    return o


def s02e18():
    """The Rocket: an engine that lights and roars, wind, a fall, one blue spark, a million small hums that wake one after the other, and the four notes, whole again."""
    o = {k: "s02e17" for k in ("note", "stone", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "high", "door", "ink", "feet", "hum", "grind", "gate", "shut")} | {"roll": "s02e09"}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(18)
    d = 6.0; z = T(d); L = np.zeros((len(z), 2)); rise = np.minimum(1, z / .06) * np.exp(-z * .55)              # it coughs twice, then it catches
    for a, g in ((0, .5), (.42, .7)): q = T(.3); put(L, band(len(q), 50, 1400) * np.exp(-q * 18), a, g)
    q = T(5.0); put(L, band(len(q), 28, 300) * np.minimum(1, q / .05) * np.exp(-q * .5), .95, 1.1); put(L, band(len(q), 300, 5200) * np.minimum(1, q / .12) * np.exp(-q * 1.1), .95, .35, .4); put(L, np.sin(2 * np.pi * (34 + 22 * np.exp(-q * 5)) * q) * np.exp(-q * 1.2), .95, 1.3)
    o["ignite"] = room(L, .3, 2.4), .95
    d = 8.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # the roar, loops: low body, crackle on top
    for c in (0, 1):
        slow = 1 + .22 * np.sin(2 * np.pi * 5 / d * t + c) + .12 * np.sin(2 * np.pi * 13 / d * t + 2 * c); crack = band(m, 700, 6000) * np.clip(band(m, 8, 40), 0, 3) ** 2
        L[:, c] = band(m, 30, 220) * slow * .9 + band(m, 200, 1500) * .22 + crack * .10 + .35 * np.sin(2 * np.pi * 41 * t + .8 * np.sin(2 * np.pi * 3 / d * t))
    o["burn"] = L, .7
    L = np.zeros((m, 2))                                                                                       # wind at a speed nobody should have, loops
    for c in (0, 1): L[:, c] = band(m, 250, 1100) * (.6 + .4 * np.sin(2 * np.pi * 3 / d * t + c)) + band(m, 1500, 5000) * .22 * (.6 + .4 * np.sin(2 * np.pi * 7 / d * t + 2 * c))
    o["wind"] = L, .4
    d = 6.0; z = T(4.4); L = np.zeros((int(d * SR), 2)); f = 900 * np.exp(-z * .42)                            # the engine is out: a long falling whistle, a blow, and snow that settles
    put(L, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, z / .8) * np.minimum(1, (4.4 - z) / .05), 0, .16); put(L, band(len(z), 200, 1800) * (z / 4.4) ** 1.6, 0, .4)
    q = T(1.4); put(L, band(len(q), 25, 240) * np.exp(-q * 5), 4.4, 1.6); put(L, band(len(q), 900, 6000) * np.exp(-q * 4) * np.minimum(1, q / .1), 4.5, .16)
    o["fall"] = room(L, .2, 1.4), .92
    L = np.zeros((int(2.4 * SR), 2)); q = T(.05)                                                               # one small blue spark
    for a, g in ((0, 1), (.03, .5), (.075, .3)): put(L, band(len(q), 1800, 11000) * np.exp(-q * 150), a, g)
    put(L, bell(1760, 1.6, .5), .02, .12); put(L, bell(2637, 1.4, .3), .05, .05, .65); o["spark"] = room(L, .3, 1.6), .6
    d = 14.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); base = np.array((49, 98, 147, 196, 98.4, 146.6, 294))   # a million small hums, one after the other, near ones first, then the whole dark plain
    for i in range(170):
        a = 11.0 * (1 - (1 - i / 170) ** .5); z = t[:m - int(a * SR)]; fr = base[i % 7] * rng.uniform(.994, 1.006); put(L, np.sin(2 * np.pi * fr * z + rng.random() * 6) * np.minimum(1, z / .25) + .5 * np.sin(4 * np.pi * fr * z) * np.minimum(1, z / .25), a, .05 + .06 * np.exp(-i / 12), rng.uniform(.05, .95))
        if i < 60 or i % 3 == 0: q = T(.03); put(L, band(len(q), 1500, 7000) * np.exp(-q * 220), a, .25 * np.exp(-i / 40) + .03, rng.uniform(.1, .9))
    L *= np.minimum(1, (d - t) / 1.2)[:, None]; o["everyone"] = room(L, .3, 2.2), .8
    d = 44.0; L = np.zeros((int((d + 4) * SR), 2)); base = (0, -4, -7, -5, 0, 3, -2, 5, 0, 0, 0); tune = (0, 7, 12, 4)        # the flight: quiet pulse, then the four notes, each time around fuller and higher
    for r in range(11):
        a = r * 4; k0 = base[r]; g = .35 + .65 * min(1, r / 8); z = T(4.8); swell = np.sin(np.pi * np.minimum(1, z / 4.8)) ** .7
        put(L, sum(np.sin(2 * np.pi * N(k0 + k - 12) * (1 + e) * z) * w for k, w in ((0, 1), (7, .6), (12, .5), (16, .35)) for e in (-.0015, .0015)) * swell, a, .06 * g)
        for i in range(16 if r > 1 else 8): put(L, pluck(N(k0 + (0, 7, 12, 7)[i % 4]), .7, .7), a + i * (.25 if r > 1 else .5), .07 * g * (1.3 if i % 4 == 0 else .8), .3 + .4 * (i % 2))
        if r > 0:
            for i, k in enumerate(tune): put(L, felt(N(k + k0), 4.0, .9), a + i * 1.0, .24 * g + .05, .42 + .05 * i)
        if r > 4:
            for i, k in enumerate(tune): put(L, felt(N(k + k0 + 12), 3.4, .8), a + i * 1.0 + .5, .13 * g, .62)
        if r > 2:
            for i in range(4): q = T(.4); put(L, np.sin(2 * np.pi * (46 + 60 * np.exp(-q * 30)) * q) * np.exp(-q * 9), a + i, .24 * g)
    o["flight"] = room(L, .4, 2.6), .7
    return o


def s03e19():
    """The Spark: a plain that hums, wool that crackles, one small theme for being alone, a storm that charges itself, the bolt, and a bird."""
    o = {k: "s02e18" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "door", "hum", "wind", "spark", "everyone", "stone")} | {"fire": "s02e15"}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(19)
    d = 8.0; m = int(d * SR); L = np.zeros((m, 2))                                                             # wool and static, loops: many dry little ticks in bursts
    for a in rng.uniform(0, d - .1, 150): q = T(.02); put(L, band(len(q), 2500, 12000) * np.exp(-q * 400), a if rng.random() < .3 else (a // 1.6) * 1.6 + .5 * rng.random(), .5 * rng.random() ** 2 + .05, rng.uniform(.25, .75))
    o["crackle"] = L, .3
    d = 32.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                     # alone in the snow, loops: a low open fifth and the four notes with long holes, the last one missing
    for c in (0, 1): L[:, c] = .10 * np.sin(2 * np.pi * 55 * t + c) + .06 * np.sin(2 * np.pi * 82.5 * t) * (.6 + .4 * np.sin(2 * np.pi * 2 / d * t + c)) + .03 * np.sin(2 * np.pi * 220 * t) * np.sin(np.pi * 4 / d * t) ** 2 + .012 * band(m, 300, 900) * (.6 + .4 * np.sin(2 * np.pi * 3 / d * t + c))
    for a, k, g in ((1, 0, .5), (3.5, 7, .45), (7, 12, .5), (15, 0, .4), (17.5, 7, .4), (21, 12, .42), (24.2, 10, .3)): put(L, felt(N(k), 6.0, .7), a, g * .5, .5 + .06 * (k / 12 - .5)); put(L, felt(N(k - 12), 6.0, .5), a, g * .2, .4)
    o["alone"] = room(L, .45, 2.8), .55
    d = 14.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); up = (t / d) ** 1.5                # the air loads itself: a buzz that climbs, ticks that come closer together
    ph = 2 * np.pi * np.cumsum(98 + 140 * up) / SR; buzz = sum(np.sin(ph * k) / k for k in (1, 2, 3, 5, 8)) * up
    for c in (0, 1): L[:, c] = .5 * buzz * (1 + .3 * np.sin(2 * np.pi * (5 + c) * t)) + .22 * band(m, 400, 1600) * (.3 + .7 * up)
    a = .5
    while a < d - .05: q = T(.02); put(L, band(len(q), 2500, 12000) * np.exp(-q * 350), a, .3 + 1.2 * a / d, rng.uniform(.1, .9)); a += rng.uniform(.4, 1.0) * (1 - .93 * a / d)
    o["charge"] = L * np.minimum(1, (d - t) / .03)[:, None], .7
    d = 9.0; L = np.zeros((int(d * SR), 2)); q = T(.6); put(L, band(len(q), 600, 14000) * np.exp(-q * 14), .0, 2.2); put(L, band(len(q), 60, 900) * np.exp(-q * 9), .01, 2.4)     # the bolt: a tear, a blow, and a sky that rolls away
    for a, g in ((.05, 1.5), (.7, .9), (1.3, 1.1), (2.4, .7), (3.6, .5), (4.9, .35)): q = T(3.2); put(L, band(len(q), 24, 190) * np.minimum(1, q / .12) * np.exp(-q * 1.5), a, g * 1.3, rng.uniform(.3, .7))
    o["bolt"] = room(L, .4, 3.0), .97
    L = np.zeros((int(7 * SR), 2))                                                                             # one small bird on a cold wire
    for a, k in ((.2, 1), (.42, 1), (.8, 0), (2.6, 1), (2.8, 1), (3.0, 1), (3.4, 0), (5.2, 1), (5.45, 0)): put(L, bird(k), a, .5, .62)
    o["bird"] = room(L, .3, 1.6), .28
    return o


def s03e20():
    """The Height You Cannot See: a branch that bursts, a theme that climbs a mountain and steps down again, and a tape in one man's ear."""
    o = {k: "s03e19" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "hum", "wind", "spark", "fire", "alone", "bird", "crackle")} | {"river": "s02e14"}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(20)
    d = 5.0; L = np.zeros((int(d * SR), 2)); q = T(.5); put(L, band(len(q), 500, 13000) * np.exp(-q * 16), 0, 2.0); put(L, band(len(q), 50, 700) * np.exp(-q * 10), 0, 2.2); q = T(1.1); put(L, (np.sign(np.sin(2 * np.pi * 100 * q)) * .5 + band(len(q), 1500, 9000)) * np.exp(-q * 4), .02, .9)
    for a in rng.uniform(.2, 3.6, 70): q = T(.03); put(L, band(len(q), 1500, 9000) * np.exp(-q * 250), a, rng.random() * (1 - a / 4.4), rng.uniform(.2, .8))
    o["burst"] = room(L, .3, 1.8), .92                                                                           # one second of too much
    d = 24.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # height, loops: up a mountain in steps, a held breath at the top, then the water finds its way down
    for c in (0, 1): L[:, c] = .09 * np.sin(2 * np.pi * 110 * t + c) * (.7 + .3 * np.sin(2 * np.pi * 2 / d * t)) + .05 * np.sin(2 * np.pi * 165 * t) + .01 * band(m, 400, 1400)
    for i, k in enumerate((0, 2, 4, 7, 9, 12)): put(L, felt(N(k), 4.0, .7), 1.0 + i * 1.0, .32 + .03 * i, .35 + .05 * i)
    for i, k in enumerate((16, 14, 12, 9, 7, 4, 2, 0)): put(L, felt(N(k), 4.0, .7), 10.0 + i * .5, .42 - .02 * i, .65 - .04 * i)
    for a, k in ((16.0, -12), (18.0, -5), (20.0, 0)): put(L, felt(N(k), 5.0, .5), a, .3, .5)
    o["height"] = room(L, .4, 2.6), .5
    d = 10.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2)); h = band(m, 700, 3200) * (.35 + .25 * np.sin(2 * np.pi * 4 / d * t)) + .10 * np.sin(2 * np.pi * 1000 * t) * (np.sin(2 * np.pi * 2 / d * t) > .8)
    for c in (0, 1): L[:, c] = h
    for a in rng.uniform(0, d - .1, 60): q = T(.02); put(L, band(len(q), 1200, 6000) * np.exp(-q * 300), a, .8 * rng.random())
    o["tape"] = L, .2                                                                                            # an old recording that waits: hiss, clicks, a thin far tone, loops
    return o


def s03e21():
    """The Slow River: a storm with a body, a theme that calls three times and waits, and a wooden spool that turns by itself."""
    o = {k: "s03e20" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "hum", "wind", "alone", "height")}; N = lambda k: 220 * 2 ** (k / 12); rng = np.random.default_rng(21)
    d = 16.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # the storm, loops: a deep body, a howl that rises and falls, snow against wood
    for c in (0, 1): g = .55 + .3 * np.sin(2 * np.pi * 2 / d * t + c) + .15 * np.sin(2 * np.pi * 5 / d * t + 2 * c); L[:, c] = 1.1 * band(m, 30, 160) * g + .5 * band(m, 300, 900) * g ** 2 + .16 * band(m, 2500, 9000) * g + .05 * np.sin(2 * np.pi * 330 * t + 22 * np.sin(2 * np.pi * 2 / d * t + c)) * g ** 3
    o["storm"] = L, .5
    d = 24.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # calling, loops: three notes, a hole where an answer should be, three notes again
    for c in (0, 1): L[:, c] = .07 * np.sin(2 * np.pi * 110 * t + c) * (.7 + .3 * np.sin(2 * np.pi * 3 / d * t)) + .04 * np.sin(2 * np.pi * 164.8 * t)
    for a, ks in ((1.0, (7, 7, 12)), (9.0, (7, 7, 11)), (17.0, (7, 7, 14))):
        for i, k in enumerate(ks): put(L, felt(N(k), 4.5, .7), a + .7 * i, .42, .5 + .05 * i); put(L, felt(N(k - 12), 4.5, .5), a + .7 * i, .16, .45)
    o["calling"] = room(L, .5, 3.2), .5
    d = 7.0; L = np.zeros((int(d * SR), 2)); a = .1; gap = .5                                                    # the spool: dry wooden knocks that come closer together, and a thin wire that sings
    while a < d - .2: q = T(.12); put(L, (np.sin(2 * np.pi * rng.uniform(170, 210) * q) + .6 * band(len(q), 600, 2600)) * np.exp(-q * 55), a, .9, rng.uniform(.4, .6)); a += gap * rng.uniform(.9, 1.1); gap = max(.085, gap * .91)
    q = T(d - .5); put(L, (np.sin(2 * np.pi * (620 + 60 * q) * q) + .5 * band(len(q), 900, 1500)) * np.minimum(1, q / 3) * np.minimum(1, (d - .5 - q) / .4), .4, .16)
    o["reel"] = room(L, .25, 1.4), .6
    return o


def s03e22():
    """The Heat: the storm from outside, a building that breathes, a theme too warm to trust, and a small wooden music box at the end."""
    o = {k: "s03e21" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "hum", "wind", "alone", "height", "storm")} | {"door": "s03e19"}; N = lambda k: 220 * 2 ** (k / 12)
    d = 16.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # the building, loops: a thousand fans far away, and a slow breath, four to a loop
    for c in (0, 1): g = .6 + .4 * np.sin(2 * np.pi * 4 / d * t - 1.2); L[:, c] = .22 * np.sin(2 * np.pi * 55 * t + c) + .10 * np.sin(2 * np.pi * 110 * t) * g + .05 * np.sin(2 * np.pi * 220 * t + c) * g + .5 * band(m, 120, 420) * g + .10 * band(m, 700, 1800)
    o["breath"] = L, .42
    d = 32.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # warm, loops: the lullaby's notes in wide soft chords, one note always a little wrong
    for a, ks in ((0, (-12, -5, 0, 4)), (8, (-15, -8, -3, 0)), (16, (-10, -3, 2, 5)), (24, (-17, -5, -1, 2))):
        for i, k in enumerate(ks): q = T(9.5); put(L, (np.sin(2 * np.pi * N(k) * q) + .3 * np.sin(2 * np.pi * N(k) * 2.003 * q)) * np.minimum(1, q / 2.4) * np.minimum(1, (9.5 - q) / 2.6), a % d, .16, .3 + .13 * i)
    for a, k in ((2, 12), (4, 16), (6, 19), (10, 12), (12, 16), (18, 14), (20, 17), (22, 21), (26, 14), (28, 11)): put(L, felt(N(k), 5.0, .6), a, .3, .5)
    o["warm"] = room(L, .5, 3.0), .5
    d = 12.0; L = np.zeros((int(d * SR), 2))                                                                     # the blanket: four notes from home on a toy that runs down
    a = .2
    for i, k in enumerate((12, 16, 19, 24, 12, 16, 19, 23)): q = T(2.4); f = N(k) * 2 * (1 - .012 * i); put(L, (np.sin(2 * np.pi * f * q) + .35 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 6)) * np.exp(-q * 2.6), a, .7, .45 + .02 * i); a += .5 * 1.14 ** i
    o["home"] = room(L, .4, 2.4), .5
    return o


def s03e23():
    """The Hidden Twin: a cold corridor, a confession over almost nothing, a tune that is followed by its own twin, a motor that wakes, and a thousand feet."""
    o = {k: "s03e22" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "rustle", "hum", "breath", "alone", "door", "warm")}; N = lambda k: 220 * 2 ** (k / 12)
    d = 16.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # steel, loops: a mains hum behind metal, and a drop now and then
    for c in (0, 1): L[:, c] = .16 * np.sin(2 * np.pi * 50 * t) + .12 * np.sin(2 * np.pi * 100 * t + c) + .04 * np.sin(2 * np.pi * 300 * t) * (.6 + .4 * np.sin(2 * np.pi * 2 / d * t + c)) + .22 * band(m, 90, 300)
    for a, p_ in ((3.1, .3), (9.4, .7), (13.2, .45)): q = T(.5); put(L, np.sin(2 * np.pi * (1300 - 500 * q) * q) * np.exp(-q * 16), a, .3, p_)
    o["steel"] = room(L, .45, 3.0), .34
    d = 24.0; m = int(d * SR); L = np.zeros((m, 2))                                                            # truth, loops: single low notes with long air between them, and one that does not fit
    for a, k, g in ((0, -12, .8), (4, -5, .5), (7, -4, .55), (12, -14, .8), (16, -7, .5), (19, 0, .45)): put(L, felt(N(k), 6.0, .45), a, g, .5 - .1 * (k > -6))
    for a, k in ((0, -24), (12, -26)): q = T(11.5); put(L, np.sin(2 * np.pi * N(k) * q) * np.minimum(1, q / 3) * np.minimum(1, (11.5 - q) / 3), a, .22, .5)
    o["truth"] = room(L, .5, 3.4), .5
    d = 19.2; m = int(d * SR); L = np.zeros((m, 2)); b = .6                                                    # twin, loops: a tune on the left, and the same tune two beats later on the right, a third above
    tune = ((0, 0), (1, 4), (2, 7), (3.5, 5), (4, 4), (6, 2), (8, 0), (9, 4), (10, 9), (11.5, 7), (12, 5), (14, 4), (16, 7), (17, 5), (18, 4), (19.5, 2), (20, 0), (22, -1), (24, 0), (26, 4), (28, 2), (30, 0))
    for a, k in tune: put(L, felt(N(k), 2.6, .8), a * b % d, .6, .22); put(L, felt(N(k + 12), 2.4, .7), (a + 2) * b % d, .34, .8)
    for i, k in enumerate((-12, -15, -17, -13)): q = T(4.6); put(L, (np.sin(2 * np.pi * N(k) * q) + .3 * np.sin(4 * np.pi * N(k) * q)) * np.minimum(1, q / .4) * np.minimum(1, (4.6 - q) / .8), i * 4.8, .2, .5)
    o["twin"] = room(L, .35, 2.2), .55
    d = 5.0; m = int(d * SR); t = np.arange(m) / SR; f = 18 + 60 * (1 - np.exp(-t * .9)); ph = 2 * np.pi * np.cumsum(f) / SR; L = np.zeros((m, 2))         # motor: a big door wakes and climbs
    for c in (0, 1): L[:, c] = (.5 * np.sin(ph) + .3 * np.sin(2 * ph + c) + .18 * np.sin(5 * ph) + .35 * band(m, 200, 900) * (.5 + .5 * np.sin(ph))) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .5)
    q = T(1.4); put(L, np.sin(2 * np.pi * 46 * q) * np.exp(-q * 4) + .5 * np.random.default_rng(3).standard_normal(len(q)) * np.exp(-q * 26), 3.55, .9, .5); o["motor"] = room(L, .3, 2.2), .6
    d = 12.0; m = int(d * SR); L = np.zeros((m, 2)); g = np.random.default_rng(23)                              # feet, loops: many people who no longer walk, but shuffle, all in one slow beat
    for beat in range(12):
        for _ in range(46): q = T(.16); s_ = g.standard_normal(len(q)); s_ = np.convolve(s_, np.ones(24) / 24, "same") * np.sin(np.pi * q / .16) ** 2; put(L, s_, (beat + g.normal(0, .075) + (.5 if g.random() < .18 else 0)) % (d - .2), .22 + .5 * g.random(), g.random())
        q = T(.5); put(L, np.sin(2 * np.pi * 41 * q) * np.exp(-q * 9), beat, .55, .5)
    for a in (2.6, 8.7): q = T(2.6); put(L, (np.sin(2 * np.pi * (92 + 5 * np.sin(2 * np.pi * 1.1 * q)) * q) + .4 * np.sin(2 * np.pi * 187 * q)) * np.sin(np.pi * q / 2.6) ** 2, a, .22, .35)
    o["feet"] = room(L, .5, 3.6), .6
    return o


def s03e24():
    """The Hand That Makes Light: the great wheel sings one low note, the music lives on that note, and when the wheel stops the music falls with it."""
    o = {k: "s03e23" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "hum", "alone", "feet", "truth", "steel")}; N = lambda k: 220 * 2 ** (k / 12); g = np.random.default_rng(24)
    def groan(t, ph, c): return .5 * np.sin(ph) + .28 * np.sin(2 * ph + c) + .12 * np.sin(3 * ph + 2 * c) + .06 * np.sin(6 * ph)
    d = 12.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                     # the great wheel, loops: its note, and old wood that complains once a round
    for c in (0, 1): L[:, c] = groan(t, 2 * np.pi * 55 * t, c) * (.8 + .2 * np.sin(2 * np.pi * t / 3)) + .25 * band(m, 60, 240)
    for a, f in ((2.2, 310), (5.3, 270), (8.1, 340), (11.0, 250)): q = T(.8); put(L, np.sign(np.sin(2 * np.pi * (f + 40 * np.sin(2 * np.pi * 3 * q)) * q)) * np.sin(np.pi * q / .8) ** 2 * (.5 + .5 * np.sin(2 * np.pi * 31 * q)), a % (d - .9), .05, .3 + .4 * g.random())
    o["wheelhum"] = room(L, .4, 3.0), .42
    d = 24.0; L = np.zeros((int(d * SR), 2))                                                                   # walk, loops: four notes over the wheel's note, one step each second, like people who do not stop
    for i in range(24): q = T(.7); put(L, np.sin(2 * np.pi * (62 - 24 * q) * q) * np.exp(-q * 8), i, .5, .5); put(L, band(len(T(.12)), 300, 1400) * np.exp(-T(.12) * 40), i + .5, .16, .35 + .3 * (i % 2))
    for a, k in ((0, 0), (2, 3), (4, 7), (6, 12), (8, 10), (10, 7), (12, 0), (14, 3), (16, 8), (18, 12), (20, 14), (22, 11)): put(L, felt(N(k), 3.4, .8), a, .55, .35 + .05 * (a % 7)); put(L, felt(N(k - 12), 3.4, .6), a + .02, .3, .6)
    o["walk"] = room(L, .4, 2.6), .5
    d = 6.5; m = int(d * SR); t = np.arange(m) / SR; f = 55 * np.maximum(.04, 1 - t / 5.6) ** 1.3; ph = 2 * np.pi * np.cumsum(f) / SR; L = np.zeros((m, 2))   # the stop: the note sinks until it is only wood, then one knock, then nothing
    for c in (0, 1): L[:, c] = (groan(t, ph, c) + .2 * band(m, 60, 260)) * np.minimum(1, np.maximum(0, 5.7 - t) / 1.2) * np.minimum(1, t / .05)
    for a in (1.1, 2.3, 3.7, 5.1): q = T(.7); put(L, np.sign(np.sin(2 * np.pi * (240 - 25 * a) * q)) * np.sin(np.pi * q / .7) ** 2 * (.5 + .5 * np.sin(2 * np.pi * (26 - 4 * a) * q)), a, .07, .5)
    q = T(1.2); put(L, np.sin(2 * np.pi * 48 * q) * np.exp(-q * 6), 5.25, .9, .5); o["stop"] = room(L, .4, 3.2), .62
    d = 9.0; m = int(d * SR); t = np.arange(m) / SR; f = 6 + 49 * np.clip(t / 7.5, 0, 1) ** 1.6; ph = 2 * np.pi * np.cumsum(f) / SR; L = np.zeros((m, 2))   # again: bare feet, wood, and the note climbs back
    for c in (0, 1): L[:, c] = (groan(t, ph, c) + .2 * band(m, 60, 240)) * np.minimum(1, t / 2.5) * np.minimum(1, (d - t) / .8)
    for i in range(9): q = T(.5); put(L, np.sin(2 * np.pi * (60 - 20 * q) * q) * np.exp(-q * 9) + .3 * g.standard_normal(len(q)) * np.exp(-q * 30), .3 + i * (1.25 - .045 * i) * .8, .6, .5)
    o["again"] = room(L, .4, 3.0), .55
    d = 14.0; m = int(d * SR); L = np.zeros((m, 2))                                                            # dark, loops: a street without a hum. Air, one dog far away, and a high thin note
    for c in (0, 1): L[:, c] = .3 * band(m, 150, 500) + .035 * np.sin(2 * np.pi * 880 * np.arange(m) / SR) * (.5 + .5 * np.sin(2 * np.pi * 2 * np.arange(m) / m + c))
    for a in (4.0, 4.5, 9.8): q = T(.22); put(L, np.sin(2 * np.pi * (420 - 500 * q) * q + 3 * np.sin(2 * np.pi * 210 * q)) * np.sin(np.pi * q / .22) ** 2, a, .07, .8)
    o["dark"] = room(L, .5, 3.4), .3
    return o


def s03e25():
    """Through the Air: a knock and its answer a moment later, a theme whose echo comes from far away, noise with voices in it, and a small tune that counts to three."""
    o = {k: "s03e24" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "hum", "alone", "feet", "wheelhum", "truth")}; N = lambda k: 220 * 2 ** (k / 12); g = np.random.default_rng(25)
    d = 24.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                     # waves, loops: a note at the left, and the same note a moment later, softer, far at the right
    for a, k in ((0, 0), (3, 7), (6, 5), (9, 12), (12, 4), (15, 7), (18, 2), (21, 11)):
        put(L, felt(N(k), 4.0, .8), a, .6, .15); put(L, felt(N(k), 4.0, .6), (a + 1.1) % d, .3, .88); put(L, felt(N(k + 12), 3.0, .5), (a + 1.6) % d, .14, .95)
    for i, k in enumerate((-12, -15, -8, -13)): q = T(5.9); put(L, (np.sin(2 * np.pi * N(k) * q) + .4 * np.sin(2 * np.pi * N(k + 7) * q)) * np.sin(np.pi * q / 5.9) ** 1.2, i * 6, .2, .5)
    o["waves"] = room(L, .45, 3.4), .52
    d = 9.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # static, loops: noise that breathes, a whistle that wanders through it, thin beeps of machines
    for c in (0, 1): L[:, c] = .5 * band(m, 700, 3200) * (.75 + .25 * np.sin(2 * np.pi * 3 * t / d + c)) + .22 * band(m, 200, 900)
    f = 900 + 420 * np.sin(2 * np.pi * 2 * t / d); L += (.10 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sin(2 * np.pi * 5 * t / d)))[:, None]
    for i in range(34):
        q = T(.06); put(L, np.sin(2 * np.pi * (1500 if i % 3 else 1880) * q) * np.sin(np.pi * q / .06), .2 + i * .25 + .02 * g.random(), .12, .7)
    o["static"] = L, .4
    d = 1.5; L = np.zeros((int(d * SR), 2))                                                                    # snap: a small spark, and the room answers
    q = T(.09); put(L, g.standard_normal(len(q)) * np.exp(-q * 70), 0, .9, .3); put(L, np.sin(2 * np.pi * (3000 - 16000 * q) * q) * np.exp(-q * 60), 0, .5, .3); q = T(.5); put(L, np.sin(2 * np.pi * 1760 * q) * np.exp(-q * 12), .34, .22, .85)
    o["snap"] = room(L, .3, 1.6), .6
    d = 24.0; L = np.zeros((int(d * SR), 2))                                                                   # found, loops: the three knocks become a warm song; everybody is alive
    for bar, ch in enumerate(((0, 4, 7, 12), (-3, 0, 4, 9), (5, 9, 12, 17), (7, 11, 14, 17))):
        for rep in (0, 1):
            a = bar * 6 + rep * 3
            for j in range(3): put(L, felt(N(ch[j + rep] if j + rep < 4 else ch[3]), 3.2, .9), a + j * .5, .5, .3 + .2 * j)
            put(L, felt(N(ch[3] + (2 if rep else 0)), 3.6, .8), a + 1.5, .42, .7)
        for k in ch[:3]: q = T(6.0); put(L, (np.sin(2 * np.pi * N(k - 12) * q) + .25 * np.sin(4 * np.pi * N(k - 12) * q)) * np.sin(np.pi * q / 6) ** .8, bar * 6, .13, .5)
    o["found"] = room(L, .4, 3.0), .54
    d = 12.0; L = np.zeros((int(d * SR), 2))                                                                   # counts, loops: one, two, three on one small high piano, then a hole where an answer should be
    for a in (0, 6): put(L, felt(N(12), 2.2, .6), a, .6, .6); put(L, felt(N(16), 2.2, .6), a + .9, .6, .6); put(L, felt(N(19), 3.4, .6), a + 1.8, .6, .6)
    put(L, felt(N(23), 4.0, .4), 9.9, .3, .6); q = T(12.0); put(L, np.sin(2 * np.pi * N(-12) * q) * np.sin(np.pi * q / 12) ** 2, 0, .1, .5)
    o["counts"] = room(L, .6, 4.0), .42
    return o


def s03e26():
    """The Switch With No Hands: small clicks that open big things, a memory of a factory, and the first tune of the story, played by somebody who has learned it by heart and does not understand it."""
    o = {k: "s03e25" for k in ("note", "step", "hit", "dread", "three", "tick", "lullaby", "big", "thump", "hum", "alone", "truth", "counts")}; N = lambda k: 220 * 2 ** (k / 12); g = np.random.default_rng(26)
    d = 12.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                     # mouth, loops: a river of current as thick as a house goes into a wall
    for c in (0, 1): L[:, c] = (.4 * np.sin(2 * np.pi * 50 * t) + .3 * np.sin(2 * np.pi * 100 * t + c) + .12 * np.sin(2 * np.pi * 150 * t + 2 * c)) * (.75 + .25 * np.sin(2 * np.pi * 3 * t / d + c)) + .3 * band(m, 40, 160)
    o["mouth"] = room(L, .4, 3.0), .42
    d = 16.0; L = np.zeros((int(d * SR), 2)); b = .25                                                          # clicks, loops: a wave of tiny switches, and a tune that climbs out of them
    for i in range(64):
        q = T(.05); put(L, (np.sin(2 * np.pi * (1400 + 500 * (i % 4 == 0)) * q) + .6 * g.standard_normal(len(q))) * np.exp(-q * 110), i * b, .30 if i % 4 == 0 else .16, .15 + .7 * ((i * 5) % 16) / 15)
    for i, k in enumerate((0, 4, 7, 12, 11, 7, 4, 2, 0, 5, 9, 12, 14, 12, 9, 7)): put(L, felt(N(k), 2.4, .8), i * 4 * b, .5, .3 + .4 * (i % 2)); put(L, felt(N(k + 12), 1.6, .5), i * 4 * b + 2 * b, .2, .7)
    for i, k in enumerate((-12, -15, -7, -5)): q = T(3.9); put(L, (np.sin(2 * np.pi * N(k) * q) + .3 * np.sin(4 * np.pi * N(k) * q)) * np.minimum(1, q / .2) * np.minimum(1, (3.9 - q) / .6), i * 4, .2, .5)
    o["clicks"] = room(L, .3, 2.0), .5
    d = 24.0; L = np.zeros((int(d * SR), 2))                                                                   # hooks, loops: a slow tune in a big empty hall
    for a, k in ((0, 0), (2.5, -4), (5, -5), (8, -9), (12, 0), (14.5, 3), (17, -5), (20, -12)): put(L, felt(N(k), 6.0, .6), a, .6, .4); put(L, felt(N(k - 12), 6.0, .4), a + .04, .3, .6)
    for i, k in enumerate((-12, -16, -17, -12)): q = T(6.0); put(L, np.sin(2 * np.pi * N(k) * q) * np.sin(np.pi * q / 6), i * 6, .16, .5)
    o["hooks"] = room(L, .65, 4.6), .46
    d = 4.0; m = int(d * SR); t = np.arange(m) / SR; L = np.zeros((m, 2))                                      # opens: far away a heavy lock, then a door that nobody pushes
    for a, f in ((.1, 90), (.42, 70)): q = T(.4); put(L, np.sin(2 * np.pi * (f - 40 * q) * q) * np.exp(-q * 14) + .4 * g.standard_normal(len(q)) * np.exp(-q * 60), a, .8, .7)
    q = T(2.6); put(L, np.sign(np.sin(2 * np.pi * (150 + 46 * np.sin(2 * np.pi * .4 * q)) * q)) * np.sin(np.pi * q / 2.6) ** 2 * (.4 + .6 * np.sin(2 * np.pi * 19 * q) ** 2), 1.0, .10, .7); o["opens"] = room(L, .5, 3.4), .5
    d = 20.0; m = int(d * SR); L = np.zeros((m, 2))                                                            # home, loops: the family's tune, note for note, exactly on the beat, like a music box. No breath in it
    for i, k in enumerate((12, 16, 19, 16, 17, 14, 12, None, 12, 16, 19, 24, 21, 17, 19, None, 19, 17, 16, None)):
        if k is not None: q = T(1.8); put(L, (np.sin(2 * np.pi * N(k) * q) + .5 * np.sin(2 * np.pi * N(k) * 3.01 * q) * np.exp(-q * 5) + .25 * np.sin(2 * np.pi * N(k) * 5.4 * q) * np.exp(-q * 12)) * np.exp(-q * 2.6), i * 1.0, .4, .5)
    t = np.arange(m) / SR; L += (.10 * np.sin(2 * np.pi * 55 * t) * (.7 + .3 * np.sin(2 * np.pi * t / 10)))[:, None]
    o["home"] = room(L, .3, 1.6), .42
    return o


if __name__ == "__main__":
    eid = sys.argv[1]
    out = Path(__file__).resolve().parent.parent / "episodes" / eid / "sound"; out.mkdir(exist_ok=True)
    for name, v in globals()[eid.replace("-", "_")]().items():
        if isinstance(v, str): shutil.copy(out.parent.parent / v / "sound" / f"{name}.mp3", out / f"{name}.mp3"); print(name, "from", v); continue   # an episode's name: the same sound as there
        L, peak = v
        L = np.tanh(L / np.abs(L).max() * 1.15); L = L / np.abs(L).max() * peak
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "128k", str(out / f"{name}.mp3")],
                       input=(L * 32767).astype("<i2").tobytes(), check=True)
        print(name, f"{len(L) / SR:.1f} s")
