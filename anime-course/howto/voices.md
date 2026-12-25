# How the voices are made

## Writing a line

The voice is the first thing people believe. It must sound like someone talking to a person they know.

- **Rule number one, from the owner:** never use a word the voice struggles with, or that sounds odd in English. No Hindi words, no Indian names. `studio/voice/banned.txt` holds the list, and `studio.py check` refuses them.
- Short. At most 14 words, most lines under 8.
- Plain letters and marks only.
- People don't explain themselves. "When?" says more than "I know you are lying about eating."
- Read it aloud. If it sounds written, write it again.
- A line should do one of three things: hurt, surprise or make you lean in.

Each line is one entry in `episodes/<id>/lines.json`:

```json
{"id": "q01b", "who": "villagemother", "text": "Take it. I already ate.",
 "emotion": "Warm, hiding hunger",
 "direction": "Quick and light, pushing bread into his hand, a small tired smile. She is lying out of love.",
 "takes": 6, "want": "quiet", "alt": true}
```

**`direction` is the acting.** Say what the person is doing with their body, how close they are, where the breath or the pause is, and what they are hiding. Not "sad" but "trying not to cry and failing, slow". `want` picks between good takes: loud, quiet, high, slow, quick, whisper, alive or flat. `spoken` is what the voice is given if it differs from the caption, for example "(sigh) I miss the noise."

## Who speaks

Folders in `studio/voice/cast/`. Each has the voice recording that IS that person, the words in it, and the description it was invented from.

| `who` in a line | Person |
|---|---|
| `boy`, `sister`, `villagemother`, `father` | the family (`villagemother` is his mother) |
| `machine-m1` | the machine |
| `guru` | the old teacher (not approved yet) |
| `hoodman` | the villain |
| `host`, `mother`, `son`, `oldman` | the stage, the city mother, her son, the old man in the food line |

No real person's voice is used anywhere. Every voice was invented from a written description: age, body, mood, then "A real person talking to someone right beside them, close to the microphone, natural breath, small imperfections, clear neutral English. Not reading aloud, not acting, not an announcer."

## Recording

The model is Breeze TTS 2. It runs only on the owner's Windows PC, inside another app of theirs, and that app must not be stopped or changed. So **you write lines; the PC records them.**

```
python studio/voice/record.py s01e02                   record what is new or changed
python studio/voice/record.py s01e02 --retake q05a     four more takes, then choose again
python studio/voice/audition.py                        invent a new speaker, three tries
```

`record.py` makes several takes of each line, throws out those with a wrong word (it listens with speech to text), a cut end, or a voice too far from the person, and keeps the clearest. It cannot hear whether the acting is good. The owner's ears decide that.

To hear a new line before it is recorded, build without it: the player shows the bubble for as long as the line would take.

**Licence:** Breeze is for research and non-commercial use only. Before the series earns money, all voices must be made again with another model.

`studio/voice/episode-1-all-lines.mp3` is every line of Episode 1 in a row. It is the standard to match.

## Sound

`python studio/sound.py s01e02` makes every other sound from maths: wind, a heartbeat, fire, steps, dread. No licence needed. Silence is a sound too: stop everything for a second before the worst line.
