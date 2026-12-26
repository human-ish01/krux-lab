"""The studio tool: check, build, status, verdict. Plain Python, nothing to install.
  python studio/studio.py check [episode]
  python studio/studio.py build s01e01
  python studio/studio.py series          the series player, watch/index.html (add "all" to build every episode first)
  python studio/studio.py status
  python studio/studio.py verdict "thing" yes|no "their words"
"""
import base64, datetime, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / "studio"
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
BEATS = {"sound", "stop", "wait", "say", "shot", "hush", "red", "out", "bright", "title", "play"}


ENGINE = ["dots", "sharp", "play", "play2", "play3", "play4", "play5"]   # the files of the sharp player, in this order


def banned():
    f = STUDIO / "voice" / "banned.txt"
    words = [l.strip() for l in f.read_text(encoding="utf-8").splitlines() if l.strip() and l[0] != "#"] if f.exists() else []
    return {w.lower() for w in words} | {"bhaiya", "chhoti", "didi", "chamakpur"}


def seconds(part, lines):
    """Running time: the pauses in the edit plus the recorded voices, or a guess while a voice is missing."""
    t = 0
    for b in part["beats"]:
        t += b.get("wait", 0) + b.get("about", 8 if b.get("goal") else 0)
        if "say" in b and not b.get("over"):
            words = len(lines.get(b["say"], {}).get("text", "").split())
            t += lines.get(b["say"], {}).get("seconds") or .5 + words / 2.4
    return t


def check(eid):
    ep, bad, note = ROOT / "episodes" / eid, [], []
    data, cast = load(ep / "episode.json"), load(STUDIO / "cast.json")
    lines = {l["id"]: l for l in load(ep / "lines.json")}
    threads, no = {t["id"] for t in load(STUDIO / "threads.json")}, banned()
    for i, l in lines.items():
        words = re.findall(r"[a-z']+", l["text"].lower())
        for w in words:
            if w in no:
                bad.append(f"line {i}: '{w}' is a word the voice can't say")
        if len(words) > 14:
            bad.append(f"line {i}: {len(words)} words. Nobody talks like that, split it")
        if re.search(r"[^\x00-\x7f]", l["text"]):
            bad.append(f"line {i}: use plain letters and marks only")
        who = re.sub(r"-\w\d$", "", l["who"])
        if who not in cast:
            bad.append(f"line {i}: nobody called '{l['who']}' in cast.json")
        elif cast[who].get("voice_state") != "approved":
            note.append(f"{who}'s voice is not approved yet")
        if not (ep / "voice" / f"{i}.mp3").exists():
            note.append(f"line {i}: not recorded yet")
    for p in data["parts"]:
        n = p["id"]
        if len(set(p.get("feel", []))) < 3:
            bad.append(f"{n}: say three different feelings, start, middle and end")
        for t in p.get("threads", []):
            if t not in threads:
                bad.append(f"{n}: detail '{t}' is planted but has no payoff in threads.json")
        for b in p["beats"]:
            if not BEATS & set(b):
                bad.append(f"{n}: I don't know this step: {b}")
            if "say" in b and b["say"] not in lines:
                bad.append(f"{n}: line '{b['say']}' is not in lines.json")
            if b.get("shot") and b["shot"] not in data["shots"]:
                bad.append(f"{n}: there is no shot called '{b['shot']}'")
            if b.get("sound") and not (ep / "sound" / f"{b['sound']}.mp3").exists():
                bad.append(f"{n}: sound '{b['sound']}' is missing")
        s = seconds(p, lines)
        if abs(s - p["target_seconds"]) > .3 * p["target_seconds"]:
            bad.append(f"{n}: about {s:.0f} s, but the plan says {p['target_seconds']} s")
    for name, s in data["shots"].items():
        if not (ep / "pictures" / f"{s['picture']}.jpg").exists():
            bad.append(f"shot {name}: picture '{s['picture']}' is missing")
        x = s["cam"]
        for cx, cy, z in (x[:3], x[3:]):
            if z < 1 or z > 2.6:
                bad.append(f"shot {name}: zoom {z} shows the edge or gets blurry")
    used = {b["shot"] for p in data["parts"] for b in p["beats"] if b.get("shot")}
    note += [f"shot {x} is never used" for x in data["shots"] if x not in used]
    money = load(STUDIO / "budget.json")
    if money["spent_estimate"] >= money["approved"]:
        note.append("budget: used up. Ask before making any picture")
    return bad, sorted(set(note))


def pictures(ep, data, beats, uri):
    """Every picture the film shows, and the cut-out pieces that move on top of it."""
    names = {data["shots"][b["shot"]]["picture"] for b in beats if b.get("shot")}
    if any(b.get("play") == "chain" for b in beats):
        names |= {n["picture"] for n in data["chain"]}
    pieces = {l["picture"] for n in names for l in data["motion"].get(n, {}).get("layers", [])}
    return {n: uri(ep / "pictures" / f"{n}.jpg", "image/jpeg") for n in sorted(names)} | {n: uri(ep / "pictures" / f"{n}.png", "image/png") for n in sorted(pieces)}


def scene_sounds(played):
    """The sounds that the hands-on scenes play by themselves ('s:tick' in their code)."""
    engine = "\n".join((STUDIO / "player" / f"{f}.js").read_text(encoding="utf-8") for f in ENGINE)
    heads = [*re.finditer(r"^  (\w+): \{", engine, re.M)]
    ends = [m.start() for m in heads[1:]] + [len(engine)]
    return {s for m, end in zip(heads, ends) if m[1] in played for s in re.findall(r"['\"`]s:(\w+)", engine[m.start():end])}


def build(eid):
    bad, _ = check(eid)
    if bad:
        sys.exit("Not built. Fix these first:\n  " + "\n  ".join(bad))
    ep = ROOT / "episodes" / eid
    data = load(ep / "episode.json")
    lines = {l["id"]: l for l in load(ep / "lines.json")}
    uri = lambda p, m: f"data:{m};base64," + base64.b64encode(p.read_bytes()).decode()
    beats = [b for p in data["parts"] for b in p["beats"]]
    said = {b["say"] for b in beats if b.get("say")}
    voice = {i: ep / "voice" / f"{i}.mp3" for i in sorted(said)}
    sounds = {b["sound"] for b in beats if b.get("sound")}
    if data.get("player") == "sharp":
        sounds |= {f.stem for s in scene_sounds({b["play"] for b in beats if b.get("play")}) for f in [ep / "sound" / f"{s}.mp3", *(ep / "sound").glob(f"{s}[0-9].mp3")] if f.exists()}
    pack = {
        "episode": data,
        "lines": {i: {"text": lines[i]["text"], "who": re.sub(r"-\w\d$", "", lines[i]["who"])} for i in sorted(said)},
        "voice": {i: uri(p, "audio/mpeg") for i, p in voice.items() if p.exists()},
        "sound": {s: uri(ep / "sound" / f"{s}.mp3", "audio/mpeg") for s in sorted(sounds)},
        "pictures": pictures(ep, data, beats, uri),
    }
    player = data.get("player", "film")
    page = (STUDIO / "player" / f"{player}.html").read_text(encoding="utf-8")
    for mark, text in (("@TITLE", data["title"]), ("@ABOUT", data["about"]), ("@NAME", data["name"])):
        page = page.replace(mark, text)
    code = {"sharp": ENGINE}.get(player, [player])
    engine = "\n".join((STUDIO / "player" / f"{f}.js").read_text(encoding="utf-8") for f in code)
    r = subprocess.run(["node", "--check", "-"], input=engine.replace('"@PACK"', "{}"), capture_output=True, text=True, encoding="utf-8")   # the files share one page: two of them with the same name would stop the whole episode
    twice = {n for f in code for n in re.findall(r"^  (\w+): \{", (STUDIO / "player" / f"{f}.js").read_text(encoding="utf-8"), re.M)} if player == "sharp" else set()
    twice = {n for n in twice if len(re.findall(rf"^  {n}: \{{", engine, re.M)) > 1}
    if twice:
        sys.exit(f"Not built. Two hands-on scenes have the same name, the later one would replace the earlier one: {sorted(twice)}")
    if r.returncode:
        sys.exit("Not built. The player's files don't fit together:\n" + r.stderr[:500])
    page = page.replace("/*ENGINE*/", engine)
    page = page.replace('"@PACK"', json.dumps(pack).replace("</", "<\\/"))
    out = ep / "build" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"Built {out} ({out.stat().st_size / 1e6:.1f} MB)")


def series():
    """One page for everything: the seasons, the episodes, and the player around each built film."""
    import io
    from PIL import Image
    conf, seasons = load(STUDIO / "series.json"), []
    for s in conf["seasons"]:
        eps = []
        for e in episodes():
            m = re.match(rf"s{s['n']:02d}e(\d+)", e)
            if not m or not (ROOT / "episodes" / e / "build" / "index.html").exists():
                continue
            d, ep = load(ROOT / "episodes" / e / "episode.json"), ROOT / "episodes" / e
            pic = ep / "pictures" / f"{conf['covers'][e]}.jpg"
            small = io.BytesIO()
            Image.open(pic).convert("RGB").resize((640, 360), Image.LANCZOS).save(small, "JPEG", quality=80)
            said = {b["say"] for p in d["parts"] for b in p["beats"] if b.get("say")}
            if not all((ep / "voice" / f"{i}.mp3").exists() for i in said):
                continue        # an episode is shown when its voices are in, never silent
            about = d["about"].split(": ", 1)[-1]
            eps.append({"id": e, "season": s["n"], "n": int(m[1]), "title": d["name"], "about": about[0].upper() + about[1:], "parts": [p["target_seconds"] for p in d["parts"]],
                        "secs": sum(p["target_seconds"] for p in d["parts"]), "voices": all((ep / "voice" / f"{i}.mp3").exists() for i in said), "src": f"../episodes/{e}/build/index.html",
                        "thumb": "data:image/jpeg;base64," + base64.b64encode(small.getvalue()).decode(), "focus": conf["focus"].get(e, 50), "big": f"../episodes/{e}/pictures/{pic.name}"})
        seasons.append({**s, "eps": eps})
    page = (STUDIO / "player" / "series.html").read_text(encoding="utf-8").replace("@NEXT", conf["next"]).replace('"@SEASONS"', json.dumps(seasons).replace("</", "<\\/"))
    out = ROOT / "watch" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"Built {out}: {sum(len(s['eps']) for s in seasons)} episodes")


def episodes():
    return sorted(p.parent.name for p in (ROOT / "episodes").glob("*/episode.json"))


def main(a):
    cmd = a[0] if a else "status"
    if cmd == "check":
        fail = False
        for e in a[1:] or episodes():
            bad, note = check(e)
            fail |= bool(bad)
            print(f"{e}: {len(bad)} to fix, {len(note)} open")
            print("".join(f"  FIX   {x}\n" for x in bad) + "".join(f"  open  {x}\n" for x in note), end="")
        sys.exit(fail)
    elif cmd == "build":
        build(a[1])
    elif cmd == "series":
        if "all" in a:
            for e in episodes():
                if (ROOT / "episodes" / e / "sound").exists():
                    build(e)
        series()
    elif cmd == "verdict":
        if len(a) != 4 or a[2] not in ("yes", "no"):
            sys.exit(__doc__)
        f = STUDIO / "verdicts.json"
        v = load(f) + [{"date": str(datetime.date.today()), "thing": a[1], "verdict": a[2], "words": a[3]}]
        f.write_text("[\n" + ",\n".join(" " + json.dumps(x, ensure_ascii=False) for x in v) + "\n]\n", encoding="utf-8")
        print("Written down.")
    elif cmd == "status":
        for e in episodes():
            d = load(ROOT / "episodes" / e / "episode.json")
            bad, note = check(e)
            done = sum(p["target_seconds"] for p in d["parts"])
            print(f"{e}: {len(d['parts'])} parts, {done} of {d['target_seconds']} s written, {len(bad)} to fix, {len(note)} open")
        m = load(STUDIO / "budget.json")
        print(f"Pictures: about ${m['spent_estimate']:.2f} spent, ${m['approved']:.2f} approved")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
