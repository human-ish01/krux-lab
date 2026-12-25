# How the pictures are made

## The look

`look/the-approved-look.jpg` is the standard. Sharp flat 2D, like a still from an anime feature film.

- Flat colour. One hard-edged shadow shape on each surface. Hair-thin lines, never thick black outlines.
- One light in each picture. Everything else sinks into deep shadow.
- Few colours: midnight blue, near black, amber, off-white. **Red only for the scarf and the machine's ring.**
- A big, dark, empty space in every frame. The speech bubble goes there.
- No brush texture, no grain, no photo look, no glossy 3D, no text.

## The method: lock first, then compose

The mistake everyone makes is to describe the same boy again in every prompt. You get a different boy every time. We do this instead:

1. **The look.** One picture, locked.
2. **Each person.** One sheet: front, three-quarter, side and back, on plain grey. Judge it hard. Lock it.
3. **Each place.** One wide picture, empty, with words for all four sides so the camera can turn. Lock it.
4. **Each frame.** A short card, plus the locked sheets of who is in it, plus the locked place. The prompt is put together from those, never written fresh.

We use an app called Coframe for this. It keeps the locked pictures and builds the prompt. The model behind it is OpenAI's image model, so **you can do the same directly**: `studio/pictures/prompt.py` builds the same kind of prompt from the cards here and lists which pictures to attach.

```
python studio/pictures/prompt.py                       every card
python studio/pictures/prompt.py episode-2 14-fire     the full prompt and the pictures to attach
```

## A frame card

```json
"14-fire": {
 "who": ["boy", "guru"],            folders in characters/, attached in this order
 "place": "mine",                   folder in places/
 "camera_side": "front",            front, right, back or left
 "shot": "extreme_wide",            close_up, medium_close, medium, medium_wide, full, wide, extreme_wide
 "time_of_day": "DEEP NIGHT",
 "light": "Strong warm amber firelight from the middle ...",
 "description": "The whole cave is suddenly golden: ... @boy kneels at the left of it ...",
 "must": ["One campfire burns in the middle"]
}
```

All cards that were used are in `frames/episode-1/cards.json` and `frames/episode-2/cards.json`. Copy one that is close to what you need.

## What makes a card work

- **Say where everyone is**: left half, right third, seen from behind. Say who looks at what.
- **Say the feeling as a face**: not "she is afraid" but "inner ends of the eyebrows raised, eyes wide, a stiff smile that is failing".
- **Leave a place for the bubble**: "large empty dark wall at the left".
- **Name the light and what is dark.** For cold scenes add "no warm light".
- **`must` is for things you can count or check**: four plates, one bread, the phone shows a ring.
- **Write the character as @boy.** Names never go to the image model.
- No smoke, sparks, snow or rain in the picture. The code adds them, so they can move.
- When a style picture leaks its place or its lamp light into yours, add: "take only the drawing style from the style picture, none of its light, night sky or objects".

## Judging

Look at the full picture and answer each `must`. Then faces, hands, fingers, arms that reach their own shoulder, extra people, extra plates, letters. One mistake is seen in one second.

- One thing wrong: ask for a small edit. "Change only this. Everything else stays."
- Wrong twice: change the words of the card, don't try the same again.
- A tiny thing (a strip of teeth, a lamp that should be off): fix it in code. See `studio/frames/`.

## Sharpening

`python studio/frames/sharpen.py in.jpg out.png` makes 2560 x 1440 and keeps the edges hard. About 90 seconds a picture on a normal computer. Needs `realesrgan-ncnn-py`, `opencv-python`, `pillow`. In the episode, pictures are 1920 x 1080 JPEG, quality 88.

## Money

A sheet or a place cost about $0.05, a frame $0.06 to $0.09. Episode 1 cost about $6.10 for everything, Episode 2 $2.82. **Tell the owner the exact price and wait for a yes before spending.** Write it in `studio/budget.json`.

## Never

A real person's face. Sexual content. A child in anything but ordinary clothes.
