"""Breeze with stronger guidance (cfg_scale above 1) on port 7861, for recording only. Cutebot must be off: both do not fit on the card.
Run with Breeze's Python from Desktop/Projects/duplex-voice/breeze-tts. Like Cutebot's breeze_lean.py, but it keeps the two-branch mode
and drops the plain one. It changes nothing in duplex-voice."""
import json, os, sys, tempfile
from pathlib import Path
os.environ.setdefault("TORCHINDUCTOR_USE_STATIC_CUDA_LAUNCHER", "0")
sys.path.insert(0, os.getcwd())
from breeze_infer import api
p = json.loads(Path(api.FAST_CONFIG).read_text(encoding="utf-8")); s = p["stages"]
p["name"], p["service"]["cfg_scales"] = "strong", [4.0]
s["backbone_prefill"]["graphs"] = [g for g in s["backbone_prefill"]["graphs"] if g["branch_batch_size"] == 2]
s["backbone_decode"]["graphs"], s["depth_decoder"]["graphs"] = [{"branch_batch_size": 2}], [{"batch_size": 2}]
f = Path(tempfile.gettempdir()) / "breeze-strong.json"; f.write_text(json.dumps(p), encoding="utf-8")
if __name__ == "__main__":
    api.FAST_CONFIG = f
    sys.argv = ["breeze_infer.api", str(Path("..") / "models" / "Breeze-TTS-2"), "--host", "127.0.0.1", "--port", "7861", "--fast-all"]
    api.main()
