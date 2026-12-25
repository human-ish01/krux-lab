"""The voice studio. Reads episodes/<episode>/lines.json, records, checks every take and keeps the best.

  python record.py s01e01                    record what is new or changed
  python record.py s01e01 --retake s-02      four more takes of a line, then choose again
  python record.py s01e01 --approve s-02     the owner said yes: this take is never overwritten
  python record.py s01e01 --unapprove s-02   the owner changed their mind

A line: {"id","who","text","emotion","direction","takes"} and, if useful, "want": loud, quiet, high, slow, quick, whisper, alive or flat.
"spoken" is what the voice is given when it differs from the caption, e.g. "(sigh) I miss the noise."
"alt": true also keeps the second-best take, as <id>-alt.
Speakers live in cast/<who>/. Words in banned.txt are refused. Breeze must be running (Cutebot starts it).
The checks cannot hear whether the acting is good. The owner's ears decide that.
"""
import argparse, hashlib, json, re, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from breeze import CFG, save, speak
HERE = Path(__file__).resolve().parent
EPISODES = HERE.parent.parent / "episodes"
PROJECTS = Path.home() / "Desktop/Projects"
SOUND_PY = PROJECTS / "duplex-voice/breeze-tts/.venv/Scripts/python.exe"  # has librosa
WORDS_PY = PROJECTS / "cutebot/hub/.venv/Scripts/python.exe"               # has speech-to-text
SPREAD = json.loads((HERE / "tone_spread.json").read_text())
TOO_FAR, MOST_TAKES = 7.5, 12
NUM = dict(zip("0 1 2 3 4 5 6 7 8 9 10".split(), "zero one two three four five six seven eight nine ten".split())) | {"12": "twelve", "30": "thirty"}
LAUGH = {"ha", "haha", "hahaha", "hah", "heh", "hehe", "oh", "ah", "ooh", "hmm", "mm", "uh", "um", "huh"}
WANT = {"quiet": lambda d: -d["loud_db"], "loud": lambda d: d["loud_db"], "high": lambda d: d["pitch"], "slow": lambda d: d["seconds"],
        "quick": lambda d: -d["seconds"], "whisper": lambda d: -d["voiced"], "alive": lambda d: d.get("move", 0), "flat": lambda d: -d.get("move", 0)}

# A line that asks for a whisper or for life gets more takes until one really is that, and only such takes may win.
MUST = {"whisper": lambda d: d["voiced"] <= .5, "alive": lambda d: d.get("move", 0) >= 3}

def read(p, other=None): return json.loads(p.read_text(encoding="utf-8")) if p.exists() else other
def write(p, x): p.write_text(json.dumps(x, indent=1, ensure_ascii=False), encoding="utf-8")

ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def words(n):  # 648 -> six hundred forty eight, the way the lines write it
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + (" " + ONES[n % 10] if n % 10 else "")
    for size, name in ((10**6, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= size: return words(n // size) + " " + name + (" " + words(n % size) if n % size else "")
SAME = {"ok": "okay", "anymore": "any more", "grandad": "grandpa", "granddad": "grandpa"}
def plain(t):
    t = re.sub(r"\(.*?\)", "", t.lower()).replace("’", "'").replace("+", " plus ")
    t = re.sub(r"(?<=\d),(?=\d{3}\b)", "", t)
    t = re.sub(r"\d+", lambda m: f" {words(int(m[0]))} " if len(m[0]) < 10 else m[0], t)
    t = re.sub(r"[a-z]+", lambda m: SAME.get(m[0], m[0]), t)
    return [w for w in (NUM.get(w, w) for w in re.sub(r"[^a-z0-9' ]", " ", t).split()) if w not in LAUGH]

def refuse(lines):
    banned = {w.strip().lower() for w in (HERE / "banned.txt").read_text(encoding="utf-8").splitlines() if w.strip() and w[0] != "#"}
    bad = []
    for l in lines:
        hits = [w for w in re.findall(r"[^\W\d_]+", l["text"].lower()) if w in banned or not w.isascii()]
        if hits: bad.append(f"{l['id']}: change the word {', '.join(hits)}")
        if not (HERE / "cast" / l["who"] / "voice.json").exists(): bad.append(f"{l['id']}: no voice called {l['who']}")
    if len({l["id"] for l in lines}) != len(lines): bad.append("two lines have the same id")
    if bad: sys.exit("Nothing recorded.\n" + "\n".join(bad))

def far(a, b): return sum(((x - y) / s) ** 2 for x, y, s in zip(a, b, SPREAD)) ** 0.5
def zs(xs):
    m = sum(xs) / len(xs); sd = (sum((x - m) ** 2 for x in xs) / len(xs)) ** 0.5 + 1e-6
    return [(x - m) / sd for x in xs]

def check(folder):
    jobs = [[str(WORDS_PY), "-B", str(HERE / "hear.py"), str(folder)], [str(SOUND_PY), "-B", str(HERE / "measure.py"), str(folder)]]
    with ThreadPoolExecutor(2) as p: list(p.map(lambda c: subprocess.run(c, check=True), jobs))
    h, s = read(folder / "heard.json"), read(folder / "sound.json")
    return {k: {**s[k], **h[k]} for k in s}

def wrong_words(l, d): return plain(d["text"]) != plain(l["text"])
def warnings(l, d, tone):
    w = []
    if d["clipped"] or d["end_db"] > -20: w.append("cut off or distorted")
    if not 0.1 < d["seconds"] / len(plain(l["text"])) < 1.6: w.append("odd length")
    if tone and far(d["mfcc"], tone) > TOO_FAR: w.append("sounds unlike the speaker")
    return w

TRIM = """import sys,numpy as np,soundfile as sf
x,r=sf.read(sys.argv[1],dtype='int16');a=np.abs(x.astype(int));on=np.flatnonzero(a>max(a.max()*0.006,12))
p=int(.05*r);i,j=on[0]-p,on[-1]+p+1
sf.write(sys.argv[2],np.concatenate([np.zeros(max(0,-i),'int16'),x[max(0,i):j],np.zeros(max(0,j-len(x)),'int16')]),r,subtype='PCM_16')"""

def keep(take, wav):
    subprocess.run([str(SOUND_PY), "-c", TRIM, str(take), str(wav)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-c:a", "libmp3lame", "-q:a", "3", str(wav.with_suffix(".mp3"))], check=True)

def main():
    a = argparse.ArgumentParser(); a.add_argument("episode")
    for f in ("--only", "--retake", "--approve", "--unapprove"): a.add_argument(f, nargs="+", default=[])
    a = a.parse_args()
    ep = EPISODES / a.episode; out = ep / "voice"; out.mkdir(exist_ok=True)
    lines = read(ep / "lines.json") or sys.exit(f"no lines.json in {ep}")
    report = read(out / "report.json", {})
    unknown = set(a.only + a.retake + a.approve + a.unapprove) - {l["id"] for l in lines}
    if unknown: sys.exit("no such line: " + ", ".join(sorted(unknown)))
    if a.approve or a.unapprove:
        for i in a.approve + a.unapprove:
            if "take" not in report.get(i, {}): sys.exit(f"{i} has no recording yet")
            report[i]["approved"] = i in a.approve
        return write(out / "report.json", report)
    refuse(lines)
    todo = []
    for l in lines:
        cast = HERE / "cast" / l["who"]; v = read(cast / "voice.json")
        key = hashlib.sha256("|".join([l["who"], l["text"], l["emotion"], l["direction"], l.get("want", "")] + ([l["spoken"]] if "spoken" in l else []) + ([f"cfg{CFG}"] if CFG != "1" else [])).encode() + (cast / v["voice_clip"]).read_bytes()).hexdigest()[:8]
        old = report.get(l["id"], {}); l["key"] = key
        if a.only and l["id"] not in a.only: continue
        if a.retake and l["id"] not in a.retake: continue
        same = old.get("key") == key and "take" in old and (out / f"{l['id']}.wav").exists()
        if old.get("approved"):
            if not same or a.retake: print(f"{l['id']}: approved, so left alone. Use --unapprove {l['id']} first to change it.")
            continue
        if same and not a.retake: continue
        l["upto"] = l.get("takes", 4)
        if a.retake: l["upto"] = max(l["upto"], old.get("tried", 0) if old.get("key") == key else 0) + 4
        todo.append(l)
    if not todo: return print("Nothing new to record.")
    names = list(dict.fromkeys(l["who"] for l in todo)); jobs = {}; pool = ThreadPoolExecutor(1)
    stem = lambda l: f"{l['id']}_{l['key']}"
    def make(who, some):
        cast = HERE / "cast" / who; v = read(cast / "voice.json")
        for l in some:
            for n in range(1, l["upto"] + 1):
                f = out / "takes" / who / f"{stem(l)}~{n}.wav"
                if not f.exists(): save(f, speak(l.get("spoken", l["text"]), f"{l['emotion']}. {l['direction']}", n, cast / v["voice_clip"], v["words_in_clip"]))
    for who in names:  # one voice is checked while the next one records
        make(who, [l for l in todo if l["who"] == who]); jobs[who] = pool.submit(check, out / "takes" / who)
    for who in names:
        mine, data = [l for l in todo if l["who"] == who], jobs[who].result()
        cast = HERE / "cast" / who; v = read(cast / "voice.json")
        if "tone" not in v and len(data) >= 20:  # first real use: learn this speaker's usual tone
            v["tone"] = [sorted(c)[len(c) // 2] for c in zip(*[d["mfcc"] for d in data.values()])]; write(cast / "voice.json", v)
        tone = v.get("tone")
        takes = lambda l: [k for k in data if k.rsplit("~", 1)[0] == stem(l)]
        clean = lambda l: [k for k in takes(l) if not wrong_words(l, data[k]) and not warnings(l, data[k], tone)]
        real = lambda l, ks: [k for k in ks if MUST.get(l.get("want"), lambda d: True)(data[k])]
        while bad := [l for l in mine if not real(l, clean(l)) and l["upto"] < MOST_TAKES]:
            for l in bad: l["upto"] = min(l["upto"] + 4, MOST_TAKES)
            make(who, bad); data = check(out / "takes" / who)
        for l in mine:
            ks = takes(l); ok = clean(l) or [k for k in ks if not wrong_words(l, data[k])]
            short = not ok and len(plain(l["text"])) <= 2  # speech-to-text is unreliable on one word: go by length and loudness
            if short: ok = [k for k in ks if not data[k]["clipped"] and .25 < data[k]["seconds"] < 3 and data[k]["loud_db"] > -45]
            ok = real(l, ok) or ok
            if l.get("want") == "loud" and ok: top = max(data[k]["loud_db"] for k in ok); ok = [k for k in ok if data[k]["loud_db"] > top - 2.5]
            row = {k: l[k] for k in ("who", "text", "emotion", "direction", "key")} | {"tried": len(ks), "clean": len(clean(l)), "approved": False, "cfg": CFG}
            if ok:
                w = WANT.get(l.get("want"), lambda d: 0); dist = [far(data[k]["mfcc"], tone) if tone else 0 for k in ok]
                score = [x - y + z for x, y, z in zip(zs([data[k]["clear"] for k in ok]), zs(dist), zs([w(data[k]) for k in ok]))]
                order = sorted(range(len(ok)), key=lambda i: -score[i]); i = order[0]; best = ok[i]; wav = out / f"{l['id']}.wav"
                keep(out / "takes" / who / f"{best}.wav", wav)
                if l.get("alt") and len(ok) > 1:
                    row["alt_take"] = int(ok[order[1]].rsplit("~", 1)[1]); keep(out / "takes" / who / f"{ok[order[1]]}.wav", out / f"{l['id']}-alt.wav")
                with wave.open(str(wav)) as f: row["seconds"] = round(f.getnframes() / f.getframerate(), 2)
                d = data[best]
                row |= {"take": int(best.rsplit("~", 1)[1]), "clarity": round(d["clear"], 2), "distance_from_speaker": round(dist[i], 1),
                        "pitch_hz": round(d["pitch"]), "loudness_db": round(d["loud_db"], 1), "warnings": warnings(l, d, tone) + ([f"very short line, words not confirmed (heard: {d['text']})"] if short else [])}
            else:
                row["warnings"] = ["no take had every word right"]; row["heard"] = [data[k]["text"] for k in ks]
            report[l["id"]] = row; write(out / "report.json", report)
            print(f"{l['id']}: {row['clean']}/{row['tried']} clean, take {row.get('take', 'NONE')}, {row.get('seconds', '-')} s {'; '.join(row['warnings'])}", flush=True)

if __name__ == "__main__":
    main()
