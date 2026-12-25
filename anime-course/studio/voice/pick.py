"""Choose a take by hand: python pick.py EPISODE LINE=TAKE ... (LINE:alt=TAKE sets the second choice). The take must exist for the line as it is in lines.json."""
import sys, wave
from record import CFG, EPISODES, HERE, far, keep, read, warnings, write
import hashlib
ep = EPISODES / sys.argv[1]; out = ep / "voice"; rep = read(out / "report.json"); L = {l["id"]: l for l in read(ep / "lines.json")}
for a in sys.argv[2:]:
    i, n = a.split("="); i, alt = i.split(":")[0], ":alt" in i; l = L[i]; cast = HERE / "cast" / l["who"]; v = read(cast / "voice.json")
    cfg = rep[i].get("cfg", CFG)
    key = hashlib.sha256("|".join([l["who"], l["text"], l["emotion"], l["direction"], l.get("want", "")] + ([l["spoken"]] if "spoken" in l else []) + ([f"cfg{cfg}"] if cfg != "1" else [])).encode() + (cast / v["voice_clip"]).read_bytes()).hexdigest()[:8]
    if alt and "/" in n: key, n = n.split("/")
    k = f"{i}_{key}~{n}"; t = out / "takes" / l["who"]; wav = out / f"{i}{'-alt' if alt else ''}.wav"; keep(t / f"{k}.wav", wav)
    if alt: rep[i]["alt_take"] = f"{key}/{n}"
    else:
        d = {**read(t / "sound.json")[k], **read(t / "heard.json")[k]}
        with wave.open(str(wav)) as f: sec = round(f.getnframes() / f.getframerate(), 2)
        rep[i] |= {x: l[x] for x in ("text", "emotion", "direction")} | {"key": key, "take": int(n), "picked_by_hand": True, "seconds": sec, "clarity": round(d["clear"], 2), "distance_from_speaker": round(far(d["mfcc"], v["tone"]), 1), "pitch_hz": round(d["pitch"]), "loudness_db": round(d["loud_db"], 1), "warnings": warnings(l, d, v["tone"])}
    print(i, "alt" if alt else "", k, rep[i]["seconds"], rep[i]["warnings"])
write(out / "report.json", rep)
