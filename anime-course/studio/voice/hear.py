"""Speech-to-text on every WAV in a folder: hear.py FOLDER. Run with Cutebot's Python. Writes FOLDER/heard.json."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
snap = Path.home() / ".cache/huggingface/hub/models--Systran--faster-whisper-small.en/snapshots"
m = WhisperModel(str(next(snap.iterdir())), device="cpu", compute_type="int8", cpu_threads=4)
folder = Path(sys.argv[1]); done = folder / "heard.json"
out = json.loads(done.read_text()) if done.exists() else {}
for p in sorted(folder.glob("*.wav")):
    if p.stem in out: continue
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-af", "loudnorm", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    seg = list(m.transcribe(np.frombuffer(raw, np.float32), language="en", condition_on_previous_text=False)[0])
    out[p.stem] = dict(text=" ".join(s.text.strip() for s in seg), clear=float(np.mean([s.avg_logprob for s in seg])) if seg else -9)
(folder / "heard.json").write_text(json.dumps(out, indent=1))
