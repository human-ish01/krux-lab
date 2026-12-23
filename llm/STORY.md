# LLM from scratch: story bible

A film you can touch, about how language models work. It opens on a ChatGPT screen,
falls down to one small machine from 1958, and builds back up one layer at a time.
Now and then it cuts to the real world, like a documentary.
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
6. **Now, in the middle, rarely.** Once a scene at most, cut to today, right after the
   reader has felt the idea with their hands. Only the few moments everybody is
   talking about, the ones that make a person say "wait, what?". It must be the same
   idea at full size, or it does not belong. When in doubt, leave it out. (The last
   scene is the exception: it is about today.)

## How much is on a screen

- As little as possible. One thought, one or two short lines, about 20 words at the
  very most. If a screen works without a sentence, delete the sentence.
- No links, no web addresses, no sources, no footnotes. Sources live in
  `src/facts.js`.
- The book is credited once, in the closed "Credits" line of the menu. Nowhere else.
- Never say what a later chapter will cover while a chapter is running. Only its last
  scene opens the next wall, and even that never explains it (see "How a chapter ends").
- Things that are the same look the same. All 110,592 dots are one size. To show one
  of them, move the camera closer. Never blow one up.

## How scenes join

- A scene opens on the last frame of the one before it. The title card is laid
  over that frame.
- A scene ends on a question the next scene answers.
- Near its end a chapter comes back to its first frame. It looks different because the
  reader is different.
- What the reader built stays. The board becomes three boards, then a layer, then
  a tower.

## How a chapter ends

Like an episode, not like a lesson. About two minutes, in this order:

1. **Eyes shut.** The reader presses "Close your eyes". The lids get heavy, open once
   more, and close.
2. **Back.** Everything they did, newest first, faster and faster, down to the very first
   thing they touched. No words.
3. **Forward.** The same story once more in about twenty seconds. One live shot and two to
   five words for each idea.
4. **Eyes open**, on the frame they closed them on. "But I left something out."
5. **The next wall.** The lights go out. The reader runs into it with their own hands:
   where the machine falls short, who got stuck there, what people tried. They try
   those things too, and they fail.
6. **The impossible thing happens**, for real, and the film cuts to black before saying
   why. Three or four short lines, then the number of the next chapter.

Never explain the ending. The next chapter opens on that question.

What rushes past is drawn live from the real sets, never a video. The set in step 5 is
computed, never animated by hand: if it can't really happen, it isn't in the ending. No
flashing: the flashback stays dark and moves without hard cuts, and a reader who asked
their system for less motion gets the forward part only.

## Real photographs

- Anything from the real world is shown with a real photograph, full screen, slowly
  moving. No cards to turn over, no stock drawings, no AI pictures (except one that
  is about AI pictures, and says so).
- A full-screen photograph and one line, a number or a quote. Nothing else on it.
- History is black and white. Today is in colour.
- Only free licences. Who took it, when, the licence and the page are in
  `src/photos.json`; the files are in `public/photos`. The licences ask for credit, so
  the names are in the "Credits" line of the menu, as plain text.
- Crop and tone only. Never change a person's face, or put anyone somewhere they
  were not. The line on a photo must be true of the photo that is up.

## Posts from X

- Real posts only, word for word, drawn as X draws them: the person's own picture,
  name, handle, blue tick, time and counts. They are in `src/tweets.json`, copied from
  X's public embed; the pictures are in `public/tweets`.
- A post X shows cut short is shown cut short, with the dots.
- Never write a post, a like count or a reply ourselves. If we can't get the real one,
  we don't show one.

## The ChatGPT screen

The film opens and closes on our own drawing of ChatGPT's screen, so the reader
starts from something they know. It carries no label (asked for on 23 December 2026);
the credits say it is a drawing. So it takes no typing and asks for nothing. The
pieces it is cut into are real: the question and the answer split the way GPT-4o's
tokenizer (o200k_base) splits them. The answer is an example we wrote.

## Voice

Talk like you would to a friend across a kitchen table who has never been into
this. Contractions. Short sentences, under 18 words. "You", "we", "look at that".
A small joke is fine. If a word needs explaining, use a different word, and give the
proper name last. The banned words in [`film/STORY.md`](../film/STORY.md) apply.

## Honesty

- Every number on a board, panel or landscape is computed live. None is typed in.
- Facts about the world live in `src/facts.js` with a source and the date they were
  checked. If a figure is only reported and not confirmed, don't use it.
- History comes from the book unless `facts.js` names another source.
- Simplified models say so in the code: the Mark I here has one answer lamp, not
  eight, and shows only some of its wires.
- Quotes are word for word, short, with who said it.
- The course is written with Claude, which Anthropic makes. The credits say so.
- No pages, figures or long passages copied from the book.

## Chapter 1 · The Perceptron (made)

| Scene | The wall it hits | What the reader does | What they write | Where it cuts to today |
|---|---|---|---|---|
| 1 The next word | Where do the words come from? | Presses send, watches it answer piece by piece, clicks one of 110,592 dots and falls into it | | The data centre. "We don't know how they work, right?" |
| 2 Up or down | It only sees up and down. So does your computer | Flips switches, opens a laptop, makes a 5 out of eight switches | One switch | A chip, up close |
| 3 The machine | No program. So how? | Turns a knob, sees the needle add, sets "add" by hand on sixteen switches | Switch × knob, a T as a list, the loop | One Nvidia chip: 208 billion switches |
| 4 Teach it | Nobody can search 61¹⁶ settings | Tells it right or wrong, sees which knobs stay turned | The nudge, which way, the answer | The AI that hacked a company instead of doing its test |
| 5 Does it know? | It passes. Does it know? | Tests it, draws new letters, decides if it "knows" a T | The whole lesson, then the whole program, free to change | None |
| 6 The promise | Turning knobs by hand is slow. 5,500 years slow | Shows cards to the Mark I until its motors stop, then gives their own code one second | | The 1958 promises, one by one |
| 7 The wall | Two switches beat it | Watches a line fail at XOR | A thousand rounds, still 3 out of 4 | None. The history is enough |
| 8 Three boards | One line is not enough | Teaches three boards, finds them inside every plus, then can't say who is to blame | A and B, then C | The washing machine has more rules |
| 9 One weekend | "Wrong" is not enough. How wrong? | Finds the bottom of a valley in fog, then for free | Turn by the size of the mistake | AI cracks a maths problem about water |
| 10 The brick wall | The ground is flat. Down is nowhere | Swaps a snap switch for a dimmer and watches cliffs melt | | Hinton: 27 years for one small change |
| 11 Stack it | Two layers learn. Why stop? | Stacks 96 layers and arrives back at the ChatGPT screen | | What "please" costs. A city's worth of power. A builder quits. Five bets. "The hottest new programming language is English" |
| 12 The trap | More knobs, more traps. None of this should work | Closes their eyes for the flashback, drops balls on a slice of a 529-knob land, tries three ways out, then lets every knob go downhill at once | | GPT-3: how many traps is that? Then black |

## Chapter 2 · Gradient Descent (made)

One question from the first screen to the last act: what opened the ground? The reader
votes on it at the start and again at the end, and the answer is the same picture seen
from the side they could not see.

| Scene | The wall it hits | What the reader does | What they write | Where it cuts to today |
|---|---|---|---|---|
| 1 Downhill | The ball was stuck. Then it wasn't | Watches it again, votes on why, finishes "The capital of France is" | | A chatbot that sounds sure is only the tallest tower |
| 2 How wrong? | Right or wrong is not enough. Half sure is not the same as sure | Fires a weatherman, pulls Paris down until the red tube screams | The scream, −log | Loss doesn't see everything, says a man who builds these |
| 3 One knob | Best red, best blue, still not the best | Turns two real knobs of a real AI. Each one spoils the other | | The same fight inside Llama |
| 4 Try everything | Eighty knobs already need as many tries as there are atoms | Watches the dots go from 10 to 100 to 1,000 | Ten to the eighty | Llama has 1.2 billion knobs, and it is a small one |
| 5 Lost in the forest | No map, fog, one lantern | Feels the ground with a foot, then walks home. Tiny steps never get there, huge ones fly past | How steep, then the walk | |
| 6 Who thought of this? | 1847. Five dots in the sky, six unknown numbers, and only a pen | Tries to fit a comet's path by hand, then lets it walk there | | Cauchy's real page. A gun lab in 1944. "Gradient descent can write code better than you. I'm sorry." |
| 7 All at once | One knob at a time was the mistake | Teaches six knobs, then 5,771, to say Paris. 39% to 99% in fifteen steps | The whole of training, in thirteen lines | |
| 8 The shadow | You can't look at 5,771 directions | Guesses what makes a shadow, turns the can, then shines a light on Tiny | | ChatGPT has one of these. Nobody has ever seen it |
| 9 The wormhole | Tiny is thrown far away, into a dip | Lets it go. The ground opens under it, and the slider plays it back and forth | | |
| 10 Sideways | So what opened it? | Is a train, a walker and a bird with the same rock. Then rides the red line while blue moves, and turns the lights on | | |
| 11 Every door | Can it ever be truly stuck? | Flips a coin for each door, then frees a hundred balls from chapter 1's trap | One in a million | Hinton just tried it. About 50 knobs |
| 12 It talks | It goes where it's downhill. It never asks what's down there | Wipes Tiny, trains it live until it talks, then feeds it one lie | | 250 documents. A pause at OpenAI. Six weeks at Anthropic |
| 13 The walk and the village | Everybody says training and inference. What are they? | Teaches Tiny (5,763 knobs move), then asks it something (none do) | | 15 billion years of nudges. Half of OpenAI's computers |
| 14 Switch it off | What if nobody had ever found the walk? | Cuts the power to a city, then races Tiny against a Tiny that guesses | | Three people who doubt it, in their own posts |
| 15 Too fast | One step, one knob at a time: ten months | Closes their eyes, nudges every knob, looks for a way out, then runs it backwards | | None. Minsky, and black |

Rules this chapter added:

- **Tiny is real.** When the film needs an AI to poke at, it pokes at Tiny, never at a
  drawing of one. What only a big model can show comes from the book's printed numbers,
  and says "Llama".
- **Red and blue are the two knobs**, everywhere: the dials, the edges of the land, the
  arrows in the forest. Teal is down, or right. Red on a tower means it learned a lie.
- **Everyday thing first.** A weatherman before a loss. A shower before two knobs. A foot in
  the dark before a slope. A can's shadow before a slice of a landscape. A train before a
  saddle.
- **A landscape is a shadow.** Never let the reader believe the picture is the whole thing.
  That mistake is the chapter's twist.
- **Places look real.** The forest, the sky, the city and the desk are lit and built like a
  film set, and fill the whole window. What happens in them is still computed: the hill is
  the formula, the comet's path is fitted by gradient descent, the race is run.
- **History is a person who is stuck.** Show what they were trying to do and why it was
  annoying, let the reader try it, and only then show the name and the page.

## Chapter 3 · Backpropagation (made)

A detective story. An AI says one wrong word at one in the morning, and somebody in there did
it. The reader votes on who at the start, and again when they can see it.

| Scene | The wall it hits | What the reader does | What they write | Where it cuts to today, or back |
|---|---|---|---|---|
| 1 Who did it? | "Madrid." It's wrong and it can't say why | Presses send, gives it a thumbs down, falls through the glass into 5,771 knobs | | ChatGPT, on your own bedside table |
| 2 The usual suspects | One suspect a minute is 770,000 years for a big AI | Questions two knobs in a lamp-lit room | | 1961: who gets the credit? |
| 3 The bicycle | Your foot never touches the road | Pushes a pedal, changes a gear, walks back from the road | Gear × wheel | An AI is a very long bicycle |
| 4 Where am I? | Six knobs, three cities, and it thinks Paris is Madrid | Gives each city its blame, asks a knob two questions, lets the borders move | Guess minus truth, then the slope | It isn't how your phone finds you. It is how it finds your next word |
| 5 Prove it | "I told you" is not proof | Turns the knob by a hair, shortens a sentence three times, tears a formula in half, multiplies two strings | The same slope twice, by nudging and by multiplying | 770,000 years, or one line |
| 6 Pass it back | Nobody tells the ones in the middle | Hands the blame back wall by wall, then fixes all 5,771 | A knob's share, then chapter 1's wall, 4 of 4 | Widrow, stuck for years |
| 7 Two lives | Fine, but when does this ever happen to me? | Goes round the four cards once, then 44 times, lets three of them fall, and presses send | | Training for months, then your chat. 15 trillion pieces of text |
| 8 The student | The answer was there in the 1970s | Votes on why nobody used it | | Werbos, Freud, Harvard, Minsky, Finland |
| 9 Winter | The money stops | Turns the lights off, then finds the four lamps that stayed on, and opens a file on each person | | 1974 and 1987 |
| 10 Four pages | Found again, from zero. A friend proves it can't work | Tries it anyway, and the snow melts | | 1986, a van, cheques, a Nobel Prize |
| 11 Take it out | What if we remove it completely? | Loses six apps, then waits: a day, a year, a desert, the end of the Sun | | Two months, with it |
| 12 Start again? | Its own hero says throw it away | Votes on their own brain | | Hinton, Sakana AI, Karpathy's shoe |
| 13 One line | A border that runs through houses | Closes their eyes, trains one straight line, then one row in the middle | | Baarle, and black |

Rules this chapter added:

- **One question carries it.** "Who did it?" is on the first screen and the answer is a picture:
  the brighter the knob, the more it did it. When a scene doesn't move the case, cut it.
- **Start with something they did today.** A phone, a thumbs down, a bicycle, a map.
- **People are files.** A photo, a job, two lines about how they behave and a red stamp. What
  they do says more than what they believed.
- **Funny, never at someone's cost.** The joke is on the reader, the knob or the plant. Illness
  and death are told straight.
- **Show the price of not having it.** "Without it" is a wait the reader sits through, not a claim.
- **Red is blame, everywhere**: a knob, a wire, a meter, a number.
- **Maths is shorthand.** Say the sentence first, in words, about something the reader has just
  moved. Then make it shorter, one swap at a time, until it is the formula. No symbol arrives
  before the thing it stands for. Longer derivations go in the blackboard notes, one tap away.
- **Every formula goes back to the two lives.** Training is when the knobs turn. Using it is when
  they don't. After any maths, show which of the two it belongs to.
- **Rooms are lit once, for real.** The light is worked out in Blender, one picture per lamp, and
  the page only turns lamps up and down. See `tools/stage/README.md`.

## Chapter 4 · Deep Learning (made)

A magic show. The trick is on the first screen: one straight cut, and it has to be a star. The
answer to the chapter is the answer to the trick: the cut stays straight, the paper gets folded.

| Scene | The wall it hits | What the reader does | What they write | Where it cuts to today, or back |
|---|---|---|---|---|
| 1 One cut | One straight cut can't make a star | Cuts, fails, folds four times, cuts once | | Houdini, and a 17-year-old who proved it works for any shape |
| 2 A hundred yes-men | A hundred rows, still one flat sheet | Tips the town through the table, piles up rows, squashes two formulas into one | Two rows are one row | People who all agree with the last one |
| 3 The table | So what goes between the rows? | Pushes the sheet onto the table, then puts the fold on a red thread with three knobs | `max(0, h)` as one "if" | 1969, forty years of nobody caring, then six times faster |
| 4 Side by side | One fold isn't a town | Adds up three sheets, trains 8, 16 and 64 folds, goes wider | | 1989: "one row is enough". It didn't say how many |
| 5 Fold the fold | Side by side only adds | Folds six times, pokes one hole, opens it | | 2ⁿ |
| 6 Forty-two | Nobody believes doubling | Folds from the table to the town, to space, past the Moon | A loop that counts to 42 | A student and 1.2 km of toilet paper |
| 7 Four small rows | 128 folds in one row get stuck at 93% | Folds the folded map four times, cuts the town out in one go, watches it learn | | A telescope, and your brain |
| 8 Dead paper | Sometimes the whole sheet lies flat | Throws the dice until a start is alive | | 454 of our 1,000 starts |
| 9 The lift | What does that do in one second of chat? | Rides 4 floors, then 126, then down with the blame | | GPT-3, Llama, training and chatting |
| 10 How tall? | 56 floors do worse than 20 | Bets, then fixes it with one plus sign | | Kyiv 1971, 152 floors, a robot with 256, Kimi and Musk |
| 11 Take it out | What if we remove it completely? | Takes the folds out and touches no knob | | 36%, and "The capital of France is." |
| 12 You fold it | A trained network with one word missing | | A real deep network, 14 of 40, then 36 of 40 | |
| 13 You cheated | Two numbers are easy. A photo is 150,528 | Closes their eyes, then votes on what everybody was waiting for | | The winner of 2011 still made one straight cut |

Rules this chapter added:

- **One object does all the work.** A sheet of paper is the row, the sum, the depth, the failure
  and the ending. New ideas are new things to do to the same sheet.
- **The picture is the network.** Nothing on the paper is drawn by hand. The creases are where
  real neurons switch on, the height is what they say, and the table is zero.
- **Flat has to look flat.** A sheet with few folds is drawn in exact flat pieces, and the part
  that went under the table is seen through it. Only the big networks have their heights eased.
- **Grow a number until it hurts.** Doubling is folded from a hand to a church to the Moon, with
  each step to scale, before anybody writes 2ⁿ next to a neuron.
- **Say what theory says and what we got.** Depth can double the pieces every time. Our four rows
  reached 10,440. The blackboard says both.

## Chapter 5 · AlexNet (made)

A cat on a wall of lamps, and one small slide that walks over it. The chapter opens on a job a child
does in a seventh of a second and nobody can write down. It ends on three people sold in a hotel room.

| Scene | The wall it hits | What the reader does | What they write | Where it cuts to today, or back |
|---|---|---|---|---|
| 1 Quick. What is it? | You know it's a cat. You can't say how | Votes for a rule, watches four cats and a fox break it, walks up to a single dot | | One summer at MIT, 1966. It took 46 |
| 2 Catch the cats | Every rule lets a dog in, or loses a cat | Tries rules on nine photos | | 28 wrong out of 100, and a year later 26 |
| 3 The keyhole | Feeding in all the dots means learning every corner again | Drags one hole over a dark wall, then a slide that beeps, then nudges the cat | | People with metal detectors |
| 4 Say it shorter | What does the slide do, exactly? | Tries three bits of photo, shortens the sum to four signs, then makes it walk | A score, then a loop that slides | The first machine of this film |
| 5 Sixty-four | Who draws the slides? | Lets 64 of them learn, tries one on the cat, turns the edge of a glass slide until a cell fires | | 1958, a cat, two men, a Nobel Prize |
| 6 Walk in | It works. What does it look at? | Walks through all five rows, cuts once, covers a face with a card | | Two famous posts about it |
| 7 Ready since 1989 | The idea was 23 years old | Draws a number and has it read | | Envelopes |
| 8 Key one: pictures | Somebody has to label millions of photos | Labels ten, and finds out how many years are left | | 49,000 people in 167 countries |
| 9 Key two: toys | A computer of 1998 would need 190 years | Plugs two gaming cards in, sleeps for six days | | What Nvidia was worth then, and now |
| 10 You against AlexNet | Is it any good? | Plays against its real answers, turns the board | | The man who did the test by hand |
| 11 Room 731 | Everybody wants the three of them | Bids to 44 million | | Where they are now |
| 12 Who hangs with who | Dots can't tell an elephant from a wall | Lets the photos fly to their friends | The distance between two photos | Face unlock |
| 13 Take it out | What if nothing slides? | Takes the sliding out | | Cancer checks, cars |
| 14 You build an eye | One word is missing | | A whole small eye | |
| 15 Bigger? | It was the machine of 1989, only bigger | Closes their eyes, makes it bigger, bets 100 million | | A number somebody wrote down too early |

Rules this chapter added:

- **The network answers for itself.** Every pane, every beep, every name and every distance comes from
  AlexNet's own knobs. Where the film says it is sure, or wrong, that is what it said.
  If our copy disagrees with the book (its face window has another number), the film follows our copy.
- **Keep the misses.** It calls a black cat a small dog, and only 46 of the 96 photos find a friend of
  their own kind. Both stay in. A machine that is never wrong is a commercial.
- **Show the thing before its picture of the thing.** The photo stays in view, or one step away,
  whenever something is said about it.
- **Let the reader be the slow machine.** Rules, labels, the test: they do it by hand first, so
  that the number that follows means something.
- **People are not villains or saints.** Everybody in it gets one true, small, human detail.

## Code, in the same breath

The reader builds the machine in Python while they build it by hand. They know a
variable, an `if` and a `for`, and nothing more. There is no separate practice part.

- **Hands first, then code.** Right after an idea has been done on the board, the next
  screen says "write it". Same scene, same board, same voice, same limits on words.
- **Follow it down.** Now and then the camera goes under the code: a variable is a row
  of switches with a name, a plus is sixteen ups and downs, an `if` looks at one switch.
- **One gap at a time.** The program is already on the screen with a hole in it. The
  first one is a single number. Typing works, and so does tapping the pieces under it.
- **Nobody gets stuck.** Two hints: look (where to look) and try (what to do). Solution
  is always there: the finished line, one sentence on why, and "Use this". After two
  misses it glows. Skip is there too. Tasks on the board have "show me" where the film
  can do them.
- **Wrong code runs too.** The board acts out what the reader really wrote, and one
  sentence says what happened ("20? You added up the knobs. The switches never got a
  say."). Every likely mistake has its own sentence.
- **Real Python only.** Nothing pretends to run. Numbers in the messages come from the
  reader's own run.

## The rest of the film (planned, not made)

Each chapter gets its own close reading of the book and its own fact check when it
is made. The links to today below are starting points.

**6 · Bigger.** *Opens on:* a number written down before the machine was finished. *Wall:* should you spend ten times more? *Do:* plot small models,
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
