# What was tried, and what we learned

| What was made | What the owner said | What to do instead |
|---|---|---|
| A story plan with a changed premise and new names | "you have changed the whole context" | Play their idea back first. Offer changes as suggestions |
| An opening where the viewer presses buttons for a machine | "its just not what I want why u made it" | "You are the director" is not a yes to a story idea. Tell it in a few lines first |
| A first film that jumped between seven strangers | "I did not understand the story at all" | Follow one family. Say the stakes plainly. The sister tells it |
| A futuristic city with flying carriers | "No flying vehicles pls the world will same as today" | 2050 is today's India with small changes |
| Faces that did not look Indian | "Make all the character look like Indian" | Every person, always |
| A painted, soft look, then a black and white manga, then crayon | refused, one after the other | Sharp, flat, cinematic. See `look/the-approved-look.jpg` |
| Previews shown at low quality | "it looks low quality" | Show only sharpened frames |
| A tooth gap on the sister | "bro teeth looks awkward" | Closed mouths, or an open mouth with no teeth |
| Scars and symbols on the hero | "please don't make it complicated" | A normal boy with big hair |
| Spoken lines with Hindi words and Indian names | "never use any word which this model will struggle" | Simple natural English in every spoken line |
| A red ring on the wall behind the child | "why that red circle, no need" | No ring behind a face |
| Asking for approval of every frame | "please don't ask me anything" (Episode 2) | Work, then show the finished episode once |

## What worked

- Talking in speech bubbles made of sharp pixel dots, blue for people and red for the machine, with words that light up as they are spoken.
- Locked characters and places. The same faces in every frame.
- Expressive voices. Six takes a line and keep the best.
- A still picture that breathes: small movement everywhere, big movement rarely.

## Can frames be drawn in code, with no image model?

Tested on three frames (`look/code-only-test/`, code in `studio/draw/draw.py`). Code comes very close when it copies a painting that already exists. It is weaker at inventing a new face, hand or pose. Claude's advice: pay for those, and use code for skies, hills, fire, smoke and movement. The owner has not decided yet.
