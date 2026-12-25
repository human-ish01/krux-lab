"""Draws frames of the series purely in code: no image model, no picture credits.
  python studio/draw/draw.py out_folder        writes face.svg, cold.svg, ridge.svg
A person is a set of shapes with settings (light, eyes, brows, mouth), so the same face can be used in any frame.
Coordinates are pixels of a 2048 x 1152 picture."""
import math, random, sys
from pathlib import Path

W, H = 2048, 1152
P = lambda d, f, x="": f'<path d="{d}" fill="{f}" {x}/>'
S = lambda d, c="#1a1116", w=2.4, x="": f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
G = lambda body, x="": f"<g {x}>{body}</g>"


def grad(i, stops, x1=0, y1=0, x2=0, y2=1):
    return f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">' + "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in stops) + "</linearGradient>"


def glow(i, c, *stops):
    return f'<radialGradient id="{i}">' + "".join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a}"/>' for o, a in stops) + "</radialGradient>"


def page(defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{defs}</defs>{body}</svg>'


# ---------- the boy, close up ----------
LAMP = dict(lit="#c9712c", shade="#453130", under="#4b2a1d", line="#1c1014", hair="#211817", hair2="#15131a", strand="#120f16", white="#c3a083", white2="#94735f", iris="#3a2827", pupil="#1f1517",
            red="#9d1d18", red2="#3f0f17", red3="#5c1418", shirt="#d29a66", shirt2="#5f463c", shirt3="#6d5447", nose="#5b3217", mouth="#3b1d16", rim=None)
MOON = dict(lit="#7286a3", shade="#26304a", under="#1f2840", line="#0a0f1e", hair="#0f1628", hair2="#0a1020", strand="#070c1a", white="#a9b9cf", white2="#5b6a88", iris="#1b2338", pupil="#0b1020",
            red="#6e2036", red2="#250d20", red3="#3d1329", shirt="#8696b2", shirt2="#2b3551", shirt3="#46536f", nose="#2a3550", mouth="#1f2943", rim="#6f8db8")

HAIR = ("M352 815 Q334 785 332 742 Q326 772 304 790 Q281 760 274 712 Q238 724 195 713 Q240 700 243 652 Q230 632 226 606 Q222 640 213 662 Q184 632 179 582 Q166 592 152 622 Q150 596 158 560 Q132 566 113 596 "
        "Q120 540 152 484 Q84 494 15 465 Q86 462 106 420 Q112 340 148 264 Q82 312 52 393 Q48 300 96 218 Q134 162 184 136 Q122 158 77 228 Q98 130 196 70 Q262 34 332 30 Q250 8 168 50 Q214 -20 300 -40 L700 -40 Q694 0 690 24 Q790 20 827 106 "
        "Q788 64 742 62 Q806 104 842 168 Q880 216 942 210 Q900 230 850 216 Q940 306 917 422 Q908 372 877 338 Q884 420 896 452 Q910 474 937 468 Q912 488 884 480 Q894 524 925 533 Q886 556 834 552 Q846 588 882 597 Q846 616 803 605 "
        "Q808 660 775 706 Q780 672 768 640 Q744 672 744 706 Q754 744 787 750 Q752 764 722 744 Q724 772 712 800 L640 815 Z")
BANGS = ("M228 480 Q214 500 220 470 L200 300 L330 60 L700 60 L800 300 L790 470 Q782 480 772 486 Q742 552 687 592 Q712 556 717 520 Q710 544 693 557 Q706 530 710 506 Q716 484 706 462 Q694 440 673 423 Q640 384 622 350 Q626 392 646 430 Q656 450 668 463 "
         "Q640 452 630 433 Q602 392 588 350 Q576 392 560 446 Q550 474 543 430 Q540 510 563 557 Q520 534 498 497 Q482 474 475 450 Q480 482 486 510 Q474 532 460 553 Q474 510 462 460 Q430 400 418 325 Q396 380 397 420 Q398 446 393 466 Q376 430 369 380 Q366 340 368 310 Q344 372 316 424 "
         "Q296 470 304 510 Q308 536 318 557 Q296 538 291 502 Q288 560 322 592 Q252 566 228 480 Z")
FACE = "M288 440 L292 575 Q300 622 330 684 Q344 716 376 738 Q430 776 470 796 Q484 803 500 803 L514 803 Q524 803 536 795 L604 746 Q650 712 672 672 Q704 616 712 552 L716 420 L600 300 L360 300 Z"


def eye(c, lid, low, iris, white, line, open_=1.0, lash=5.5, crease=None):
    """lid and low are curves of points from left to right. open_ 1 is awake, 0 is shut."""
    n = 24
    def curve(p, t):  # smooth line through the points
        k = t * (len(p) - 1); i = min(int(k), len(p) - 2); u = k - i; q = [p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]]
        return tuple(.5 * (2 * q[1][m] + (q[2][m] - q[0][m]) * u + (2 * q[0][m] - 5 * q[1][m] + 4 * q[2][m] - q[3][m]) * u * u + (3 * q[1][m] - q[0][m] - 3 * q[2][m] + q[3][m]) * u ** 3) for m in (0, 1))
    top = [curve(lid, i / n) for i in range(n + 1)]; bot = [curve(low, i / n) for i in range(n + 1)]
    now = [(x, y + (b[1] - 3 - y) * (1 - open_)) for (x, y), b in zip(top, bot)]
    line_ = lambda ps: " L".join(f"{x:.1f} {y:.1f}" for x, y in ps)
    shape = f"M{line_(now)} L{line_(bot[::-1])} Z"; i = f"e{abs(hash((iris, open_, white))) % 99999}"
    s = f'<clipPath id="{i}"><path d="{shape}"/></clipPath>'
    if open_ < 1: s += P(f"M{line_(top)} L{line_(now[::-1])} Z", c["lidskin"])
    s += P(shape, white) + G(f'<circle cx="{iris[0]}" cy="{iris[1]}" r="{iris[2]}" fill="{c["iris"]}"/><circle cx="{iris[0]}" cy="{iris[1] - 2}" r="{iris[2] * .42}" fill="{c["pupil"]}"/>' + P(f"M{line_(now)} L{line_([(x, y + 9) for x, y in now][::-1])} Z", c["line"], 'opacity=".3"'), f'clip-path="url(#{i})"')
    thick = [(x, y - lash * math.sin(math.pi * (j / n)) ** .5 * (.7 + .5 * j / n)) for j, (x, y) in enumerate(now)]
    s += P(f"M{line_(now)} L{line_(thick[::-1])} Z", c["line"]) + S(f"M{line_(now)}", c["line"], 2.2) + S(f"M{line_(bot[2:-3])}", c["line"], 1.5, 'opacity=".75"')
    return s


def boy(c, open_=1.0, frown=1.0, mouth="shut", frost=False):
    c = {**c, "lidskin": c["lit"]}
    L = lambda p: p
    o = P("M330 -36 Q420 -150 580 -150 Q720 -140 742 -30 Z", c["hair"]) + P("M560 -150 Q720 -140 742 -30 L690 -30 Q700 -90 560 -150 Z", c["hair2"]) + P(HAIR, c["hair"]) + P("M700 -40 Q690 10 700 60 Q668 40 652 20 Q676 90 664 150 Q650 130 634 120 Q656 200 640 260 Q640 300 610 340 L700 480 L700 815 L712 800 Q724 772 722 744 Q752 764 787 750 Q754 744 744 706 Q744 672 768 640 Q780 672 775 706 Q808 660 803 605 Q846 616 882 597 Q846 588 834 552 Q886 556 925 533 Q894 524 884 480 Q912 488 937 468 Q910 474 896 452 Q884 420 877 338 Q908 372 917 422 Q940 306 850 216 Q900 230 942 210 Q880 216 842 168 Q806 104 742 62 Q788 64 827 106 Q790 20 690 24 L700 -40 Z", c["hair2"])
    # neck
    o += P("M374 720 L380 900 L460 930 L640 900 L626 720 Z", c["under"]) + P("M375 736 L380 900 L456 925 L526 888 Q470 850 430 806 Q398 768 375 736 Z", c["lit"]) + S("M375 736 L380 885", c["line"])
    # ears
    o += P("M228 480 Q212 496 224 540 Q236 592 262 610 Q282 620 302 610 L296 520 Z", c["lit"]) + P("M226 482 Q240 500 244 522 Q256 566 294 578 L296 500 Z", c["under"]) + S("M222 500 Q224 562 256 606 Q280 620 301 610", c["line"], 2)
    o += P("M774 484 Q796 500 782 548 Q766 600 734 613 Q716 617 706 612 L712 500 Z", c["under"]) + P("M776 490 Q770 530 742 548 Q722 566 708 606 L712 500 Z", c["line"], 'opacity=".35"')
    # face and its one shadow
    o += P(FACE, c["lit"]) + P("M288 420 L292 500 L306 476 Q336 440 357 402 Q372 440 398 470 L440 480 L446 500 Q452 492 456 504 Q462 494 468 505 L486 510 L716 510 L716 300 L300 300 Z", c["under"])
    o += P("M306 476 Q334 442 344 434 L372 446 Q392 458 397 474 Z M340 428 L357 402 L369 432 Z", c["lit"])
    o += P("M486 508 Q520 552 556 590 L598 634 Q608 646 609 668 Q612 706 602 748 Q650 712 672 672 Q704 616 712 552 L714 500 Q640 480 560 490 Z", c["shade"]) + S("M294 575 Q304 628 332 688 Q346 718 377 739 Q430 776 470 796 Q484 803 500 803 L514 803 Q524 803 536 795 L604 746 Q650 712 672 672 Q704 616 711 560", c["line"], 1.8)
    # features
    dy = 8 * (1 - frown); rot = -7 * (1 - frown)
    lidL, lowL = [(305, 478), (330, 473), (357, 471), (407, 475), (432, 485), (439, 502)], [(305, 479), (318, 496), (343, 514), (372, 518), (405, 516), (439, 504)]
    lidR, lowR = [(568, 499), (584, 483), (613, 473), (653, 471), (706, 477)], [(568, 500), (580, 511), (612, 517), (650, 516), (676, 505), (706, 479)]
    o += eye({**c, "lidskin": c["lit"]}, lidL, lowL, (381, 484, 26), c["white"], c["line"], open_) + eye({**c, "lidskin": c["shade"]}, lidR, lowR, (626, 486, 26), c["white2"], c["line"], open_)
    o += S("M438 502 L431 488", c["line"], 3) + S("M569 499 L582 484", c["line"], 3)
    o += S("M326 461 Q352 453 372 459 Q388 464 396 471", c["line"], 1.8) + S("M622 459 Q648 455 667 462", c["line"], 1.8)
    o += G(P("M312 436 Q326 424 344 425 Q400 436 458 453 L461 473 Q430 471 414 467 Q380 446 344 440 Q326 437 312 436 Z", c["strand"]), f'transform="translate(0 {dy}) rotate({rot} 390 450)"')
    o += G(P("M553 456 Q590 444 627 434 L690 422 L692 437 Q650 446 627 453 Q590 466 553 473 Z", c["strand"]), f'transform="translate(0 {dy}) rotate({-rot} 620 450)"')
    o += P("M408 531 Q420 517 442 516 Q432 525 408 531 Z", c["nose"]) + P("M570 521 Q584 524 594 529 Q582 529 570 521 Z", c["line"], 'opacity=".4"')
    o += P("M508 560 L529 616 Q527 626 508 638 Z", c["nose"]) + S("M480 627 Q488 628 493 636", c["line"], 2.2)
    if mouth == "shut": o += S("M447 695 Q466 688 500 688 Q540 688 555 694", c["line"], 2.4) + S("M484 716 Q500 718 518 717", c["line"], 2)
    else: o += P("M462 694 Q500 684 540 693 Q530 712 500 714 Q474 712 462 694 Z", c["mouth"]) + S("M456 693 Q500 683 546 692", c["line"], 2.4) + S("M484 727 Q500 730 518 728", c["line"], 2)
    # hair in front
    o += P(BANGS, c["hair"]) + P("M664 150 L700 60 L800 300 L790 470 Q782 480 772 486 Q742 552 687 592 Q712 556 717 520 Q710 544 693 557 Q706 530 710 506 Q716 484 706 462 Q694 440 673 423 Q640 384 622 350 Q626 392 646 430 Q656 450 668 463 Q640 452 630 433 Q602 392 588 350 L598 300 Q588 230 596 200 Q612 260 640 290 Q650 230 646 170 L634 120 Q650 130 664 150 Z", c["hair2"])
    o += P("M404 178 Q366 226 358 290 Q352 340 330 392 Q360 350 368 310 Q376 240 404 178 Z", c["strand"]) + P("M418 325 Q400 360 392 400 Q388 430 393 466 Q398 446 397 420 Q396 380 418 325 Z", c["strand"]) + P("M290 400 Q276 450 282 510 Q288 560 322 592 Q300 540 291 502 Q288 450 290 400 Z", c["strand"])
    if c["rim"]:  # moonlight on the edges of the hair
        for d in ("M15 465 Q86 462 106 420 Q112 340 148 264 Q132 330 122 400 Q110 474 15 465 Z", "M52 393 Q48 300 96 218 Q134 162 184 136 Q108 210 88 262 Q66 320 52 393 Z", "M77 228 Q98 130 196 70 Q262 34 332 30 Q220 66 160 116 Q110 160 77 228 Z", "M168 50 Q214 -20 300 -40 L380 -40 Q250 0 168 50 Z"): o += P(d, c["rim"])
    # shirt, then scarf
    o += P("M-20 1030 L80 992 L250 1070 L420 1130 L660 1085 L905 1000 L1000 1036 Q1060 1070 1100 1420 L-40 1420 Z", c["shirt3"])
    o += P("M-30 1420 L-20 1026 L80 994 Q118 1024 148 1053 L186 1140 L176 1070 Q240 1100 300 1420 Z", c["shirt"]) + P("M298 1134 Q360 1142 404 1144 L412 1420 L320 1420 Z M548 1120 Q580 1128 602 1128 L580 1420 L540 1420 Z", c["shirt"]) + P("M404 1130 L548 1118 L540 1420 L412 1420 Z", c["under"])
    o += P("M905 998 Q990 1022 1040 1070 L1070 1420 L895 1420 Z", c["shirt2"]) + S("M12 1105 L20 1420 M80 994 Q118 1024 148 1053 M1012 1110 Q1006 1130 1004 1420", c["line"], 2.2)
    o += P("M70 988 Q74 948 118 924 Q132 866 204 856 Q208 802 262 789 Q330 780 378 797 L380 882 L455 913 L624 852 L640 800 Q704 774 772 792 Q826 814 821 880 Q878 868 908 914 Q972 936 990 1030 L914 1000 Q898 1070 905 1420 L640 1420 L655 1088 Q600 1112 560 1120 Q470 1140 400 1130 Q300 1100 250 1078 Q150 1020 70 988 Z", c["red2"])
    o += P("M640 802 Q700 780 752 812 Q700 836 624 852 Z M824 884 Q880 872 906 914 Q870 900 836 908 Z M862 990 Q910 966 942 1000 Q960 990 986 1022 Q972 940 906 916 Q860 940 862 990 Z", c["red3"])
    o += P("M205 876 Q202 806 262 789 Q328 781 374 798 Q300 794 258 816 Q300 852 366 880 L455 913 Q400 938 330 934 Q232 926 205 876 Z", c["red"])
    o += P("M70 988 Q74 948 118 924 Q126 872 194 857 Q164 872 165 892 Q206 932 326 938 Q400 940 456 914 Q590 868 722 832 Q748 830 744 856 Q704 926 604 984 Q532 1022 480 1021 Q380 1018 290 998 Q352 1048 450 1055 Q540 1054 640 994 Q712 946 778 946 Q790 950 774 976 Q704 1060 604 1098 Q510 1136 420 1130 Q330 1116 240 1066 Q150 1010 70 988 Z", c["red"])
    o += P("M690 1420 Q696 1110 706 1090 Q742 1070 778 1057 L774 1420 Z M794 1420 L802 1046 Q836 1028 870 1022 Q884 1080 890 1420 Z M644 1420 L650 1122 L679 1126 L676 1420 Z", c["red"])
    o += S("M205 872 Q236 928 330 936 Q400 940 456 914 M118 934 Q122 926 128 906 M822 884 Q824 892 840 896", c["line"], 2)
    if frost:  # small hard crystals on hair, lashes and scarf
        r = random.Random(5); pts = [(120, 170), (165, 150), (222, 88), (300, 46), (70, 330), (100, 268), (60, 452), (96, 446), (352, 330), (330, 380), (300, 440), (262, 200), (310, 120), (420, 100), (470, 200), (500, 330), (520, 440), (560, 520), (452, 520), (380, 420), (200, 700), (240, 690), (160, 560), (640, 300), (700, 180), (820, 210), (900, 300), (240, 800), (330, 800), (420, 950), (520, 915), (640, 880), (150, 930), (360, 1040), (560, 1050), (250, 860)]
        for x, y in pts:
            for _ in range(5):
                a, b, s, t = x + r.gauss(0, 16), y + r.gauss(0, 12), r.uniform(2.5, 8), r.uniform(0, 3.14)
                o += P("M" + " L".join(f"{a + s * m * math.cos(t + k * 1.571):.1f} {b + s * m * math.sin(t + k * 1.571):.1f}" for k, m in enumerate((1, .45, 1, .45))) + " Z", r.choice(["#dfeafa", "#b7cbe6", "#8fa9cc"]))
        for x in range(318, 436, 27): o += S(f"M{x} {512 + 5 * math.sin((x - 312) / 40)} l{-3 + (x - 312) / 25} 9", "#dfeafa", 2.4)
        for x in range(590, 700, 27): o += S(f"M{x} {512 - (x - 580) / 14} l{-2 + (x - 580) / 25} 9", "#a9bdd9", 2.2)
    return o


def ragged(pts, r, amp=5, step=16):
    """A line between points that wobbles like a hand-cut edge."""
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        for i in range(n): k = i / n; out.append((x0 + (x1 - x0) * k + r.gauss(0, amp * .4), y0 + (y1 - y0) * k + r.gauss(0, amp)))
    return out + [pts[-1]]
poly = lambda ps: "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in ps) + " Z"
def smooth(ps, close=False):
    s = f"M{ps[0][0]:.1f} {ps[0][1]:.1f}"
    for (x0, y0), (x1, y1) in zip(ps[1:], ps[2:]): s += f" Q{x0:.1f} {y0:.1f} {(x0 + x1) / 2:.1f} {(y0 + y1) / 2:.1f}"
    return s + f" L{ps[-1][0]:.1f} {ps[-1][1]:.1f}" + (" Z" if close else "")


def tuft(x, y, h, r, cols, n=7):
    o = ""
    for i in range(n):
        a = (i - (n - 1) / 2) / n * 1.5 + r.uniform(-.12, .12) + .22; l = h * r.uniform(.55, 1) * (1 - abs(a) * .28); w = h * .045; bx = x + (i - n / 2) * h * .055; tx, ty = bx + math.sin(a) * l, y - math.cos(a) * l; mx, my = bx + math.sin(a * .45) * l * .55, y - l * .55
        o += P(f"M{bx - w:.1f} {y:.1f} Q{mx - w:.1f} {my:.1f} {tx:.1f} {ty:.1f} Q{mx + w:.1f} {my:.1f} {bx + w:.1f} {y:.1f} Z", r.choice(cols))
    return o


def rock(x, y, s, r, lit, top, dark):
    """An angular boulder: a light side, a frosted top and one big shadow side."""
    j = lambda v: v + r.uniform(-9, 9); A, B, C, D, E, F, M = (-130, 60), (j(-104), j(-6)), (j(-40), j(-66)), (j(42), j(-84)), (j(104), j(-22)), (150, 60), (j(8), j(-22))
    q = lambda *p: "M" + " L".join(f"{a:.0f} {b:.0f}" for a, b in p) + " Z"
    return f'<g transform="translate({x} {y}) scale({s})">' + P("M-120 58 L150 58 L250 78 L120 92 L-60 82 Z", dark, 'opacity=".6"') + P(q(A, B, C, D, E, F), dark) + P(q(A, B, C, M, (-34, 60)), lit) + P(q(C, D, (j(66), -58), M), top) + P(q(B, C, (C[0] + 6, C[1] + 16), (B[0] + 16, B[1] + 8)), top) + "</g>"


def lamp_room():
    r = random.Random(3)
    d = grad("wall", [(0, "#4a3432"), (.32, "#332d35"), (.6, "#272936"), (1, "#20222f")], 0, 0, 1, 0) + grad("beam", [(0, "#f09a1f"), (.45, "#b46a2a"), (1, "#5d4037", .55)], 0, .7, 1, .55) + grad("floor", [(0, "#d98a24"), (.16, "#8a5530"), (.42, "#4a3630"), (1, "#2b282d")], 0, 0, 1, 0) + grad("sky", [(0, "#173a63"), (1, "#1f4c80")]) + grad("dark", [(0, "#0f0e14", 0), (1, "#0f0e14", .5)])
    d += glow("lampglow", "#ffb52e", (0, .75), (.25, .42), (1, 0)) + grad("flame", [(0, "#ffb21c"), (.5, "#ffe27a"), (1, "#fffbe2")])
    b = f'<rect width="{W}" height="{H}" fill="url(#wall)"/>'
    b += P("M108 498 L640 876 L108 890 Z", "url(#beam)")
    b += f'<rect y="894" width="{W}" height="258" fill="url(#floor)"/>' + P("M640 894 L2048 984 L2048 894 Z", "#1c1c26", 'opacity=".55"')
    b += P(poly(ragged([(250, 890), (330, 876), (400, 884), (470, 868), (560, 880), (640, 878)], r, 4) + [(640, 896), (250, 896)]), "#3b2b2d")
    b += P("M0 0 L96 0 L88 856 L0 860 Z", "#5a3420") + P("M0 44 L34 60 L30 300 L0 296 Z M0 372 L34 380 L28 640 L0 640 Z M0 760 L30 762 L28 856 L0 858 Z", "#432516") + P("M74 0 L106 0 L98 856 L74 858 Z", "#17131a") + P("M0 864 L112 856 L122 896 L0 906 Z", "#9b6330") + P("M0 890 L122 882 L122 896 L0 906 Z", "#5e3a26")
    b += P(poly(ragged([(214, 0), (222, 120), (208, 210), (214, 300)], r, 3, 22) + [(262, 306), (262, 0)]), "#2a2329") + P("M246 0 L570 0 L570 296 L226 302 L246 280 Z", "#e08a22") + P("M246 0 L570 0 L570 24 L262 24 L262 290 L246 282 Z", "#7a4524")
    b += '<rect x="264" y="24" width="288" height="266" fill="url(#sky)"/>' + P("M264 262 Q300 238 340 222 Q366 206 392 208 L396 160 Q400 140 412 140 Q428 142 430 166 L434 212 Q462 216 470 228 Q510 226 526 242 L552 248 L552 290 L264 290 Z", "#141a28") + '<circle cx="304" cy="52" r="2.6" fill="#e8eefc"/>'
    b += P("M134 380 l14 6 l-4 16 l-12 -4 Z", "#6b3c22")
    # water pot
    b += P("M1880 640 Q1990 610 2060 640 L2060 912 L1790 912 Q1900 860 1880 640 Z", "#191a24") + P("M1710 594 Q1772 582 1862 594 Q1872 606 1856 614 Q1846 632 1858 648 Q1900 690 1886 744 Q1864 850 1800 918 Q1744 924 1678 914 Q1630 820 1628 742 Q1636 680 1716 640 Q1724 622 1714 612 Q1698 602 1710 594 Z", "#4e3831") + P("M1716 640 Q1636 680 1628 742 Q1630 820 1678 914 Q1652 820 1658 744 Q1668 690 1730 644 Z", "#c07a34") + P("M1710 594 Q1772 582 1862 594 Q1800 604 1712 602 Z", "#7a5334")
    # lamp
    b += '<circle cx="168" cy="800" r="420" fill="url(#lampglow)"/>' + '<ellipse cx="166" cy="902" rx="70" ry="9" fill="#3a2119"/>' + P("M104 832 Q112 824 122 836 Q160 852 224 842 Q214 880 188 894 Q190 902 200 904 L132 904 Q144 900 144 892 Q120 880 112 850 Q100 840 104 832 Z", "#6b3a1e") + P("M122 836 Q160 852 224 842 Q222 852 218 860 Q160 866 116 850 Z", "#3a1f16")
    b += P("M168 744 Q196 800 180 832 Q168 846 156 832 Q142 800 168 744 Z", "url(#flame)") + P("M168 786 Q178 812 172 832 Q168 838 162 832 Q158 812 168 786 Z", "#fffdf0") + '<rect x="166" y="826" width="4" height="18" fill="#2a1712"/>'
    return d, b


def face_frame():
    d, b = lamp_room()
    d += glow("vig", "#07070c", (0, 0), (.62, 0), (1, .62))
    return page(d, b + G(boy(LAMP), 'transform="translate(540 0)"') + f'<ellipse cx="1024" cy="576" rx="1500" ry="900" fill="url(#vig)"/>')


def cold_frame():
    r = random.Random(11)
    d = grad("s", [(0, "#081230"), (.6, "#10275a"), (1, "#1b3f79")]) + glow("vig", "#030612", (0, 0), (.6, 0), (1, .7))
    b = f'<rect width="{W}" height="{H}" fill="url(#s)"/>'
    for _ in range(26): b += f'<circle cx="{r.uniform(0, 1200):.0f}" cy="{r.uniform(0, 620):.0f}" r="{r.choice([1.4, 1.8, 2.6])}" fill="#cfe0ff" opacity="{r.uniform(.4, 1):.2f}"/>'
    b += P(smooth([(0, 820), (160, 790), (330, 742), (520, 770), (700, 730), (900, 780), (1200, 760), (2048, 800), (2048, 1152), (0, 1152)], True), "#122b5c") + P(smooth([(0, 930), (200, 890), (420, 900), (640, 860), (900, 910), (1300, 880), (2048, 900), (2048, 1152), (0, 1152)], True), "#0d2049")
    b += P(poly(ragged([(0, 1040), (260, 1010), (520, 1030), (900, 1000), (1300, 1010)], r, 6) + [(1300, 1152), (0, 1152)]), "#0a1838")
    for _ in range(34): x, y = r.uniform(0, 860), r.uniform(1030, 1150); b += tuft(x, y, r.uniform(40, 96), r, ["#13285a", "#1b3670", "#86a3d2"] if r.random() > .5 else ["#0a1736", "#13285a"])
    # the boulder he leans on
    b += P("M980 1152 Q1010 760 1180 470 L1330 230 L1560 60 L1840 -20 L2060 -20 L2060 1152 Z", "#0c1630") + P("M980 1152 Q1010 760 1180 470 L1330 230 L1560 60 L1500 260 L1330 560 L1240 900 L1190 1152 Z", "#22376a") + P("M1560 60 L1840 -20 L1960 -20 L1700 190 L1500 260 Z", "#0f1b3a") + S("M1330 560 L1420 640 L1400 720 M1700 190 L1760 330 L1730 420", "#060b1c", 4)
    b += G(boy(MOON, open_=.2, frown=.15, mouth="open", frost=True), 'transform="translate(1000 -14) rotate(9 520 700)"')
    return page(d, b + f'<ellipse cx="1100" cy="576" rx="1500" ry="920" fill="url(#vig)"/>')


def ridge_frame():
    r = random.Random(21)
    d = grad("s", [(0, "#0c1c44"), (.55, "#1c3f7c"), (.86, "#4a6ea8"), (1, "#8fa3c8")]) + glow("vig", "#040818", (0, 0), (.6, 0), (1, .66)) + grad("mist", [(0, "#7f9bcc", 0), (1, "#7f9bcc", .55)]) + grad("path", [(0, "#8fa6cf"), (.35, "#5b719f"), (1, "#3a4d7c")])
    b = f'<rect width="{W}" height="{H}" fill="url(#s)"/>'
    for _ in range(38): b += f'<circle cx="{r.uniform(0, W):.0f}" cy="{r.uniform(0, 330) ** 1:.0f}" r="{r.choice([1.3, 1.7, 2.5])}" fill="#e4edff" opacity="{r.uniform(.35, .95):.2f}"/>'
    def hill(y, amp, col, seed, mist=0, bumps=9):
        q = random.Random(seed); pts = [(W * i / bumps, y + amp * (.6 * math.sin(i * 1.3 + seed) + q.uniform(-.5, .5))) for i in range(bumps + 1)]
        s = P(smooth([(-40, pts[0][1])] + pts + [(W + 40, pts[-1][1]), (W + 40, H), (-40, H)], True), col)
        return s + (f'<rect y="{y - 10}" width="{W}" height="{mist}" fill="url(#mist)"/>' if mist else "")
    b += hill(560, 44, "#3b5f9b", 2, 110) + hill(630, 40, "#2b4c86", 5, 120) + hill(706, 34, "#1d3a6f", 9, 110)
    # the ridge he walks on, rising to the right, with its standing stone
    b += P("M1500 470 Q1500 330 1520 296 Q1536 274 1554 300 Q1576 344 1580 474 Z", "#12244e") + P("M1500 470 Q1500 330 1520 296 Q1530 282 1540 286 Q1522 340 1526 470 Z", "#4c6da6")
    ridge = ragged([(-20, 900), (180, 850), (420, 806), (640, 742), (840, 676), (1040, 612), (1240, 540), (1420, 484), (1560, 460), (1740, 500), (2068, 560)], r, 3.5, 26)
    b += P(poly(ridge + [(2068, 1180), (-20, 1180)]), "#142752")
    b += P(poly(ridge[:len(ridge) // 2 + 14] + [(1330, 560), (1010, 690), (700, 800), (380, 880), (-20, 960)]), "#2b4679")
    # frosted path in perspective
    left = [(560, 1180), (700, 1010), (850, 890), (985, 800), (1110, 726), (1220, 664), (1310, 606), (1376, 556), (1424, 516), (1458, 486)]; right = [(1330, 1180), (1262, 1010), (1240, 890), (1250, 800), (1290, 726), (1340, 664), (1388, 606), (1428, 556), (1456, 516), (1472, 486)]
    b += P(poly(ragged([(x - (H - y) * -.02 - 60 * (y / H) ** 3, y) for x, y in left], r, 7, 20) + ragged([(x + 70 * (y / H) ** 3, y) for x, y in right[::-1]], r, 7, 20)), "#a9bfe4") + P(poly(ragged(left, r, 5, 20) + ragged(right[::-1], r, 5, 20)), "url(#path)")
    for _ in range(26):
        k = r.random(); i = int(k * 8); x = left[i][0] + (right[i][0] - left[i][0]) * r.random(); y = left[i][1] + r.uniform(-20, 20); s = (y / H) ** 3 * 46
        b += P(poly(ragged([(x - s, y), (x, y - s * .22), (x + s * 1.2, y), (x, y + s * .2), (x - s, y)], r, s * .05, 8)), "#a9bfe4", 'opacity=".75"')
    # two rows of footprints
    def foot(x, y, s, a, thin, col="#14244a"):
        w = s * (.24 if thin else .34); t = "".join(f'<ellipse cx="{(k - 2) * w * .42:.1f}" cy="{-s * .60 + abs(k - 1) * s * .035:.1f}" rx="{w * .17:.1f}" ry="{w * .2:.1f}"/>' for k in range(5))
        return f'<g transform="translate({x:.0f} {y:.0f}) rotate({a}) scale(1 .52)" fill="{col}"><path d="M{-w * .42:.1f} {-s * .46:.1f} Q0 {-s * .62:.1f} {w * .46:.1f} {-s * .44:.1f} Q{w * .56:.1f} {-s * .1:.1f} {w * .3:.1f} {s * .16:.1f} Q{w * .4:.1f} {s * .46:.1f} 0 {s * .5:.1f} Q{-w * .4:.1f} {s * .46:.1f} {-w * .26:.1f} {s * .1:.1f} Q{-w * .2:.1f} {-s * .1:.1f} {-w * .42:.1f} {-s * .46:.1f} Z"/>{t}</g>'
    for row, lane, size, thin in ((0, .30, 104, True), (1, .66, 50, False)):
        for i in range(17):
            y = 490 + 640 * (1 - i / 17) ** 1.9; k = next(j for j in range(9) if left[j + 1][1] <= y); f = (left[k][1] - y) / (left[k][1] - left[k + 1][1])
            lx, rx = (p[k][0] + (p[k + 1][0] - p[k][0]) * f for p in (left, right)); z = (rx - lx) / 640; x = lx + (rx - lx) * (lane + (.05 if i % 2 else -.05))
            if 640 < y < 830 and lane > .5 and 0: continue
            b += foot(x, y, size * z, 14 + (H - y) * .05, thin)
    # boulders with one hard light side
    for x, y, s in ((1440, 700, .62), (480, 905, .8), (250, 1000, 1.5), (1930, 740, 1.0), (1590, 850, 1.45), (1840, 1000, 2.1)): b += rock(x, y, s, r, "#4f6ca3", "#b9cdeb", "#0c1939")
    spots = sorted([(r.uniform(-10, 540 - (H - y) * -.5), y) for y in (r.uniform(930, 1150) for _ in range(44))] + [(r.uniform(1400, 2050), y) for y in (r.uniform(900, 1150) for _ in range(46))], key=lambda p: p[1])
    for x, y in spots: b += tuft(x, y, 30 + (y - 880) * .3 * r.uniform(.7, 1.2), r, ["#0c1a3e", "#16305f"] if r.random() < .62 else ["#1c3a70", "#8ba6d4", "#b9cdeb"])
    # a bare tree at the left
    def branch(x, y, a, l, w, n):
        x2, y2 = x + l * math.cos(a), y - l * math.sin(a); s = P(f"M{x - w * math.sin(a):.1f} {y - w * math.cos(a):.1f} L{x2 - w * .6 * math.sin(a):.1f} {y2 - w * .6 * math.cos(a):.1f} L{x2 + w * .6 * math.sin(a):.1f} {y2 + w * .6 * math.cos(a):.1f} L{x + w * math.sin(a):.1f} {y + w * math.cos(a):.1f} Z", "#0a1634")
        if n: 
            for t in ((.42, .72), (-.5, .66)) + (((.05, .8),) if n > 3 else ()): s += branch(x2, y2, a + t[0] + r.uniform(-.18, .18) - .05, l * t[1] * r.uniform(.85, 1.15), w * .6, n - 1)
        return s
    b += branch(210, 880, 1.45, 170, 19, 6) + P("M150 900 Q190 880 196 830 L226 830 Q236 880 290 900 Z", "#0a1634")
    # the boy, small, from behind, leaning into the wind
    k = boy_back(); b += f'<g transform="translate(1216 640) scale(.46) rotate(5)">{k}</g>'
    return page(d, b + f'<ellipse cx="1100" cy="560" rx="1500" ry="900" fill="url(#vig)"/>')


def boy_back():
    ln = "#0a1022"
    s = '<ellipse cx="0" cy="306" rx="120" ry="12" fill="#0c1a3c" opacity=".7"/>'
    s += P("M-44 120 L-50 200 Q-54 250 -44 284 L-10 286 Q-4 220 2 160 L10 214 Q12 240 28 262 L56 252 Q48 210 52 120 Z", "#1b2338") + P("M-44 120 L-50 200 Q-54 250 -44 284 L-30 285 Q-36 220 -24 130 Z", "#3a4868") + P("M-46 282 L-10 286 Q-8 302 -14 306 L-52 306 Q-54 296 -46 282 Z M28 262 L56 250 Q66 262 62 274 L40 284 Z", "#5d5464")
    s += P("M-58 -22 Q-20 -44 34 -30 Q62 -16 66 30 Q72 90 62 138 Q10 152 -52 136 Q-62 60 -58 -22 Z", "#5c6a8a") + P("M-58 -22 Q-36 -34 -14 -36 Q-34 40 -30 140 Q-42 140 -52 136 Q-62 60 -58 -22 Z", "#a7b6d2")
    s += P("M-56 -16 Q-84 20 -78 70 L-70 110 L-46 104 Q-50 60 -40 20 Z", "#a7b6d2") + P("M52 -14 Q86 16 84 66 L78 108 L56 104 Q58 60 44 20 Z", "#46536f") + P("M-70 110 L-46 104 Q-44 128 -40 140 L-54 150 Q-66 132 -70 110 Z", "#6b6070") + P("M56 104 L78 108 Q78 130 66 146 L54 140 Z", "#3b3a50") + S("M-20 0 Q-26 60 -18 120 M22 10 Q30 60 20 124", ln, 2)
    # scarf with the wind in it
    s += P("M-46 -34 Q0 -8 50 -36 Q58 -58 44 -72 L-40 -72 Q-56 -52 -46 -34 Z", "#8c1f2c") + P("M-10 -22 Q24 -16 50 -36 Q58 -58 44 -72 L10 -72 Q30 -44 -10 -22 Z", "#4a1226") + P("M40 -66 Q96 -92 140 -70 Q188 -44 236 -78 Q244 -60 254 -48 Q200 -8 140 -36 Q90 -54 48 -34 Z", "#a02430") + P("M140 -36 Q200 -8 254 -48 L248 -58 Q196 -26 140 -50 Q92 -70 46 -44 L48 -34 Q90 -54 140 -36 Z", "#4a1226") + S("M236 -78 l12 -6 M242 -66 l12 -4 M250 -54 l12 -2", "#a02430", 5)
    # hair
    s += P("M-52 -70 Q-66 -84 -84 -84 Q-66 -92 -66 -110 Q-84 -112 -92 -124 Q-70 -122 -66 -140 Q-60 -186 -8 -196 Q-20 -206 -32 -206 Q10 -218 34 -190 Q70 -176 74 -134 Q90 -128 106 -132 Q94 -116 76 -112 Q84 -98 100 -92 Q80 -86 66 -92 Q66 -76 74 -62 Q58 -66 50 -76 Q44 -58 34 -50 Q26 -60 24 -70 Q10 -50 0 -48 Q-4 -60 -4 -68 Q-20 -50 -32 -50 Q-34 -62 -30 -72 Q-42 -66 -52 -70 Z", "#0b1226") + P("M-92 -124 Q-70 -122 -66 -140 Q-60 -186 -8 -196 Q-44 -172 -48 -136 Q-54 -112 -92 -124 Z", "#4c659a")
    return s


if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(exist_ok=True)
    for n, f in (("face", face_frame), ("cold", cold_frame), ("ridge", ridge_frame)): (out / f"{n}.svg").write_text(f())
