"""Builds an episode and plays every part of it at the same time, wide and as a phone. Prints errors and slow parts, makes contact sheets.
  python studio/tests/play_all.py s01e07 [--voices] [--jobs 4] [--parts p02 p05]
--voices first copies voice/*.mp3, report.json and lines.json from the recording folder (VOICES, default Desktop/krux-lab/anime-course).
Pictures go to OUT/<episode> (default: the temp folder). Set CHROME and PLAYWRIGHT if they are not where this file looks."""
import argparse, json, os, shutil, socket, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]; HOME = Path.home()
VOICES = Path(os.environ.get("VOICES", HOME / "Desktop/krux-lab/anime-course"))
env = dict(os.environ, PYTHONIOENCODING="utf-8")
env.setdefault("CHROME", "C:/Program Files/Google/Chrome/Application/chrome.exe")
if os.name == "nt": env.setdefault("GL", "card")   # draw with the graphics card; GL=soft draws with the processor: slow, only for when the card is recording voices
env.setdefault("PLAYWRIGHT", str(HOME / "Desktop/Projects/cutebot/hub/tools/node_modules/playwright"))
a = argparse.ArgumentParser(); a.add_argument("ep"); a.add_argument("--voices", action="store_true"); a.add_argument("--jobs", type=int, default=3); a.add_argument("--parts", nargs="*")
a = a.parse_args()
lock = socket.socket()                 # the test folders zz-* are shared: a second test waits until the first one has ended
while True:
    try: lock.bind(("127.0.0.1", 47311)); break
    except OSError: time.sleep(3)
ep = a.ep; out = Path(os.environ.get("OUT", tempfile.gettempdir())) / ep; shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True); env["OUT"] = str(out)
run = lambda *c, **k: subprocess.run([str(x) for x in c], cwd=ROOT, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace", creationflags=getattr(subprocess, "BELOW_NORMAL_PRIORITY_CLASS", 0), **k)   # low priority: a recording or a voice check goes first
if a.voices:
    src, dst = VOICES / "episodes" / ep, ROOT / "episodes" / ep
    (dst / "voice").mkdir(exist_ok=True); lines = json.loads((src / "lines.json").read_text(encoding="utf-8"))
    missing = [l["id"] for l in lines if not (src / "voice" / f"{l['id']}.mp3").exists()]
    if missing: sys.exit(f"voices still missing: {missing}")
    for f in [*(src / "voice").glob("*.mp3"), src / "voice/report.json"]: shutil.copy2(f, dst / "voice")
    shutil.copy2(src / "lines.json", dst)
edit = ROOT / f"studio/edit/{ep}.py"   # Episode 1 is older: its episode.json was written by hand
for c in ([edit] if edit.exists() else None, ["studio/studio.py", "build", ep]):
    if not c: continue
    r = run(sys.executable, *c); print((r.stdout + r.stderr).strip())
    if r.returncode: sys.exit(1)
parts = a.parts or [p["id"] for p in json.loads((ROOT / "episodes" / ep / "episode.json").read_text(encoding="utf-8"))["parts"]]
for p in parts:
    if not edit.exists():
        zz = ROOT / "episodes" / f"zz-{p}"; shutil.rmtree(zz, ignore_errors=True); shutil.copytree(ROOT / "episodes" / ep, zz, ignore=shutil.ignore_patterns("build"))
        d = json.loads((zz / "episode.json").read_text(encoding="utf-8")); d["parts"] = [x for x in d["parts"] if x["id"] == p]; (zz / "episode.json").write_text(json.dumps(d), encoding="utf-8")
    for c in ([edit, p] if edit.exists() else None, ["studio/studio.py", "build", f"zz-{p}"]):
        if not c: continue
        r = run(sys.executable, *c)
        if r.returncode: sys.exit(f"{p}: {r.stdout}{r.stderr}")
def play(job):
    p, (name, w, h) = job; t = time.time()
    r = run("node", "studio/tests/hands.js", f"zz-{p}", w, h, f"{p}-{name}", 240); (out / f"{p}-{name}.log").write_text(r.stdout + r.stderr, encoding="utf-8")
    bad = [l for l in (r.stdout + r.stderr).splitlines() if any(x in l for x in ("ERR", "Error", "noclick", "rror:"))]
    shots = sorted(out.glob(f"{p}-{name}-[0-9][0-9].jpg")); per = 16 if name == "wide" else 20
    for i in range(0, len(shots), per): run(sys.executable, "studio/tests/sheet.py", out, f"{p}-{name}", i, min(i + per, len(shots)) - 1, 500 if name == "wide" else 200)
    return f"{p} {name}: {len(shots)} pictures, {time.time() - t:.0f} s{'' if r.returncode == 0 and time.time() - t < 239 else '  DID NOT FINISH'} {' | '.join(bad)[:400]}"
t0 = time.time(); jobs = [(p, s) for p in parts for s in (("wide", 1000, 563), ("phone", 412, 892))]
with ThreadPoolExecutor(a.jobs) as pool:
    for line in pool.map(play, jobs): print(line, flush=True)
for p in parts: shutil.rmtree(ROOT / "episodes" / f"zz-{p}", ignore_errors=True)
print(f"{time.time() - t0:.0f} s, pictures in {out}")
