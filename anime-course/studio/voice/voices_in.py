"""Puts finished voices into their episodes and builds them. Only what NOTES.md in the recording folder calls FINAL.
  python studio/voice/voices_in.py s02e14 s02e15 ..."""
import json, re, shutil, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; REC = Path.home() / "Desktop/krux-lab/anime-course"
final = set(re.findall(r"^- (s\d+e\d+): FINAL", (REC / "studio/voice/NOTES.md").read_text(encoding="utf-8"), re.M))
for ep in sys.argv[1:]:
    src, dst = REC / "episodes" / ep, ROOT / "episodes" / ep
    if ep not in final: print(ep, "not final yet"); continue
    lines = json.loads((src / "lines.json").read_text(encoding="utf-8")); miss = [l["id"] for l in lines if not (src / "voice" / f"{l['id']}.mp3").exists()]
    old = json.loads((dst / "lines.json").read_text(encoding="utf-8")); new = {l["id"]: l["text"] for l in lines}; diff = [l["id"] for l in old if new.get(l["id"]) != l["text"]]
    if miss: print(ep, "voices missing:", miss); continue
    if diff: print(ep, "text differs from the edit, look at:", diff)
    (dst / "voice").mkdir(exist_ok=True)
    for f in [*(src / "voice").glob("*.mp3"), src / "voice/report.json"]: shutil.copy2(f, dst / "voice")
    shutil.copy2(src / "lines.json", dst)
    for c in ([ROOT / f"studio/edit/{ep}.py"], [ROOT / "studio/studio.py", "build", ep]):
        r = subprocess.run([sys.executable, *map(str, c)], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode: print(ep, "FAILED", (r.stdout + r.stderr)[-500:]); break
    else: print(ep, len(lines), "voices in,", r.stdout.strip().splitlines()[-1])
