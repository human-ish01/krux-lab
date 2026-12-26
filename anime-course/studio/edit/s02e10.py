"""Writes episodes/s02e10/episode.json: the edit of Episode 10, "The Curve". Run it, then studio.py build s02e10.
  python studio/edit/s02e10.py [part ids, only for a test build in zz-<parts>]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
FOG, NIGHTFOG, REDFOG = [.70, .78, .91, .85], [.36, .46, .66, .5], [.72, .42, .52, .5]  # drifting fog: colour and how thick
shots = {
    "ascent": S("ascent", 20, [.5, .5, 1.01, .46, .6, 1.3], [.5, .44], hand=.0002), "fogarm": S("fogarm", 14, [.4, .5, 1.15, .52, .48, 1.05], [.3, .5], hand=.0004), "hush": S("hush", 12, [.5, .5, 1.01, .58, .46, 1.14], .68, hand=.0004), "frozen": S("frozen", 14, [.4, .4, 1.3, .42, .405, 1.25], .2, hand=.0003), "calm": S("calm", 12, [.5, .5, 1.01, .58, .44, 1.14], .74, hand=.0003), "red": S("red", 20, [.5, .5, 1.01, .5, .52, 1.7], .5, hand=.0001),
    "feet": S("feet", 14, [.5, .5, 1.01, .62, .56, 1.2], [.3, .66], hand=.0003), "listen": S("listen", 14, [.5, .5, 1.01, .42, .48, 1.14], .27, hand=.0003), "ground": S("ground", 16, [.5, .5, 1.01, .5, .54, 1.12], [.34, .56], hand=.0003), "ground2": S("ground", 12, [.62, .56, 1.5, .6, .6, 1.7], .58, hand=.0002), "boydown": S("ground", 10, [.32, .3, 1.7, .32, .28, 1.9], .3, hand=.0003),
    "dance": S("dance", 14, [.44, .52, 1.1, .52, .46, 1.02], [.42, .48], hand=.0006), "dance2": S("dance", 14, [.46, .3, 1.7, .48, .26, 1.5], .46, hand=.0006), "stick": S("stick", 16, [.5, .5, 1.01, .42, .54, 1.35], .42, hand=.0001), "stick2": S("stick", 14, [.4, .55, 1.6, .4, .56, 1.9], .4, hand=.0001), "touch": S("touch", 14, [.5, .5, 1.01, .58, .5, 1.14], .66, hand=.0003), "touch2": S("touch", 12, [.62, .5, 1.3, .66, .46, 1.5], .66, hand=.0003),
    "struck": S("struck", 8, [.58, .44, 1.3, .54, .48, 1.05], .64, hand=.0014), "proud": S("proud", 16, [.5, .5, 1.01, .42, .46, 1.14], .34, hand=.0002), "grab": S("grab", 10, [.47, .46, 1.09, .5, .5, 1.01], [.24, .5], hand=.003), "edge": S("edge", 14, [.5, .5, 1.01, .5, .6, 1.25], .42, hand=.0006), "horror": S("horror", 12, [.5, .5, 1.05, .62, .44, 1.35], .62, hand=.0008),
    "goon": S("goon", 16, [.5, .5, 1.01, .46, .46, 1.1], [.4, .5], hand=.0004), "goon2": S("goon", 12, [.34, .3, 1.7, .33, .28, 1.95], .33, hand=.0004), "back": S("back", 14, [.5, .5, 1.01, .58, .44, 1.14], .64, hand=.0003), "stars": S("stars", 20, [.68, .6, 1.5, .5, .5, 1.01], [.68, .62], hand=.0004), "call": S("call", 12, [.5, .5, 1.01, .58, .46, 1.12], .64, hand=.0005), "gone": S("gone", 18, [.5, .5, 1.01, .64, .5, 1.3], .66, hand=.0002),
    "island": S("island", 22, [.5, .62, 1.9, .5, .5, 1.01], .5, hand=.0001), "fallen": S("fallen", 14, [.5, .5, 1.01, .4, .44, 1.2], [.32, .28], hand=.0003), "hold": S("hold", 14, [.5, .5, 1.01, .46, .44, 1.14], [.5, .42], hand=.0008), "joke": S("joke", 14, [.5, .5, 1.01, .42, .46, 1.12], .34, hand=.0002), "behind": S("behind", 24, [.27, .8, 2.3, .5, .5, 1.01], .3, hand=.0002), "behind2": S("behind", 16, [.34, .46, 1.35, .33, .5, 1.6], .31, hand=.0002)}
motion = {
    "ascent": dict(haze=FOG, sway=[[925, 340, 60, 40]], move=[[370, 440, 34, 46, .8, -1.2, .8, 1.3], [520, 400, 50, 60, .6, -1.4, .5, 1.7]]),
    "fogarm": dict(haze=FOG, sway=[[150, 110, 60, 80], [345, 150, 50, 80], [310, 480, 40, 90]], move=[[220, 440, 160, 110, 0, -1.4, 0, 3.0], [760, 280, 170, 60, 0, 1.6, .3, 2.2]], eyes=[[265, 212, 20, 9], [324, 211, 12, 9]]),
    "hush": dict(haze=FOG, sway=[[530, 270, 40, 110], [900, 200, 60, 110], [100, 420, 60, 40]], move=[[460, 480, 140, 90, 0, -1.4, 0, 4.0]], eyes=[[624, 189, 24, 9], [727, 184, 26, 9]]),
    "frozen": dict(haze=FOG, sway=[[160, 60, 40, 50], [195, 250, 20, 80]], move=[[150, 230, 80, 100, .6, -1.2, .4, 2.0]]),
    "calm": dict(haze=FOG, sway=[[890, 180, 50, 90], [400, 330, 80, 50]], move=[[800, 430, 180, 140, 0, -1.4, 0, 4.4]], eyes=[[721, 124, 11, 6]]),
    "red": dict(haze=FOG, glow=[[512, 283, 14, 14]], sway=[[150, 440, 80, 60]]),
    "feet": dict(haze=FOG, sway=[[340, 430, 30, 30], [930, 510, 60, 60], [965, 200, 30, 30], [270, 330, 80, 40]], move=[[700, 330, 90, 70, .8, -1.4, -1.0, 1.8]]),
    "listen": dict(haze=FOG, sway=[[110, 180, 60, 110], [400, 150, 40, 110], [790, 350, 80, 50]], move=[[270, 510, 190, 90, 0, -1.6, 0, 4.0]]),
    "ground": dict(haze=FOG, sway=[[310, 50, 50, 40], [310, 230, 18, 80], [935, 260, 60, 50]], move=[[270, 210, 60, 80, 0, -1.2, 0, 3.0], [660, 330, 130, 90, 0, -1.2, 0, 4.0]], eyes=[[607, 219, 12, 6]]),
    "dance": dict(haze=FOG, sway=[[320, 140, 70, 34], [440, 60, 40, 40], [462, 250, 24, 60], [900, 230, 60, 50]], move=[[450, 210, 90, 90, 1.2, -1.6, 1.2, 1.8], [590, 435, 50, 34, 1.0, 1.8, 1.5, 1.8], [250, 185, 70, 24, 0, 1.8, 1.0, 1.8]]),
    "stick": dict(haze=FOG, sway=[[120, 440, 34, 30], [702, 295, 30, 24], [932, 358, 30, 28]]),
    "touch": dict(haze=FOG, sway=[[590, 80, 50, 80], [830, 170, 40, 80], [800, 470, 40, 100]], move=[[620, 446, 70, 24, 2.6, -1.2, 0, 2.6], [760, 380, 120, 80, 0, -1.2, 0, 3.6]], eyes=[[637, 207, 20, 11], [713, 207, 20, 11]]),
    "struck": dict(sway=[[480, 130, 70, 130], [900, 180, 50, 120], [780, 40, 60, 40]], move=[[720, 480, 210, 90, 0, -2.0, 0, .9]]),
    "proud": dict(haze=FOG, sway=[[110, 240, 60, 110], [490, 330, 30, 70], [920, 320, 70, 40]], move=[[300, 510, 260, 80, 0, -1.4, 0, 4.4]], eyes=[[347, 157, 25, 9], [446, 162, 19, 8]]),
    "grab": dict(haze=FOG, sway=[[240, 120, 50, 40], [262, 310, 24, 90], [560, 260, 50, 80], [940, 230, 50, 50]], move=[[120, 285, 50, 34, 1.4, 2.4, 2.0, .7], [240, 480, 44, 40, 1.0, 2.0, 2.0, .6]]),
    "edge": dict(haze=FOG, sway=[[36, 240, 34, 40], [46, 470, 44, 40]], move=[[430, 380, 60, 34, .6, 1.4, .6, .5], [544, 440, 24, 26, 0, 60, 60], [579, 516, 18, 18, 0, 90, -80]]),
    "horror": dict(haze=FOG, sway=[[480, 160, 60, 120], [850, 180, 40, 120], [970, 150, 34, 30]], move=[[740, 480, 220, 90, 0, -1.8, 0, .9]]),
    "goon": dict(haze=FOG, sway=[[230, 140, 50, 60], [620, 400, 80, 40]], move=[[660, 90, 70, 70, 2.4, .6, 2.6, .8], [300, 280, 160, 120, 0, -1.8, 0, 1.4]], eyes=[[331, 126, 13, 6], [371, 113, 9, 6]]),
    "back": dict(haze=FOG, sway=[[560, 130, 40, 80], [750, 150, 30, 60], [580, 480, 40, 90], [940, 190, 60, 50]], move=[[720, 420, 130, 120, 0, -1.4, 0, 3.6]], eyes=[[593, 169, 12, 7], [641, 153, 17, 7]]),
    "stars": dict(twinkle=[[280, 160, 330, 170], [900, 130, 130, 80]], sway=[[780, 245, 60, 24], [690, 290, 14, 50]], move=[[680, 290, 60, 70, 0, -1.4, 0, 1.3]]),
    "call": dict(twinkle=[[250, 160, 260, 170], [940, 110, 80, 70]], sway=[[560, 120, 40, 70], [790, 110, 30, 60], [820, 470, 50, 80]], move=[[840, 380, 150, 110, 0, -1.8, 0, 1.4]], eyes=[[598, 183, 11, 11], [653, 162, 18, 11]]),
    "gone": dict(twinkle=[[200, 160, 210, 160]], sway=[[470, 160, 60, 120], [920, 200, 40, 130]], move=[[720, 480, 230, 90, 0, -1.6, 0, 3.2]], eyes=[[590, 266, 30, 12], [728, 254, 36, 14]]),
    "island": dict(haze=NIGHTFOG, twinkle=[[250, 150, 250, 160], [780, 150, 240, 160]]),
    "fallen": dict(haze=FOG, sway=[[140, 130, 34, 50], [490, 180, 70, 50], [630, 390, 34, 30]], move=[[230, 270, 90, 80, 0, -2.4, 0, .8]], eyes=[[215, 92, 11, 6], [240, 84, 7, 6]]),
    "hold": dict(haze=FOG, sway=[[190, 180, 50, 80], [470, 90, 50, 70], [745, 400, 34, 130], [890, 180, 70, 50]], move=[[720, 340, 160, 140, .8, -1.6, .4, .5], [270, 330, 110, 90, .4, -1.2, 0, .9]], eyes=[[347, 149, 14, 7], [500, 158, 14, 10]]),
    "joke": dict(haze=FOG, sway=[[130, 240, 60, 110], [490, 280, 30, 90], [660, 340, 80, 40]], move=[[320, 500, 260, 80, 0, -1.8, 0, 2.8]], eyes=[[331, 201, 27, 8], [426, 183, 21, 8]]),
    "behind": dict(haze=REDFOG, glow=[[337, 272, 32, 26]], sway=[[850, 330, 80, 40], [290, 400, 30, 40]], move=[[262, 343, 60, 34, 1.4, 2.6, 1.6, 3.0], [330, 210, 90, 100, .6, 1.6, .8, 4.6]])}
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
    fogarm=((690, 100), (300, 266), (270, 25), 30), hush=((250, 150), (672, 308), (690, 20), 30), frozen=((540, 130), (208, 112), (190, 20), 30), calm=((270, 130), (706, 198), (800, 40), 32), red=((770, 150), (522, 286), (512, 262), 28),
    listen=((710, 130), (306, 304), (270, 10), 29), ground=((760, 100), (596, 252), (650, 180), 28), ground2=((420, 250), (590, 252), (640, 190), 24), boydown=((490, 90), (322, 108), (315, 25), 25), dance=((820, 90), (478, 92), (450, 20), 28), dance2=((700, 90), (480, 92), (450, 20), 26), touch=((260, 130), (680, 268), (690, 20), 30), touch2=((400, 120), (680, 268), (690, 40), 25),
    struck=((230, 140), (612, 316), (690, 10), 31), proud=((770, 130), (412, 272), (340, 8), 30), grab=((440, 60), (628, 86), (650, 14), 46), horror=((220, 170), (650, 306), (650, 10), 33), goon=((505, 66), (372, 166), (320, 30), 25), goon2=((480, 70), (372, 164), (310, 30), 22), back=((280, 150), (632, 208), (640, 10), 31),
    call=((260, 140), (636, 222), (680, 12), 31), gone=((230, 170), (676, 376), (690, 10), 38), fallen=((700, 90), (248, 114), (200, 45), 30), hold=((860, 70), (690, 120), (560, 12), 29), joke=((770, 150), (408, 294), (320, 8), 31), behind=((760, 90), (404, 186), (335, 125), 30), behind2=((560, 110), (404, 186), (335, 140), 26))
def on(pic, i, t, size=None, **k): b, tip, tall, z = AT[pic]; return say(i, t, list(b), tip and list(tip), list(tall) if tall else None, size=size or z, **k)


parts = [
 ("p01", ["swallowed", "blind", "a joke in the dark", "a warning", "hunted"], [loop("fog", .9, 3), sh("ascent"), up(.6, 2.6), say("z01a", "That night the fog came down,|and it took the whole world away.", [400, 130], size=30, hold=1.8), W(2.2), sh("fogarm", 1.2, 1.0), on("fogarm", "z01b", "I can't see|my own hand.", hold=1.2), W(1.4), sh("hush", .8, .7), on("hush", "z01c", "Good. Then it can't|see us either.", hold=1.4), W(1.6), sh("frozen", .9, .9), on("frozen", "z01d", "There's a cliff|up here somewhere.", hold=1.2), W(1.2), sh("calm", .7, .8), on("calm", "z01e", "Yes. On|both sides.", hold=1.6), W(2.0), sh("ascent", 1.4, .8), loop("hearts", .8, 2.5), W(1.6),
   sh("red", 1.6, 2.4), on("red", "z01f", "I can hear two hearts.|One of them is tired.", hold=2.4, **M), W(3.0)]),
 ("p02", ["lost", "a strange answer", "feeling it", "play", "less to carry"], [off("hearts", s=2.5), sh("frozen", 1.2, .8), on("frozen", "z02a", "So how do we climb|what we can't see?", hold=1.4), W(1.6), sh("hush", .8, .5), say("z02b", "Take off your shoes. What|does the ground say?", [260, 150], [672, 308], [690, 20], size=27, hold=1.6), W(1.4), once("step", .8), sh("feet", .7, 1.4), once("step", .8), W(.9), sh("listen", 1.0, 1.0), on("listen", "z02c", "My toes are higher|than my heel.", hold=1.4), W(1.6), sh("ground", .8, .6), on("ground", "z02d", "So?", size=38, hold=1.0), W(1.2), sh("boydown", .6, .6), on("boydown", "z02e", "So it goes up. Right|here, it goes up.", hold=1.4), W(1.6),
   dict(play="feel", goal=5, hint="Step to the higher side.", about=11), W(.4), dict(play=None), sh("ground", .01, .8), sh("ground2", 1.0, .5), on("ground2", "z02f", "You don't need the whole hill.|Only the bit under your foot.", hold=2.4), W(2.8)]),
 ("p03", ["dancing blind", "a stick", "a single touch", "play", "lightning", "proud"], [loop("climb", .7, 1.5), sh("dance", 1.0, 1.4), on("dance", "z03a", "Now it's flatter. Now|it's steep again!", hold=1.2), W(1.4), sh("dance2", .8, 1.8), sh("calm", .8, .6), say("z03b", "Put the stick under your foot. Let|it lie the way the ground lies.", [285, 130], [706, 198], [800, 40], size=26, hold=1.6), W(1.4), once("stone", .8), sh("stick", 1.0, 1.8), sh("touch", .9, .6), on("touch", "z03c", "It touches the hill in|one place. Only one.", hold=1.6), W(1.8),
   dict(play="zoom", goal=1, hint="Press and hold. Go closer.", about=9), W(.4), dict(play=None), sh("stick2", .01, 1.0), say("z03d", "And the way it leans is all the|hill can tell you there.", [420, 220], size=24, hold=2.0), W(2.6), sh("touch2", .9, 1.8), loop("idea", .6, .4), once("hit", .5), sh("struck", .01, .8), on("struck", "z03e", "That's the ball! How fast, right|now. How steep, right here.", size=25, hold=1.4), W(1.4), sh("touch2", .7, .8), on("touch2", "z03f", "It's the same|question.", hold=2.2), W(2.6), sh("proud", 1.1, 1.2), on("proud", "z03g", "It took me a|year to see that.", hold=2.2), W(2.8), off("idea", s=3)]),
 ("p04", ["a shout", "falling away", "nothing"], [loop("climb", .8, .5), sh("dance", .8, 2.2), off("climb", s=.12), once("cliff", 1), sh("grab", .01, .05), on("grab", "z04a", "Stop!", hold=.7), W(.9), sh("edge", .01, 2.4), sh("horror", .5, .5), say("z04b", "What? It's only|going down a little.", [210, 170], [650, 306], [650, 10], size=28, hold=1.2), W(1.2), sh("grab", .7, .5), say("z04c", "A moment ago it was going|up. Feel in front of you.", [330, 60], [628, 86], [650, 14], size=24, hold=1.6), W(1.4), loop("dread", .5, 1), sh("edge", .7, 1.8), once("stone", .7), W(1.4), sh("horror", .7, .9), on("horror", "z04d", "There's|nothing there.", hold=2.2), W(3.0), off("dread", s=2)]),
 ("p05", ["sweating", "an old joke", "a promise"], [sh("goon", 1.2, 1.2), on("goon", "z05a", "Go on. I'll be|right behind you.", hold=1.6), W(1.8), sh("back", .9, .8), on("back", "z05b", "You always|say that.", hold=1.6), W(1.8), loop("hearts", .4, 3), sh("goon2", .9, .9), on("goon2", "z05c", "And I|always am.", hold=2.6), W(3.0), off("hearts", s=2)]),
 ("p06", ["play", "the top", "joy", "a silence", "alone"], [sh("feet", 1.0, 1.4), dict(play="climb", goal=1, hint="Press and hold to walk. Find where it lies flat.", about=14), W(.2), dict(play=None), off("fog", s=3), loop("stars", 1, 1), sh("stars", .01, 2.6), say("z06a", "It's flat. It's flat every way|I step. We're at the top!", [330, 170], [690, 218], [705, 190], size=28, hold=2.0), W(2.6), sh("call", .9, .7), on("call", "z06b", "I can see stars.|Come and look!", hold=1.6), W(2.4), off("stars", s=1.6), sh("gone", 1.2, 2.6), on("gone", "z06c", "Teacher?", hold=2.4), W(2.8), loop("fog", .7, 3), sh("island", 1.4, 2.0), say("z06d", "He felt every step of that hill.|He never felt that he was alone.", [512, 120], size=29, hold=3.0), W(3.8), down(1.4, 1.0)]),
 ("p07", ["found", "terror", "a joke that hurts", "too late"], [loop("hearts", .7, 1.5), sh("fallen"), up(.7, 1.8), on("fallen", "z07a", "Don't come down.|It's steep.", hold=1.8), W(2.0), loop("three", .5, 2), sh("hold", .7, .7), on("hold", "z07b", "How long have you|been like this?", size=26, hold=1.6), W(1.8), sh("joke", .9, 1.0), on("joke", "z07c", "Since before|you were born.", hold=2.6), W(3.2), off("three", s=2), loop("lullaby", .8, 2), sh("behind", 1.4, 7.0), sh("behind2", 1.0, 1.0), on("behind2", "z07d", "One heart is fast. One heart|is slow. Come home, father.", size=24, hold=3.0, **M), W(3.6),
   once("catch", .8), down(12, 1.6), off("hearts", "fog", s=.2), W(1.0), off("lullaby", s=6), dict(shot=None), dict(title="The Curve", sub="Season Two", wait=6.0), dict(title="", wait=2.0)])]
target = dict(p01=46, p02=56, p03=76, p04=34, p05=20, p06=60, p07=50)
data = dict(player="sharp", title="Episode 10: The Curve", about="An anime episode you play: a hill you cannot see, a stick that touches it once, and a heart that is tired.", name="The Curve", target_seconds=sum(target.values()), end=dict(title="The Curve", text="Episode 10 of the story."),
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s02e10"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s02e10", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
