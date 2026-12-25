"""Acting check with numbers, from the measurements record.py already made: python acting.py EPISODE [LINE ...]
A shout must be 4 dB above that speaker's median, a whisper mostly unvoiced (0.5 or less), a joyful line must move.
It also names any clean take that would pass where the chosen one does not."""
import re, sys
from statistics import median
from record import EPISODES, HERE, far, read, warnings, wrong_words
ep = EPISODES / sys.argv[1]; lines = read(ep / "lines.json"); rep = read(ep / "voice/report.json", {})
data = {}; tone = {}
for w in {l["who"] for l in lines}:
    f = ep / "voice/takes" / w
    if (f / "sound.json").exists() and (f / "heard.json").exists():
        h, s = read(f / "heard.json"), read(f / "sound.json"); data[w] = {k: {**s[k], **h[k]} for k in s if k in h}
        tone[w] = read(HERE / "cast" / w / "voice.json").get("tone")
chosen = {i: data[r["who"]].get(f"{i}_{r['key']}~{r['take']}") for i, r in rep.items() if "take" in r and r["who"] in data}
mid = {w: {k: median(d[k] for i, d in chosen.items() if d and rep[i]["who"] == w) for k in ("loud_db", "move")} for w in data if any(rep[i]["who"] == w for i in chosen)}
def flat(l, d):
    t = (l["emotion"] + " " + l["direction"]).lower(); m = mid[l["who"]]; bad = []
    if l.get("want") == "loud" and d["loud_db"] < m["loud_db"] + 4: bad.append(f"shout only {d['loud_db'] - m['loud_db']:+.1f} dB")
    if l.get("want") == "whisper" and d["voiced"] > .5: bad.append(f"whisper voiced {d['voiced']:.2f}")
    if re.search(r"\bjoy\b|excited|relief|delighted|playful|laugh", t) and "no joy" not in t and l.get("want") not in ("slow", "quiet", "flat") and d["move"] < max(3, m["move"]): bad.append(f"joy, move {d['move']:.1f}")
    if l.get("want") == "alive" and d["move"] < 3: bad.append(f"should be alive, move {d['move']:.1f}")
    return bad
for l in lines:
    i = l["id"]; r = rep.get(i, {}); d = chosen.get(i)
    if len(sys.argv) > 2 and i not in sys.argv[2:]: continue
    if not d: print(f"{i} {l['who']:10} NO TAKE {r.get('heard', '')}"); continue
    bad = flat(l, d); note = ""
    if bad:
        ks = [k for k, x in data[l["who"]].items() if k.rsplit("~", 1)[0] == f"{i}_{r['key']}" and not wrong_words(l, x) and not warnings(l, x, tone[l["who"]]) and not flat(l, x)]
        note = "  FLAT: " + ", ".join(bad) + (f" (takes that pass: {', '.join(k.rsplit('~', 1)[1] for k in ks)})" if ks else " (no take passes)")
    print(f"{i} {l['who']:10} t{r['take']:<2} {r['clean']}/{r['tried']} {r['seconds']:4.1f}s pitch {d['pitch']:3.0f} loud {d['loud_db']:5.1f} move {d['move']:3.1f} voiced {d['voiced']:.2f} {l.get('want', '-'):7}{' WARN ' + '; '.join(r['warnings']) if r['warnings'] else ''}{note}")
