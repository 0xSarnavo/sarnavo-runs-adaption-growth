"""A funk-pop bed for the tour, synthesized from scratch (no samples, no licences).

  uv run --python 3.12 --with numpy --with scipy --with soundfile \
    python scripts/tour/music.py <out.wav> [seconds]

108 BPM in D dorian: a Dm9 to G9 vamp (A section) with a Bbmaj7, C, Dm7 turn (B section).
Tight kick, snare on 2 and 4 with ghost notes, swung 16th hats, a slap-style bass, clav stabs,
a muted "chicken scratch" guitar and a soft Rhodes. Every 8th bar ends in a fill. The track is
quiet and kept clear of the voice's range; mix.py ducks it further under the voiceover.
"""

import sys

import numpy as np
import soundfile
from scipy.signal import butter, lfilter

OUT = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 173.0
SR = 44100
BPM = 108
STEP = 60 / BPM / 4  # one 16th note
BAR = 16 * STEP
SWING = 0.12 * STEP  # off 16ths land a little late: the funk pocket
N = int(SR * DUR)
rng = np.random.default_rng(11)
L = np.zeros(N)
R = np.zeros(N)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def filt(x, kind, fc, order=2):
    b, a = butter(order, np.array(fc) / (SR / 2), kind)
    return lfilter(b, a, x)


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)


def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    j = min(N, i + len(sig))
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2) * 1.414
    R[i:j] += s * np.sqrt((1 + pan) / 2) * 1.414


def when(bar, step):
    """Time of a 16th step in a bar, with swing on the off 16ths and a hair of human drift."""
    return bar * BAR + step * STEP + (SWING if step % 2 else 0) + rng.normal(0, 0.002)


# ---------- instruments ----------

def kick():
    n = int(SR * 0.32)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t / 0.028)) / SR) * np.exp(-t / 0.16)
    click = filt(rng.standard_normal(n), "high", 2500) * np.exp(-t / 0.003) * 0.3
    return np.tanh((body + click) * 1.8) * 0.8


def snare(vel=1.0):
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    noise = filt(rng.standard_normal(n), "band", [1200, 7000]) * np.exp(-t / (0.07 if vel > 0.5 else 0.03))
    return np.tanh((tone + noise) * 1.5) * 0.55 * vel


def hat(vel=1.0, open_=False):
    n = int(SR * (0.22 if open_ else 0.05))
    t = np.arange(n) / SR
    return filt(rng.standard_normal(n), "high", 8000, 4) * np.exp(-t / (0.07 if open_ else 0.014)) * 0.28 * vel


def bass(m, length, pop=False):
    n = int(SR * (length + 0.04))
    t = np.arange(n) / SR
    f = midi(m)
    saw = 2 * ((t * f) % 1.0) - 1
    tone = np.sin(2 * np.pi * f * t) * 0.9 + saw * 0.35
    # A pop is brighter and snappier, like a thumb slap or a popped string.
    bright = filt(tone, "low", 2200 if pop else 700)
    gate = (t < length).astype(float) + (t >= length) * np.exp(-(t - length) / 0.01)
    return bright * env(n, 0.002, 0.09 if pop else 0.25) * gate * (0.55 if pop else 0.75)


def clav(notes, length=0.07):
    n = int(SR * (length + 0.05))
    t = np.arange(n) / SR
    s = sum(np.sign(np.sin(2 * np.pi * midi(m) * t)) * 0.5 + np.sin(2 * np.pi * midi(m) * t) for m in notes)
    s = filt(s / len(notes), "band", [500, 3000])
    return s * env(n, 0.001, 0.05) * 0.2


def scratch():
    n = int(SR * 0.03)
    return filt(rng.standard_normal(n), "band", [1500, 3500]) * env(n, 0.001, 0.008) * 0.25


def rhodes(notes, length):
    n = int(SR * (length + 0.6))
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * midi(m) * t) + 0.25 * np.sin(2 * np.pi * midi(m) * 2 * t) * np.exp(-t / 0.3) for m in notes)
    trem = 1 + 0.15 * np.sin(2 * np.pi * 5.2 * t)
    tail = np.where(t < length, 1, np.exp(-(t - length) / 0.25))
    return s / len(notes) * env(n, 0.01, 2.5) * trem * tail * 0.22


# ---------- the song ----------

# Each chord: bass line as (step, midi, 16ths long, pop), clav voicing, Rhodes voicing.
chords = {
    "Dm9": ([(0, 38, 3, False), (3, 50, 1, True), (6, 41, 1, False), (7, 43, 1, False),
             (10, 45, 2, False), (12, 48, 1, False), (14, 50, 1, True)],
            [53, 57, 60, 64], [50, 53, 57, 60, 64]),
    "G9": ([(0, 43, 3, False), (3, 55, 1, True), (6, 47, 1, False), (8, 50, 2, False),
            (11, 53, 1, True), (13, 43, 1, False), (14, 45, 1, False)],
           [53, 57, 59, 62], [47, 53, 57, 59, 62]),
    "Bbmaj7": ([(0, 46, 3, False), (3, 58, 1, True), (6, 46, 1, False), (8, 53, 2, False), (11, 57, 1, True), (14, 48, 1, False)],
               [53, 57, 62, 65], [46, 50, 53, 57, 62]),
    "C": ([(0, 48, 3, False), (3, 60, 1, True), (6, 48, 1, False), (8, 55, 2, False), (11, 52, 1, False), (14, 47, 1, False)],
          [52, 55, 60, 64], [48, 52, 55, 60, 64]),
    "Dm7": ([(0, 38, 3, False), (3, 50, 1, True), (8, 45, 2, False), (10, 48, 1, False), (12, 50, 1, True), (14, 48, 1, False)],
            [53, 57, 60, 65], [50, 53, 57, 60, 65]),
}
section_a = ["Dm9", "G9"] * 8  # 16 bars
section_b = ["Bbmaj7", "C", "Dm7", "Dm7"] * 2  # 8 bars
form = section_a + section_b
bars = int(DUR / BAR)
last_full = bars - 2  # the last two bars: drums out, one chord rings

kick_a = [0, 7, 10]
kick_b = [0, 3, 8, 10]
clav_steps = [2, 5, 9, 12, 15]
hat_vel = [1.0, 0.45, 0.7, 0.45] * 4

for bar in range(bars):
    name = form[bar % len(form)]
    line, clav_notes, rhodes_notes = chords[name]
    intro = bar < 2
    ending = bar >= last_full
    fill = bar % 8 == 7 and not ending

    if ending:
        if bar == last_full:
            add(rhodes(rhodes_notes, BAR * 1.6), when(bar, 0), 1.2)
            add(bass(38, BAR * 1.2), when(bar, 0), 0.8)
            add(kick(), when(bar, 0), 0.9)
        continue

    # Drums (from bar 1, so the start is just hats and clav for a beat).
    for s in range(16):
        if s == 14 and bar % 2 == 1 and not intro:
            add(hat(0.8, open_=True), when(bar, s), 1.0, 0.25)
        else:
            add(hat(hat_vel[s] * rng.uniform(0.85, 1.0)), when(bar, s), 1.0, 0.25)
    if not intro:
        for s in (kick_a if bar % 2 == 0 else kick_b):
            add(kick(), when(bar, s), 1.0)
        for s in (4, 12):
            if not (fill and s == 12):
                add(snare(1.0), when(bar, s), 1.0, -0.05)
        for s in (7, 15, 9):
            if rng.random() < 0.6 and not (fill and s >= 12):
                add(snare(0.18), when(bar, s), 1.0, -0.05)
        if fill:
            for s, v in zip(range(12, 16), (0.5, 0.65, 0.8, 1.0)):
                add(snare(v), when(bar, s), 1.0, -0.05)

    # Bass from bar 1, clav and scratch guitar all along, Rhodes in the B section.
    if bar >= 1:
        for step, note, length, pop in line:
            add(bass(note, length * STEP * 0.9, pop), when(bar, step), 1.0)
    for s in clav_steps:
        add(clav(clav_notes), when(bar, s), 1.0, 0.45)
    if not intro:
        for s in range(16):
            if s % 4 in (1, 3) and rng.random() < 0.7:
                add(scratch(), when(bar, s), 1.0, -0.5)
    if name in ("Bbmaj7", "C", "Dm7") and not intro:
        add(rhodes(rhodes_notes, BAR * 0.95), when(bar, 0), 1.0, -0.2)

# Keep it out of the voice's way: no sub rumble, a dip where speech lives, soft top.
mix = np.stack([L, R])
mix = filt(mix, "high", 35)
mid = filt(mix, "band", [1800, 4200])
mix = mix - 0.45 * mid  # about -5 dB around 2-4 kHz
lowmid = filt(mix, "band", [180, 420])
mix = mix - 0.3 * lowmid  # about -3 dB where a male voice's body sits
fade = int(SR * 2.5)
mix[:, -fade:] *= np.linspace(1, 0, fade) ** 2
mix /= np.abs(mix).max() / 0.7
soundfile.write(OUT, mix.T, SR, subtype="PCM_16")
print(f"{bars} bars at {BPM} BPM, {DUR:.1f} s")
