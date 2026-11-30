"""Master the tour voiceover: a little faster, a little deeper, cleaned up and evenly loud.

  uv run --python 3.12 --with pedalboard --with pyloudnorm --with soundfile --with numpy \
    python scripts/tour/master.py <render.wav> <out.wav>

Reads the render and the timing file next to it (<render>.json), and writes <out>.wav plus
<out>.json with every line's start and end scaled to the new speed, ready for finish.py.

The chain:
  1. Speed up by SPEED and pitch down by PITCH semitones in one Rubber Band pass (high quality).
     Formants move with the pitch, so the voice sounds a little bigger and deeper, not just lower.
  2. EQ: cut rumble, warm the low end, clear the boxy low mids, lift presence, tame sibilance.
  3. Gentle compression, so quiet and loud words sit closer together.
  4. A peak limiter, then loudness to -16 LUFS (podcast level) with peaks at -1.5 dBFS at most.
"""

import json
import os
import sys

import numpy as np
import pyloudnorm
import soundfile
from pedalboard import (
    Compressor,
    Gain,
    HighpassFilter,
    HighShelfFilter,
    Limiter,
    LowShelfFilter,
    Pedalboard,
    PeakFilter,
    time_stretch,
)

SPEED = 1.07  # 7% faster
PITCH = -1.0  # semitones: a touch deeper
TARGET_LUFS = -16.0

src, out = sys.argv[1], sys.argv[2]
audio, rate = soundfile.read(src, dtype="float32", always_2d=True)
audio = audio.T  # pedalboard wants (channels, samples)

audio = time_stretch(
    audio,
    rate,
    stretch_factor=SPEED,
    pitch_shift_in_semitones=PITCH,
    high_quality=True,
    transient_mode="crisp",
    preserve_formants=False,
)

eq_and_dynamics = Pedalboard(
    [
        HighpassFilter(cutoff_frequency_hz=70),
        LowShelfFilter(cutoff_frequency_hz=140, gain_db=2.5, q=0.7),
        PeakFilter(cutoff_frequency_hz=320, gain_db=-2.0, q=1.0),
        PeakFilter(cutoff_frequency_hz=3200, gain_db=1.5, q=0.9),
        PeakFilter(cutoff_frequency_hz=6800, gain_db=-2.0, q=2.0),
        HighShelfFilter(cutoff_frequency_hz=9500, gain_db=1.0, q=0.7),
        Compressor(threshold_db=-20, ratio=2.5, attack_ms=8, release_ms=120),
        Gain(gain_db=2.0),
    ]
)
audio = eq_and_dynamics(audio, rate)

# Catch the loudest peaks first (this limiter brings its threshold up to 0 dB), then set the level:
# the target loudness, unless that would push a peak above -1.5 dBFS.
meter = pyloudnorm.Meter(rate)
audio = Pedalboard([Limiter(threshold_db=-4.0, release_ms=60)])(audio, rate)
loudness = meter.integrated_loudness(audio.T)
peak_db = 20 * np.log10(np.abs(audio).max())
audio = audio * (10 ** (min(TARGET_LUFS - loudness, -1.5 - peak_db) / 20))

base = os.path.splitext(out)[0]
soundfile.write(base + ".wav", audio.T, rate, subtype="PCM_16")

timing = json.load(open(os.path.splitext(src)[0] + ".json"))
lines = timing["lines"] if isinstance(timing, dict) else timing
scaled = [{**l, "start": round(l["start"] / SPEED, 3), "end": round(l["end"] / SPEED, 3)} for l in lines]
json.dump({"lines": scaled}, open(base + ".json", "w"))

final = meter.integrated_loudness(audio.T)
print(f"{len(scaled)} lines, {audio.shape[1] / rate:.1f} s, {final:.1f} LUFS, peak {20 * np.log10(np.abs(audio).max()):.1f} dBFS")
