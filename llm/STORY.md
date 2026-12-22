# LLM from scratch: story bible

A film you can touch, about how language models work. It opens on a ChatGPT screen,
falls down to one small machine from 1958, and builds back up one layer at a time.
Between the ideas it cuts to the real world, like a documentary.
Nine chapters, following *The Welch Labs Illustrated Guide to AI*. The order of
ideas is the book's. The words, drawings and 3D sets are ours.

**Reader:** has never been near any of this. Uses ChatGPT, has no idea what happens
after pressing send. Likes films.

**The question under everything:** what is intelligence? The film asks the reader
at the start, reminds them while they train a machine that is right without
understanding, and asks again at the end. It never answers for them.

## How every idea is told

1. **The wall.** Something fails, in front of the reader, with their hands on it.
2. **Your guess.** They commit to an answer before anything is explained.
3. **What would you try?** Two or three ways out. The reader tries the bad ones
   too and finds out why they are bad.
4. **Do it.** They turn, press, walk or stack. No idea is only told.
5. **Name it last.** The proper word comes after the thing it names.
6. **Now, in the middle.** As soon as the reader has felt an idea with their hands,
   cut to where it is happening today. Not after the chapter, not after the scene:
   between two steps. Then cut back. Each cut must be the same idea at full size,
   or it does not belong. (A board that only hears "wrong" → an AI that hacked a
   company to pass a test.)

## How scenes join

- A scene opens on the last frame of the one before it. The title card is laid
  over that frame.
- A scene ends on a question the next scene answers.
- The last frame of a chapter is its first frame again. It looks different
  because the reader is different.
- What the reader built stays. The board becomes three boards, then a layer, then
  a tower.

## Real photographs

- Anything from the real world is shown with a real photograph, full screen, slowly
  moving. No cards to turn over, no stock drawings, no AI pictures (except one that
  is about AI pictures, and says so).
- One thought per photograph: a line, a number, or a quote. Never a paragraph.
- History is black and white and marked "Then". Today is in colour, marked "Now".
- Only free licences. Every photo carries its credit on screen. Who took it, when,
  the licence and the page are in `src/photos.json`; the files are in `public/photos`.
- Crop and tone only. Never change a person's face, or put anyone somewhere they
  were not. The caption must be true of the photo that is up.

## The ChatGPT screen

The film opens and closes on our own drawing of ChatGPT's screen, so the reader
starts from something they know. It is always labelled as a drawing. It takes no
typing and asks for nothing. The pieces it is cut into are real: the question and
the answer split the way GPT-4o's tokenizer (o200k_base) splits them. The answer is
an example we wrote.

## Voice

Talk like you would to a friend across a kitchen table who has never been into
this. Contractions. Short sentences, under 25 words. "You", "we", "look at that".
A small joke is fine. If a word needs explaining, use a different word, and give the
proper name last. The banned words in [`film/STORY.md`](../film/STORY.md) apply.

## Honesty

- Every number on a board, panel or landscape is computed live. None is typed in.
- Facts about the world live in `src/facts.js` with a source and the date they were
  checked. If a figure is reported and not confirmed, the screen says so.
- History comes from the book unless another source is linked.
- Simplified models say so in the code: the Mark I here has one answer lamp, not
  eight, and shows only some of its wires.
- Quotes are word for word from the linked page, short, with who, when and where.
  Alarm gets an answer from somebody who disagrees.
- The course is written with Claude, which Anthropic makes. Say so where Anthropic
  or its rivals are discussed.
- Short quotes from the book only, always credited. No pages, figures or long passages copied.

## Chapter 1 · The Perceptron (made)

| Scene | The wall it hits | What the reader does | Where it cuts to today |
|---|---|---|---|
| 1 The next word | Where do the words come from? | Presses send, watches it answer piece by piece, falls to one of 110,592 dots | The data centre. 1.2 billion people. "We don't know how they work, right?" |
| 2 The machine | No program. So how? | Flips switches, turns a knob, sees the needle add | One Nvidia chip: 208 billion switches, same sum |
| 3 Teach it | Nobody can search 61¹⁶ settings | Trains T and J, tests, decides if it "knows" a T | The AI that hacked a company to pass its test. "Like growing a plant" |
| 4 The promise | Turning knobs by hand is slow | Shows cards to the Mark I until its motors stop | AI that writes its maker's code. The 1958 promises, one by one |
| 5 The wall | Two switches beat it | Watches a line fail at XOR | Sutskever: they still learn worse than people |
| 6 Three boards | One line is not enough | Teaches three boards, then can't say who is to blame | Who decides? The washing machine. The researcher who quit |
| 7 One weekend | "Wrong" is not enough. How wrong? | Finds the bottom of a valley in fog, then for free | The proof that is right and teaches nobody anything |
| 8 The brick wall | The ground is flat. Down is nowhere | Swaps a snap switch for a dimmer and watches cliffs melt | Hinton, then and now |
| 9 Stack it | Two layers learn. Why stop? | Stacks 96 layers and arrives back at the ChatGPT screen | A city's worth of power. The strange Saturday. Five bets |

## The rest of the film (planned, not made)

Each chapter gets its own close reading of the book and its own fact check when it
is made. The links to today below are starting points.

**2 · Downhill.** *Wall:* with a billion knobs there are valleys everywhere, and
Hinton expected learning to get stuck in the first one. *Do:* roll balls on ground
with many valleys; then add a third knob and watch a trap open into a way out.
*Name:* gradient descent, loss. *Today:* what a training run costs and what the
falling curve looks like. *Last frame:* the ball needs a slope for every knob, and
there are a billion.

**3 · Blame.** *Wall:* the answer is wrong and a million knobs are suspects. *Do:*
pass a mistake backwards by hand through two layers, one multiply at a time.
*Name:* the chain rule, backpropagation. *History:* Werbos, whom Minsky sent away;
1986. *Today:* the same backward pass runs on every training chip sold. *Last
frame:* it learns to put cities on a map. Then the map gets a strange border.

**4 · Folds.** *Wall:* 100,000 neurons in one wide layer fail at the border of
Baarle-Hertog, where 130 neurons in five layers get it right. *Do:* fold paper;
count the pieces a cut makes. *Name:* depth, ReLU. *Today:* why models are tall.
*Last frame:* a deep network, and nothing to feed it.

**5 · AlexNet.** *Wall:* the idea is old and still nobody uses it. *Do:* slide a
small window over a photo and find edges, then eyes. *Name:* convolution,
embedding. *Today:* the people from that team and where they went. *Last frame:*
photos that mean the same thing sit side by side. Can words?

**6 · Bigger.** *Wall:* should you spend ten times more? *Do:* plot small models,
draw the line, predict the big one. *Name:* scaling laws. *Today:* the giant data
centres, and whether the line is bending. *Last frame:* it works, and nobody can
say what it learned.

**7 · Looking inside.** *Wall:* you own every number and can read none of them.
*Do:* turn one neuron up and watch the text change. *Name:* features,
superposition. *Today:* the labs trying to read their own models. *Last frame:* a
word whose meaning depends on the word before it.

**8 · Attention.** *Wall:* "bank" means nothing alone. *Do:* wire each word to the
words it needs; then run out of memory. *Name:* queries, keys, values, the KV
cache. *Today:* DeepSeek's 57 times smaller cache, and the memory chip shortage.
*Last frame:* it writes. Can it draw?

**9 · Pictures from noise.** *Wall:* how do you predict a picture that has no next
word? *Do:* shake an image into static, then learn to walk it back. *Name:*
diffusion. *Today:* image and video models. *Last frame:* the chat window from
chapter 1, and the reader knows every part of it.
