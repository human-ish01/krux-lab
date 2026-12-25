"""Writes episodes/s01e02/episode.json: the edit of Episode 2, "Fire". Run it, then studio.py build s01e02.
  python studio/edit/s01e02.py [part ids, only for a test build in zz-test]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
shots = {
    "bread": S("bread", 16, [.5, .5, 1.01, .5, .44, 1.22], [.5, .53]), "bread2": S("bread", 10, [.53, .6, 1.9, .535, .6, 2.2], .53), "father": S("father", 12, [.5, .5, 1.01, .42, .45, 1.14], .4),
    "follows": S("follows", 18, [.5, .46, 1.01, .58, .6, 1.3], [.45, .63]), "wheels": S("wheels", 16, [.42, .66, 1.45, .5, .5, 1.01], [.42, .5]), "wheels2": S("wheels", 12, [.62, .45, 1.2, .82, .26, 2.1], [.6, .85]),
    "freezing": S("freezing", 18, [.5, .5, 1.01, .3, .64, 1.4], [.26, .16]), "eyes": S("eyes", 14, [.5, .5, 1.02, .62, .42, 1.3], .67, hand=.0004), "stranger": S("stranger", 12, [.5, .5, 1.02, .62, .44, 1.45], .66), "stranger2": S("stranger", 9, [.66, .47, 2.0, .67, .46, 2.3], .67),
    "begging": S("begging", 12, [.5, .5, 1.01, .5, .52, 1.12], [.24, .78]), "beg2": S("begging", 9, [.27, .6, 1.9, .26, .6, 2.05], .24), "guruface": S("guruface", 12, [.5, .5, 1.01, .57, .45, 1.14], .66), "guruface2": S("guruface", 8, [.62, .42, 1.35, .64, .42, 1.5], .66),
    "rubbing": S("rubbing", 20, [.5, .5, 1.01, .5, .56, 1.08], .5, hand=.0012), "rubbing2": S("rubbing", 12, [.5, .62, 1.35, .5, .6, 1.25], .5, hand=.0008),
    "angry": S("angry", 8, [.56, .5, 1.05, .62, .44, 1.24], .68, hand=.0022), "touch": S("touch", 14, [.5, .5, 1.01, .56, .55, 1.16], .6), "ember": S("ember", 60, [.5, .5, 1.01, .5, .62, 1.2], .5, hand=.0005),
    "fire": S("fire", 14, [.45, .66, 1.7, .5, .5, 1.01], [.45, .5], hand=.0008), "fire2": S("fire", 60, [.5, .5, 1.01, .5, .5, 1.08], .5), "joy": S("joy", 11, [.5, .5, 1.01, .58, .46, 1.14], .68), "guruwarm": S("guruwarm", 14, [.5, .5, 1.01, .42, .45, 1.13], .36),
    "hope": S("hope", 16, [.5, .5, 1.01, .5, .46, 1.08], [.3, .3]), "hope2": S("hope", 14, [.3, .44, 1.45, .29, .42, 1.65], .25), "hopeguru": S("hope", 10, [.68, .42, 1.4, .69, .4, 1.5], .72),
    "crumb": S("crumb", 14, [.5, .5, 1.01, .57, .6, 1.2], .6), "crumb2": S("crumb", 10, [.55, .78, 1.9, .55, .76, 1.7], .55), "ate": S("alreadyate", 10, [.5, .5, 1.01, .58, .46, 1.12], [.6, .64]), "plates": S("plates", 10, [.5, .5, 1.01, .53, .53, 1.09], .72),
    "field": S("field", 16, [.62, .62, 1.4, .5, .5, 1.01], [.66, .7]), "listens": S("listens", 12, [.5, .5, 1.01, .42, .4, 1.14], [.33, .4]), "listens2": S("listens", 9, [.72, .66, 1.75, .72, .64, 1.9], .73), "hunter": S("hunter", 14, [.85, .42, 2.3, .5, .5, 1.01], [.88, .2]), "hunter2": S("hunter", 10, [.2, .42, 1.7, .14, .38, 2.4], .13),
    "shame": S("shame", 12, [.5, .5, 1.01, .6, .47, 1.16], .67), "found": S("found", 14, [.5, .5, 1.01, .32, .45, 1.32], [.36, .24], hand=.0004, mute=False)}
H = "hand"
motion = {
    "bread": dict(bounce=[[84, 400, 10, 26]], glow=[[[55, 150], [250, 380], [280, 440], [420, 560], [0, 560], [0, 420], [55, 420]]], sway=[[300, 480, 50, 90], [665, 430, 25, 50], [735, 180, 25, 25]], move=[[370, 330, 90, 130, 0, -1.2, 0, 4.6], [690, 330, 70, 130, 0, -1.2, 0, 4.1, .3], [390, 170, 70, 70, .5, .8, .6, 5.5], [690, 140, 70, 70, -.5, .8, -.5, 6.3, .4]]),
    "father": dict(glow=[[[55, 190], [190, 390], [60, 470]]], sway=[[240, 160, 40, 60], [470, 100, 40, 40]], move=[[330, 500, 260, 90, 0, -2.0, 0, 4.4], [350, 200, 150, 170, .4, .7, .35, 6.6, .3]], eyes=[[356, 187, 24, 9], [449, 187, 20, 9]]),
    "follows": dict(sway=[[640, 308, 34, 10], [920, 195, 60, 45], [350, 385, 40, 18], [90, 435, 40, 28], [150, 530, 40, 25], [725, 460, 40, 20]], move=[[660, 330, 22, 45, 0, -1.6, 0, .9], [632, 308, 28, 10, 0, 2.2, 0, .8, .2]], twinkle=[[128, 33, 8, 8]]),
    "wheels": dict(sway=[[80, 420, 60, 40], [70, 530, 50, 35], [500, 245, 50, 22], [955, 480, 60, 35], [355, 430, 26, 50], [385, 180, 60, 50], [945, 90, 65, 50]], move=[[300, 340, 110, 130, 0, -1.6, 0, 1.9], [390, 190, 70, 70, .6, .5, .6, 3.8, .3]], twinkle=[[149, 36, 8, 8]]),
    "freezing": dict(sway=[[260, 410, 45, 20], [350, 385, 40, 18], [40, 525, 40, 22], [730, 465, 45, 22], [920, 165, 70, 45], [118, 490, 14, 40]], move=[[150, 440, 60, 90, 1.0, 0, 0, .32], [150, 380, 40, 40, 0, .9, 0, 2.8]], twinkle=[[148, 35, 8, 8]]),
    "eyes": dict(sway=[[560, 150, 55, 90], [470, 390, 60, 25], [230, 515, 60, 30], [980, 80, 40, 25]], move=[[650, 500, 220, 80, 0, -1.3, 0, 5.2], [710, 230, 170, 180, -.6, 1.6, -.5, 9.0]], eyes=[[668, 244, 28, 9], [780, 270, 28, 9]]),
    "stranger": dict(sway=[[680, 262, 22, 12], [860, 60, 80, 45], [85, 540, 60, 30], [350, 445, 40, 24], [965, 545, 50, 30], [690, 310, 14, 34]], move=[[676, 264, 20, 8, 1.6, 1.0, 0, 2.1]], twinkle=[[149, 34, 8, 8]]),
    "begging": dict(sway=[[225, 440, 14, 34], [215, 300, 34, 30], [870, 205, 20, 26], [970, 370, 45, 40], [890, 440, 24, 50]], twinkle=[[390, 200, 90, 150], [660, 170, 110, 150]], move=[[205, 400, 55, 80, 1.1, 0, 0, .34], [215, 310, 40, 40, .6, .5, .4, 2.6], [840, 300, 90, 110, 0, -1.4, 0, 4.8]]),
    "guruface": dict(sway=[[520, 260, 45, 110], [870, 250, 45, 110]], twinkle=[[200, 200, 200, 200]], move=[[650, 500, 280, 90, 0, -1.8, 0, 5.0], [690, 210, 160, 180, .4, .6, .3, 7.2, .3]], eyes=[[622, 168, 24, 10], [724, 170, 26, 10]]),
    "rubbing": dict(sway=[[600, 370, 40, 26], [930, 240, 70, 40]], twinkle=[[930, 80, 80, 80]], move=[[472, 262, 34, 92, 0, -9, 0, H], [545, 262, 34, 92, 0, 9, 0, H], [345, 205, 95, 66, 0, -5, 1.2, H], [680, 205, 95, 66, 0, 5, 1.2, H]]),
    "angry": dict(sway=[[650, 80, 60, 60], [762, 430, 34, 24], [940, 370, 60, 40]], twinkle=[[330, 230, 170, 150]], move=[[720, 280, 150, 130, 0, -2.6, 0, 1.0], [700, 150, 100, 100, .8, 1.0, .8, .8, .2]]),
    "touch": dict(sway=[[520, 150, 60, 90], [800, 240, 50, 60], [970, 260, 50, 60]], twinkle=[[300, 220, 180, 140]], move=[[760, 430, 200, 120, 0, -1.6, 0, 3.0], [670, 220, 170, 170, .5, 1.0, .5, 4.6, .3]], eyes=[[583, 283, 24, 16], [691, 281, 26, 15]]),
    "ember": dict(glow=[[513, 553, 90, 26]], sway=[[520, 180, 130, 50], [420, 560, 40, 14], [610, 560, 40, 14], [900, 390, 110, 40]], twinkle=[[650, 170, 370, 140]], move=[[510, 380, 260, 120, 0, -1.4, 0, 3.4], [515, 300, 130, 150, 0, 1.2, 0, 4.2, .3]]),
    "fire": dict(bounce=[[460, 415, 62, 85]], glow=[[460, 440, 130, 110]], twinkle=[[250, 180, 230, 120], [800, 170, 230, 120]], sway=[[870, 390, 130, 40], [688, 330, 14, 20]], move=[[300, 410, 60, 70, 0, -1.6, 0, 1.6], [670, 390, 70, 90, 0, -1.0, 0, 4.4]]),
    "joy": dict(glow=[[90, 520, 230, 130]], sway=[[480, 160, 50, 110], [900, 180, 50, 110]], twinkle=[[190, 280, 180, 260]], move=[[700, 480, 260, 90, 0, -3.0, 0, .62], [690, 250, 180, 180, .8, 1.4, .8, 1.24, .2]]),
    "guruwarm": dict(glow=[[900, 560, 260, 110]], sway=[[110, 250, 60, 110], [465, 260, 24, 80]], twinkle=[[820, 260, 190, 230]], move=[[300, 500, 280, 90, 0, -1.8, 0, 5.0], [330, 200, 170, 190, .4, .7, .3, 7.0, .3]], eyes=[[327, 175, 25, 10], [411, 169, 20, 10]]),
    "crumb": dict(glow=[[[0, 460], [330, 470], [250, 380], [120, 290], [60, 460]]], sway=[[520, 130, 45, 90], [950, 470, 70, 50], [700, 520, 30, 50]], twinkle=[[250, 250, 110, 140], [880, 150, 120, 110]], move=[[650, 420, 210, 130, 0, -1.7, 0, 3.2], [640, 200, 140, 150, .4, 1.1, .4, 5.0, .3], [545, 470, 160, 60, .5, .5, 0, .5]], eyes=[[584, 228, 24, 10], [661, 224, 24, 10]]),
    "field": dict(sway=[[512, 480, 540, 90], [60, 200, 80, 140], [570, 210, 34, 40], [960, 240, 50, 70], [270, 240, 100, 50]], move=[[680, 400, 50, 90, .5, -.6, .3, 4.4]]),
    "hope": dict(bounce=[[465, 490, 95, 85]], glow=[[465, 510, 130, 90]], sway=[[180, 170, 45, 70], [860, 190, 40, 60], [265, 500, 34, 40]], twinkle=[[385, 190, 50, 150], [600, 180, 60, 150], [900, 70, 110, 60]], move=[[230, 420, 130, 120, 0, -1.6, 0, 3.0], [240, 220, 90, 100, .4, .8, .4, 4.8, .2], [780, 420, 190, 140, 0, -1.4, 0, 5.0], [760, 180, 110, 110, -.4, .6, -.3, 6.6, .4]], eyes=[[250, 221, 14, 13], [289, 218, 9, 12]]),
    "listens": dict(glow=[[[0, 390], [330, 460], [230, 560], [0, 560]], [170, 280, 50, 110]], sway=[[400, 110, 30, 50], [350, 480, 90, 70], [755, 470, 26, 40], [900, 400, 90, 40]], twinkle=[[760, 160, 220, 130]], move=[[340, 260, 130, 170, 0, -1.6, 0, 1.7], [350, 100, 60, 60, .5, .3, .3, 3.0], [740, 400, 80, 80, 0, -1.2, 0, 2.4], [625, 270, 50, 30, .6, .8, 0, .7]]),
    "hunter": dict(glow=[[933, 226, 12, 9]], sway=[[690, 200, 55, 35], [360, 432, 50, 22], [265, 550, 40, 22], [935, 350, 40, 16], [790, 505, 45, 20]], twinkle=[[88, 36, 8, 8], [842, 46, 8, 8]]),
    "shame": dict(glow=[[[0, 210], [90, 300], [140, 390], [110, 520], [350, 560], [0, 560]]], sway=[[545, 240, 40, 110], [890, 260, 60, 110]], twinkle=[[270, 270, 180, 200]], move=[[700, 500, 280, 90, 0, -2.2, 0, 5.6], [690, 230, 170, 190, .2, 1.2, .3, 8.0, .3]], eyes=[[597, 250, 26, 9], [692, 238, 28, 9]]),
    "found": dict(glow=[[128, 250, 30, 34]], twinkle=[[420, 180, 90, 150], [215, 180, 50, 60], [780, 170, 240, 170]], sway=[[305, 245, 26, 24], [860, 390, 150, 45]], move=[[110, 230, 80, 80, .9, 1.4, .8, 6.0], [305, 350, 50, 110, 0, -1.0, 0, 1.3], [378, 340, 34, 100, 0, -1.0, 0, .9, .3]])}
E1 = json.loads((EP / "s01e01-sharp" / "episode.json").read_text(encoding="utf-8"))["motion"]
motion |= {k: E1[k] for k in ("alreadyate", "plates")}


def say(i, t, xy, tip=None, tall=None, size=34, **k):
    at = dict(xy=xy, size=size)
    if tip: at |= dict(tip=tip, tipTall=tall or tip)
    return dict(say=i, text=t, at=at, **k)


W = lambda s: dict(wait=s)
sh = lambda n, mix=.01, wait=0, **k: dict(shot=n, mix=mix, **(dict(wait=wait) if wait else {}), **k)
up, down = (lambda s=1.2, w=0: dict(bright=1, speed=s, wait=w)), (lambda s=3, w=1.4: dict(bright=0, speed=s, wait=w))
loop = lambda n, g, f=2: dict(sound=n, loop=True, gain=g, fade=f)
once = lambda n, g=1, w=0: dict(sound=n, once=True, gain=g, wait=w)
off = lambda *n, s=1.5: dict(stop=list(n), slow=s)
R = "room"
parts = [
 ("p01", ["tender", "hungry", "heavy"], [loop("night", .8), dict(bright=0), sh("bread"), up(1.0, 2.6),
   say("q01a", "My brother left|before the sun came up.", [545, 50], size=32), W(1.8), say("q01b", "Take it.|I already ate.", [545, 105], [424, 196], [420, 100]), W(1.5), say("q01c", "When?", [528, 118], [640, 190], [650, 80], size=38), W(3.0),
   sh("father", 1.4, 2.6), say("q01d", "Bring her home.", [745, 250], [452, 286], [400, 60], size=38, hold=1.6), W(2.2), off("night"), down()]),
 ("p02", ["lonely", "hopeful", "cold"], [loop("wind", .65), once("steps", .8), sh("follows"), up(.9, 3.4), say("q02a", "He followed my feet|for a whole day.", [330, 95]), W(1.8), say("q02b", "The small ones are mine.", [270, 392], [512, 500], [560, 470], size=32), W(2.6),
   sh("wheels", 1.6, 2.4), say("q02c", "Then my feet stopped.", [690, 505], [458, 534], [430, 500], size=32), W(2.4), say("q02d", "Wheels.|They drove her away.", [660, 82], [436, 236], [420, 150], hold=1.4), W(2.0), sh("wheels2", 1.4, 3.4), down()]),
 ("p03", ["frozen", "sleepy", "startled"], [sh("freezing"), up(.8, 3.0), say("q03a", "That night was the coldest|of the year.", [470, 85]), W(2.2), say("q03b", "The cold doesn't hate you.|It just takes.", [500, 90], hold=1.5), W(2.4),
   sh("eyes", 1.8), loop("heart", .45), W(2.6), say("q03c", "Five minutes.|Just five minutes.", [290, 235], [645, 352], [650, 90], size=32, hold=1.4), W(1.4), off("heart", s=3), dict(bright=.12, speed=.7, wait=3.2), dict(stop="wind", slow=.2), once("wake", .5),
   sh("stranger"), dict(bright=1, speed=12, wait=.7), say("q03d", "Don't sleep.", [330, 120], [668, 270], [660, 120], size=52, via=R), W(1.2), sh("stranger2", .6, .9), say("q03e", "If you sleep now,|you won't wake up.", [560, 190], [672, 263], [670, 200], size=30, via=R), W(1.6), down()]),
 ("p04", ["begging", "refused", "curious"], [loop("cave", .9), sh("begging"), up(1.0, 3.0), say("q04a", "Please.|Give me fire.", [340, 200], [246, 330], [240, 240], hold=1.4), W(2.0), say("q04b", "If I give it to you,|you are warm for one night.", [610, 118], [806, 228], [810, 120], size=30, via=R), W(1.4),
   sh("guruface", .9, 1.2), say("q04c", "If you make it,|you are warm for life.", [255, 235], [612, 302], [640, 60], via=R, hold=1.4), W(2.0), sh("beg2", .01, .8), say("q04d", "I don't know how.", [355, 235], [250, 322], [240, 220], size=32), W(1.4),
   sh("guruface2", .01, .6), say("q04e", "Good.|Then ask.", [385, 215], [600, 300], [640, 100], size=36, via=R), W(1.0), sh("beg2", .01, .5), say("q04f", "Ask who? You?", [355, 235], [250, 322], [240, 220], size=32), W(1.2), sh("guruface2", .01, .9), say("q04g", "The wood.", [385, 215], [600, 300], [640, 100], size=40, via=R, hold=1.4), W(1.8)]),
 ("p05", ["hopeful", "furious", "amazed"], [sh("rubbing", .8, 1.4), dict(play="rub", goal=60, **{"from": 4}, hint="Rub. Drag left and right, fast.", about=9), W(1.3), dict(play=None), dict(bright=1),
   sh("angry", .01, .5), say("q05a", "It's not|working!", [345, 185], [650, 200], [690, 60], size=54), W(1.6), say("q05b", "Touch it.", [880, 215], [1040, 330], [900, 330], size=30, via=R), W(1.2), sh("touch", 1.0, 2.0), say("q05c", "It's warm.", [285, 290], [600, 372], [640, 60], size=38), W(1.8),
   say("q05d", "Who made it warm?", [250, 95], [-20, 250], [400, 300], size=32, via=R), W(1.4), say("q05e", "I did.", [285, 290], [600, 372], [640, 60], size=38, hold=1.6), W(2.2)]),
 ("p06", ["secret", "wild", "hopeful"], [sh("rubbing2", 1.2, 1.0), dict(play="pieces", over=True), W(2.4), say("q06a", "Everything is made|of tiny pieces.", [512, 110], via=R), W(1.6), say("q06b", "They never sit still.", [512, 110], via=R), W(1.8), say("q06c", "Shake them harder.|That is all heat is.", [512, 110], via=R), W(.8),
   dict(play="pieces", goal=1, hint="Shake them. Drag all over, fast.", about=10), W(1.5), dict(play="smoke", over=True), W(1.2), say("q07a", "Smoke!|Look, smoke!", [300, 250], [470, 130], [500, 130], size=36), W(2.2), dict(play=None, wait=.3)]),
 ("p07", ["panicked", "careful", "blazing"], [dict(bright=.75, speed=3), sh("ember", .9), dict(play="breathe", over=True), W(1.8), say("q07b", "No. No,|no, no.", [790, 235], [556, 428], [530, 150], size=36), W(1.0), say("q07c", "You're holding it too tight.|It can't breathe.", [262, 110], [-20, 300], [300, 300], size=30, via=R), W(.8),
   dict(play="breathe", goal=1, hint="Press and hold to breathe. Gently.", about=10), W(.7), dict(play="feed", goal=1, hint="Tap to feed it grass.", about=8), dict(stop="cave", slow=1), dict(bright=2.6, speed=7, wait=.45), sh("fire", .01), dict(play=None), loop("fire", .8, .3), dict(bright=1, speed=1.6, wait=5.0)]),
 ("p08", ["laughing", "puzzled", "curious"], [sh("joy", 1.0, 1.6), say("q08a", "I made fire.", [245, 200], [638, 346], [690, 60], size=42, hold=1.4), W(2.0), sh("guruwarm", 1.0, 1.4), say("q08b", "Did you?", [730, 205], [432, 288], [350, 60], size=38, via=R), W(1.3), say("q08c", "Where did it|come from?", [735, 205], [432, 288], [350, 60], via=R), W(1.0),
   sh("fire2", .9), dict(bright=.3, speed=3, wait=.6), dict(play="chain", goal=2, hint="Where did the fire come from? Tap.", about=4), W(1.0), say("q08d", "From my arms.", [512, 96], size=34), W(1.0), say("q08e", "And what moved|your arms?", [512, 96], via=R), W(.5), dict(play="chain", goal=3, hint="What moved the arms? Tap.", about=4), W(1.4), dict(play=None), dict(bright=1, speed=2)]),
 ("p09", ["struck", "loved", "warm"], [off("fire", s=2), sh("crumb", 1.2), loop("home", .55, 2), W(2.4), say("q09a", "Bread.", [250, 215], [588, 300], [630, 60], size=40, hold=1.4), W(1.4), sh("crumb2", 1.2, 2.2), sh("ate", 1.6, 1.8), say("q09b", "She said she|already ate.", [250, 95], hold=1.5), W(1.6), sh("bread2", 1.4, 3.0), sh("plates", 1.4, 2.6),
   sh("guruwarm", 1.6, 1.4), loop("fire", .45), say("q09c", "Then your mother is|keeping you warm tonight.", [745, 210], [432, 288], [350, 60], size=32, via=R, hold=2.2), W(3.4)]),
 ("p10", ["wondering", "bright", "decided"], [sh("hopeguru", 1.0, .8), say("q10a", "And the bread?|Where did that come from?", [530, 90], [678, 236], [690, 120], size=28, via=R), W(.6), sh("fire2", .9), dict(bright=.3, speed=3, wait=.4), dict(play="chain", goal=5, hint="Keep going. Tap back to the start.", about=6), W(1.4), dict(play=None), dict(bright=1, speed=2),
   sh("field", 1.4, 1.6), say("q10b", "The field. The rain.|The sun.", [430, 78], hold=1.8), W(3.0), sh("fire2", 1.2), dict(bright=.3, speed=3, wait=.5), dict(play="chain", flow=True, over=True), W(1.6), say("q10c", "Nobody makes energy.|It only moves.", [512, 92], size=38, via=R, hold=2.4), W(3.6), dict(play=None), dict(bright=1, speed=2),
   sh("hope", 1.0, 1.2), say("q10d", "So nothing|just disappears?", [500, 100], [312, 262], [290, 120], size=30), W(1.2), say("q10e", "Nothing.", [520, 100], [672, 236], [690, 120], size=34, via=R), W(1.6), sh("hope2", 1.0, 1.0), say("q10f", "Then my sister|didn't disappear.", [465, 150], [300, 258], [280, 120], size=30, hold=1.5), W(1.8),
   sh("wheels2", 1.4, 1.4), say("q10g", "She only moved.", [640, 215], [434, 240], [420, 150], size=34, hold=1.8), W(2.6)]),
 ("p11", ["watched", "ashamed", "terrified"], [off("home", s=2), sh("hunter", 1.4), loop("dread", .7, 3), W(6.0), sh("listens", .01, .9), say("q11a", "How long has that fire|been burning?", [640, 62], [352, 130], [330, 60], size=30, via=R), W(.8), say("q11b", "Why?", [880, 250], [768, 346], [740, 200], size=34), W(.8), sh("hunter2", 1.0, 1.4), say("q11c", "It hunts for|warm things.", [330, 165], size=34, hold=1.4), W(1.8),
   sh("listens2", .01, .8), say("q11d", "How do you|know that?", [590, 330], [722, 348], [740, 260], size=32), W(1.4), sh("shame", 1.0, 2.6), off("dread", s=2), say("q11e", "Because I|taught it.", [265, 215], [622, 356], [680, 60], size=40, via=R, hold=1.8), W(2.6), dict(stop="fire", slow=.4), down(9, 1.6), loop("dread", .8, .5), sh("found"), dict(bright=1, speed=2.2, wait=2.8),
   say("q11f", "Good evening.|You must be cold.", [430, 112], [172, 226], [128, 170], size=36, via=R, hold=1.6), W(2.4), dict(bright=0, speed=12, wait=.3), dict(stop="dread", slow=.2), dict(shot=None, wait=.9), once("wake", .7), dict(title="Fire", sub="Episode 2", wait=5.0), dict(title="", wait=1.6)])]
target = dict(p01=22, p02=33, p03=40, p04=34, p05=35, p06=43, p07=43, p08=28, p09=30, p10=61, p11=54)
node = lambda name, pic, x, y, z: dict(name=name, picture=pic, zoom=z, at=[round(100 * (x / 1024 * z - .5) / (z - 1), 1), round(100 * (y / 576 * z * .5625 - .5) / (z * .5625 - 1), 1)])
data = dict(player="sharp", title="Episode 2: Fire", about="An anime episode you play: a boy freezing on a hill must learn why wood gets warm, and make his first fire.", name="Fire", target_seconds=480, end=dict(title="Fire", text="Episode 2 of the story."),
    chain=[node("The fire", "fire", 460, 420, 5), node("His arms", "rubbing", 510, 280, 2.6), node("The bread", "crumb", 545, 480, 5), node("The field", "field", 380, 470, 3.4), node("The sun", "field", 757, 165, 3.2)],
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s01e02"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s01e02", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
