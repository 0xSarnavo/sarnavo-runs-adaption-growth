"""Lay the funk bed (music.py) under the mastered voiceover (master.py), ducked so it never
competes with the voice.

  uv run --python 3.12 --with numpy --with scipy --with soundfile --with pyloudnorm \
    python scripts/tour/mix.py <voice.wav> <music.wav> <out.wav>

The music sits at MUSIC_SPEAKING LUFS while the voice talks and rises to MUSIC_GAPS in the
pauses between lines (a sidechain duck driven by the voice's own level). The voice stays
centred at its mastered loudness; the mix ends at -16 LUFS with peaks under -1.5 dBFS.
Timing is unchanged: the voice starts at 0, so lib/tour-timing.json still lines up. Then:

  ffmpeg -i <out.wav> -c:a aac -b:a 160k public/tour/voiceover.m4a

Checked 30 Nov 2026: Whisper matched the script 0.970 with the music in, 0.974 without.
"""

import sys

import numpy as np
import pyloudnorm
import soundfile
from scipy.signal import resample_poly

MUSIC_SPEAKING = -33.0  # LUFS of the music under speech: felt more than heard
MUSIC_GAPS = -27.0  # LUFS of the music in the pauses between lines
TARGET = -16.0

voice_path, music_path, out = sys.argv[1:4]
voice, vr = soundfile.read(voice_path, dtype="float64", always_2d=True)
music, sr = soundfile.read(music_path, dtype="float64", always_2d=True)
voice = voice.mean(axis=1)
if vr != sr:
    voice = resample_poly(voice, sr, vr)
n = max(len(music), len(voice))
voice = np.pad(voice, (0, n - len(voice)))
music = np.pad(music, ((0, n - len(music)), (0, 0)))

meter = pyloudnorm.Meter(sr)

# Music at the gap level, then the duck pulls it down to the speaking level under the voice.
music *= 10 ** ((MUSIC_GAPS - meter.integrated_loudness(music)) / 20)

# Voice envelope: 20 ms RMS frames, speaking when above -42 dBFS, fast attack, slow release.
hop = int(sr * 0.02)
frames = len(voice) // hop
rms = np.array([np.sqrt(np.mean(voice[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(frames)])
speaking = (20 * np.log10(rms) > -42).astype(float)
duck = np.zeros(frames)
level = 0.0
for i, s in enumerate(speaking):
    level += (s - level) * (0.6 if s > level else 0.06)  # ~40 ms down, ~400 ms back up
    duck[i] = level
gain_db = np.interp(np.arange(n) / hop, np.arange(frames), duck) * (MUSIC_SPEAKING - MUSIC_GAPS)
music *= (10 ** (gain_db / 20))[:, None]

mix = music + voice[:, None]
mix *= 10 ** ((TARGET - meter.integrated_loudness(mix)) / 20)
peak = np.abs(mix).max()
if peak > 10 ** (-1.5 / 20):
    mix *= 10 ** (-1.5 / 20) / peak
soundfile.write(out, mix, sr, subtype="PCM_16")

speech = speaking.repeat(hop)[:n] > 0
m_speech = 20 * np.log10(np.sqrt(np.mean(music[speech] ** 2)) + 1e-12)
v_speech = 20 * np.log10(np.sqrt(np.mean(voice[speech] ** 2)) + 1e-12)
print(
    f"{n / sr:.1f} s, {meter.integrated_loudness(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS, "
    f"music {v_speech - m_speech:.1f} dB under the voice while it talks"
)
