# LLM from scratch

An interactive course that builds a large language model from scratch, one wall at a time. It follows *The Welch Labs Illustrated Guide to AI* and uses the same design as `film/` (Geist, Geist Mono, Geist Pixel, Architects Daughter; teal accent; story pages, a dialogue card, predict-first questions and blackboard pages).

Only chapters already studied are written. Right now that is chapter 1.

## Chapter 1 · The Perceptron (58 screens, about 35 minutes)

1. 1958: the Navy's machine that learned left from right.
2. The board: 16 switches (inputs, ±1), 16 knobs (weights, −30..+30), a bias knob, a summing circuit and a meter (−100..+100 µA). You flip and turn the real 3D board.
3. The problem: tell T from J. The learning rule's four cases, learning rate 10.
4. Training on the book's four pictures T, J, J, T gives cases 1, 2, 2, 3. Testing all four gives 4 of 4 (+60, −40, −140, +20 µA).
5. Memory lives in the knobs. Inference with frozen knobs. A sandbox to draw and teach your own letters.
6. Two switches: the decision line. AND trains in 3 corrections; XOR never settles (6 passes, 24 corrections). Minsky and Papert, 1969.
7. A layer of boards for more letters, the artificial neuron and the dot product. The next wall is chapter 2.

Every number on screen is computed live by the simulation; none is typed in.

## Run

```
cd llm
npm install
npm run dev      # http://localhost:5200
npm run build    # static site in llm/dist
```

Add `?beat=N` to the URL to open screen N directly.

## Files

- `src/course.js`: the chapter, one beat per screen.
- `src/rig.js`: the 3D board (three.js) and the learning rule.
- `src/lessons.js`, `src/blackboard.js`: the blackboard pages (hand-drawn with roughjs).
- `src/main.js`: the player.
- `src/style.css`, `src/book.js`: copied from `film/` so both products look the same.
