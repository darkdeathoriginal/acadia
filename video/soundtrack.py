"""Synthesises the film's soundtrack: 120 bpm, every hit on a cue from src/."""
import sys, wave
import numpy as np

SR, LEN = 48000, 50.0
N = int(SR * LEN)
rng = np.random.default_rng(75)
dry, wet, duck = (np.zeros((2, N + SR * 6)) for _ in range(3))

midi = lambda n: 440 * 2 ** ((n - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR


def put(sig, at, gain=1.0, pan=0.0, send=0.25, bus=None):
    """Mixes a mono one-shot in. bus=duck means it dips under the kick."""
    i = int(at * SR)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    st = np.stack([sig * l, sig * r]) * gain * 1.2
    b = dry if bus is None else bus
    b[:, i : i + len(sig)] += st
    if send:
        wet[:, i : i + len(sig)] += st * send


def band(d, lo, hi):
    n = int(d * SR)
    f = np.fft.rfft(rng.standard_normal(n))
    hz = np.fft.rfftfreq(n, 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(hz, 1)) ** 4) / (1 + (hz / hi) ** 4)
    x = np.fft.irfft(f, n)
    return x / (np.abs(x).max() + 1e-9)


# --- voices ---------------------------------------------------------------
def pad(notes, at, d, gain=0.05, bright=1.0):
    t = tt(d + 1.6)
    env = np.minimum(1, t / 0.7) * np.minimum(1, np.maximum(0, (d + 1.6 - t) / 1.6)) ** 1.5
    for k, n in enumerate(notes):
        for pan, cents in ((-0.8, -7), (0.8, 6), (0, 1)):
            f = midi(n) * 2 ** (cents / 1200)
            s = sum(
                np.sin(2 * np.pi * f * h * t + rng.random() * 6.28) / h ** (2.1 - 0.5 * bright)
                for h in range(1, 9) if f * h < 9000
            )
            put(s * env * (1 + 0.12 * np.sin(2 * np.pi * 0.23 * t + k)), at, gain, pan, 0.5, duck)


def mallet(n, at, gain=0.2, pan=0.0, d=1.1, send=0.35):
    t, f = tt(d), midi(n)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 5)
         + 0.35 * np.sin(2 * np.pi * f * 3.99 * t) * np.exp(-t * 18)
         + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 45))
    put(s * np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.05), at, gain, pan, send)


def bell(n, at, gain=0.08, pan=0.0, d=3.0):
    t, f = tt(d), midi(n)
    s = np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 3) * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 2)
    put(s * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.2), at, gain, pan, 0.8)


def bass(n, at, d=0.24, gain=0.3):
    t, f = tt(d + 0.08), midi(n)
    s = np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)))
    put(s * np.minimum(1, t / 0.006) * np.minimum(1, np.maximum(0, (d + 0.08 - t) / 0.08)), at, gain, 0, 0.02, duck)


kicks = []
def kick(at, gain=0.62):
    t = tt(0.36)
    ph = 2 * np.pi * (46 * t + 105 * (1 - np.exp(-t * 32)) / 32)
    put(np.sin(ph) * np.exp(-t * 9) * np.minimum(1, (0.36 - t) / 0.03), at, gain, 0, 0.03)
    kicks.append(at)


HAT, CLAP, TICK = band(0.07, 7500, 15000), band(0.22, 1100, 5200), band(0.03, 2500, 9000)
def hat(at, gain=0.07, pan=0.25):
    put(HAT * np.exp(-tt(0.07) * 60), at, gain, pan, 0.08)
def clap(at, gain=0.2):
    t = tt(0.22)
    put(CLAP * (np.exp(-t * 24) + 0.6 * np.exp(-np.abs(t - 0.012) * 300)), at, gain, 0, 0.35)
def tick(at, n=84, gain=0.16, pan=0.0):
    put(TICK * np.exp(-tt(0.03) * 140), at, gain, pan, 0.15)
    mallet(n, at, gain * 0.7, pan, 0.3, 0.2)


def whoosh(at, d=0.7, gain=0.2, pan=0.0, peak=0.55, move=0.0):
    """Peaks at `at`. Three noise bands open and close to fake a sweep."""
    t = np.linspace(0, 1, int(d * SR))
    env = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.8)
    s = sum(band(d, lo, hi) * np.exp(-((t - c) ** 2) / 0.05)
            for lo, hi, c in ((250, 700, 0.25), (600, 1900, 0.5), (1500, 4500, 0.65)))
    s = s * env
    i = max(0.0, at - d * peak)
    put(s * (1 - move * (t - 0.5)), i, gain * 0.7, pan - move * 0.5, 0.3)
    put(s * (1 + move * (t - 0.5)), i, gain * 0.7, pan + move * 0.5, 0.3)


def boom(at, gain=0.6):
    t = tt(2.2)
    ph = 2 * np.pi * (37 * t + 70 * (1 - np.exp(-t * 14)) / 14)
    put(np.sin(ph) * np.exp(-t * 2.4), at, gain, 0, 0.12)
    put(band(1.6, 60, 900) * np.exp(-tt(1.6) * 5), at, gain * 0.35, 0, 0.6)


def riser(at, d, gain=0.16):
    t = np.linspace(0, 1, int(d * SR))
    put(band(d, 900, 6500) * t ** 3, at, gain, 0, 0.35)
    f = 220 * 2 ** (t * 2)
    put(np.sin(2 * np.pi * np.cumsum(f) / SR) * t ** 3 * 0.35, at, gain, 0, 0.5)


# --- harmony --------------------------------------------------------------
D, A, Bm, G, Em = ([50, 57, 62, 66, 69], [49, 57, 61, 64, 69], [47, 54, 62, 66, 69],
                   [43, 55, 59, 62, 66], [52, 55, 59, 64, 66])
ROOT = {id(D): 38, id(A): 33, id(Bm): 35, id(G): 31, id(Em): 40}

# Act one: held breath
put(band(26, 120, 520) * np.minimum(1, tt(26) / 2) * np.minimum(1, (26 - tt(26)) / 2), 0, 0.028, 0, 0.6)  # wind
for ch, at, d in ((Bm, 0, 4), (G, 4, 4), (D, 8, 4), (Em, 12, 2), (A, 14, 2), (D, 16, 2.5), (Bm, 18.5, 1.5), (G, 20, 2), (A, 22, 1.9)):
    pad(ch, at, d, 0.023, 0.4 if at < 12 else 0.7)

whoosh(0.2, 0.6, 0.1); mallet(74, 0.16, 0.16, -0.2); mallet(78, 0.6, 0.16, 0.1)
bell(86, 1.0, 0.09, 0.3)                          # the moon lands as the dot
for k, n in enumerate((66, 69, 74)): mallet(n, 2.5 + k * 0.25, 0.07, -0.3 + k * 0.3)
whoosh(4.3, 1.8, 0.2, 0, 0.5, 0.6)                # camera tilts down
t = tt(1.7)                                        # the line being drawn
put(np.sin(2 * np.pi * np.cumsum(260 * 2 ** (t / 1.7)) / SR) * np.sin(np.pi * t / 1.7) ** 1.5, 4.7, 0.05, 0.2, 0.6)
for k in range(15): tick(4.95 + 1.25 * (k / 14) ** 0.85, 74 + (k % 3) * 2, 0.05, -0.7 + k * 0.1)
boom(6.4, 0.4); bell(74, 6.4, 0.08); bell(81, 6.42, 0.06)
for at in (6.5, 7, 7.5): kick(at, 0.35)

# The peaks come up, each on its own note
for at, n, pan in ((8, 74, 0.7), (8.25, 69, -0.7), (8.5, 71, 0.35), (8.75, 66, -0.35), (9.25, 60, 0)):
    boom(at, 0.3 if n != 60 else 0.42); mallet(n, at, 0.3, pan); mallet(n - 12, at, 0.2, pan)
    whoosh(at + 0.12, 0.45, 0.1, pan)
for k in range(12): bell([86, 90, 93, 98][k % 4], 9.9 + k * 0.125, 0.022, np.sin(k * 2.1) * 0.8, 2)  # snow
for at in np.arange(9.5, 12, 0.5): kick(at, 0.4)
for at in np.arange(9.75, 12, 0.25): hat(at, 0.03 if at % 0.5 == 0 else 0.05)

# Class by class
whoosh(12.4, 1.0, 0.24, 0.2); boom(12.6, 0.4)
for at in np.arange(12.5, 16, 0.5): kick(at, 0.45)
for at in np.arange(13, 16, 0.25): bass(40 if at < 14 else 33, at, 0.17, 0.2)
for at in np.arange(14, 16, 0.125): hat(at, 0.02 + 0.03 * (at - 14))
for k, (at, n) in enumerate(zip((14, 14.5, 15, 15.5, 15.75, 16), (69, 71, 73, 74, 76, 78))):
    mallet(n, at, 0.3, -0.3); mallet(n + 12, at, 0.12, -0.2); tick(at, n + 12, 0.1, -0.3)
riser(14.6, 1.4, 0.14)
boom(16, 0.75); clap(16, 0.16)
for k, n in enumerate((62, 66, 69, 74, 78, 81)): bell(n, 16 + k * 0.03, 0.06, -0.6 + k * 0.24)
whoosh(17.7, 1.2, 0.24, 0.3, 0.55, 0.6)            # into the phone

# The answer
for k, n in enumerate((66, 69)): mallet(n, 18.4 + k * 0.2, 0.12, -0.4)
tick(19.55, 81, 0.18, 0.4); whoosh(19.85, 0.8, 0.18, 0.4)
for at, n in ((20.6, 81), (21.25, 78), (21.75, 76), (22.25, 73)):
    tick(at, n, 0.22, 0.5); mallet(n - 12, at, 0.2, 0.3)
bell(74, 20.65, 0.07, -0.4)
for k, n in enumerate((69, 73, 76)): bell(n, 22.28 + k * 0.04, 0.06, -0.4)
for at in (20.5, 21, 21.5, 22, 22.5, 23): kick(at, 0.38)
riser(22.6, 1.4, 0.2)

# Act two: the day
loop = [D, A, Bm, G]
arp = [0, 2, 3, 4, 2, 3, 4, 3]
for b in range(10):
    at, ch = 24 + b * 2, loop[b % 4]
    pad(ch, at, 1.9, 0.019, 1.0)
    root = ROOT[id(ch)]
    for k, on in enumerate("x.xx.xx."):
        if on == "x": bass(root + (12 if k == 6 else 0), at + k * 0.25, 0.18, 0.27)
    for k in range(4): kick(at + k * 0.5, 0.6)
    for k in (1, 3): clap(at + k * 0.5, 0.17)
    for k in range(16): hat(at + k * 0.125, (0.075 if k % 4 == 2 else 0.028), 0.3 if k % 2 else -0.2)
    for k in range(16):
        if k % 8 in (0, 3, 6) or b >= 4 and k % 2 == 0:
            mallet(ch[arp[(k + b) % 8]] + 12, at + k * 0.125, 0.085, np.sin(k * 1.7) * 0.6, 0.7)
# A small tune over the loop
for at, n in ((24, 78), (24.75, 76), (25.5, 74), (26, 73), (26.75, 76), (27.5, 69), (28, 78), (28.75, 81), (29.5, 78),
              (30, 79), (30.75, 78), (31.5, 74), (32, 81), (32.75, 78), (33.5, 74), (34, 76), (34.75, 73), (35.5, 69),
              (36, 74), (36.75, 78), (37.5, 81), (38, 83), (38.75, 81), (39.5, 78), (40, 81), (40.75, 78), (41.5, 74),
              (42, 76), (42.75, 78), (43.5, 81)):
    mallet(n, at, 0.17, 0.05, 1.3, 0.5)
boom(24, 0.6)
for n in (62, 69, 74, 78): bell(n, 24, 0.05)
for c in (28, 32, 36, 40): whoosh(c - 0.05, 0.9, 0.26, 0, 0.5, -0.8)
whoosh(26.3, 0.5, 0.1, 0.4)
for i in range(4): tick(29.5 + i * 0.25, 74 + i * 2, 0.12, -0.6 + i * 0.4)          # marks
for d, c in enumerate((4, 4, 4, 4, 5)):                                              # timetable
    for i in range(c): tick(32.5 + d * 0.125 + i * 0.25, 74 + [0, 2, 4, 7, 9][d], 0.05, -0.7 + d * 0.35)
bell(86, 34.3, 0.05)
for i in range(5): tick(36.45 + i * 0.25, 71 + i * 2, 0.1, 0.4)                      # grades
for i, at in enumerate((38, 38.25, 38.5)): tick(at, 78 + i * 3, 0.2, 0.4)
for i in range(3): bell((81, 83, 86)[i], (41.1, 41.75, 42.4)[i], 0.05, 0.4, 2)       # holidays

# Act three: home
whoosh(44.1, 1.3, 0.26, 0, 0.5, -0.6)
pad([38, 50, 57, 62, 64, 66, 69], 44, 5, 0.02, 0.8)
kick(44, 0.6); boom(44, 0.4)
for i in range(5): whoosh(44.32 + i * 0.1, 0.4, 0.13, 0.6 * (1 if i % 2 else -1)); mallet(62 + [0, 4, 7, 12, 16][i], 44.4 + i * 0.1, 0.16, 0.5 * (-1) ** i)
boom(45.05, 0.7)
for k, n in enumerate((62, 69, 74, 78, 81, 86)): bell(n, 45.05 + k * 0.02, 0.07, -0.6 + k * 0.24, 4)
for k, n in enumerate((74, 76, 78, 81)): mallet(n, 46 + k * 0.125, 0.16, -0.3 + k * 0.2, 1.6, 0.7)
mallet(86, 47, 0.13, 0.2, 2, 0.8); bell(74, 47, 0.05, 0, 3)

HALL = 0.015  # wet level, set from --stems

# --- mix ------------------------------------------------------------------
side = np.ones(dry.shape[1])
for at in kicks:
    i, t = int(at * SR), tt(0.3)
    side[i : i + len(t)] = np.minimum(side[i : i + len(t)], 0.45 + 0.55 * (t / 0.3) ** 0.7)

t = tt(2.6)
size = wet.shape[1] + len(t)
hz = np.fft.rfftfreq(size, 1 / SR)
tone = 1 / (1 + (180 / np.maximum(hz, 1)) ** 2) / (1 + (hz / 5200) ** 2)
hall = np.stack([
    np.fft.irfft(np.fft.rfft(wet[c], size)
                 * np.fft.rfft(rng.standard_normal(len(t)) * np.exp(-t * 2.6) * np.minimum(1, t / 0.012), size)
                 * tone, size)[: wet.shape[1]] * HALL
    for c in range(2)
])
if "--stems" in sys.argv:
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    for a, b in ((0, 4), (4, 8), (8, 12), (12, 16), (16, 18), (18, 23), (24, 28), (32, 40), (44, 48)):
        w = slice(int(a * SR), int(b * SR))
        print(f"{a:>2}-{b:<2}  hits {db(dry[:, w]):6.1f}  pad+bass {db((duck * side)[:, w]):6.1f}  hall {db(hall[:, w]):6.1f} dB")
mix = (dry + duck * side + hall)[:, :N]
mix *= np.minimum(1, np.arange(N) / (0.03 * SR)) * np.minimum(1, (N - np.arange(N)) / (1.6 * SR))
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * 0.95)
mix *= 0.89 / np.abs(mix).max()

with wave.open(sys.argv[1] if len(sys.argv) > 1 else "soundtrack.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype("<i2").tobytes())
