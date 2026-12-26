"""Writes episodes/s02e13/episode.json: the edit of Episode 13, "The Top". Run it, then studio.py build s02e13.
  python studio/edit/s02e13.py [part ids, only for a test build in zz-<parts>]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
shots = {
    "gorge": S("gorge", 22, [.2, .46, 2.0, .5, .5, 1.01], [.2, .5], hand=.0002), "gorge2": S("gorge", 12, [.5, .8, 1.5, .8, .4, 1.6], [.5, .82], hand=.0003), "cold": S("cold", 12, [.5, .5, 1.01, .58, .48, 1.14], .64, hand=.0002), "cold2": S("cold", 10, [.57, .5, 1.14, .6, .52, 1.26], .64, hand=.0002), "step": S("step", 14, [.5, .5, 1.01, .57, .46, 1.14], .64, hand=.0002), "step2": S("step", 14, [.52, .4, 1.35, .53, .39, 1.5], .62, hand=.0002), "crying": S("crying", 14, [.5, .5, 1.01, .44, .5, 1.14], .3, hand=.0004),
    "edge": S("edge", 14, [.42, .5, 1.12, .55, .5, 1.12], [.38, .6], hand=.0004), "rope": S("rope", 14, [.42, .56, 1.12, .54, .46, 1.12], [.3, .62], hand=.0003), "scared": S("scared", 12, [.5, .5, 1.01, .42, .47, 1.14], .3, hand=.0006), "toss": S("toss", 14, [.5, .5, 1.01, .54, .46, 1.14], [.5, .66], hand=.0003),
    "flat": S("flat", 9, [.312, .36, 1.6, .312, .36, 1.68], .3, hand=.0012), "breath": S("breath", 12, [.5, .5, 1.01, .46, .46, 1.14], .36, hand=.0006), "sky": S("sky", 10, [.39, .5, 1.3, .38, .4, 1.36], .5, hand=.0006), "foot": S("foot", 14, [.39, .44, 1.3, .41, .4, 1.4], .64, hand=.0002), "hiding": S("hiding", 14, [.5, .5, 1.01, .53, .5, 1.12], .6, hand=.0002), "leanin": S("leanin", 14, [.5, .5, 1.01, .46, .48, 1.14], .38, hand=.0002),
    "feeling": S("feeling", 14, [.46, .5, 1.12, .54, .48, 1.12], [.44, .66], hand=.0002), "feeling2": S("feeling", 14, [.4, .42, 1.3, .4, .44, 1.3], [.3, .66], hand=.0002), "level": S("level", 14, [.43, .46, 1.4, .44, .47, 1.52], .48, hand=.0001), "stars": S("stars", 24, [.5, .7, 1.5, .5, .5, 1.02], .52, hand=.0002), "gentle": S("gentle", 16, [.5, .5, 1.01, .54, .47, 1.13], .67, hand=.0002),
    "platform": S("platform", 18, [.5, .5, 1.05, .5, .52, 1.7], .52, hand=.0002), "platform2": S("platform", 14, [.52, .5, 2.1, .52, .49, 2.25], .52, hand=.0002), "relieved": S("relieved", 12, [.5, .5, 1.01, .46, .47, 1.12], .33, hand=.0002), "horror": S("horror", 18, [.5, .5, 1.01, .5, .47, 1.24], .5, hand=.0001),
    "swing": S("swing", 12, [.4, .42, 1.18, .44, .44, 1.12], [.2, .36], hand=.0006), "tight": S("tight", 12, [.62, .46, 1.7, .5, .5, 1.02], [.8, .5], hand=.0008), "cheer": S("cheer", 10, [.5, .5, 1.01, .54, .46, 1.12], .62, hand=.0014), "lies": S("lies", 14, [.5, .5, 1.01, .55, .46, 1.14], .7, hand=.0002), "knows": S("knows", 14, [.5, .5, 1.01, .44, .48, 1.13], .28, hand=.0002), "stiff": S("stiff", 14, [.44, .54, 1.12, .52, .46, 1.12], [.5, .62], hand=.0006), "crossing": S("crossing", 12, [.5, .5, 1.02, .48, .6, 1.5], .46, hand=.001),
    "town": S("town", 22, [.5, .3, 1.5, .5, .5, 1.02], .5, hand=.0001), "back": S("back", 18, [.5, .5, 1.02, .49, .7, 1.7], .5, hand=.0002), "hope": S("hope", 12, [.5, .5, 1.01, .44, .47, 1.12], .36, hand=.0003), "hope2": S("hope", 14, [.42, .47, 1.3, .41, .46, 1.45], .36, hand=.0003), "mother": S("mother", 16, [.5, .5, 1.01, .52, .42, 1.18], .53, hand=.0002), "father": S("father", 16, [.5, .5, 1.01, .5, .44, 1.14], [.42, .56], hand=.0002),
    "bread": S("bread", 18, [.5, .5, 1.01, .5, .48, 1.1], [.62, .44], hand=.0002), "bread2": S("bread", 12, [.5, .74, 1.9, .48, .72, 2.05], .5, hand=.0002), "brave": S("brave", 18, [.5, .5, 1.01, .5, .46, 1.2], .5, hand=.0002), "alone": S("alone", 26, [.4, .56, 1.25, .5, .5, 1.01], [.3, .5], hand=.0001),
}
motion = {
    "gorge": dict(twinkle=[[512, 60, 480, 80]], glow=[[250, 268, 8, 8]]),
    "cold": dict(sway=[[470, 180, 50, 90], [880, 230, 50, 90]], move=[[720, 510, 260, 70, 0, -1.6, 0, 1.3]]),
    "step": dict(sway=[[540, 130, 40, 60], [800, 120, 30, 40]], move=[[700, 420, 200, 150, 0, -1.6, 0, 1.5], [640, 530, 90, 50, .6, 1.0, 1.0, 1.9]]),
    "crying": dict(sway=[[80, 130, 40, 60], [545, 240, 34, 60]], move=[[330, 480, 330, 110, .6, -2.8, .3, .42], [170, 160, 110, 110, .5, 1.0, .5, .42]]),
    "edge": dict(sway=[[260, 90, 120, 60]], move=[[60, 270, 90, 90, 1.0, 4.0, 2.4, .5], [220, 420, 200, 150, 0, -1.8, .3, 1.1]]),
    "rope": dict(sway=[[590, 140, 40, 60], [820, 190, 40, 50]], move=[[190, 470, 110, 110, 1.0, 1.4, 2.4, .8], [440, 460, 170, 90, .4, 1.6, .6, .8]], eyes=[[593, 158, 9, 8], [645, 143, 15, 8]]),
    "scared": dict(sway=[[160, 160, 40, 80], [260, 40, 70, 30]], move=[[250, 440, 210, 130, 0, -2.4, .2, .5]], eyes=[[272, 176, 17, 12], [322, 179, 10, 11]]),
    "toss": dict(sway=[[640, 200, 40, 90], [890, 200, 50, 90]], move=[[351, 160, 46, 34, 0, -16, 26, .34], [330, 290, 80, 70, 0, -2.4, .8, .34]], eyes=[[671, 150, 14, 7], [734, 134, 17, 7]]),
    "flat": dict(sway=[[240, 140, 60, 50]], move=[[150, 190, 90, 50, 0, 4.6, 3.0, .2], [565, 197, 30, 16, 5.0, .6, 8.0, .12], [270, 260, 90, 80, .6, -1.4, .3, .4]]),
    "breath": dict(sway=[[320, 90, 50, 60], [500, 110, 40, 60]], move=[[250, 300, 190, 140, .6, -4.2, .6, .34], [340, 430, 40, 90, 1.6, .6, 1.4, .7]], eyes=[[407, 191, 17, 7], [450, 202, 12, 7]]),
    "sky": dict(sway=[[560, 215, 30, 40]], move=[[491, 22, 20, 20, .4, -4.0, 30, .5], [515, 330, 30, 40, 1.8, .6, 2.0, .6], [510, 260, 70, 90, .4, -1.8, .4, .5]]),
    "foot": dict(sway=[[735, 90, 34, 50]], move=[[600, 440, 80, 70, 1.4, -1.8, 1.4, .13], [660, 260, 140, 150, .5, -.8, .3, .13]], eyes=[[649, 71, 10, 6], [676, 68, 11, 6]]),
    "hiding": dict(sway=[[470, 190, 50, 90], [830, 120, 40, 90]], move=[[560, 390, 50, 110, .8, -1.6, 1.6, .6]], eyes=[[563, 253, 19, 9], [661, 251, 26, 10]]),
    "leanin": dict(sway=[[110, 170, 120, 130]], move=[[330, 510, 260, 70, 0, -1.6, 0, 1.6]], eyes=[[393, 171, 20, 9], [474, 184, 14, 8]]),
    "feeling": dict(sway=[[880, 200, 50, 90], [660, 130, 40, 60]], move=[[230, 270, 130, 90, 0, -7.0, 2.4, 1.1], [780, 480, 190, 90, 0, -1.6, 0, 1.6]]),
    "level": dict(eyes=[[449, 213, 27, 15], [556, 213, 27, 15]]),
    "stars": dict(twinkle=[[512, 90, 490, 90]], sway=[[568, 390, 34, 30]]),
    "gentle": dict(sway=[[470, 180, 90, 130], [890, 260, 40, 90]], move=[[650, 500, 260, 80, 0, -1.4, 0, 2.0]], eyes=[[593, 173, 16, 7], [681, 169, 20, 7]]),
    "platform": dict(twinkle=[[180, 150, 170, 140], [840, 150, 170, 140]], glow=[[525, 254, 14, 14]], move=[[470, 320, 50, 50, 0, -1.0, 0, 1.2]]),
    "relieved": dict(twinkle=[[760, 260, 250, 280]], sway=[[90, 300, 60, 200], [470, 330, 40, 160]], move=[[280, 500, 200, 80, 0, -1.8, 0, 1.0]]),
    "horror": dict(twinkle=[[80, 280, 80, 260], [930, 280, 80, 260]], sway=[[230, 350, 60, 180], [790, 350, 60, 180]]),
    "swing": dict(sway=[[190, 180, 40, 50]], move=[[310, 90, 250, 80, 0, 4.0, 1.8, .24], [305, 420, 50, 80, 1.6, 1.0, 1.6, .5], [100, 180, 40, 80, 1.6, .8, 1.6, .24]]),
    "tight": dict(move=[[540, 284, 300, 14, 0, 2.2, .2, .07]], twinkle=[[512, 60, 480, 80]]),
    "cheer": dict(sway=[[540, 120, 60, 60], [800, 180, 34, 60]], move=[[375, 90, 80, 110, 1.0, -7.0, 1.4, .22], [950, 90, 80, 110, 1.0, -7.0, -1.4, .22], [310, 480, 90, 80, 2.0, 5.0, 3.0, .3], [650, 280, 160, 150, 0, -4.0, .4, .22]]),
    "lies": dict(sway=[[650, 170, 30, 50], [840, 170, 34, 70]], move=[[720, 460, 240, 120, 0, -1.6, 0, 1.8]], eyes=[[682, 103, 11, 7], [728, 112, 14, 7]]),
    "knows": dict(sway=[[60, 170, 50, 110], [480, 130, 90, 60]], move=[[230, 480, 220, 100, 0, -1.8, 0, 1.3]], eyes=[[245, 193, 28, 10], [357, 182, 22, 9]]),
    "stiff": dict(sway=[[840, 170, 50, 80]], move=[[430, 390, 60, 90, 1.4, 1.0, 1.6, .22], [575, 420, 80, 100, 1.4, 1.0, -1.6, .26], [780, 460, 180, 100, 0, -1.4, 0, 2.0]], eyes=[[618, 179, 8, 5], [667, 163, 13, 6]]),
    "crossing": dict(move=[[507, 440, 24, 70, 4.0, .6, 3.0, .7], [460, 370, 110, 90, 1.6, 2.0, .8, .9]], twinkle=[[300, 60, 280, 60]]),
    "town": dict(sway=[[400, 410, 60, 40], [530, 410, 70, 40], [640, 405, 50, 34]]),
    "back": dict(sway=[[640, 405, 50, 34], [500, 480, 14, 34]], move=[[418, 410, 60, 36, 1.0, 1.6, 1.0, 1.3], [540, 412, 60, 34, 1.0, 1.6, -1.0, 1.5]]),
    "hope": dict(sway=[[90, 200, 60, 120], [530, 120, 40, 90]], move=[[290, 500, 280, 80, .4, -2.6, .2, .42]]),
    "mother": dict(sway=[[450, 110, 24, 60]], move=[[920, 300, 110, 240, 3.0, 1.0, .8, 1.6], [360, 440, 110, 80, 1.6, 2.0, .8, 1.4], [570, 430, 110, 130, 0, -1.4, 0, 1.8]], eyes=[[487, 134, 12, 10], [537, 116, 14, 11]]),
    "father": dict(sway=[[380, 80, 30, 40], [715, 120, 20, 50]], move=[[250, 390, 80, 80, 1.0, -2.4, 1.6, .8], [280, 470, 90, 90, 1.6, 2.0, .8, 1.5], [540, 420, 150, 150, 0, -1.6, 0, 1.4]], eyes=[[404, 118, 9, 7], [440, 108, 13, 7]]),
    "bread": dict(sway=[[190, 120, 40, 60], [620, 90, 24, 50]], move=[[325, 430, 90, 70, .7, -1.4, .8, .45], [540, 450, 130, 50, .4, -1.8, .4, 1.3]]),
    "brave": dict(sway=[[340, 150, 40, 80], [650, 170, 40, 80]], move=[[505, 510, 130, 80, .4, -2.6, .3, .42]]),
}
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
    cold=((210, 150), (632, 375), (680, 4), 30), cold2=((250, 150), (636, 375), (690, 60), 30), step=((230, 125), (608, 218), (650, 8), 25), step2=((320, 90), (608, 218), (650, 20), 23), crying=((770, 130), (326, 338), (300, 4), 26), edge=((680, 80), (466, 194), (430, 44), 28), rope=((250, 100), (600, 206), (670, 48), 26), scared=((620, 120), (314, 228), (260, 22), 28), toss=((425, 58), (690, 212), (720, 20), 25),
    flat=((478, 80), (326, 186), (280, 112), 26), breath=((740, 130), (424, 240), (430, 28), 28), sky=((655, 96), (552, 206), (548, 186), 22), foot=((330, 110), (646, 102), (680, 20), 28), hiding=((222, 150), (612, 340), (640, 4), 23), leanin=((765, 150), (462, 286), (400, 2), 24), feeling=((330, 84), (696, 253), (760, 20), 27), feeling2=((400, 118), (696, 253), (760, 20), 23), level=((190, 170), (486, 300), (480, 60), 23), gentle=((235, 150), (634, 278), (690, 4), 25),
    platform=((250, 150), (446, 300), (470, 274), 25), platform2=((660, 180), None, None, 24), relieved=((720, 100), (408, 272), (290, 6), 30), horror=((890, 90), None, None, 25), swing=((430, 222), (244, 238), (210, 152), 27), cheer=((160, 130), (596, 214), (640, 80), 34), lies=((300, 120), (672, 168), (730, 16), 30), knows=((740, 170), (344, 280), (280, 2), 30), stiff=((265, 135), (676, 240), (700, 30), 28),
    hope=((740, 120), (446, 300), (320, 2), 40), hope2=((690, 120), (446, 300), (330, 30), 32), mother=((215, 100), (506, 166), (545, 22), 30), father=((190, 84), (420, 168), (450, 16), 25), bread=((497, 84), (672, 212), (700, 22), 24), brave=((180, 120), (478, 300), (480, 8), 32))
def on(pic, i, t, size=None, **k): b, tip, tall, z = AT[pic]; return say(i, t, list(b), tip and list(tip), list(tall) if tall else None, size=size or z, **k)


parts = [
 ("p01", ["cold anger", "ashamed", "a terrible place", "a lie she told herself"], [loop("engine", .3, .2), loop("dread", .5, 1), sh("cold", .01, .6), up(.8, 1.6), on("cold", "c01a", "Where are you|taking them?", hold=1.4), W(1.4), off("engine", s=2), sh("step", .8, .9), on("step", "c01b", "To the edge. I leave them there.|Something pulls them across.", size=22, hold=1.8), W(1.8), sh("cold2", .5, .4), on("cold2", "c01c", "Across to what?", hold=1.0), W(1.0), sh("step2", .8, .7), on("step2", "c01d", "A happy town. Everybody|smiles. Nobody ever|waves back.", hold=2.2), W(2.6), sh("crying", .9, .9), on("crying", "c01e", "I told myself they|were only sleeping.", hold=2.4), W(2.8)]),
 ("p02", ["the edge", "nothing", "one rope", "fear", "a sly smile"], [off("dread", s=2), loop("high", .8, 1.5), sh("gorge", 1.0, 5.4), sh("edge", .9, 1.0), on("edge", "c02a", "No bridge. Forty|steps of nothing.", hold=1.8), W(2.0), sh("rope", .8, .8), on("rope", "c02b", "I have a rope. It's long|enough for one throw.", hold=1.4), W(1.4), sh("scared", .6, .7), on("scared", "c02c", "One throw?|And if I miss?", hold=1.4), W(1.6), sh("toss", .9, .9), on("toss", "c02d", "Then the rope is gone.|So miss with stones first.", hold=2.0), W(2.2)]),
 ("p03", ["hard and flat", "too short", "to the stars", "ouch", "a clue", "play", "a hard question"], [loop("throws", .8, .5), sh("flat", .3, .5), once("whoosh", 1), on("flat", "c03a", "Flat and hard!", hold=.8), W(.9), sh("breath", .7, .6), on("breath", "c03b", "Too low. It just fell.", hold=1.4), W(1.6), sh("sky", .5, .5), on("sky", "c03c", "Higher, then.|As high as I can!", hold=.6), once("whoosh", 1), W(1.4), once("foot", 1), sh("foot", .01, 1.5), on("foot", "c03d", "Thank you.|That was my foot.", hold=2.2), W(2.8), dict(play="lob", goal=5, hint="Tap to throw. Five stones. Try low, high, in between.", about=20), W(.3), dict(play=None), sh("hiding", .01, .7), on("hiding", "c03e", "Low is short. High is short.|The best one is hiding|in between.", hold=2.0), W(2.2), sh("leanin", .9, .8), on("leanin", "c03f", "In between is not an answer.|How will you know|you're there?", hold=2.2), W(2.6)]),
 ("p04", ["feeling the hill", "play", "stillness", "the top", "to remember"], [off("throws", s=2), loop("idea", .35, 2), sh("feeling", 1.0, 1.2), on("feeling", "c04a", "Here, a little higher|still helps.", hold=1.6), W(1.8), sh("feeling2", .9, .8), on("feeling2", "c04b", "And here, a little|higher hurts.", hold=1.4), W(1.4), off("idea", s=1), dict(play="flat", goal=1, hint="Slide the plank until the ball lies still.", about=14), W(.3), dict(play=None), loop("top", .9, .6), sh("level", .01, 1.4), on("level", "c04c", "And right here,|a little higher|does nothing.", hold=2.6), W(3.0), sh("stars", 1.4, 2.4), say("c04d", "That is the top. The one place|where a small step|changes nothing.", [512, 130], size=25, hold=3.0), W(3.4), sh("gentle", 1.0, .9), on("gentle", "c04e", "You don't have to see|a top to know you're|standing on it.", hold=2.8), W(3.2)]),
 ("p05", ["a small question", "a kind answer", "relief", "horror"], [off("top", s=2), off("high", s=2), loop("cargo", .8, 2), sh("platform", 1.2, 2.6), on("platform", "c05a", "Does my mother still|cry at night?", hold=1.8), W(1.8), sh("platform2", .8, .8), on("platform2", "c05b", "No.|I helped her.", hold=2.0, **M), W(1.8), sh("relieved", .7, .8), on("relieved", "c05c", "How did you|help her?", hold=1.8), W(2.0), sh("horror", .9, 1.0), on("horror", "c05d", "I took away|the reason.", hold=3.4, **M), W(4.0), once("big", .7), down(3, 1.2)]),
 ("p06", ["one throw", "play", "it holds", "a lie", "he knows", "goodbye", "play"], [off("cargo", s=1), loop("high", .8, .3), up(1.6, .2), sh("swing", .01, 1.4), on("swing", "c06a", "One throw.", hold=1.4), W(1.4), dict(play="hook", goal=1, hint="Tap only when the plank lies flat.", about=12), W(.2), dict(play=None), loop("throws", .9, .3), sh("tight", .01, 1.6), sh("cheer", .3, .3), on("cheer", "c06b", "It holds!|It holds!", hold=1.4), W(1.6), off("throws", s=3), sh("lies", .9, .9), on("lies", "c06c", "Go. I'm right|behind you.", hold=1.8), W(2.2), loop("bread", .8, 1), sh("knows", .9, 1.2), on("knows", "c06d", "You're not, are you?", hold=2.4), W(2.8), sh("stiff", .9, 1.2), on("stiff", "c06e", "No. Not with|these hands. Go.", hold=2.6), W(3.0), off("bread", s=3), loop("dread", .4, 1), sh("crossing", .9, 2.6), dict(play="cross", goal=12, hint="Tap, hand over hand.", about=18), W(.3), dict(play=None), off("dread", s=2), off("high", s=3), sh("gorge2", .01, .1), down(6, 1.6)]),
 ("p07", ["a clean white morning", "two shadows", "hope", "a stranger's smile", "it's me", "kind worry", "the bread again", "brave", "alone"], [loop("town", 1, 1), sh("town", .01, .4), up(.7, 6.4), sh("back", 1.2, 3.6), sh("hope", .9, 1.4), on("hope", "c07a", "Mother?", hold=1.8), W(2.2), sh("mother", 1.0, 1.4), on("mother", "c07b", "Hello, dear.|Are you lost?", hold=2.6), W(3.0), sh("hope2", .9, 1.2), on("hope2", "c07c", "It's me.", hold=2.4), W(2.8), sh("father", 1.0, 1.0), on("father", "c07d", "He's shaking. Where are|your parents, son?", hold=2.4), W(2.6), off("town", s=3), loop("bread", 1, 1.5), sh("bread", 1.2, 1.8), on("bread", "c07e", "Here. Take|my bread.|I already ate.", hold=3.2), W(3.0), sh("bread2", .9, 2.4), sh("brave", 1.2, 2.2), on("brave", "c07f", "Thank you.", hold=3.2), W(3.8), sh("alone", 1.6, 8.0), down(1.2, 3.4), off("bread", s=4), loop("three", .5, 2), dict(shot=None), dict(title="The Top", sub="Season Two", wait=6.0), dict(title="", wait=1.0), off("three", s=3), W(1.4)])]
target = dict(p01=34, p02=32, p03=60, p04=62, p05=30, p06=70, p07=74)
data = dict(player="sharp", title="Episode 13: The Top", about="An anime episode you play: one rope, one throw, the still place on top of a hill, and a mother who does not know him.", name="The Top", target_seconds=sum(target.values()), end=dict(title="The Top", text="Episode 13 of the story."),
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s02e13"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s02e13", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
