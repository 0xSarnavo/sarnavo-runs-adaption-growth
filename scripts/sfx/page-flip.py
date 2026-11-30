"""Paper sounds for the notebook, synthesized (no samples, no licences).

  uv run --python 3.12 --with numpy --with scipy --with soundfile python scripts/sfx/page-flip.py public/sfx

Writes page-1/2/3.wav (a page turning: the corner lifts with a rustle, the sheet swooshes over,
then lands softly) and cover.wav (the leather board: a slower, lower swoosh and a thud). Convert
to .m4a with ffmpeg for the site. lib/sound.ts plays them, each a little differently.
"""

import os
import sys

import numpy as np
import soundfile
from scipy.signal import butter, lfilter, sosfilt

SR = 44100
OUT = sys.argv[1]


def band(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], "band")
    return lfilter(b, a, x)


def sweep(x, f0, f1, q=1.4, chunk=256):
    """A band-pass whose centre glides from f0 to f1 across x (the swoosh)."""
    out = np.zeros_like(x)
    zi = None
    n = len(x)
    for i in range(0, n, chunk):
        f = f0 * (f1 / f0) ** (i / n)
        sos = butter(2, [f / q / (SR / 2), min(f * q, SR / 2.2) / (SR / 2)], "band", output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[i:i + chunk], zi = sosfilt(sos, x[i:i + chunk], zi=zi)
    return out


def shape(n, peak, width):
    t = np.arange(n) / SR
    return np.exp(-0.5 * ((t - peak) / width) ** 2)


def page(seed, length=0.55, lift=0.06, land=0.36, low=1.0):
    rng = np.random.default_rng(seed)
    n = int(SR * length)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # The corner lifting: a dry rustle of small crackles.
    crackle = np.zeros(n)
    for c in rng.uniform(0, lift + 0.06, 14):
        i = int(c * SR)
        crackle[i:i + 60] += rng.standard_normal(min(60, n - i)) * np.exp(-np.arange(min(60, n - i)) / 12)
    rustle = band(crackle, 2000, 9000) * 0.6 + band(noise, 2500, 7000) * shape(n, lift, 0.03) * 0.25
    # The sheet swooshing over: air through a glide from bright to dull, with a slight flutter.
    swoosh = sweep(noise, 5200 * low, 900 * low) * shape(n, (lift + land) / 2, (land - lift) / 3.2)
    swoosh *= 1 + 0.25 * np.sin(2 * np.pi * rng.uniform(26, 34) * t)
    # Landing: a soft paper slap and a little body.
    i = int(land * SR)
    m = n - i
    slap = np.zeros(n)
    slap[i:] = band(noise[i:], 600 * low, 3200 * low) * np.exp(-np.arange(m) / (0.012 * SR)) * 0.9
    slap[i:] += band(noise[i:], 120, 500) * np.exp(-np.arange(m) / (0.03 * SR)) * 0.8 * low
    s = rustle + swoosh * 1.1 + slap
    s *= np.minimum(1, t / 0.004) * np.minimum(1, (length - t) / 0.05)
    return s / np.abs(s).max() * 0.7


def cover(seed=4):
    rng = np.random.default_rng(seed)
    s = page(seed, length=1.1, lift=0.12, land=0.86, low=0.55)
    n = len(s)
    i = int(0.86 * SR)
    t = np.arange(n - i) / SR
    thud = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.09)
    s[i:] += thud * 0.9 + band(rng.standard_normal(n - i), 200, 900) * np.exp(-t / 0.04) * 0.4
    return s / np.abs(s).max() * 0.75


os.makedirs(OUT, exist_ok=True)
for k, (seed, length, lift, land) in enumerate([(1, 0.55, 0.06, 0.36), (2, 0.5, 0.05, 0.32), (3, 0.6, 0.07, 0.4)], 1):
    soundfile.write(os.path.join(OUT, f"page-{k}.wav"), page(seed, length, lift, land), SR, subtype="PCM_16")
soundfile.write(os.path.join(OUT, "cover.wav"), cover(), SR, subtype="PCM_16")
print("wrote", OUT)
