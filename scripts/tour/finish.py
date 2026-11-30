"""Turn a VocalCord render into the tour's files.

  python3 scripts/tour/finish.py <render.wav>

Writes public/tour/voiceover.m4a (AAC) and lib/tour-timing.json (each script line's text, start
and end in seconds) from the render and the timing file the engine writes next to it.
"""

import json
import os
import subprocess
import sys

wav = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
timing = json.load(open(os.path.splitext(wav)[0] + ".json"))
lines = timing["lines"] if isinstance(timing, dict) else timing
out = [{"text": l["text"], "start": round(l["start"], 2), "end": round(l["end"], 2)} for l in lines]
json.dump(out, open(os.path.join(root, "lib/tour-timing.json"), "w"), indent=1, ensure_ascii=False)
os.makedirs(os.path.join(root, "public/tour"), exist_ok=True)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-c:a", "aac", "-b:a", "128k", "-ac", "1",
     os.path.join(root, "public/tour/voiceover.m4a")],
    check=True,
)
print(len(out), "lines,", out[-1]["end"], "s")
