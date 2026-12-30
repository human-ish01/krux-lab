# LLM from scratch

A film you can touch, about how language models work. It follows *The Welch Labs Illustrated Guide to AI*, one wall at a time, and uses the same design as [`film/`](../film/).

The plan for all nine chapters, and the rules for writing them, are in [`STORY.md`](STORY.md). All nine chapters are made, and between their scenes sits a whole book.

## The book inside

278 pages, 324 pictures you can touch and 166 small programs that run in the page. The film gives you the feeling; the pages give you everything else: each idea from nothing, the maths with every step shown and every symbol said out loud, the code, the history, and how the same thing looks in a real paper. A page opens by itself after the scene it belongs to. "Open the whole book" on the title screen shows all of it, with a contents list and a search box.

Two parts have no film. **The maths, from nothing** starts at what a letter in a formula means and ends at the chain rule, the bell curve and matrices. **Read any paper** has a map of the architectures, how a modern language model is made, three famous papers read together line by line, a page with every symbol and a word list.

The text is in `src/book/text/`, the pictures in `src/book/figs/`, the rules for writing in `src/book/STYLE.md`. After a change run `node src/book/checks/run.mjs 3` (for chapter 3). It checks links, maths and layout at two screen widths, and runs every program in the same Python the page uses.

## Chapter 1 · The Perceptron (twelve scenes, about 45 minutes)

You press send on a ChatGPT screen and follow the message. You click one of the 110,592 dots on a floor of GPT-3, fly into it, and land on a wooden board with switches, knobs and a needle. You teach it to tell a T from a J, run the 1960 Mark I, hit the XOR wall, wire three boards together, find the bottom of a valley in fog, melt a cliff, and stack 96 layers back up to the screen you started from. Now and then a real photograph or a real post shows where an idea is today.

It ends the way films do. You close your eyes, everything you did rushes backwards to the first switch, plays forward once in about twenty seconds, and you open them again. Then the last scene shows you what the chapter left out: a land full of traps, a man who gave up on it, and the ground opening under a ball. It cuts to black there.

You also write it. Each time you have done something by hand, you write the same thing in Python on the next screen: eleven small programs with one gap each, and then the whole machine, free to change and copy out. You fill the gap by typing or by tapping pieces. Hint gives a nudge. Solution shows the answer, says why, and puts it in for you. The 3D board does what your code said, line by line, also when it is wrong. And the film follows your code down: Python, the chip's own language, ups and downs, switches, and the three boards that do every plus.

The Python is real. [MicroPython](https://micropython.org) (MIT licence) runs inside the page, so nothing is sent anywhere, and the final program also runs in ordinary Python.

## Chapter 2 · Gradient Descent (fifteen scenes, about 50 minutes)

It opens on the ball chapter 1 left behind. The ground opened under it. Why?

An AI doesn't answer, it bets, and one number says how wrong the bet was. You turn one knob of a real AI to push that number down, then a second one, and the second spoils the first. You try trying everything. You get lost in a forest at night and walk home by feeling the slope with your foot, then do the same with 5,771 knobs at once. In between you go back to 1847, when a man in Paris chasing things in the sky wrote the same walk down, and you catch a comet his way. You throw the AI far away from everything it knows, let go, and watch a wormhole open under it. A train, a rock and a bird tell you what really happened. Then you train it from nothing until it talks, and feed it one lie. You see what is walking (training) and what is living in the village (using it), then switch the walk off and watch a city go dark, and race it against guessing. It ends on the next wall: feeling every knob one by one takes ten months a step, and somebody found a way to do it all in one breath.

The AI in it is called Tiny. It is a real language model, small enough to live in the page: 5,771 knobs, 103 words, 49 sentences. Nothing about it is faked, so every tower, landscape, walk and lie you see is computed on your own machine. Retrain it with `node tools/train-tiny.mjs`.

## Chapter 3 · Backpropagation (thirteen scenes, about 60 minutes)

It's one in the morning. You ask an AI for the capital of France, and it says Madrid. Somebody in there did it, and there are 5,771 suspects.

You question two of them under a lamp and work out that asking everybody takes 770,000 years. A bicycle shows you the trick: walk back from the road and multiply. You use it on six knobs that can't tell Paris from Madrid. Then you prove it on a detective's wall: four cards and a red string, where one plain sentence gets shorter until it is a formula, and every symbol in it is something you just touched. You use it again inside a whole AI, handing the blame back one wall at a time until every knob knows its share. You write that in Python, and the wall that stopped chapter 1 falls. Then the two lives of an AI: training goes round all four cards for months, and your chat runs only the first one. Then the story of who found it: a student who got it from Freud, a professor who said no, a winter when the money ran out, four lamps that stayed on, and four pages in 1986. You take the idea out and wait for one word until the Sun is gone. It ends in a town where the border runs through the front doors, and one straight line is not enough.

The training you see is real and runs in the page: the six knobs, every number on the wall, Tiny's own blame, and the border of Baarle.

## Chapter 4 · Deep Learning (thirteen scenes, about 55 minutes)

An old theatre, one sheet of paper, one pair of scissors. You get one straight cut. Make a star.

You can't, until you fold the paper first. The last thing every AI does is one straight cut too, so who does the folding? You tip a map of the town through a table a hundred times and it stays flat, because two flat rows squash into one. Then you push it down onto the table, and there is the fold: if it's under zero, make it zero. You learn to read `max(0, mx + b)`, write it as one "if", and find out why its proof from 1989 helps nobody. Then you fold the fold. Six folds and one hole make sixty-four holes. Forty-two folds go past the Moon, and Python counts them. Four small rows beat one huge one on the border of Baarle, you throw the dice on a network that is born dead, and you ride a lift 126 floors up for one word, and all the way down with the blame. People fight about how tall to build. You take the folds out and an AI that knew Paris says "The capital of France is." with a full stop. You write a real deep network with one word missing. Then somebody in the back row says you cheated, and holds up a cat.

The map you fold is folded by real networks, on your own graphics card: every crease is where a real neuron switches on. The small ones learn while you watch. The big ones were trained once with `tools/folds/`, and their knobs are in the repo.

## Chapter 5 · AlexNet (fifteen scenes, about 60 minutes)

A cat on a wall of lamps. You know what it is in a seventh of a second. Now write down how.

You can't, and nobody could, for 46 years. So you stop writing rules. You drag one small hole over a dark wall, put a slide in it that beeps when it finds what it likes, and let it walk over the photo. That is a convolution, and you shorten it to one line you can read. You watch 64 slides teach themselves edges and colours, and find out that a real cat had them first. Then you walk into AlexNet while it looks at the cat, and meet a window that knows faces, although nobody ever told it the word. The slide was ready in 1989. It waited for pictures, for toys, and for somebody who wouldn't stop.

The network in it is the real one: `src/eye/` runs all five rows of AlexNet in your browser, on the photo you see. The slides that learn on the light table were trained for this film on its own photos (`tools/alexnet/windows.py`), and the small eye that reads your drawing has 810 knobs (`tools/alexnet/digits.py`).

## Chapter 6 · Scaling Laws (fifteen scenes, about 55 minutes)

A sealed envelope on a physicist's desk. Inside: the score of a machine, written down before the machine learned a thing.

GPT-4's team did that in 2023. So did we, on one home computer: seven small machines that write children's stories, six of them trained first, a line drawn through their scores, and the seventh's score guessed, committed and pushed before it started. You find out what a score even is (a needle that swings with surprise, shortened to L = −(1/n) Σ ln p), why it never reaches zero, and why stretching the paper turns six dots into a straight line. You load 33 cards on a cart for one petaflop-day, grow the hall to GPT-3's 10,000 and then to one site of 2026, beat Gopher with Chinchilla's formula, and open the envelope. Then the question nobody has fully answered: why a line? Real digits live on a thin, bent sheet, and filling a sheet with more directions takes far more data. Beads on a wire, tiles in a tray, sugar cubes in a box.

Our run: `tools/scale/` (the training script the PC ran, and `pack.py`, which turns its results into `src/scale.json`). The digit map: `tools/scale/manifold.py`, which trains a small digit reader and keeps where it puts 500 digits it never saw, before and after learning (`src/cloud.json`).

## Chapter 7 · Mechanistic Interpretability (fifteen scenes, about 60 minutes)

You ask an AI to forget the word Boston. It says it did. The word is still in the chat. So how would you know if it lies?

You go in. You ride 26 floors with one sentence, get out where a doubt first shows up, and stand before a wall of 2,304 lamps with no labels. You grab a suspect, and it turns out to love goji berries. A piano explains why: an idea is not a key, it's a chord. You watch a tiny machine squeeze five ideas into two lamps, rebuild a sound from six nameless sliders, and let a second machine learn to untangle the first. Then you hold one idea, doubt, on one big knob, and turn it. And you find out how much is still dark.

What Gemma says comes from the tables printed in the book (`src/lens7.json`, `src/lamps7.json`, `src/mind7.js`). The two small machines, the one with two lamps and the one that untangles it, are trained in your browser while you watch.

## Chapter 8 · Attention (fifteen scenes, about 60 minutes)

Six words ride six lifts, and one of them knows something about another. Who told it?

An old telephone exchange at night. Words are callers, and you are the operator. You plug "very" into Wikipedia, find out that "bank" means nothing until the ducks turn up, and work out how strangers find each other: what you want, what you have, what you tell. A tiny machine learns that on the page, with nobody pointing. Then the bill comes: 4 MB of memory for every single word, a floor covered in cards, and one short note from Hangzhou that makes it 57 times less. You write six bits of Python. The last one is a whole attention head.

## Chapter 9 · Diffusion (fifteen scenes, about 60 minutes)

It starts with nothing but static. It doesn't draw the cat. It finds it.

A photographer's darkroom at night, under red lamps. An old TV shows static, and in the big tray pictures come up out of nothing. You watch a forger fight a detective, drop ink in water, shake a fox to pieces, and find out that every picture is a place on a map. Then you learn what a hundred drunks know about the way home, train a small machine on the page, let 300 dots go, take its dice away, push it towards dogs, and catch a perfect painter copying its album. You write six bits of Python. It ends the film where the film began: on a chat window, with a send button.

## Run

```
cd llm
npm install
npm run dev      # http://localhost:5200
npm run build    # static site in llm/dist
```

`?scene=N` opens scene N. `?beat=N` opens one screen. Add `ch=2` to `ch=7` for the other chapters.

## Files

- `src/chapter1.js` to `src/chapter7.js`: the scripts, one beat per screen. `src/course.js`: the beat format, and the chapter list.
- `src/programs.js`, and `src/programs2.js` to `src/programs7.js`: the Python the reader writes, with the hints, solutions and checks. `src/coder.js`: the coding card, and how a run is played back on the board.
- `src/python/`: real Python in a background worker. It notes every line as it runs, stops a loop that never ends, and puts mistakes in plain words. `vite.config.js` packs Python into the page.
- `src/flash.js`: eyes shut, the chapter backwards and forwards, from the shots in `src/reels.js`. It draws every set live, at the size of your screen, so there is no video.
- `src/eye/`: AlexNet's looking part (five rows, in a worker), the small eye that reads digits, and the slides our own network grew. `src/said.json` holds what the whole network said about the photos, worked out once by `tools/alexnet/` (`see.py`, `near.py`, then `said.py`).
- `src/net.js`: a real network with 529 knobs, its slopes, and a slice of its error landscape. `src/sets/peaks.js` draws it for the last scene.
- `src/tiny.js`: Tiny, the small language model: how it reads, bets, learns and talks. `src/tiny-knobs.js` holds its trained knobs, written by `tools/train-tiny.mjs`.
- `src/blame.js`: Tiny on its first day, how much each of its knobs did, and how it is put right. `src/border.js`: a small network that learns which country a spot in Baarle is in.
- `src/sets/foldnet.js`: works out what a network does to a whole sheet of paper at once, on the graphics card: its height, its creases and its flat pieces. `src/sets/paper.js` turns that into paper, and folds and cuts the star. `src/smallnet.js` is the network the reader's Python runs. `tools/folds/` trains the big ones and counts their pieces.
- `src/scale6.js`: chapter 6's numbers, all read from `src/scale.json` (our run) and `src/cloud.json` (the digit reader). `src/sets/sheets6.js`: what the study's blackboard and graph paper show. `src/sets/study.js` and `src/sets/racks.js`: the study and the data hall.
- `src/mind7.js`: chapter 7's numbers, and its two small machines. `src/sets/sheets7.js`: what the studio's screen and the blackboard show. `src/sets/booth.js`: the recording studio, with its wall of lamps, big knob and piano.
- `src/mind8.js`: chapter 8's numbers, and the machine that learns what "bank" means. `src/sets/sheets8.js`: what the call board and the blackboard show. `src/sets/exchange.js`: the telephone exchange, with its jacks, cords and cards.
- `src/mind9.js`: chapter 9's numbers: the two-dot pictures, the net that guesses static and its training, and the perfect painter for ten faces (`src/faces`, made by `tools/diffusion/album.py`). `src/painter.json`: the practised net, made by `tools/diffusion/train.mjs`. `src/sets/sheets9.js`: what the projector screen and the blackboard show. `src/sets/darkroom.js`: the darkroom, with its tray, prints, screen and TV.
- `src/facts.js`: where every fact, news item and quote comes from, with a date. The film shows no links, so this is the place to check one.
- `src/screens.js`: the full-screen photographs and the ChatGPT screen. `src/photos.json` and `public/photos/`: the photographs, with author, licence and source for each. They keep their own licences. `src/small.json` does the same for the small ones on the walls and threads of chapter 5.
- `src/tweets.js`, `src/tweets.json` and `public/tweets/`: real posts, drawn the way X draws them.
- `src/rig.js`: the first board and the learning rule.
- `src/world.js`: the camera and stage for the other sets in `src/sets/`: `tower` (GPT-3, drawn to count), `mark1`, `trio` (three boards), `bowl` (the error landscape), `cubes` (model sizes to scale), `chip` (a laptop, and the switches inside it), `peaks` (the trap). Chapter 2 adds `odds` (the bets as towers, the dials, the red tube), `tiny` (its body and its screen), `pair` (two knobs as a land), `forest` (a snowy valley at night), `orbit` (a comet and its six numbers), `city` (what goes dark without gradient descent), `duel` (two Tinys racing), `shadow`, `worm` (Tiny's own landscape), `rail` and `doors`. `land.js` draws the ground for most of them. Chapter 3 adds `phone` (a bedside table, tonight and twenty billion years later), `room` (the suspects), `bike`, `earth` (Europe at night), `hall` (inside Tiny), `winter` (a lab that freezes and thaws) and `town` (Baarle at dusk). Chapter 4 adds `theatre` (the stage, the table, the paper and the easel), `lift` (one floor for each row) and `moon` (the Earth, the Moon and a pile of paper, to scale). `forest`, `orbit`, `city`, `duel` and all of chapters 3 and 4 fill the whole window, with the cards on top.
- `src/sets/wild/`: the models in the forest and how they are read. `tools/forest/` makes them.
- `src/sets/stage.js`: rooms whose light was worked out in Blender. `tools/stage/` makes them, `tools/earth/` and `tools/town/` make the two maps.
- `src/race.js`: the race, one Tiny feeling its slope and one guessing. `src/race-end.js` holds how it ends, written by `tools/race-tiny.mjs`.
- `src/panels.js`, and `src/panels2.js` to `src/panels7.js`: the side panels. They read live state only.
- `src/acts.js`, `src/acts4.js` to `src/acts7.js`: what each button on the stage does.
- `src/main.js`: the player. `src/score.js`: the music and sounds, made in the browser.
- `src/lessons.js`, `src/lessons2.js` to `src/lessons7.js`, `src/blackboard.js`: the blackboard pages.
- `src/style.css`, `src/book.js`, `src/score.js` come from `film/`, so both products look and sound the same.
