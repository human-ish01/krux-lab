# The book inside the film: how to write it

The film gives a reader the feeling. These pages give them the rest: the whole explanation, the maths from zero,
the real notation, the code, the history. Someone who reads every page should be able to open a research paper
and follow it.

**The reader.** Wants badly to get into this field and always bounced off. Remembers adding, multiplying and
percentages. Has forgotten or never had: functions, logs, vectors, calculus, probability, reading Σ. Uses ChatGPT.
Knows only a little Python. English is their second language. They are not slow; nobody ever showed them.

## Voice

- A person who loves this, talking to one friend. "You", "we", "I", "look at that". Contractions.
- **Open with trouble.** Something fails, shocks or makes no sense. Then the idea, slowly. Then go back to the trouble
  and close it with the idea. Every section. This is the house style of the course.
- Short sentences, mostly under 18 words. The simplest word that is true. One new idea per paragraph.
- Say **why we need a thing before what it is**. Then an everyday picture. Then small real numbers. Then the name. Then the
  symbol. Never the other way round.
- One everyday picture per idea, used to the end. Do not stack two analogies on the same idea. Say where the picture breaks.
- A formula is never dropped on the reader. First the sentence in plain words. Then the same sentence shorter. Then the
  formula. Then `:::symbols` with every symbol in it and how to say it. Then `:::work` with numbers they can check by hand.
- No step may be skipped in a derivation. "It is easy to see", "clearly", "simply", "just", "recall that" are banned.
- Banned words: unlock, journey, dive, delve, harness, leverage, unleash, seamless, cutting-edge, revolutionary,
  game-changer, magic, incredible, powerful, crucial, robust, realm, landscape (except the loss landscape), "it's important to note", "essentially", "the key
  insight", "here's the thing", "not X, but Y" flourishes. No em dashes. No exclamation marks in a row. No emoji.
- Be honest: say when a number is made up for the example, when a picture is simplified, when nobody knows.
- Where an idea was found by a person, tell it: who, stuck on what, what they tried first. Short.

## What may not be in it

The order of ideas follows *The Welch Labs Illustrated Guide to AI*. **The words, examples, exercises, code and
drawings are ours.** Read the book closely to understand everything it teaches and in what order, close it, and then write.
Do not copy or lightly reword its sentences, do not reproduce its figures, its exercises or its code listings.
Facts, published formulas and measured results are free to use: give them in our own words and say who measured them.
Where one of its measurements is used and is not in a public paper, write "Welch Labs measured".
Use a different example from the book's wherever a different one works as well. Real quotes: one short line, with the name.

## Format of `text/N.md`

    ## Title of the section {#id after=5}

`id`: lower case, digits, dashes, unique in the whole book; start it with the chapter, for example `c2-slope`. `after=5` puts the page after
scene 5 of the film chapter; `after=0` puts it before scene 1 has begun. Leave `after` out for a page that lives only in the book.
A section is 500 to 1,300 words, one idea, one sitting. `###` for headings inside. A film scene gets at most two pages after it.
A chapter opens with a page that says what the wall is, and closes with a page `:::recap`, a symbols table and where it goes next.

Maths: `$...$` in a line, `$$...$$` on its own lines (KaTeX). Write a money sign as `\$`.
Write `[[c2-slope|the slope page]]` to link to another section by its id.

    :::fig the-id | One or two sentences under the picture. What to look at, what to try.
    
    :::say
    The formula, read out loud in plain words.
    :::
    
    :::symbols
    $\alpha$ || say "alpha". The size of the step. || Often 0.001
    :::
    
    :::work
    One example with small numbers, every step.
    :::
    
    :::try
    A question. It must be answerable from this page.
    ???
    The full answer, with the reason.
    :::
    
    :::paper
    How the same thing looks in a real paper: its real notation, which paper, how to read it.
    :::

Also `:::story` (history), `:::watch` (a common mistake), `:::deep Title` (a proof or extra, folded shut), `:::recap`. A word after the kind replaces the
label. Blocks do not nest and `:::fig` is one line.

Code: ` ```py run Title ` runs in the page. It is MicroPython: only plain Python, `math` and `random`. No numpy, no imports else.
Under 35 lines, prints something worth reading, finishes in 2 seconds. Every such block is tested. ` ```py Title ` without `run` is
for listings that need numpy or PyTorch: right, short, explained line by line.

## Pictures

`figs/N.js`: `export default { 'the-id': (el, kit) => {...}, ... }`. Everything needed is in `src/book/kit.js`; use its colours and
helpers and nothing else (three.js may be imported for an idea that is 3D). Rules:

- At least one picture on every page, and it must teach: something the reader moves, or a drawing that makes the sentence next to it
  obvious. No decoration. Worked out live from the real formula, never typed in, unless it is a published measurement.
- Labels in the picture, in plain words, 12 units or larger, never overlapping, never outside the box. Teal is the thing to look at or "right",
  red is wrong or too much, blue is the second thing, grey is the rest.
- On a phone (`kit.small(el)` is true) lay the picture out again about 360 units wide, so no word is drawn smaller than 10 px. It works at 340 px wide, with a finger, without colour alone telling anything apart, and it says something useful before it is touched.
- Return a function that stops any timer or animation.

## The bar

A beginner reads the chapter cold and scores it out of 10 on: did I understand every sentence, could I do the maths by hand, do I
know what every symbol means, was I bored, can I explain it to a friend. Below 9 on any of them, the page is rewritten.
A second reader checks every number, derivation and fact.
