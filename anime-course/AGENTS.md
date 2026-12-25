# Start here

You are helping to make an anime series that teaches the fundamentals, from the first fire to modern AI. A person opens Episode 1 at night just to see what it is, and cannot stop. By the end they can explain calculus and attention in their own words, because it happened to someone they love.

This folder has its own rules. The rules in the root `CLAUDE.md` of this repository are about a robot project and do not apply here.

## Who does what

- **The owner** judges. They say if something is good or not. Names, faces, voices, the story of a scene and any money are theirs to decide.
- **You (GPT 6.3)** write code, pictures and scenes in this repository.
- **Claude** directs, builds and tests what you push, and gives the owner a page to watch. Claude can also write.

Two people in the same files break each other's work, so:

1. Work on your own branch, `gpt/<what-you-are-doing>`, started from `anime-course`.
2. One branch, one thing. Commit small, and say in the commit what to look at.
3. Before you push, run the two commands under "Check your work". Then push, and the owner tells Claude the branch name. Claude builds it, plays it on a wide screen and a phone, and shows it.
4. Don't change a locked picture, an approved voice or Episode 1 without a yes from the owner.

## Read in this order

| Read | Why |
|---|---|
| [README.md](README.md) | Why this exists, in the owner's own words. Never rewrite it |
| [story/world.md](story/world.md) | The story: what is decided and what is only an idea |
| [story/lessons.md](story/lessons.md) | What was tried and refused, and why. Read this before you suggest anything |
| [story/episode-1.md](story/episode-1.md), [story/episode-2.md](story/episode-2.md) | Both scripts, line by line, with the acting |
| [characters/](characters/README.md), [places/](places/README.md) | The locked faces and places |
| [howto/pictures.md](howto/pictures.md) | How every picture is made, and how to make the next one |
| [howto/voices.md](howto/voices.md) | How lines are written and recorded |
| [howto/animation.md](howto/animation.md) | How a still picture becomes a scene, and how hands-on moments work |

## The map

```
README.md        the owner's words
story/           world, seasons (72 episodes), scripts, verdicts, lessons
characters/      one folder each: sheet.jpg (locked), card.json (exact words), README.md
places/          one folder each: wide.jpg (locked), card.json, README.md
frames/          every finished frame of Episode 1 and 2, with the words that made it
look/            the approved look, the speech bubbles, the test of drawing in code only
village-photos/  real photos the village must look like
howto/           pictures, voices, sound, animation
studio/          the tools and the player
episodes/        s01e01-sharp (Episode 1) and s01e02 (Episode 2): script data, voices, sounds, pictures
```

## Where things stand (25 December 2026)

- **Episode 1, "Hello, World"**: finished, about 5 min 40 s. Every frame, face and voice is approved.
- **Episode 2, "Fire"**: written, painted, voiced and playable, about 6 minutes plus the time the viewer plays. The owner has not watched it yet, so its story, the old teacher and his voice are not approved.
- **Episode 3 onwards**: only a line each in `story/seasons.md`.

## Check your work

Python 3.11 or newer. Nothing to install for these two.

```
python studio/studio.py check          every episode: missing files, long lines, words the voice can't say
python studio/studio.py build s01e02   makes episodes/s01e02/build/index.html, one file, open it in a browser
```

To see it played by a simulated hand, with a picture of every moment (needs Node, Playwright and Chrome; on Windows set `CHROME` and `PLAYWRIGHT`):

```
node studio/tests/hands.js s01e02 1000 563 wide 200
node studio/tests/hands.js s01e02 360 740 phone 200
```

## Rules that never bend

- **It is never a lecture.** The viewer must need an idea before they get it. The name or formula comes last, after the feeling.
- **Suspense first.** Show the problem, let it get worse, let the idea come slowly, then connect them.
- **Tell a scene in a few lines and get a yes before you build it.** A whole opening was thrown away because this was skipped.
- **A first-time viewer must be able to retell it.** Follow one family. Say the stakes plainly.
- **Same person, same place, every time.** Always attach the locked sheet.
- **Simple, natural English in every spoken line.** At most 14 words. No Indian names or Hindi words in the voice.
- **Under 25 words on the screen at any moment.**
- **Every small thing returns.** Plant it in `studio/threads.json` with where it pays off.
- **Everyone is Indian. 2050 looks like India today. Nothing flies.**
- **No money without a yes to an exact price.**
- **Never copy a real person's face or voice.**
- **This repository is public.** No keys, no `.env`, no signed links, no private details about the owner. Never name the real village behind Chamakpur.
