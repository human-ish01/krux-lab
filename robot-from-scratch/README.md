# Robot From Scratch

A course for somebody who has never been near a robot. Twelve chapters, about two hours, in the
browser. The reader takes a small walking duck apart, learns what each piece does, prints a bone,
solders four joints, wires it, assembles it in 94 steps, writes its program, and trains it to keep its
balance on a tipping tray. It looks and works like [The Hero Jump](../film/README.md) and uses that
film's design system directly.

What happens in each chapter, and the rules the writing follows: [STORY.md](STORY.md).

## Run it

It has no packages of its own. It uses the ones installed for the film, so install those once:

```powershell
npm install --prefix film
```

```powershell
npm run dev --prefix robot-from-scratch
```

Open http://localhost:5210. `http://localhost:5210/#ch=5` opens chapter 5 directly. There is no live
reload: refresh the page to see a change. Progress is saved in the browser.

## Build and host

```powershell
npm run build --prefix robot-from-scratch
```

`dist/` is a static site, 15 MB as of 2026-12-22, 11 MB of it the MuJoCo engine. No special headers are
needed. Fonts come from Google Fonts, so without internet the page falls back to system fonts.

## Check it

```powershell
npm run check --prefix robot-from-scratch
```

This looks for links to missing pages, facts without a source, part names that do not exist, banned
words, and sentences that are too long, and it compiles the programs chapter 10 teaches.

## How it is put together

```
src/main.js            starts everything: home screen, top bar, keys, the frame loop
src/director.js        runs the chapters; gives each one its `ctx` toolkit; chapter shelf, saved progress
src/chapters/          one file per chapter; index.js sets the order
src/labs/              the hands-on parts: servo, shopping, printer, soldering, wiring, assembly bench,
                       program editor, tray and training, plus quiz, money charts and the reader's hand
src/pages/             the 35 paper pages (world, body, nerves, mind) and the kit that draws them
src/paper.js           opens, draws and closes a paper page
src/duck.js            the duck as a character: eyes, voice, gaze, walking to a spot
src/sim/               MuJoCo duck, trained walk, the ten-number reflex and its trainer (a web worker),
                       and the small language the reader's program is written in
src/render/            the stage (day, dark room, lamp), the duck's 3D parts, its face, thumbnails
src/content/           sourced facts, and what each part does and costs
public/duck/           the duck's geometry, physics model, assembly steps and walking network
tools/check.mjs        the content check above
tools/headless.mjs     the same physics in Node, for tuning
tools/testkit.js       drives a chapter from the browser console, for testing
tools/import_duck.py   makes public/duck/ again from the Duck13 project
```

Taken from `../film` by import, not copied: `style.css`, the dialogue cards and notebook, the stage, the
book covers, the pencil kit, and the generated music. **A change to those in the film changes this course too.**

## What is real and what is not

- When the duck stands, walks, falls or is pulled, that is MuJoCo working it out live, not a recording.
  The exploded views and the assembly are drawn, not simulated.
- The training in chapter 11 happens on the reader's own computer: 576 tries. Six test runs
  went from 3 of 40 tips survived to between 33 and 36.
- The walking network was trained beforehand, in simulation: 285,081,600 steps.
- Printing, soldering and wiring are simplified teaching models, not simulations of heat or electricity.
- The program editor understands a small part of Arduino-style C++. It is not a compiler.
- **Nobody has built this duck yet.** Its fit was checked in software. Walking and balancing have not
  been tried on a real one, and there is no complete firmware for it. The course says so in chapter 12.

## Sources

Company, funding and research figures sit beside the text that uses them, each with a link, in
`src/content/facts.js`, `src/chapters/02-money.js`, `src/labs/money.js` and `src/pages/`. They were
checked on 22 December 2026 and will age. So will the part prices, which are from Indian shops.

## Credits and licences

The body covers come from [Open Duck Mini v2](https://github.com/apirrone/Open_Duck_Mini) by Antoine
Pirrone and contributors, Apache License 2.0, cut to fit. The licence and the list of changes are in
`public/duck/LICENSE-Apache-2.0` and `public/duck/NOTICE.md`; keep both with any copy. The brackets,
head, neck and feet are Duck13's own design.
