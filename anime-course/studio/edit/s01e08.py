"""Writes episodes/s01e08/episode.json: the edit of Episode 8, "The Machine With One Rule". Run it, then studio.py build s01e08.
  python studio/edit/s01e08.py [part ids, only for a test build in zz-<parts>]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
shots = {
    "before": S("before", 18, [.5, .5, 1.01, .5, .44, 1.14], [.5, .5], hand=.0003), "eye": S("eye", 14, [.5, .5, 1.01, .5, .42, 1.14], .5, hand=.0002), "eye2": S("eye", 9, [.5, .42, 1.2, .5, .42, 1.35], .5, hand=.0002),
    "wary": S("wary", 14, [.5, .5, 1.01, .44, .52, 1.14], .33, hand=.0004), "wary2": S("wary", 12, [.44, .5, 1.12, .42, .52, 1.25], .33, hand=.0003), "scratches": S("scratches", 12, [.4, .4, 1.15, .52, .6, 1.1], [.2, .5], hand=.0004), "scratches2": S("scratches", 9, [.6, .72, 1.5, .6, .56, 1.8], .6, hand=.0003),
    "palm": S("palm", 16, [.5, .5, 1.01, .58, .46, 1.14], [.45, .55], hand=.0003), "palm2": S("palm", 12, [.5, .46, 1.15, .46, .44, 1.28], .44, hand=.0003), "sitting": S("sitting", 14, [.5, .5, 1.01, .46, .52, 1.12], .3, hand=.0003), "sitting2": S("sitting", 10, [.4, .56, 1.3, .38, .56, 1.45], .27, hand=.0003),
    "grin": S("grin", 12, [.5, .5, 1.01, .56, .5, 1.12], .68, hand=.0005), "grin2": S("grin", 10, [.58, .5, 1.15, .6, .5, 1.3], .7, hand=.0005), "open": S("open", 18, [.5, .5, 1.12, .5, .5, 1.01], .5, hand=.0003),
    "bridge": S("bridge", 20, [.5, .82, 2.2, .5, .5, 1.01], .5, hand=.0003), "bridge2": S("bridge", 14, [.5, .56, 1.12, .5, .5, 1.01], .5, hand=.0003), "small": S("small", 14, [.5, .5, 1.01, .46, .46, 1.14], [.3, .4], hand=.0005), "beaten": S("beaten", 18, [.5, .5, 1.01, .54, .46, 1.16], .68, hand=.0003),
    "far": S("far", 14, [.5, .5, 1.01, .5, .54, 1.5], .5, hand=.0003), "smirk": S("smirk", 12, [.5, .5, 1.01, .58, .46, 1.14], .67, hand=.0004), "runs": S("runs", 10, [.5, .5, 1.01, .5, .42, 1.25], .52, hand=.002), "hug": S("hug", 16, [.5, .5, 1.01, .53, .46, 1.2], [.48, .56], hand=.0004),
    "hush": S("hush", 14, [.5, .5, 1.01, .58, .46, 1.12], [.5, .7], hand=.0004), "hush2": S("hush", 14, [.62, .4, 1.4, .64, .38, 1.6], .72, hand=.0003), "begs": S("begs", 14, [.5, .5, 1.01, .5, .46, 1.14], [.38, .5], hand=.0004), "begs2": S("begs", 10, [.42, .48, 1.3, .42, .46, 1.45], .37, hand=.0004),
    "comes": S("comes", 16, [.5, .5, 1.01, .5, .4, 1.3], .5, hand=.0003), "teacher": S("teacher", 16, [.5, .5, 1.01, .56, .4, 1.15], [.68, .73], hand=.0003), "teacher2": S("teacher", 12, [.38, .36, 1.5, .37, .34, 1.75], .3, hand=.0003), "shield": S("shield", 12, [.5, .5, 1.05, .48, .46, 1.18], .4, hand=.0018), "shield2": S("shield", 10, [.46, .42, 1.25, .46, .42, 1.4], .38, hand=.0006),
    "hood": S("hood", 16, [.5, .5, 1.01, .56, .52, 1.14], .66, hand=.0002), "hood2": S("hood", 14, [.52, .52, 1.15, .56, .54, 1.35], .66, hand=.0002), "above": S("above", 18, [.5, .5, 1.5, .5, .5, 1.01], .5, hand=.0003), "pushes": S("pushes", 16, [.5, .5, 1.01, .54, .48, 1.15], [.42, .65], hand=.0004),
    "drags": S("drags", 10, [.5, .5, 1.05, .54, .46, 1.22], .55, hand=.0026), "closing": S("closing", 12, [.5, .5, 1.6, .5, .5, 1.01], .5, hand=.0004), "dawn": S("dawn", 20, [.5, .5, 1.12, .5, .5, 1.01], [.2, .3], hand=.0002), "mark": S("mark", 18, [.5, .5, 1.12, .5, .5, 1.01], [.16, .55], hand=.0003), "sunrise": S("sunrise", 24, [.56, .72, 2.0, .5, .5, 1.01], .54, hand=.0002)}
motion = {
    "before": dict(glow=[[509, 227, 60, 60]], sway=[[402, 300, 40, 20], [388, 350, 16, 50], [610, 260, 24, 26], [612, 360, 50, 50]], move=[[402, 350, 40, 60, 0, -1.0, 0, 3.2], [612, 340, 60, 80, 0, -1.0, 0, 3.8]]),
    "eye": dict(glow=[[512, 197, 120, 120]]),
    "wary": dict(sway=[[140, 180, 70, 110], [440, 170, 50, 80], [410, 500, 60, 60]], move=[[280, 480, 230, 90, 0, -1.6, 0, 2.6]], eyes=[[292, 273, 30, 13], [392, 265, 20, 12]]),
    "scratches": dict(glow=[[610, 34, 70, 60]], sway=[[110, 190, 50, 80], [246, 480, 30, 70]], move=[[180, 420, 130, 110, 0, -1.6, 0, 3.0]]),
    "palm": dict(glow=[[896, 136, 70, 100]], sway=[[300, 150, 60, 80], [430, 230, 40, 40], [560, 480, 60, 80]], move=[[320, 400, 200, 140, 0, -1.6, 0, 4.0]]),
    "sitting": dict(glow=[[566, 225, 60, 60]], sway=[[215, 270, 36, 40], [270, 460, 20, 50]], move=[[190, 410, 80, 80, 0, -1.3, 0, 3.2]], eyes=[[268, 287, 9, 7]]),
    "grin": dict(sway=[[590, 150, 60, 90], [880, 200, 50, 90], [840, 480, 60, 70]], move=[[500, 400, 60, 110, .6, -2.0, .4, 1.4], [740, 490, 200, 80, 0, -1.6, 0, 2.4]], eyes=[[659, 236, 26, 12], [766, 229, 27, 12]]),
    "open": dict(glow=[[460, 240, 130, 160]], sway=[[453, 320, 14, 40], [533, 330, 40, 50]]),
    "bridge": dict(twinkle=[[250, 170, 240, 160], [770, 170, 240, 160], [200, 440, 190, 110], [820, 440, 190, 110]], sway=[[480, 480, 20, 30], [532, 480, 34, 40]]),
    "small": dict(twinkle=[[760, 200, 220, 190], [740, 480, 240, 70]], sway=[[90, 190, 70, 100], [450, 140, 40, 90], [360, 500, 80, 50]], move=[[230, 490, 200, 80, 0, -1.8, 0, 2.2]], eyes=[[287, 172, 34, 20], [399, 189, 20, 18]]),
    "beaten": dict(twinkle=[[250, 250, 230, 230]], sway=[[540, 200, 40, 110], [900, 230, 60, 110]], move=[[700, 470, 260, 90, 0, -1.6, 0, 4.4]], eyes=[[600, 239, 20, 8], [692, 231, 22, 8]]),
    "far": dict(twinkle=[[220, 170, 210, 160], [800, 170, 210, 160], [200, 440, 190, 110], [820, 440, 190, 110]], sway=[[493, 320, 12, 30], [532, 320, 12, 30]]),
    "smirk": dict(twinkle=[[220, 250, 210, 240]], sway=[[520, 260, 40, 160], [930, 350, 60, 170], [610, 130, 30, 80]], move=[[720, 500, 180, 70, 0, -1.6, 0, 2.8]], eyes=[[622, 217, 26, 21], [747, 205, 27, 22]]),
    "runs": dict(twinkle=[[190, 440, 180, 110], [840, 440, 180, 110], [220, 90, 180, 70], [840, 60, 170, 40]], sway=[[450, 170, 40, 60], [590, 150, 30, 50], [730, 160, 90, 40], [565, 400, 40, 60]], move=[[200, 250, 90, 60, -1.0, -2.6, -.6, .5], [850, 260, 90, 60, 1.0, -2.6, .6, .5, .1], [510, 400, 90, 130, 0, -2.4, 0, .5]]),
    "hug": dict(twinkle=[[180, 180, 170, 160], [920, 230, 90, 200]], sway=[[410, 200, 60, 60], [770, 330, 40, 180], [270, 480, 50, 80]], move=[[330, 420, 170, 140, 0, -2.2, 0, 1.0], [440, 390, 40, 24, 0, 1.6, 0, 1.2]], eyes=[[566, 157, 12, 18], [632, 178, 20, 18]]),
    "hush": dict(twinkle=[[120, 100, 110, 80], [520, 110, 110, 90], [930, 240, 80, 200]], sway=[[610, 330, 30, 160], [830, 300, 40, 160], [340, 470, 40, 70], [240, 200, 50, 60]], move=[[290, 400, 130, 130, 0, -2.0, .2, 1.2], [740, 380, 100, 110, 0, -1.4, 0, 3.0]], eyes=[[701, 100, 17, 15], [759, 98, 14, 14]]),
    "begs": dict(twinkle=[[120, 200, 110, 190], [510, 80, 70, 70], [920, 250, 90, 220]], sway=[[260, 200, 40, 70], [600, 250, 24, 110], [790, 350, 40, 180], [360, 430, 24, 60]], move=[[240, 430, 130, 120, 0, -1.8, 0, 1.6], [490, 430, 50, 40, .5, -1.0, .4, 1.2]], eyes=[[389, 214, 12, 10], [671, 104, 18, 13], [724, 101, 13, 12]]),
    "comes": dict(twinkle=[[190, 250, 170, 220], [840, 250, 170, 220]], sway=[[480, 440, 40, 40], [550, 440, 30, 40]], move=[[512, 300, 70, 160, 0, -1.6, 0, 1.4]]),
    "teacher": dict(twinkle=[[520, 280, 160, 190], [930, 280, 80, 220]], sway=[[250, 130, 30, 40], [330, 420, 24, 70], [760, 500, 60, 60]], move=[[270, 280, 80, 130, 0, -1.4, 0, 3.0], [770, 280, 70, 130, 0, -1.0, 0, 5.0]], eyes=[[324, 103, 8, 6]]),
    "shield": dict(twinkle=[[870, 180, 130, 110], [90, 80, 120, 60]], sway=[[110, 230, 100, 60], [280, 110, 50, 60], [700, 380, 40, 160], [360, 470, 50, 90]], move=[[900, 350, 80, 80, 1.4, -1.0, .8, .5], [280, 420, 150, 130, 0, -2.4, 0, .8]], eyes=[[364, 156, 18, 9], [418, 158, 15, 9], [551, 250, 17, 17], [617, 247, 14, 16]]),
    "hood": dict(twinkle=[[200, 290, 190, 270]], sway=[[500, 150, 40, 90], [960, 260, 50, 120]], move=[[700, 500, 280, 70, 0, -1.2, 0, 5.0]]),
    "above": dict(twinkle=[[190, 280, 170, 250], [830, 280, 170, 250], [510, 100, 300, 80]]),
    "pushes": dict(twinkle=[[560, 120, 110, 100], [120, 160, 110, 130], [960, 250, 50, 200]], sway=[[250, 160, 40, 80], [490, 110, 30, 60], [860, 360, 60, 190], [90, 440, 40, 110]], move=[[230, 440, 140, 120, 0, -2.0, 0, 1.4], [400, 420, 70, 70, -1.2, -.6, -.8, 1.6]], eyes=[[427, 185, 15, 10], [676, 242, 18, 16]]),
    "drags": dict(twinkle=[[900, 300, 110, 220], [80, 200, 90, 180]], sway=[[250, 110, 50, 80], [470, 160, 40, 80], [620, 180, 30, 70], [510, 500, 40, 60], [180, 480, 90, 70]], move=[[850, 300, 100, 110, 2.0, -1.6, 1.2, .5], [460, 430, 140, 120, -1.0, -2.0, -.8, .6]], eyes=[[515, 211, 17, 11], [577, 214, 18, 11]]),
    "closing": dict(twinkle=[[512, 150, 46, 140]]),
    "dawn": dict(sway=[[110, 170, 50, 70], [230, 130, 24, 40], [180, 440, 30, 80], [570, 440, 50, 30], [920, 480, 80, 60]], move=[[130, 380, 80, 110, 0, -1.4, 0, 3.4]], eyes=[[202, 169, 11, 7]]),
    "mark": dict(sway=[[360, 150, 70, 90], [960, 170, 50, 110], [700, 500, 100, 60]], move=[[190, 270, 90, 90, 0, 1.0, 0, 2.2], [760, 500, 220, 70, 0, -1.6, 0, 3.0]], eyes=[[521, 242, 36, 14], [708, 263, 46, 14]]),
    "sunrise": dict(sway=[[60, 330, 60, 60], [300, 425, 40, 26], [910, 520, 70, 50], [500, 465, 10, 20]])}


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
    before=((512, 46), None, None, 30), eye=((250, 130), (456, 372), (512, 330), 38), eye2=((300, 200), (458, 380), (512, 330), 32),
    wary=((700, 150), (372, 356), (400, 60), 38), wary2=((690, 170), (372, 356), (380, 110), 27), palm=((205, 60), (452, 214), (440, 60), 27), palm2=((215, 90), (450, 212), (440, 90), 26),
    sitting=((330, 110), (292, 304), (285, 210), 30), sitting2=((330, 160), (292, 306), (285, 200), 32), grin=((260, 170), (690, 316), (690, 60), 38), grin2=((290, 170), (690, 316), (690, 100), 34),
    open=((190, 110), (440, 268), (450, 200), 27), small=((720, 190), (412, 294), (420, 60), 40), bridge2=((740, 380), (560, 440), (535, 380), 27), beaten=((250, 190), (628, 352), (640, 60), 29),
    far=((760, 270), (532, 300), (515, 240), 34), runs=((190, 90), (478, 206), (500, 60), 34), hush=((520, 60), (712, 144), (730, 40), 32), hush2=((440, 140), (712, 144), (730, 90), 21), begs=((500, 60), (424, 250), (420, 60), 28), begs2=((560, 190), (432, 254), (430, 110), 28),
    comes=((790, 110), (540, 142), (514, 80), 29), teacher2=((440, 230), (342, 134), (330, 100), 40), teacher=((540, 90), (722, 156), (730, 60), 30), shield=((640, 60), (416, 206), (400, 60), 34), shield2=((640, 120), (416, 206), (400, 110), 27),
    hood=((240, 140), (614, 316), (670, 130), 30), hood2=((290, 170), (614, 318), (670, 140), 38), above=((740, 170), (572, 262), (560, 240), 28),
    pushes=((590, 70), (640, 288), (650, 130), 32), drags=((780, 90), (572, 254), (545, 80), 27), dawn=((600, 90), None, None, 27), mark=((180, 90), None, None, 40)
)
def on(pic, i, t, size=None, **k): b, tip, tall, z = AT[pic]; return say(i, t, list(b), tip and list(tip), list(tall) if tall else None, size=size or z, **k)


parts = [
 ("p01", ["a fairy tale", "cold", "danger", "respect"], [loop("wind", .4, 2), sh("before"), up(.6, 2.2), on("before", "x01a", "Inside the wall there was a door.|And the door asked for a number.", hold=1.4), W(1.2), once("eye", 1, .3), sh("eye", .01, 1.6), on("eye", "x01b", "Give me|a number.", hold=1.4, **M), W(1.4), sh("wary", .9, .8), on("wary", "x01c", "What happens if|I say it wrong?", hold=1.2), W(1.2), sh("scratches", .9, .5), say("x01d", "Look at|the floor.", [250, 90], size=36, hold=1.0), W(1.2), loop("dread", .4, 1), sh("scratches2", .8, 1.6), sh("wary2", .8, .3), on("wary2", "x01e", "Those are scratches.|People were pulled in there.", hold=1.4), W(1.6), off("dread", s=2),
   sh("palm", 1.0, 1.4), on("palm", "x01f", "I built this one.|It's the last one I understood.", hold=1.8), W(2.2), down(1.6, 1.0)]),
 ("p02", ["a puzzle", "trying", "seeing it", "a grin", "a test", "triumph"], [sh("sitting"), loop("heart", .25, 2), up(1.2, 1.4), on("sitting", "x02a", "One.", hold=.8), W(.8), sh("eye2", .01, .5), on("eye2", "x02b", "Three.", hold=1.0, **M), W(1.0), sh("sitting2", .01, .9), on("sitting2", "x02c", "Two.", hold=.8), W(.8), sh("eye2", .01, .5), on("eye2", "x02d", "Five.", hold=1.0, **M), W(1.2), dict(play="rule", goal=3, hint="Give the door some stones. What comes back?", about=20), W(.4), dict(play=None), sh("sitting", .01, 1.0), on("sitting", "x02e", "It isn't angry. It isn't kind.|It just does one thing.", size=30, hold=1.2), W(1.2), loop("idea", .5, 2), sh("grin", .01, .4), on("grin", "x02f", "Double it.|Then one more.", hold=1.0), W(1.0),
   sh("eye", .01, .8), on("eye", "x02g", "Then tell me.|What do I say to ten?", size=30, hold=1.0, **M), W(.8), dict(play="guess", goal=1, options=[20, 21, 12], answer=21, hint="You know the rule. What does it say to ten?", about=8), W(.3), dict(play=None), sh("grin2", .01, .3), on("grin2", "x02h", "Twenty|one.", hold=1.2), W(1.4), sh("eye2", .01, .9), on("eye2", "x02i", "Correct.", hold=1.2, **M), W(1.2), once("door", 1), sh("open", .8, 3.4)]),
 ("p03", ["proud", "a warning", "vertigo", "small", "beaten"], [on("open", "x03a", "If I know the rule, I know|what it will do. Forever.", hold=1.2), W(1.2), off("idea", "heart", "wind", s=2), sh("palm2", .9, .6), on("palm2", "x03b", "Yes. That was a machine.|Now look at what we made.", hold=1.2), W(1.6), down(2, .6), loop("million", .8, 2), sh("bridge"), up(.5, 5.0), sh("small", 1.0, 1.2), on("small", "x04a", "How many|are there?", hold=1.6), W(1.8), sh("bridge2", 1.0, 1.0), on("bridge2", "x04b", "A million. Each one has|one small rule.", hold=1.2), W(1.2),
   dict(play="spread", goal=1, secs=7, hint="Tap one of them. Then try to follow it.", about=9), W(.4), dict(play=None), sh("beaten", .01, 1.0), on("beaten", "x04c", "Each one feeds the next. And|nobody can read it. Not even me.", hold=2.2), W(3.0)]),
 ("p04", ["is it real", "cheeky", "bursting", "whisper", "strange", "begging", "a chill"], [sh("far", 1.2, 3.4), on("far", "x05a", "You're|late.", hold=1.6), W(1.4), sh("smirk", .7, 2.0), loop("alive", .8, 1), sh("runs", .01, .3), on("runs", "x05b", "You're alive.|You're alive!", hold=1.0), W(1.2), sh("hug", .7, 3.6), sh("hush", 1.0, .8), on("hush", "x05c", "Don't shout.|It's thinking.", hold=1.6), W(1.8), sh("begs2", .8, .4), on("begs2", "x05d", "Did it|hurt you?", hold=1.0), W(1.2), sh("hush2", .8, .8), on("hush2", "x05e", "It asked me questions. Nobody|ever asks me questions.", hold=1.8), W(2.2), sh("begs", .9, .6), on("begs", "x05f", "Come home. Please.|There's a plate for you.", hold=1.8), W(2.2),
   off("alive", s=2), sh("hush2", 1.0, 1.4), on("hush2", "x05g", "If I leave, it will|be alone again.", hold=2.4), W(3.2)]),
 ("p05", ["footsteps", "polite", "hate", "a dare", "calm", "thirty years"], [once("step", 1, .7), once("step", 1, .7), once("step", 1, .5), loop("student", .7, 1), sh("comes", .8, 2.0), on("comes", "x06a", "Let them talk.|I want to see this.", hold=1.6), W(1.6), sh("teacher2", .9, .7), on("teacher2", "x06b", "You.", hold=1.4), W(1.6), sh("teacher", .9, .7), on("teacher", "x06c", "Hello, teacher.|You look cold.", hold=1.8), W(2.0), sh("shield", .01, .3), on("shield", "x06d", "Turn it off!|Give her back!", hold=1.2), W(1.4), sh("hood", .9, 1.2), on("hood", "x06e", "You can read one machine.|I had to read a million.", hold=1.6), W(1.8), sh("above", 1.0, 1.2), on("above", "x06f", "Start from the beginning.|The way we did.", hold=1.6), W(1.8),
   sh("shield2", .9, .4), on("shield2", "x06g", "How long did|it take you?", hold=1.2), W(1.4), sh("hood2", .9, 1.2), on("hood2", "x06h", "Thirty|years.", hold=2.4), W(2.8), off("student", s=1)]),
 ("p06", ["a gift", "torn away", "a vow", "shut"], [loop("three", .6, 1), sh("pushes", .6, 1.0), on("pushes", "x07a", "Go. I'll count|for you.", hold=2.0), W(2.4), off("three", s=.4), loop("running", .5, .2), sh("drags", .01, .3), on("drags", "x07b", "I'll learn all of it. Every single|one. I'm coming back!", hold=1.0), W(1.2), once("door", 1), sh("closing", .01, 4.2), off("running", "million", s=.1), dict(bright=0, speed=14, wait=2.6)]),
 ("p07", ["dawn", "one mark", "a beginning"], [loop("wind", .4, 3), loop("birds", .4, 4), sh("dawn"), up(.5, 3.0), loop("begin", 1, 1), on("dawn", "x08a", "And my brother, who never asked|questions, made one mark on the wall.", hold=2.0), W(2.6), sh("mark", 1.0, 1.4), on("mark", "x08b", "One.", hold=2.6), W(3.4), sh("sunrise", 1.6, 12.0), dict(bright=0, speed=1, wait=2.0), dict(shot=None), dict(title="End of Season One", sub="The Machine With One Rule", wait=7.0), dict(title="", wait=1.6), off("begin", "wind", "birds", s=5), W(3.0)])]
target = dict(p01=50, p02=76, p03=58, p04=62, p05=58, p06=26, p07=50)
data = dict(player="sharp", title="Episode 8: The Machine With One Rule", about="An anime episode you play: a door with one rule, a hall with a million, and the sister he came for.", name="The Machine With One Rule", target_seconds=sum(target.values()), end=dict(title="The Machine With One Rule", text="The end of Season One of the story."),
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s01e08"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s01e08", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
