# Computing from scratch

A course you can touch, about what computing really means. It is topics with notes and diagrams, plus simulations that stand inside a real machine and show three things: what went in, what happened inside, what came out. It uses the same design as [`film/`](../film/).

## Layout (changed 2026-12-27)

The course is topics, not chapters. A topic is a list of pages (notes with diagrams, `src/pages.js`, `TOPICS`) and simulations (the 3D rooms, `src/ch1.js`, `src/ch2.js`). The front page and the Course menu show that list. Every page ends with a box for the reader's own notes, kept in the browser, with a button to copy them all. New topics are notes and diagrams about what happens underneath when a program runs; no new 3D is planned.

### Lesson 1: CPU or GPU? (2026-12-28)

A walk-through like the simulations (one screen at a time, guesses, a notebook) but with no 3D: `src/ch3.js` on the flat stage `src/flat.js`, widgets in `src/gpu.js`. It came from a chat with the owner around their own calculator: one sum (the CPU is bored), a 5 × 5 picture you can run with 1 to 25 workers, a job that cannot be split, the same job cut another way, the trip to the GPU's memory, batching, three questions.

The carrying bars are real timings from the owner's PC, taken 2026-12-28: Ryzen 5 5600 and RTX 5060 Ti; CPU = NumPy on one core; GPU = an OpenGL compute shader through PyOpenGL, timed with the copies there and back; middle of two runs. Add 50 to 25 numbers: CPU 0.0012 ms, GPU 0.23 ms. Add 50 to 25 million: CPU 18 to 21 ms, GPU 86 to 101 ms (sums alone 0.7 ms). 200 rounds (one multiply and one add each) on each of 10 million numbers: CPU 213 ms, GPU 36 to 40 ms. Limits: the copies ran at only 1.5 to 3 GB/s, so a tuned copy would be faster; the CPU side is one core. The script and both raw runs are in `measure/`.

## Simulation 1 · The room that counted (18 scenes, about 12 minutes)

You turn on the lights in ENIAC's room, 1946. You punch a number into a paper card, feed it to the reader, and find it again as glowing lamps. You open a glass tube and see how electricity can stop electricity. You add by hand, one step at a time, then let the cables do it until a shell lands. A new card comes out, and you read the answer from its holes. It ends on the next wall: a new question means new cables, and that takes days.

The Notes button holds the ideas in plain words, a real adder to build in 30 minutes, and a page for your own notes (kept in your browser only).

## Simulation 2 · The steps go inside (11 scenes, about 8 minutes)

The Manchester Baby, 1948, told with three words only: input, process, output. A strip with those three boxes stays on screen with the real values. You give two numbers and "add" by buttons, press Run, get the answer on the small screen, then change only "add" to "take away" and run again. It ends on the Baby's three bottlenecks: input in dots and dashes, a slow hot process, a 32-line memory that fades.

Made simpler than the record: the real Baby could only take away and had no "add" button. The in-course page "What is real in simulation 2" says so. Code: `src/ch2.js`, `src/world2.js`; the room is modelled and baked by `tools/stage/baby.py`.

## Run

```
cd computing
npm install
npm run dev      # http://localhost:5300, ?scene=N opens one scene
npm run build    # static site in computing/dist
```

## Files

- `src/main.js`: the script, one scene per screen, about twenty words each. The page never waits for anything but the room itself.
- `src/pages.js`: the pencil pages: what each idea means, and what is real and what is simpler.
- `src/shell.css`, `src/book.js`, `src/blackboard.js`: the shell, copied from `film/` so all Krux courses look the same.
- `src/ui.js`: dialogue card, side panels, predictions, notebook.
- `src/world.js`: the room, the lamps, the card, the beats on the cables, the tube, the camera.
- `src/stage.js`, `src/pack.js`: read rooms lit in Blender (from the LLM course).
- `tools/stage/eniac.py`: models the room and a pair of panels, and works out their light. `pip install bpy numpy pillow oidn`, then `python eniac.py OUT room bake` and `python eniac.py OUT panel bake`. Copy the results into `src/room/`.

## Where the facts come from (checked December 2026)

- US Army, [The ENIAC Story](https://ftp.arl.mil/mike/comphist/eniac-story.html): 30 tons, 20 hours by hand against 30 seconds, ten counters of ten in a number box, cables and trays.
- [Presper Eckert's Smithsonian interview](https://americanhistory.si.edu/comphist/eckert.htm).
- [Manchester Baby on Wikipedia](https://en.wikipedia.org/wiki/Manchester_Baby), checked December 2026: first ran 21 June 1948, 32 rows of 32 marks on a Williams tube (dot 0, dash 1, fading in about 0.2 s), about 550 valves, first program 17 rows, 3.5 million steps in 52 minutes (so about 1,100 steps a second).
- [ENIAC on Wikipedia](https://en.wikipedia.org/wiki/ENIAC): 40 panels, IBM card reader and punch, 5,000 additions a second, set-up taking days.
- George Stibitz's kitchen-table adder, November 1937: [Wikipedia](https://en.wikipedia.org/wiki/George_Stibitz) and the [Computer History Museum](https://www.computerhistory.org/revolution/birth-of-the-computer/4/85/346).

## Lesson 1 ending: pictures (added 2026-12-28)

Screens 15 to 20 show why the GPU was built for games, why the same card fits AI, and what the CPU still does.
Pictures are in `src/img/`, with authors and licences in `src/img/CREDITS.md` (also shown under each photo on screen).
Facts checked on Wikipedia on 2026-12-28: GeForce 256 (1999, sold as "the world's first GPU"), CUDA (2007), AlexNet (2012, two GTX 580 cards, five to six days).

## Lesson 1: From your code to silicon (added 2026-12-28)

`src/ch4.js` with widgets in `src/code.js`. A for loop that prints 1 to 100, followed down six floors: code, orders, fetch-read-do, the adder, a gate, a silicon switch. 16 screens, a guess before each answer.
The owner asked to start the course here, so it is labelled Lesson 1 and "CPU or GPU?" (`src/ch3.js`) is now Lesson 2.
Simplified on purpose, and said on the last screen: order names are plain words, Python really runs through an interpreter, real gates use four switches, a full adder has a third input.
