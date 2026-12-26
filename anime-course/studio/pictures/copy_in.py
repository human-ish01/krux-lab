"""Copies the newest version of every picture of an episode out of the local Coframe library.  python studio/pictures/copy_in.py s03e22 [cost "what"]
Reads episodes/<ep>/cards.json (names e22xyz become pictures/xyz.jpg). With a cost it is added to studio/budget.json."""
import json, re, sys
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]; LIB = Path.home() / "Desktop/Projects/coframestudio-main/connector/data/library/Episode_1_Hello_World_sharp_cinematic_k8nf/all/scenes"
ep = sys.argv[1]; out = R / "episodes" / ep / "pictures"; out.mkdir(exist_ok=True)
for c in json.loads((R / "episodes" / ep / "cards.json").read_text(encoding="utf-8")):
    f = max(LIB.glob(c["handle"] + "_frame_v*.png"), key=lambda x: int(re.search(r"v(\d+)\.png", x.name)[1])); Image.open(f).convert("RGB").save(out / (c["name"][3:] + ".jpg"), quality=91)
print(len(list(out.iterdir())), "pictures")
if len(sys.argv) > 3:
    p = R / "studio/budget.json"; b = json.loads(p.read_text(encoding="utf-8")); k = [k for k, v in b.items() if isinstance(v, list)][-1]; usd = float(sys.argv[2])
    b[k].append(dict(date=__import__("datetime").date.today().isoformat(), what=sys.argv[3], usd=usd)); b["spent_estimate"] = round(b["spent_estimate"] + usd, 2); p.write_text(json.dumps(b, ensure_ascii=False, indent=1), encoding="utf-8"); print("total", b["spent_estimate"])
