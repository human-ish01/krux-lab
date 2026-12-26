"""Writes episodes/s02e09/episode.json: the edit of Episode 9, "The Frozen Moment". Run it, then studio.py build s02e09.
  python studio/edit/s02e09.py [part ids, only for a test build in zz-<parts>]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
shots = {
    "throw": S("throw", 12, [.5, .5, 1.01, .7, .4, 1.3], [.72, .8], hand=.0004), "throw2": S("throw", 8, [.78, .3, 1.9, .82, .28, 2.3], .8, hand=.0004), "down": S("down", 10, [.5, .5, 1.1, .56, .46, 1.28], .58, hand=.004), "crater": S("crater", 14, [.6, .5, 1.3, .5, .5, 1.01], .66, hand=.0003), "shaken": S("shaken", 12, [.5, .5, 1.01, .42, .48, 1.16], .32, hand=.0012),
    "finger": S("finger", 14, [.5, .5, 1.01, .56, .46, 1.12], .64, hand=.0004), "finger2": S("finger", 10, [.6, .42, 1.3, .62, .4, 1.45], .66, hand=.0003), "scratch": S("scratch", 12, [.5, .5, 1.01, .56, .46, 1.12], .64, hand=.0005), "scratch2": S("scratch", 10, [.58, .44, 1.25, .6, .43, 1.4], .64, hand=.0004), "dog": S("dog", 22, [.5, .5, 1.01, .54, .6, 1.5], .55, hand=.0001), "dog2": S("dog", 12, [.55, .68, 2.0, .55, .67, 2.3], .55, hand=.0001), "smile": S("smile", 14, [.5, .5, 1.01, .42, .46, 1.14], .32, hand=.0004),
    "plank": S("plank", 16, [.5, .5, 1.01, .46, .52, 1.12], [.3, .5], hand=.0004), "dare": S("dare", 14, [.5, .5, 1.01, .54, .48, 1.1], .82, hand=.0004), "low": S("dare", 12, [.36, .76, 1.8, .38, .76, 2.0], .38, hand=.0004), "stern": S("dare", 9, [.72, .24, 1.8, .74, .22, 2.0], .82, hand=.0003), "wonder": S("wonder", 16, [.5, .5, 1.01, .48, .54, 1.16], .55, hand=.0003), "wonder2": S("wonder", 14, [.5, .56, 1.2, .5, .58, 1.4], .56, hand=.0002),
    "waits": S("waits", 18, [.5, .5, 1.01, .6, .56, 1.3], .78, hand=.0002), "kneel": S("kneel", 16, [.5, .5, 1.01, .52, .4, 1.2], [.52, .56], hand=.0003), "kneel2": S("kneel", 12, [.5, .3, 1.5, .5, .28, 1.7], .52, hand=.0002), "brave": S("brave", 18, [.5, .5, 1.01, .56, .46, 1.2], .63, hand=.0003),
    "duel": S("duel", 16, [.5, .5, 1.01, .5, .5, 1.1], [.18, .8], hand=.0004), "duel2": S("duel", 9, [.76, .42, 1.8, .78, .42, 2.1], .8, hand=.0004), "shouts": S("shouts", 10, [.5, .5, 1.05, .46, .4, 1.22], .42, hand=.002), "calm": S("calm", 12, [.5, .5, 1.01, .5, .44, 1.9], .5, hand=.0002), "caught": S("caught", 10, [.5, .5, 1.16, .56, .42, 1.3], .6, hand=.006), "caught2": S("caught", 8, [.5, .42, 1.9, .5, .42, 2.1], .52, hand=.002),
    "laugh": S("laugh", 18, [.5, .44, 1.12, .5, .5, 1.01], .76, hand=.0005), "laugh2": S("laugh", 12, [.76, .36, 1.6, .78, .36, 1.8], .79, hand=.0005), "moved": S("moved", 16, [.5, .5, 1.01, .58, .46, 1.16], .68, hand=.0003), "opens": S("opens", 14, [.5, .5, 1.01, .46, .56, 1.25], .46, hand=.0004), "opens2": S("opens", 9, [.46, .6, 1.7, .47, .62, 2.1], .47, hand=.0004),
    "writes": S("writes", 18, [.5, .5, 1.01, .58, .52, 1.14], .72, hand=.0002), "night": S("night", 14, [.5, .5, 1.01, .4, .48, 1.14], .24, hand=.0005), "night2": S("night", 12, [.7, .5, 1.25, .72, .5, 1.4], .82, hand=.0003), "shake": S("shake", 14, [.5, .5, 1.01, .58, .54, 1.2], .64, hand=.0004), "shake2": S("shake", 16, [.6, .6, 1.5, .64, .62, 1.9], .64, hand=.0004), "hides": S("hides", 14, [.5, .5, 1.01, .54, .46, 1.12], [.7, .64], hand=.0003)}
motion = {
    "throw": dict(sway=[[880, 200, 60, 70]], move=[[935, 150, 60, 80, .8, -1.0, .8, 1.6]]),
    "down": dict(sway=[[260, 210, 100, 60], [510, 170, 70, 40], [820, 190, 60, 50]], move=[[430, 300, 200, 120, 0, -2.0, 0, 1.0], [690, 280, 60, 50, 0, -1.6, .4, .8]]),
    "shaken": dict(sway=[[90, 130, 60, 110], [400, 60, 80, 60], [380, 500, 60, 70]], move=[[260, 480, 240, 100, 0, -2.4, 0, 1.0]], eyes=[[325, 189, 30, 15], [400, 201, 16, 15]]),
    "finger": dict(sway=[[600, 180, 34, 90], [840, 200, 40, 80]], move=[[720, 430, 220, 120, 0, -1.4, 0, 4.0], [510, 240, 50, 60, .4, -1.0, .6, 1.8]], eyes=[[653, 152, 14, 7], [711, 157, 20, 8]]),
    "scratch": dict(sway=[[590, 90, 60, 60], [770, 470, 50, 90]], move=[[650, 480, 180, 90, 0, -1.6, 0, 2.8], [830, 190, 30, 50, 1.2, -1.4, 1.0, .5]], eyes=[[633, 202, 20, 11], [716, 223, 22, 10]]),
    "smile": dict(sway=[[90, 250, 70, 110], [260, 30, 100, 30], [420, 300, 24, 60]], move=[[280, 460, 260, 110, 0, -1.4, 0, 4.2]], eyes=[[300, 160, 22, 7], [386, 159, 18, 7]]),
    "plank": dict(sway=[[195, 170, 40, 50], [196, 380, 24, 60]], move=[[170, 340, 90, 100, 0, -1.4, 0, 3.0]], eyes=[[243, 208, 9, 6]]),
    "dare": dict(sway=[[880, 80, 30, 40], [880, 330, 40, 60], [380, 420, 40, 24]], move=[[850, 220, 80, 110, 0, -1.4, 0, 4.0], [280, 490, 90, 40, 0, -1.2, 0, 2.6]], eyes=[[822, 66, 9, 5], [400, 463, 8, 6]]),
    "wonder": dict(sway=[[390, 130, 60, 100], [890, 130, 60, 80], [480, 330, 50, 50]], move=[[880, 380, 140, 120, 0, -1.4, 0, 3.4]], eyes=[[499, 292, 24, 15], [628, 281, 36, 18]]),
    "waits": dict(twinkle=[[250, 200, 240, 180], [900, 130, 110, 110]], sway=[[850, 420, 22, 60]], move=[[810, 430, 50, 50, 0, -1.0, 0, 3.4]], eyes=[[803, 351, 6, 6]]),
    "kneel": dict(twinkle=[[130, 260, 110, 180], [860, 260, 130, 200]], glow=[[518, 151, 50, 60]], sway=[[690, 260, 20, 110]], move=[[640, 290, 50, 80, 0, -1.0, 0, 3.0], [370, 240, 80, 120, 0, -.8, 0, 6.0]]),
    "brave": dict(twinkle=[[290, 250, 180, 230]], sway=[[540, 200, 40, 180], [890, 300, 70, 200]], move=[[700, 500, 180, 80, 0, -1.6, 0, 2.6]], eyes=[[604, 200, 22, 28], [719, 184, 32, 28]]),
    "duel": dict(glow=[[828, 232, 14, 16]], sway=[[155, 260, 30, 30], [168, 370, 16, 40], [200, 90, 130, 60]], move=[[140, 340, 50, 70, 0, -1.4, 0, 1.4]]),
    "shouts": dict(sway=[[230, 110, 100, 60], [80, 240, 90, 60]], move=[[330, 350, 240, 120, 0, -2.4, 0, 1.2]], eyes=[[440, 105, 14, 7]]),
    "calm": dict(sway=[[120, 130, 90, 80], [860, 130, 80, 90], [230, 380, 50, 60]]),
    "caught": dict(sway=[[730, 60, 100, 40], [920, 320, 90, 50]], move=[[620, 400, 140, 140, 1.0, -1.6, .6, .5]]),
    "laugh": dict(sway=[[830, 150, 60, 40], [180, 80, 130, 60], [820, 400, 34, 60]], move=[[800, 330, 80, 100, 0, -2.6, 0, .55], [712, 110, 40, 80, 1.0, -1.6, .8, .7]]),
    "moved": dict(sway=[[600, 200, 36, 90], [870, 220, 40, 90]], move=[[720, 460, 250, 110, 0, -1.6, 0, 3.6]], eyes=[[650, 176, 18, 9], [719, 164, 22, 10]]),
    "opens": dict(sway=[[830, 300, 60, 160]], move=[[350, 230, 90, 100, -.6, -1.0, -.5, 2.2], [480, 380, 110, 80, 0, -1.0, 0, 2.6]]),
    "writes": dict(twinkle=[[330, 250, 200, 220]], sway=[[720, 80, 50, 60]], move=[[650, 470, 50, 50, 1.6, .5, .5, .35], [780, 380, 150, 90, 0, -1.0, 0, 5.0]]),
    "night": dict(sway=[[245, 140, 50, 40], [272, 380, 20, 50], [870, 220, 30, 40]], move=[[240, 330, 80, 100, 0, -1.8, 0, 1.4], [860, 330, 80, 90, 0, -1.4, 0, 4.0]], eyes=[[221, 170, 9, 6], [246, 170, 9, 6]]),
    "shake": dict(sway=[[940, 300, 60, 160]], move=[[640, 350, 170, 110, 1.6, .8, .5, .11]]),
    "hides": dict(sway=[[250, 160, 50, 70], [620, 160, 40, 70], [345, 460, 30, 70]], move=[[270, 440, 130, 110, 0, -1.6, 0, 2.6], [700, 420, 200, 120, 0, -1.4, 0, 4.0]], eyes=[[328, 216, 18, 8], [375, 217, 14, 8], [735, 107, 14, 7], [772, 107, 9, 7]])}
def say(i, t, xy, tip=None, tall=None, size=34, **k):
    at = dict(xy=xy, size=size)
    if tip: at |= dict(tip=tip, tipTall=tall or tip)
    return dict(say=i, text=t, at=at, **({"as": k.pop("voice")} if "voice" in k else {}), **k)


W = lambda s: dict(wait=s)
sh = lambda n, mix=.01, wait=0, **k: dict(shot=n, mix=mix, **(dict(wait=wait) if wait else {}), **k)
up, down = (lambda s=1.2, w=0: dict(bright=1, speed=s, wait=w)), (lambda s=3, w=1.4: dict(bright=0, speed=s, wait=w))
loop = lambda n, g, f=2: dict(sound=n, loop=True, gain=g, fade=f)
once = lambda n, g=1, w=0: dict(sound=n, once=True, gain=g, wait=w)
off = lambda *n, s=1.5: dict(stop=list(n), slow=s)
M = dict(voice="machine")
# Where the bubble sits and whose mouth it comes from, per picture: (bubble), (mouth), (mouth on a phone), letter size.
AT = dict(
    throw=((330, 130), (768, 160), (775, 80), 44), down=((250, 90), (588, 262), (570, 130), 44), shaken=((740, 170), (384, 288), (370, 60), 31), finger=((270, 120), (664, 228), (670, 60), 29), finger2=((420, 110), (664, 228), (670, 100), 27), scratch=((270, 150), (644, 280), (650, 60), 30), scratch2=((360, 160), (644, 280), (650, 100), 30), smile=((740, 150), (392, 262), (350, 40), 28),
    plank=((520, 150), (248, 236), (260, 120), 28), dare=((430, 110), (826, 96), (830, 30), 26), stern=((620, 120), (826, 96), (830, 40), 26), low=((330, 380), (408, 486), (395, 400), 22), wonder=((190, 170), (556, 394), (560, 60), 27), wonder2=((250, 170), (556, 394), (560, 90), 25),
    waits=((500, 130), (788, 368), (800, 320), 32), kneel=((860, 60), (604, 184), (620, 100), 30), kneel2=((330, 60), (505, 150), (500, 70), 26), brave=((260, 170), (640, 284), (650, 60), 32), duel=((620, 110), (822, 230), (822, 210), 40), duel2=((650, 150), (822, 232), (824, 200), 26), shouts=((770, 130), (470, 178), (450, 40), 31), caught=((330, 130), (694, 204), (690, 60), 48),
    laugh=((470, 80), (796, 216), (800, 110), 32), laugh2=((600, 90), (796, 216), (800, 100), 24), moved=((280, 150), (690, 256), (690, 40), 28), writes=((320, 130), (758, 228), (770, 60), 30), night=((540, 110), (246, 196), (245, 90), 32), night2=((560, 130), (832, 272), (845, 190), 25), hides=((905, 50), (778, 158), (760, 40), 30))
def on(pic, i, t, size=None, **k): b, tip, tall, z = AT[pic]; return say(i, t, list(b), tip and list(tip), list(tall) if tall else None, size=size or z, **k)


parts = [
 ("p01", ["thrown at you", "terror", "it never missed", "shaken"], [loop("wind", .3, 1), sh("throw"), up(6, 1.2), on("throw", "y01a", "Catch.", hold=.6, **M), W(.5), loop("hunt", .7, .2), once("throw", 1), sh("throw2", .01, .35), sh("down", .01, .15), on("down", "y01b", "Down!", hold=.3), once("big", 1), once("hit", 1), sh("crater", .01, 1.6), say("y01c", "It never missed.|It only let him think so.", [250, 200], size=30, hold=1.2), W(1.4), sh("shaken", .5, .6), on("shaken", "y01d", "It knew where I'd be.|Before I did.", hold=1.0), W(1.2),
   sh("finger", .7, .5), on("finger", "y01e", "No. It knew how fast you|were moving. Right then.", hold=1.4), W(1.4), off("hunt", s=1.5), sh("scratch", .7, .5), on("scratch", "y01f", "Right then? In one|moment, nothing moves.", hold=1.4), W(1.6)]),
 ("p02", ["a frozen dog", "stuck", "a trap", "caught", "two thousand years"], [once("tick", 1), loop("frozen", .8, .3), sh("dog", .01, 3.2), say("y02a", "Here is a dog in the middle of|a jump. How fast is it?", [660, 130], size=30, hold=1.8), W(2.0), sh("dog2", 1.2, 1.4), sh("scratch2", .8, .4), on("scratch2", "y02b", "I can't tell.|It's not moving.", hold=1.0), W(1.2), sh("finger2", .7, .4), on("finger2", "y02c", "So the dog|wasn't moving?", hold=1.2), W(1.4), sh("scratch", .7, .3), on("scratch", "y02d", "Of course|it was.", hold=1.2), W(1.6), sh("smile", .9, .6), on("smile", "y02e", "Good. That kept wise men|awake for two thousand years.", hold=1.8), W(2.0), off("frozen", s=2)]),
 ("p03", ["an idea", "play", "a dare", "smaller", "getting calm", "struck", "tender"], [sh("plank", 1.0, 1.0), on("plank", "y03a", "Let it roll. I'll make a mark|at every beat of my heart.", hold=1.2), W(1.2), dict(play="roll", goal=4, hint="Tap on every heartbeat.", about=11), W(.4), dict(play=None), sh("stern", .01, .7), on("stern", "y03b", "One beat is too long. It's faster|at the end than at the start.", hold=1.2), W(1.2), sh("low", .7, .3), on("low", "y03c", "Then half|a beat.", hold=.8), W(.8), sh("stern", .5, .3), on("stern", "y03d", "Smaller.", size=34, hold=1.0), W(1.0), sh("low", .5, .3), on("low", "y03e", "Five. Four and a half.|Four point one.", hold=1.0), W(1.0),
   dict(play="closer", goal=1, hint="Push the two marks together. How fast is it right there?", about=11), W(.4), dict(play=None), loop("idea", .5, 1), sh("wonder", .01, 1.2), on("wonder", "y03f", "It isn't jumping any more.|It's getting calm.", hold=1.6), W(1.8), sh("wonder2", .9, .8), on("wonder2", "y03g", "It never says four.|But it's four.", hold=2.2), W(2.6), sh("smile", 1.0, .8), on("smile", "y03h", "You can't stand on that number. You|can only see where they're all walking.", size=24, hold=2.6), W(3.2), off("idea", s=3)]),
 ("p04", ["alone with it", "a test", "kind", "small", "a cage"], [down(1.6, .8), loop("million", .7, 2), sh("waits"), up(.6, 2.6), sh("kneel", 1.2, 1.4), on("kneel", "y04a", "Can you see me|right now?", hold=1.4), W(1.6), sh("kneel2", .9, .9), on("kneel2", "y04b", "I see where|you will be.", hold=1.6, **M), W(1.8), sh("brave", .9, .9), on("brave", "y04c", "Where will|I be?", hold=1.8), W(2.2), sh("kneel2", .9, 1.2), on("kneel2", "y04d", "Here.", size=36, hold=2.6, **M), W(2.8), down(1.4, .8), off("million", s=1.5)]),
 ("p05", ["again", "shouted", "calm", "now", "joy", "moved"], [loop("wind", .5, 1), loop("hunt", .6, 1), sh("duel"), up(.9, 2.4), sh("duel2", .8, .6), on("duel2", "y05a", "Catch.", size=34, hold=.8, **M), W(.7), sh("shouts", .01, .2), on("shouts", "y05b", "Don't look at the ball! Look|at how it's changing!", hold=.8), W(.8), sh("calm", .6, 1.8), dict(play="aim", goal=2, hint="Move your hands to where the arrow is going.", about=11), W(.2), dict(play=None), off("hunt", s=.3), sh("calm", .01, .7), once("throw", 1), sh("caught", .01, .05), once("catch", 1), on("caught", "y05c", "Now!", hold=.8), W(.4), sh("caught2", .3, 2.2),
   loop("laugh", 1, .6), sh("laugh", .8, 1.2), on("laugh", "y05d", "I've got it.|I've got it!", hold=1.6), W(2.4), sh("moved", 1.0, 1.4), on("moved", "y05e", "So that's what it sounds|like when you laugh.", hold=2.4), W(3.0), sh("laugh2", .9, 3.4)]),
 ("p06", ["uneasy", "a teacher", "watched", "worse", "a tremor", "a lie", "heartbroken"], [off("laugh", s=2.5), sh("opens", 1.0, 1.0), say("y06a", "It opens. There's|paper inside.", [250, 90], size=30, hold=1.2), W(1.4), sh("opens2", .8, 1.6), loop("student", .7, 1), sh("writes", 1.2, 2.0), on("writes", "y06b", "Good. Now do it with|something you love.", hold=2.2), W(2.8), sh("night", 1.0, .8), on("night", "y06c", "He's|watching us.", hold=1.4), W(1.6), sh("night2", .8, .8), on("night2", "y06d", "No. He's teaching you.|That's worse.", hold=2.0), W(2.4), off("student", s=2.5), sh("shake", 1.0, 2.4), say("y06e", "Your hand|is shaking.", [250, 110], size=34, hold=1.6), W(1.8), sh("hides", .9, .8), on("hides", "y06f", "It's cold.", hold=1.8), W(2.2), loop("three", .6, 1), sh("shake2", 1.2, 1.6), say("y06g", "It wasn't|cold.", [370, 180], size=28, hold=2.8), W(3.6),
   down(.8, 2.4), off("three", "wind", s=5), dict(shot=None), dict(title="The Frozen Moment", sub="Season Two", wait=6.0), dict(title="", wait=2.0)])]
target = dict(p01=36, p02=36, p03=84, p04=34, p05=58, p06=58)
data = dict(player="sharp", title="Episode 9: The Frozen Moment", about="An anime episode you play: a machine that never misses, a dog frozen in the air, and one catch.", name="The Frozen Moment", target_seconds=sum(target.values()), end=dict(title="The Frozen Moment", text="Episode 9 of the story."),
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s02e09"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s02e09", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
