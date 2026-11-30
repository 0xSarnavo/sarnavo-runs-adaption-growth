"""Render the tour voiceover with the user's VocalCord voice clone.

Runs VocalCord's local engine (Breeze TTS 2) over JSON lines, as the app does, and writes
the voiceover WAV plus a timing file with each line's start and end.

  python3 scripts/tour/render.py scripts/tour/script.json <out.wav> [4bit|8bit]

8-bit sounds more like the voice; 4-bit renders about four times faster.
"""

import json
import os
import subprocess
import sys

ENGINE = os.path.expanduser("~/Development/VocalCord/engine")

script = json.load(open(sys.argv[1]))
out = os.path.abspath(sys.argv[2])
model = sys.argv[3] if len(sys.argv) > 3 else "4bit"
voice = dict(script["voice"])
voice["audio"] = os.path.expanduser(voice["audio"])
lines = [
    {"text": l["text"], "tone": script["tone"], "pause_after": l["pause"], "seed": 7 + i, "voice": voice}
    for i, l in enumerate(script["lines"])
]
req = {"id": "tour", "cmd": "render", "model": model, "cfg_scale": 4, "lufs": -16, "output": out, "lines": lines}

proc = subprocess.Popen(
    [f"{ENGINE}/.venv/bin/python", "-m", "vocalcord_engine"],
    cwd=ENGINE, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True,
)
proc.stdin.write(json.dumps(req) + "\n")
proc.stdin.flush()
for raw in proc.stdout:
    try:
        msg = json.loads(raw)
    except json.JSONDecodeError:
        continue
    if msg.get("id") != "tour":
        continue
    if msg.get("event") == "progress":
        print("progress", msg.get("stage"), msg.get("done"), "/", msg.get("total"), flush=True)
    elif msg.get("event") == "result":
        print("result", json.dumps({k: msg[k] for k in ("path", "timing_path", "duration")}), flush=True)
        break
    elif msg.get("event") == "error" or "error" in msg:
        print("error", json.dumps(msg), flush=True)
        break
proc.stdin.close()
proc.terminate()
