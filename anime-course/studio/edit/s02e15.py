"""Writes episodes/s02e15/episode.json: the edit of Episode 15, "Two Sides of One Coin". Run it, then studio.py build s02e15.
  python studio/edit/s02e15.py [part ids, only for a test build in zz-<parts>]"""
import json, shutil, sys
from pathlib import Path
EP = Path(__file__).resolve().parents[2] / "episodes"
S = lambda pic, secs, cam, tall=.5, **k: dict(picture=pic, seconds=secs, cam=cam, tall=tall, hand=k.pop("hand", .0006), mute=k.pop("mute", True), **k)
shots = {
    "all": S("all", 22, [.5, .56, 1.5, .5, .5, 1.02], .5, hand=.0002), "shout": S("shout", 12, [.5, .5, 1.01, .57, .45, 1.14], .63, hand=.0008), "run": S("run", 10, [.5, .5, 1.02, .52, .48, 1.14], [.4, .62], hand=.0016), "run2": S("run", 8, [.4, .36, 1.7, .42, .36, 1.8], .4, hand=.0018), "race": S("race", 12, [.5, .5, 1.3, .52, .52, 1.12], [.4, .6], hand=.0012),
    "camp": S("camp", 24, [.5, .4, 1.02, .62, .72, 1.5], [.45, .62], hand=.0002), "camp2": S("camp", 16, [.58, .84, 2.3, .58, .82, 2.1], .58, hand=.0002), "camp3": S("camp", 20, [.6, .72, 1.6, .55, .5, 1.05], [.6, .5], hand=.0002),
    "girlbook": S("girlbook", 14, [.4, .6, 1.3, .52, .48, 1.06], .36, hand=.0002), "girlbook2": S("girlbook", 14, [.54, .47, 1.08, .57, .45, 1.2], .66, hand=.0002), "knows": S("knows", 14, [.5, .5, 1.01, .42, .47, 1.14], .33, hand=.0002), "knows2": S("knows", 12, [.4, .46, 1.22, .38, .46, 1.32], .3, hand=.0002), "tired": S("tired", 14, [.5, .5, 1.01, .54, .48, 1.1], .62, hand=.0002),
    "twobooks": S("twobooks", 16, [.42, .56, 1.24, .5, .5, 1.03], [.34, .36], hand=.0002), "cup": S("cup", 12, [.5, .5, 1.01, .54, .47, 1.1], .67, hand=.0002),
    "asksguru": S("asksguru", 14, [.5, .5, 1.01, .45, .47, 1.1], .36, hand=.0002), "asksguru2": S("asksguru", 12, [.44, .47, 1.2, .43, .47, 1.3], .34, hand=.0002), "knows3": S("knows", 9, [.4, .44, 1.3, .39, .44, 1.36], .3, hand=.0002),
    "amazed": S("amazed", 12, [.5, .5, 1.01, .5, .48, 1.08], .5, hand=.0004), "stone": S("stone", 16, [.5, .5, 1.01, .54, .47, 1.1], .66, hand=.0002), "stone2": S("stone", 12, [.6, .42, 1.3, .61, .41, 1.44], .64, hand=.0002),
    "asksguru3": S("asksguru", 12, [.5, .5, 1.03, .47, .48, 1.12], .36, hand=.0002), "twobooks2": S("twobooks", 14, [.44, .45, 1.2, .43, .43, 1.32], .32, hand=.0002), "chest": S("chest", 14, [.5, .5, 1.01, .45, .47, 1.1], .34, hand=.0002), "chest2": S("chest", 14, [.43, .45, 1.2, .42, .44, 1.3], .34, hand=.0002),
    "mothereyes": S("mothereyes", 16, [.5, .5, 1.01, .54, .47, 1.12], .62, hand=.0002),
    "game": S("game", 22, [.5, .5, 1.02, .5, .56, 1.3], [.4, .56], hand=.0001), "plate": S("plate", 16, [.5, .5, 1.01, .44, .5, 1.12], .3, hand=.0002), "plates": S("plates", 16, [.36, .6, 1.24, .5, .5, 1.03], [.38, .56], hand=.0001), "sure": S("sure", 14, [.5, .5, 1.01, .45, .47, 1.14], .34, hand=.0002),
    "tilt": S("tilt", 14, [.5, .5, 1.01, .45, .47, 1.1], .28, hand=.0002), "upside": S("upside", 16, [.5, .5, 1.01, .56, .48, 1.12], .69, hand=.0002), "upside2": S("upside", 4.5, [.7, .6, 1.9, .69, .3, 1.8], .69, hand=.0002), "wave": S("wave", 16, [.5, .5, 1.01, .53, .48, 1.08], [.36, .66], hand=.0003), "cloudy": S("cloudy", 18, [.5, .5, 1.01, .5, .45, 1.12], .5, hand=.0002), "cloudy2": S("cloudy", 16, [.5, .42, 1.36, .5, .4, 1.6], .5, hand=.0001),
    "hurt": S("hurt", 14, [.5, .5, 1.01, .46, .47, 1.12], .34, hand=.0004),
    "lips": S("lips", 16, [.5, .5, 1.01, .54, .47, 1.12], .66, hand=.0002), "lips2": S("lips", 14, [.56, .45, 1.2, .57, .44, 1.32], .65, hand=.0002), "lastpage": S("lastpage", 16, [.5, .5, 1.01, .44, .48, 1.12], .3, hand=.0002), "lastpage2": S("lastpage", 14, [.42, .48, 1.2, .41, .48, 1.3], .3, hand=.0002),
    "ink": S("ink", 18, [.5, .5, 1.01, .48, .5, 1.24], .49, hand=.0002), "ink2": S("ink", 9, [.455, .5, 2.2, .452, .49, 2.6], .45, hand=.0003), "hides": S("hides", 14, [.5, .5, 1.01, .56, .47, 1.12], .7, hand=.0003),
    "watcher": S("watcher", 26, [.5, .5, 1.02, .5, .52, 1.1], [.68, .3], hand=.0002), "watcher2": S("watcher", 14, [.12, .64, 2.0, .3, .56, 1.5], [.1, .3], hand=.0002),
}
motion = {
    "all": dict(sway=[]),
    "shout": dict(sway=[[530, 150, 40, 70], [810, 210, 40, 60]], move=[[640, 180, 170, 130, 1.4, 1.8, .5, .3], [700, 510, 100, 40, 1.0, 5.0, 1.4, .24]]),
    "run": dict(move=[[410, 230, 110, 190, 2.0, 5.0, 1.2, .24], [675, 260, 110, 190, 2.0, 5.0, 1.2, .24, .12]]),
    "race": dict(move=[[515, 355, 145, 60, 1.0, 2.6, .3, .11], [180, 395, 170, 34, 9.0, 1.0, 0, .5]]),
    "camp": dict(glow=[[592, 495, 90, 50]], sway=[[592, 484, 26, 28], [575, 380, 20, 14]], twinkle=[[300, 80, 280, 60]], move=[[190, 460, 170, 60, 3.0, .6, 0, 2.2]]),
    "girlbook": dict(sway=[[570, 130, 34, 80], [770, 60, 40, 50]], move=[[320, 420, 130, 100, .8, 1.4, .8, 1.0]], eyes=[[622, 190, 14, 9], [687, 186, 17, 9]]),
    "knows": dict(sway=[[100, 200, 34, 80], [410, 170, 30, 70]], move=[[390, 430, 190, 130, .5, 1.6, .4, .5]]),
    "tired": dict(sway=[[830, 260, 50, 80], [510, 230, 20, 60]], move=[[640, 500, 260, 70, 0, -2.0, 0, 1.5], [545, 320, 60, 60, .5, 1.4, .6, 1.2]]),
    "twobooks": dict(sway=[[245, 130, 34, 60], [410, 130, 30, 60]], move=[[165, 445, 40, 34, 2.4, .8, 1.2, .9], [545, 445, 44, 34, 2.4, .8, 1.2, .9, .5]], eyes=[[310, 167, 17, 9], [366, 157, 14, 9]]),
    "cup": dict(sway=[[840, 210, 40, 60], [530, 170, 24, 60]], move=[[690, 490, 110, 70, .5, -2.4, .6, 1.1]], eyes=[[573, 203, 15, 10], [636, 183, 20, 11]]),
    "asksguru": dict(sway=[[150, 260, 50, 70], [240, 100, 40, 30]], move=[[465, 420, 60, 80, 1.4, 1.8, 2.0, .7], [250, 510, 210, 60, 0, -1.8, 0, 1.5]], eyes=[[355, 216, 17, 8], [409, 227, 10, 8]]),
    "amazed": dict(sway=[[390, 260, 30, 60], [640, 260, 30, 60], [540, 70, 40, 24]], move=[[515, 480, 170, 90, 0, -3.4, 0, .32], [430, 140, 44, 50, 1.0, 1.0, 1.2, .3], [605, 140, 44, 50, 1.0, 1.0, 1.2, .3]]),
    "stone": dict(sway=[[635, 130, 26, 60], [775, 330, 24, 80]], glow=[[569, 191, 20, 18]], move=[[545, 225, 50, 80, .8, 2.0, 1.4, 1.0]], eyes=[[662, 180, 11, 10], [713, 191, 18, 10]]),
    "chest": dict(sway=[[110, 250, 40, 80], [190, 130, 40, 60]], move=[[350, 480, 110, 80, .3, -2.0, .4, 1.6]], eyes=[[333, 156, 18, 8], [395, 149, 12, 8]]),
    "mothereyes": dict(sway=[[450, 170, 40, 90], [860, 200, 40, 90]], move=[[730, 520, 220, 60, 0, -1.6, 0, 1.5]], eyes=[[558, 277, 26, 11], [670, 272, 30, 12]]),
    "game": dict(glow=[[618, 257, 18, 20]], twinkle=[[250, 180, 230, 160], [800, 180, 200, 160]]),
    "plate": dict(twinkle=[[760, 280, 250, 260]], sway=[[60, 330, 40, 180], [400, 260, 24, 150]], move=[[362, 430, 90, 50, .4, -1.8, .4, 1.4]], eyes=[[278, 227, 25, 17], [353, 238, 18, 16]]),
    "plates": dict(twinkle=[[230, 260, 230, 230]], glow=[[542, 214, 44, 40]], move=[[500, 490, 60, 50, 1.4, .4, .6, 1.2]]),
    "sure": dict(twinkle=[[760, 280, 260, 260]], sway=[[50, 330, 40, 200], [460, 330, 24, 180]], move=[[260, 520, 190, 60, 0, -1.8, 0, 1.0]]),
    "tilt": dict(sway=[[95, 190, 36, 80], [328, 370, 24, 80], [180, 82, 40, 20]], move=[[425, 420, 80, 60, 3.0, .6, 1.4, .7]], eyes=[[202, 238, 19, 11], [260, 194, 15, 13]]),
    "upside": dict(sway=[[590, 160, 34, 70], [780, 170, 30, 60]], move=[[712, 400, 160, 100, .4, 1.4, .3, 1.6]], eyes=[[671, 120, 15, 8], [728, 120, 14, 8]]),
    "wave": dict(sway=[[160, 200, 34, 80], [950, 260, 40, 90]], move=[[620, 260, 60, 100, 7.0, 1.0, 3.0, .34], [120, 480, 120, 90, 0, -2.0, 0, .6]]),
    "cloudy": dict(sway=[[290, 280, 44, 100], [680, 280, 40, 100]], glow=[[464, 194, 14, 12], [571, 194, 14, 12]], move=[[500, 500, 300, 60, 0, -1.8, 0, 1.7]], eyes=[[463, 193, 27, 11], [573, 193, 26, 11]]),
    "hurt": dict(sway=[[180, 200, 34, 80], [470, 150, 34, 70]], move=[[340, 430, 110, 70, .8, 2.0, .6, .24], [310, 520, 220, 50, 0, -2.4, 0, .5]]),
    "lips": dict(sway=[[870, 300, 40, 80], [550, 290, 20, 70]], glow=[[704, 215, 6, 46]], move=[[625, 238, 46, 18, .3, 1.4, 0, .22], [690, 500, 260, 70, 0, -2.0, 0, 1.4]]),
    "lastpage": dict(sway=[[150, 190, 34, 90], [430, 150, 30, 80]], move=[[345, 520, 160, 50, .3, 1.4, .3, 1.5]], eyes=[[266, 240, 24, 10], [352, 247, 20, 10]]),
    "ink": dict(sway=[[390, 170, 34, 80], [640, 170, 30, 80]], glow=[[463, 270, 12, 14]], move=[[445, 360, 50, 80, .8, .8, .8, .16]]),
    "hides": dict(sway=[[610, 150, 34, 80], [840, 150, 30, 80]], move=[[730, 460, 130, 90, 0, -1.8, 0, .7]], eyes=[[675, 199, 18, 9], [747, 202, 20, 9]]),
    "watcher": dict(glow=[[95, 394, 26, 14]], twinkle=[[600, 90, 380, 70]], sway=[[715, 430, 50, 40]]),
}


# Where the bubble sits and whose mouth it comes from, per picture: (bubble), (mouth), (mouth on a phone), letter size.
AT = dict(
    shout=((250, 170), (588, 240), (640, 50), 28), girlbook2=((270, 160), (656, 244), (680, 10), 24), knows=((755, 130), (290, 306), (270, 4), 25), tired=((250, 150), (620, 346), (640, 66), 26), knows2=((690, 160), (290, 306), (270, 4), 22), twobooks=((740, 130), (352, 208), (330, 6), 23), cup=((235, 130), (618, 262), (680, 38), 24),
    asksguru=((730, 130), (388, 300), (330, 70), 25), knows3=((680, 160), (290, 306), (270, 40), 28), asksguru2=((690, 160), (388, 300), (330, 70), 23), amazed=((185, 80), (490, 290), (510, 44), 19), stone=((270, 110), (672, 232), (730, 40), 22), stone2=((390, 130), (672, 232), (730, 50), 22),
    asksguru3=((730, 130), (388, 300), (330, 70), 25), twobooks2=((660, 160), (352, 208), (330, 6), 22), chest=((735, 120), (392, 232), (300, 26), 24), chest2=((700, 170), (392, 232), (300, 26), 23), mothereyes=((225, 130), (616, 374), (650, 4), 27),
    game=((770, 130), (628, 236), (628, 228), 22), plate=((735, 140), (316, 292), (290, 4), 26), plates=((240, 150), (500, 210), (560, 40), 24), sure=((745, 140), (424, 268), (310, 6), 30),
    tilt=((690, 130), (280, 264), (200, 60), 26), upside2=((590, 130), (690, 184), (690, 118), 24), wave=((548, 96), (352, 320), (300, 90), 26), cloudy=((178, 90), (470, 312), (510, 14), 20), hurt=((750, 130), (404, 310), (330, 8), 25), lips=((250, 140), (596, 236), (700, 52), 30), lips2=((330, 160), (596, 236), (700, 52), 24),
    lastpage=((735, 130), (308, 312), (290, 4), 24), lastpage2=((690, 160), (308, 312), (290, 4), 24), hides=((250, 130), (698, 256), (730, 10), 26))
def on(pic, i, t, size=None, **k): b, tip, tall, z = AT[pic]; return say(i, t, list(b), tip and list(tip), list(tall) if tall else None, size=size or z, **k)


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
parts = [
 ("p01", ["forty mouths, one voice", "she screams at them", "run", "the truck saves them"], [loop("whisper", .3, 1), sh("all", .01, .4), up(.8, 2.4), say("e01a", "Take her with you.|She has told me enough.", [512, 130], size=26, hold=2.6, many=14, **M), W(2.6), dict(stop=["whisper"], slow=.05), once("hit", .9), loop("run", .9, .2), sh("shout", .2, .5), on("shout", "e01b", "Run! What are you|waiting for? Run!", hold=.9), W(.6), sh("run", .2, 2.2), sh("run2", .2, 1.6), loop("truck", .8, .3), once("door", .8), sh("race", .3, 3.4), off("truck", s=3), off("run", s=2.5), down(2, 1.6)]),
 ("p02", ["quiet at last", "a book that isn't hers", "his writing", "he hides his eyes", "two teachers disagree", "one of them is lying"], [loop("fire", .7, 2), loop("river", .4, 2), sh("camp", .01, .3), up(.7, 6.0), sh("girlbook", .9, 2.0), sh("girlbook2", .9, .8), on("girlbook2", "e02a", "This was under my|pillow. It isn't mine.", hold=1.8), W(1.8), once("rustle", .7), sh("knows", .8, 1.2), on("knows", "e02b", "I know this writing.|It's his.", hold=1.8), loop("dread", .4, 1), W(2.0), sh("tired", .9, 1.2), on("tired", "e02c", "Read it to me.|My eyes are tired.", hold=1.8), W(2.0), off("dread", s=3), sh("knows2", .8, .8), on("knows2", "e02d", "He says, take the|road apart, and you|find the speed.", hold=2.4), W(2.2), once("rustle", .6), sh("twobooks", .8, .8), on("twobooks", "e02e", "But you say, add up|the speed, and you|find the road.", hold=2.4), W(2.2), sh("cup", .7, .9), on("cup", "e02f", "So one of them|is lying.", hold=2.0), W(2.4)]),
 ("p03", ["a test", "proud", "play", "the same paper!", "nobody lied", "one stone"], [sh("asksguru", .9, .9), on("asksguru", "e03a", "Which one took you|to door thirty seven?", hold=1.6), W(1.4), sh("knows3", .5, .4), on("knows3", "e03b", "Yours.", hold=1.2), W(1.2), sh("asksguru2", .7, .8), on("asksguru2", "e03c", "Then walk the same|road with his.", hold=1.8), W(1.8), off("fire", s=2), dict(play="apart", goal=1, hint="Hold. Walk the road and watch what each step leaves behind.", about=22), W(.3), dict(play=None), loop("fire", .7, 1), loop("coin", .8, 1), sh("amazed", .01, .8), on("amazed", "e03d", "That's the paper.|That's exactly the|paper from the truck!", hold=2.2), W(2.2), sh("stone", .9, 1.2), on("stone", "e03e", "So nobody lied.|He just walked back|the way you came.", hold=2.4), W(2.2), sh("stone2", .9, .8), on("stone2", "e03f", "Pick it up.|Put it down.|The same stone.", hold=2.2), once("stone", .7), W(3.0)]),
 ("p04", ["an invitation", "play", "something is missing", "it means her", "a heavy answer"], [off("coin", s=3), sh("asksguru3", .8, .8), on("asksguru3", "e04a", "Now you. Draw any|road you like.", hold=1.6), W(1.4), off("fire", s=2), dict(play="undo", goal=1, hint="Draw a road from left to right.", about=26), W(.3), dict(play=None), loop("fire", .7, 1), sh("twobooks2", .01, .8), on("twobooks2", "e04b", "Same shape. But it|starts in the|wrong place.", hold=2.2), W(2.0), sh("chest", .9, 1.0), on("chest", "e04c", "Every step is still|there. Only the|beginning is gone.", hold=2.4), W(2.6), loop("lullaby", .55, 2), sh("mothereyes", 1.0, 2.0), on("mothereyes", "e04d", "Like my mother.", hold=2.4), W(2.8), sh("chest2", 1.0, 1.2), on("chest2", "e04e", "The beginning you|must bring back|yourself.", hold=2.6), W(2.8), off("fire", s=3), off("river", s=3), down(2.5, 1.0)]),
 ("p05", ["a debt", "the truest answer", "it does not add up", "sure"], [sh("game", .01, .2), up(1.0, 3.0), on("game", "e05a", "You owe me an answer.|What does it feel like,|to miss somebody?", hold=2.6, **M), W(2.6), sh("plate", 1.0, 1.8), on("plate", "e05b", "You put out four plates.|Then you remember.", size=23, hold=3.0), W(3.2), sh("plates", .9, 1.8), on("plates", "e05c", "There are three|people in your house.|I counted.", size=21, hold=2.4, **M), W(2.6), sh("sure", 1.0, 1.4), on("sure", "e05d", "Count again.", hold=2.8), W(3.2), off("lullaby", s=3), down(3, 1.2)]),
 ("p06", ["a small question", "caught", "he can't see the hand", "the stars went first", "hurt", "love"], [loop("fire", .7, 2), sh("camp2", .01, .2), up(1.0, 2.6), sh("tilt", .8, .8), on("tilt", "e06a", "Teacher. Your book|is upside down.", hold=1.0), W(1.9), sh("upside", .7, 3.4), sh("upside2", 1.0, 1.4), on("upside2", "e06b", "Is it.", hold=2.0), W(2.2), dict(stop=["fire"], slow=2), sh("wave", .6, 2.4), loop("blind", .8, 2), on("wave", "e06c", "How long?", hold=1.8), W(2.2), sh("cloudy", 1.0, 1.6), on("cloudy", "e06d", "Since the winter.|First the stars went.|Then your face.", hold=3.4), W(3.4), sh("hurt", .7, .7), on("hurt", "e06e", "Why didn't you|tell me?", hold=1.8), W(1.8), sh("chest2", .9, 1.4), on("chest2", "e06f", "You would have|walked slower.", hold=3.0), W(3.6)]),
 ("p07", ["the last page", "by heart", "two hands wrote it", "yes", "the ink is wet", "a lie", "he knows", "somebody watches"], [loop("fire", .6, 2), sh("lips", 1.0, 1.2), say("e07a", "Now read me the last page.|I know it by heart.", [262, 130], [596, 236], [700, 52], size=22, hold=1.8), W(1.8), once("rustle", .6), sh("lastpage", .9, 1.4), on("lastpage", "e07b", "We were happy, the|day we understood|this.", hold=2.6), W(2.6), sh("lastpage2", .8, 1.0), on("lastpage2", "e07c", "There are two|handwritings.", hold=2.0), W(2.0), sh("lips2", .9, 1.6), on("lips2", "e07d", "Yes.", size=30, hold=2.6), W(3.0), dict(stop=["blind", "fire"], slow=.4), once("ink", 1), sh("ink", .3, 2.6), sh("ink2", .4, 1.6), say("e07e", "He can not see|you any more.|Come without him.", [330, 210], size=17, hold=3.0), W(2.6), loop("dread", .5, 1), sh("lips2", .8, .9), on("lips2", "e07f", "Is there anything|else on the page?", size=22, hold=1.8), W(2.2), sh("hides", .7, 1.4), on("hides", "e07g", "No. It was only|the wind.", hold=2.4), W(2.8), dict(stop=["dread"], slow=.6), sh("cloudy2", 1.0, 2.2), say("e07h", "There is no|wind, boy.", [735, 112], [556, 318], [510, 14], size=20, hold=3.0), W(3.4), loop("dread", .5, 1), sh("watcher2", .8, 3.4), sh("watcher", 1.4, 5.0), once("big", .8), dict(bright=0, speed=9, wait=2.4), loop("three", .5, 2), dict(shot=None), dict(title="Two Sides of One Coin", sub="Season Two", wait=6.0), dict(title="", wait=1.0), off("three", s=3), W(1.4)])]
target = dict(p01=30, p02=62, p03=70, p04=66, p05=42, p06=48, p07=84)
data = dict(player="sharp", title="Episode 15: Two Sides of One Coin", about="An anime episode you play: two notebooks that contradict each other, a fire by a black river, and an old man who has kept a secret since the winter.", name="Two Sides of One Coin", target_seconds=sum(target.values()), end=dict(title="Two Sides of One Coin", text="Episode 15 of the story."),
    shots=shots, motion=motion, parts=[dict(id=i, target_seconds=target[i], feel=f, threads=[], beats=b) for i, f, b in parts])
only, out = sys.argv[1:], "s02e15"
if only:
    out = "zz-" + "-".join(only); shutil.rmtree(EP / out, ignore_errors=True); shutil.copytree(EP / "s02e15", EP / out, ignore=shutil.ignore_patterns("build")); data["parts"] = [p for p in data["parts"] if p["id"] in only]
(EP / out / "episode.json").write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(out, len(data["parts"]), "parts")
