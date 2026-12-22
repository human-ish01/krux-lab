# LLM from scratch

A film you can touch, about how language models work. It follows *The Welch Labs Illustrated Guide to AI*, one wall at a time, and uses the same design as [`film/`](../film/).

The plan for all nine chapters, and the rules for writing them, are in [`STORY.md`](STORY.md). Chapter 1 is made.

## Chapter 1 · The Perceptron (nine scenes, about 50 minutes)

You press send on a ChatGPT screen and follow the message. You fall through GPT-3's 96 layers to one of its neurons, and land on a wooden board with switches, knobs and a needle. You teach it to tell a T from a J, run the 1960 Mark I, hit the XOR wall, wire three boards together, find the bottom of a valley in fog, melt a cliff, and stack 96 layers back up to the screen you started from. Between the steps, real photographs show where each idea is today.

## Run

```
cd llm
npm install
npm run dev      # http://localhost:5200
npm run build    # static site in llm/dist
```

`?scene=N` opens scene N (1 to 9). `?beat=N` opens one screen.

## Files

- `src/chapter1.js`: the script, one beat per screen. `src/course.js`: the beat format, and the chapter list.
- `src/facts.js`: facts, news and quotes, each with a source and a date. Check these when they are more than a few months old.
- `src/screens.js`: the full-screen photographs, the ChatGPT screen and the photo lists. `src/photos.json` and `public/photos/`: the photographs, with author, licence and source for each. They keep their own licences.
- `src/rig.js`: the first board and the learning rule.
- `src/world.js`: the camera and stage for the other sets in `src/sets/`: `tower` (GPT-3, drawn to count), `mark1`, `trio` (three boards), `bowl` (the error landscape), `cubes` (model sizes to scale).
- `src/panels.js`: the side panels. They read live state only.
- `src/main.js`: the player. `src/score.js`: the music and sounds, made in the browser.
- `src/lessons.js`, `src/blackboard.js`: the blackboard pages.
- `src/style.css`, `src/book.js`, `src/score.js` come from `film/`, so both products look and sound the same.
