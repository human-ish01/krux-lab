"""Invent new speakers from written descriptions, three tries each. No real person's recording is used.
  python audition.py            make and measure every candidate (cast/_candidates/ep1)
  python audition.py --keep guard=2 clerk=1 ...   put the chosen try into cast/<who>/
"""
import json, shutil, sys
from pathlib import Path
from breeze import CFG, save, speak
from record import check, plain
HERE = Path(__file__).resolve().parent; OUT = HERE / ("cast/_candidates/ep1" + ("" if CFG == "1" else f"-cfg{CFG}"))
END = " A real person talking to someone right beside them, close to the microphone, natural breath, small imperfections, clear neutral English. Not reading aloud, not acting, not an announcer."
NEW = {  # who: (description, words of the first clip)
 "guard": ("A man of seventy. Dry, warm, tired, a little gravel in his voice. Slow, plain, no self-pity.", "I've had this chair for thirty years. It's a bad chair. But, well, it knows me."),
 "clerk": ("A man of twenty-four. Light young voice, unsure of himself, quiet, a little hesitant.", "Sorry, um, is this the right form? I think I filled in the wrong one again."),
 "coworker": ("A woman of forty. Flat, bored, low energy, not looking up from her screen. Medium low voice.", "It's on the second floor. It's always on the second floor. Just leave it there."),
 "mother": ("A woman of thirty-five. Kind and rushed, doing three things at once, a warm lively voice.", "Okay, shoes, bag, where's your other shoe? Come on, love, we're late again."),
 "son": ("A boy of eight. Small, soft, high child's voice. Gentle, a little shy, honest.", "I made this for you at school. It's not very good. You can keep it if you want."),
 "girl": ("A girl of six. Very young, tiny, high, round child's voice, bright and curious, a little clumsy with her words.", "Look, there's a bird on the roof! Is it sleeping? Can birds sleep standing up?"),
 "passenger": ("A man of forty-five. Low, sleepy, flat voice, half awake on a train, mumbling a little but clear.", "Hm? No, it's fine. I was just resting my eyes. Is this seat taken? No, go on."),
 "host": ("A woman of forty-five. A rich, warm, confident voice, relaxed and charming, enjoying every word, a smile in it.", "You came. All of you, you actually came. Do you know how long I've waited for this night?"),
 "engineer": ("A man of thirty. Quick, tense, breathy voice, talking low into a headset, worried.", "Wait, wait, go back. That number was fine a minute ago. Who touched it? Did you touch it?"),
 "nurse": ("A woman of twenty-six. Soft, gentle, tired young voice, quiet at night so nobody wakes up.", "He's sleeping now. You can sit with him if you like. Just be quiet, okay?"),
 "hoodman": ("A man of forty. Quiet, low, intimate, sad voice, almost under his breath, slow and tender.", "I kept your letters. I read them when it rains. I don't know why I'm telling you this."),
 "boy": ("A boy of sixteen. Low for his age but still young, soft, tired, warm, honest, a little husky. Speaks little.", "It's fine. I'm not hungry. You have it. I'll go and look at the river."),
 "father": ("A man of forty-two. Deep, dry, rough, tired village man's voice, few words, proud, holding things in.", "Sit down. The roof will hold. It held last winter, and it will hold this one."),
 "villagemother": ("A woman of thirty-eight. Soft, warm, worn-out, gentle voice, hiding how tired she is.", "Come inside, it's cold. I kept it warm for you. Eat slowly, there's no hurry."),
 "oldman": ("A man of seventy. Thin, cracked, trembling, tender voice, short of breath.", "We had a small house by the station. She used to sing when it rained."),
 "guru": ("A man of sixty-eight. Low, dry, rough, unhurried voice, very clever and very tired, someone who has not spoken to anyone for months. Dark humour, warmth buried deep.", "Sit where you like. The stone is cold everywhere. I don't get visitors. I prefer it that way."),
 "driver": ("A woman of thirty who drives trucks at night. Low, warm, a little hoarse voice, tired and dry and funny. Speaks bluntly, half annoyed, with real kindness she tries to hide.", "I have driven this road four hundred times. Nobody ever fell out of the sky on me. Sit down. Eat something."),
 "driver50": ("A woman of fifty-two who has driven a truck at night for half her life. Low, broad, hoarse voice, worn by dust and little sleep. Dry and funny, blunt, half annoyed, in no hurry. Real kindness she tries to hide.", "I have driven this road four hundred times. Nobody ever fell out of the sky on me. Sit down. Eat something."),
 "stonegirl": ("A girl of fourteen. Quick, bright, scratchy, bold voice with a bite in it. Talks fast, bossy and funny, hungry, tough on the outside, soft underneath.", "No, not that one, that one's mine. I saw it first. Are you going to eat that, or just look at it?"),
}
if __name__ == "__main__":
    if "--keep" in sys.argv:
        base = json.loads((HERE / "cast/machine-m1/voice.json").read_text(encoding="utf-8"))
        for pair in sys.argv[sys.argv.index("--keep") + 1:]:
            who, n = pair.split("="); d = HERE / "cast" / who; d.mkdir(exist_ok=True)
            shutil.copy(OUT / f"{who}-{n}.wav", d / "voice.wav")
            v = {k: x for k, x in base.items() if k != "tone"} | {"name": who, "words_in_clip": NEW[who][1], "description": NEW[who][0] + END, "seed": int(n)}
            (d / "voice.json").write_text(json.dumps(v, indent=1, ensure_ascii=False), encoding="utf-8")
        sys.exit()
    only = sys.argv[sys.argv.index("--who") + 1:] if "--who" in sys.argv else list(NEW)
    for who, (d, words) in ((w, NEW[w]) for w in only):
        for n in (1, 2, 3):
            f = OUT / f"{who}-{n}.wav"
            if not f.exists(): save(f, speak(words, d + END, n))
    data = check(OUT)
    for k, d in sorted(data.items()):
        if k[:-2] not in only: continue
        ok = plain(d["text"]) == plain(NEW[k[:-2]][1])
        print(f"{k:12} {'ok ' if ok else 'BAD'} {d['seconds']:5.1f}s pitch {d['pitch']:4.0f} move {d['move']:4.1f} clear {d['clear']:.2f} loud {d['loud_db']:.0f} voiced {d['voiced']:.2f} clip {d['clipped']} end {d['end_db']:.0f}" + ("" if ok else " | " + d["text"]))
