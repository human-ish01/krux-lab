"""Plays many episodes one after another without anybody watching. An episode whose voices have just become final goes first.
  python studio/tests/season.py s02e10 s02e11 ... [--also s01e01-sharp s01e02 ...]
The first list is played with voices, as soon as NOTES.md in the recording folder says "- <id>: FINAL". The --also list fills the waiting time."""
import re, subprocess, sys, time
from pathlib import Path
ROOT, NOTES = Path(__file__).resolve().parents[2], Path.home() / "Desktop/krux-lab/anime-course/studio/voice/NOTES.md"
a = sys.argv[1:]; i = a.index("--also") if "--also" in a else len(a); want, also = a[:i], a[i + 1:]
def play(e, *more):
    r = subprocess.run([sys.executable, "studio/tests/play_all.py", e, *more, "--jobs", "2"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace"); t = (r.stdout + r.stderr).splitlines()
    bad = [l for l in t if re.search(r"DID NOT FINISH|ERR|rror|missing|noclick|Not built|FIX", l)]; print(f"PLAYED {e} {'with voices' if more else ''}: {t[-1] if t else 'nothing'} {'PROBLEMS: ' + ' / '.join(bad)[:600] if bad or r.returncode else 'no errors'}", flush=True)
while want or also:
    final = set(re.findall(r"^- (s\d+e\d+): FINAL", NOTES.read_text(encoding="utf-8"), re.M)); e = next((e for e in want if e in final), None)
    if e: want.remove(e); play(e, "--voices")
    elif also: play(also.pop(0))
    else: time.sleep(20)   # nothing to do: leave the processor to the recording
print("ALL PLAYED", flush=True)
