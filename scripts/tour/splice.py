"""Swap re-rendered lines into a voiceover take, so one bad line doesn't mean a full re-render.

  python3 scripts/tour/splice.py <take.wav> <out.wav> 14=line14.wav 27=line27.wav ...

Each replacement is a one-line render of that script line (render.py with a single line). Writes
<out>.wav and <out>.json: the take's timing with the replaced lines' new lengths, later lines
shifted to match, and every line's text taken from scripts/tour/script.json.
"""

import json
import os
import subprocess
import sys

take, out = sys.argv[1], os.path.splitext(sys.argv[2])[0]
swaps = {int(k): v for k, v in (a.split("=", 1) for a in sys.argv[3:])}
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
script = json.load(open(os.path.join(root, "scripts/tour/script.json")))["lines"]
timing = json.load(open(os.path.splitext(take)[0] + ".json"))
lines = timing["lines"] if isinstance(timing, dict) else timing


def duration(path):
    probe = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]
    return float(subprocess.run(probe, capture_output=True, text=True, check=True).stdout)


# The take is cut around each replaced line; the pause after a line stays with the take.
inputs, chains, labels, cursor = ["-i", take], [], [], 0.0
fmt = "aresample=24000,aformat=channel_layouts=mono,asetpts=PTS-STARTPTS"
for n, idx in enumerate(sorted(swaps)):
    chains.append(f"[0:a]atrim=start={cursor}:end={lines[idx]['start']},{fmt}[a{n}]")
    inputs += ["-i", swaps[idx]]
    chains.append(f"[{n + 1}:a]{fmt}[b{n}]")
    labels += [f"[a{n}]", f"[b{n}]"]
    cursor = lines[idx]["end"]
chains.append(f"[0:a]atrim=start={cursor},{fmt}[tail]")
labels.append("[tail]")
chains.append("".join(labels) + f"concat=n={len(labels)}:v=0:a=1[out]")
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(chains), "-map", "[out]", out + ".wav"],
    check=True,
)

shift, new = 0.0, []
for i, l in enumerate(lines):
    start, end = l["start"] + shift, l["end"] + shift
    if i in swaps:
        length = duration(swaps[i])
        shift += length - (l["end"] - l["start"])
        end = start + length
    new.append({"index": i, "text": script[i]["text"], "start": round(start, 3), "end": round(end, 3)})
json.dump({"lines": new}, open(out + ".json", "w"))
print(f"{len(swaps)} lines swapped, {duration(out + '.wav'):.1f} s")
