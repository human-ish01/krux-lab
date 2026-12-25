"""Turns a frame card into the full prompt for an image model, with the list of reference pictures to attach.
  python studio/pictures/prompt.py                          list every card
  python studio/pictures/prompt.py episode-2 14-fire        print the prompt of one frame
  python studio/pictures/prompt.py my-cards.json 01-name    the same for a new card file (copy the shape of frames/episode-2/cards.json)
Attach the reference pictures in the printed order: the prompt calls them image 1, image 2, and so on.
In a card, write @boy, @sister and so on. A name never reaches the image model, only the words in "short"."""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
load = lambda p: json.loads(Path(p).read_text(encoding="utf-8"))
up = lambda s: s[:1].upper() + s[1:]
low = lambda s: s[:1].lower() + s[1:]
NUMBER = "nobody one two three four five six seven eight nine ten".split()
SHOT = {
    "close_up": "A close-up: head and shoulders fill the frame; the face is about half the frame height.",
    "medium_close": "A medium close-up from the chest up; the head is about a third of the frame height.",
    "medium": "A medium shot from the waist up; the people fill most of the frame height.",
    "medium_wide": "A medium wide shot from the knees up.",
    "full": "A full shot: each person is seen head to feet, just inside the frame.",
    "wide": "A wide shot: the whole body with plenty of the place around.",
    "extreme_wide": "An extreme wide shot: the people are small in a large space.",
}
OPPOSITE = {"front": "back", "back": "front", "left": "right", "right": "left"}
LAST = ("Only what this frame names is in it. No rain or snow in the air, even where the words above speak of it: no streaks, no falling drops, no rings on water, "
        "no smoke or sparks (the animation adds them); only what they leave wet or white. Horizontal 16:9. No captions, logos, watermarks or borders, and no lettering this frame does not ask for.")


def prompt(card):
    style = load(ROOT / "look/card.json")["style"]
    people = {w: load(ROOT / f"characters/{w}/card.json") for w in card["who"]}
    place = load(ROOT / f"places/{card['place']}/card.json")
    files = [f"characters/{w}/sheet.jpg" for w in people] + [f"places/{card['place']}/wide.jpg"]
    n, side = len(files), card["camera_side"]
    said = lambda text: re.sub(r"@(\w+)", lambda m: "the " + people[m[1]]["short"].removeprefix("the "), text)
    named = lambda text: up(re.sub(r"([.!?] )the ", r"\1The ", said(text)))
    P = [f"One finished film frame.\nTHE FILM. {up(style)}. Every picture of the film has the rendering and level of detail of the images below.", "IMAGES."]
    for i, (w, c) in enumerate(people.items(), 1):
        P.append(f"Image {i}: {c['short']}, {c['height_cm']} cm tall. One person: exactly this face, age, hair, skin and build. Always: {'; '.join(up(k) for k in c['never_change'])}.")
    P.append(f"Image {n}: {place['short']}, empty: the FRONT side.")
    P.append(f"THE PLACE, the same in every picture. {place['description']} " + " ".join(f"{s.upper()} side: {place['sides'][s]}" for s in ("front", "right", "back", "left"))
             + " Where these words and a picture of one side differ, that side's picture is right.")
    light = f"THE LIGHT. {card['light']}"
    if card["time_of_day"].split(",")[0].split()[-1] != place["time_of_day"].split(",")[0].split()[-1]:
        light += f" It is {card['time_of_day'].lower()} now: the same place in this new light. Keep the layout, walls, furniture and fittings of image {n}, but not its light."
    P.append(light)
    count = len(people) + card.get("extras", 0)
    who = "One person in the picture, shown once, and nobody else." if count == 1 else f"{up(NUMBER[count])} people in the picture, each shown once, and nobody else." if count <= 10 else f"About {count} people, each clearly a different person."
    near = f" It stands much closer than the camera of image {n}: the picture's edges cut through the place, and only the part right behind is seen, larger and softer." if card["shot"] in ("close_up", "medium_close", "medium") else ""
    wears = " ".join(f"{up(c['short'])} wears {low(c['clothes'])}" for c in people.values())
    must = "".join(f" {m}." for m in card["must"])
    P.append(f"THIS FRAME. {SHOT[card['shot']]} The camera looks at the {side.upper()} side of the place. The {OPPOSITE[side].upper()} side is behind the camera and not seen.{near} {who} {named(card['description'])}{must} {wears}".rstrip())
    return "\n".join(P + [LAST]), files


if __name__ == "__main__":
    if len(sys.argv) == 3:
        f = Path(sys.argv[1]) if sys.argv[1].endswith(".json") else ROOT / "frames" / sys.argv[1] / "cards.json"
        text, files = prompt(load(f)[sys.argv[2]])
        print("ATTACH, in this order:\n" + "\n".join(f"  image {i}: {x}" for i, x in enumerate(files, 1)) + "\n\nPROMPT:\n" + text)
    elif len(sys.argv) == 1:
        for f in sorted((ROOT / "frames").glob("*/cards.json")):
            print(f.parent.name, " ".join(load(f)))
    else:
        sys.exit(__doc__)
