"""Four hard lines at the current BREEZE_CFG, four takes each, measured. python compare_cfg.py EPISODE LINE LINE ..."""
import json, sys, time
from breeze import CFG, save, speak
from record import EPISODES, HERE, check, far, read, wrong_words
lines = {l["id"]: l for l in read(EPISODES / sys.argv[1] / "lines.json")}; out = HERE / f"cast/_candidates/cfg-test/cfg{CFG}"; t = time.time()
for i in sys.argv[2:]:
    l = lines[i]; c = HERE / "cast" / l["who"]; v = read(c / "voice.json")
    for n in range(1, 5):
        f = out / f"{i}~{n}.wav"
        if not f.exists(): save(f, speak(l.get("spoken", l["text"]), f"{l['emotion']}. {l['direction']}", n, c / v["voice_clip"], v["words_in_clip"]))
print(f"cfg {CFG}: recorded in {time.time() - t:.0f} s")
for k, d in sorted(check(out).items()):
    l = lines[k.split("~")[0]]; v = read(HERE / "cast" / l["who"] / "voice.json")
    print(f"{k} {'ok ' if not wrong_words(l, d) else 'BAD'} {d['seconds']:4.1f}s loud {d['loud_db']:6.1f} peak {d['peak']:.2f} pitch {d['pitch']:4.0f} move {d['move']:4.1f} voiced {d['voiced']:.2f} clear {d['clear']:.2f} far {far(d['mfcc'], v['tone']):.1f} clip {d['clipped']} end {d['end_db']:.0f}" + (f" | {d['text']}" if wrong_words(l, d) else ""))
