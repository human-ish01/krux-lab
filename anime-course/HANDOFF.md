# Where the series stands, 27 December 2026

**Now made on the owner's PC**, in `Desktop\krux-anime\anime-course` (a git worktree of the branch `anime-course`). The voices are recorded in `Desktop\krux-lab\anime-course`.

## State now: 26 episodes finished, waiting for the owner

- **Episodes 1 to 26 (Seasons 1 to 3) have all their voices**, are built into the series player `watch/index.html`, and were played by the simulated hand on a wide screen and a phone. The player passes 20 of 20 checks on both sizes. 988 lines, pictures cost $119.59 in total.
- **STOP here until the owner says go on.** Their order of 26 December: no new episodes and no new pictures, only voices into the 26 that exist. That is done. It wins over the older "create all the remaining episodes without stopping" below. Episode 27 (Season 4) stays parked.
- **Nobody has judged the acting by ear.** Worth a listen first: y03d, y03f, y01b, y05a, y05b (9); z01b, z01d, z04a, z06a to z06c (10); a02e, a05a, a06e, a06f (11); b01c, b06b (12); c03c (13); d07d, d07w (14); e01b (15); g06c to g07f (17); h05b, h08b, h06f (18); a07c, a09b (19); a08c to a08f, a09b (20); b04d, b07a to b07d, b08b to b09b (21); c06c, c08c, c08d, c09c (22); d09b (23); e08a (24); f08a, f09e (25); g09d (26); w01e, w05b (7); x07b (8).
- Seven lines of Episodes 1 and 2 (p05a p06c p06d p07a, q01d q07a q08a) have later retakes in the recording folder. The film keeps the versions the owner may already have heard; both are clear. Beware: `play_all.py --voices` on those two episodes copies the retakes in.
- **Tests draw with the graphics card now** (`GL=card`, the default on Windows). `--jobs 4` takes about five minutes an episode; if parts "DID NOT FINISH", run those with `--jobs 2`. `GL=soft` uses the processor: very slow, only while the card records voices.

## Extra skills on this PC (owner's wish, 27 December 2026)

Set up for `krux-lab` and `krux-anime` only, in `.claude/skills/` (never commit it, the repository is public). Full copies are in `C:/Users/user/.claude/skill-library`. **They change nothing in the finished episodes, and the rules on this page win over any recipe in them.**

- **`nano-code2video`** and **`nano-coding`** (NVlabs/nanolize): short, cheap code for films. The most useful for our player; read its `references/threejs.md`.
- **`mengto-library`** (MengTo/Skills): 310 design recipes behind one search page. Grep `INDEX.md`, open one recipe.
- **`code-to-video-cpp`** (petergpt/cpp-3d-styles): 630 looks. Good for ideas: `python scripts/styles.py find "night rain"`. Its C++ cannot be rendered here, there is no compiler on this PC.
- **Blender plugin**, 28 skills (EL4CTEO/blender-skills), tried with Blender 5.2.2. Set `BLENDER_EXE=C:/Program Files/Blender Foundation/Blender 5.2/blender.exe`. Gaussian splats need 5.3.
- **The `nanolize` plugin is switched off:** its job runner does not support Windows and its helper crashes now and then.

## Newest facts (they win over everything below)

- **Pictures: only the LOCAL Coframe**, connector `coframe-local` (`node C:/Users/user/Desktop/Projects/coframestudio-main/connector/scripts/local.mjs`). It was added to Claude Code on 26 December; its tools load in a new chat. Never change anything in `coframe-preprod` again. Same project `prj_xveso1vzph2ik8nf`: 296 items, all 13 locked people are there. First call `list_projects`; if the project is missing, stop and tell the owner. Finished pictures lie in `connector/data/library/<project>/`. Never edit, move or delete anything in `data/`.
- **Test an episode with one command:** `python studio/tests/play_all.py s01e08 --voices --jobs 2`. It takes over the voices and lines, builds, plays all parts at once, wide and phone, and makes contact sheets in `OUT`. While voices are recorded use `--jobs 1` or `2`: the listening check of the recording needs the processor too.
- **Cutebot stays OFF. Never start it** (owner, 26 December 23:18: "let cutebot stop always"). App and voice server are closed; its Windows task 'Cutebot voice' and its startup entry 'Mira.Window' are disabled, nothing was deleted. Only the owner's word brings it back: `Enable-ScheduledTask -TaskName 'Cutebot voice'; Start-ScheduledTask -TaskName 'Cutebot voice'`, enable Cutebot under Startup apps in Task Manager, open `Projects\cutebot\desktop\release\win-unpacked\Cutebot.exe`.
- **The driver's voice is now a woman of about fifty** (`cast/driver`, audition driver50-3). The first one, a woman of thirty, is kept in the recording folder.
- **The series player is `watch/index.html`** (not in git, make it with `python studio/studio.py series`; add `all` to build every episode first). Home page with seasons and episodes, and over the film: back, pause, next scene, next episode, episode list, sound, full screen. It remembers where the viewer was. Look: Krux style guide (dark stage, amber, Geist, Geist Mono, Instrument Serif). Page `studio/player/series.html`, seasons and covers `studio/series.json`, test `studio/tests/series.js`. The film runs in a frame and talks by messages (`tell` in `sharp.js`). Every pause in the engine must go through `wait`, never `setTimeout`, or the pause button will not hold it. **Give the owner this one file from now on, and run `series` again after every build.**
- **`python studio/tests/season.py s02e10 ... --also s01e02 ...`** plays each episode as soon as its voices are FINAL.  Leave `--also` out while voices are being recorded: the play tests take the whole processor and made the recording about half as fast.
- **Pictures need no yes any more** (owner, 26 December: "never ask for this"). Only the local Coframe, and the cost still goes into `studio/budget.json`. Any other paid service still needs a yes.
- **Nothing needs sharpening any more.** The local Coframe keeps every picture at 2048 x 1152 in `connector/data/library/Episode_1_.../all/scenes/<handle>_frame_vN.png`. Shrink it to 1920 x 1080 into `episodes/<id>/pictures/<name>.jpg`. The soft pictures of Episodes 14 to 17 were replaced this way, keeping the 11 hand repairs of Episode 17, and those episodes were built again. They were played again with voices.
- **A place card pulls its picture into every scene.** `@ridge` puts a road and hills behind everybody. For the yard use `@e18_yp`, for the snow plain of Episode 19 use `@e19_snow` (both locked). A `change` that replaces only the background works very well.
- **The Coframe project is full (300 cards).** New scenes reuse old, unlocked scene cards. Copy the old text to `studio/pictures/reused_cards.txt` first. Which card holds which picture is in each episode's `cards.json`. Traps: a name of any old card ("Line", "Her") may not appear in a description; `extras` of an old card stays and paints a crowd, so choose a card without it; always read the answer of `save_items`, a refused save paints the old card again.
- **Painting without the connector's tools in the chat:** talk JSON-RPC to `node connector/scripts/local.mjs` (initialize, then tools/call). price_pictures gives a confirm_token, make_pictures takes it.
- **Sharpening** needs Python 3.12: `Desktop\krux-anime\.venv\Scripts\python.exe studio/pictures/sharpen_all.py`. On the processor beside a recording it is far too slow. Wait until the graphics card is free (`GPU=0`).

If a new chat has to take over again, `NEXT-CHAT-PROMPT.md` is the text to paste. Keep this page up to date after every finished step.

Read this after `AGENTS.md` and `CLAUDE.md`. It is written by the Claude that made Episodes 1 to 17 in the cloud, for the Claude that carries on, on the owner's own computer. Where this page and an older page differ, this page is right.

## The owner's standing order

**Paused since 26 December, see "State now" at the top.**

- **Create all the remaining episodes, one after the other, without stopping and without questions.** The owner judges finished episodes: "good" or "not good".
- **Voices matter most.** Expressive, full of suspense. Then sound effects, sometimes music. It must be addictive to watch.
- Pictures are approved without asking for each price. Still ask Coframe for the price, write it into `studio/budget.json`, and tell the total with each episode.
- Music and sounds are made from maths in `studio/sound.py` and are free. Any paid music service needs a yes first.
- Every picture is made in Coframe, always from the same locked people and places.
- Cutebot stays off, also after recording, until the owner asks for it (this replaces the older rule to start it again).
- Never open a `.env` file. Never copy a real person's face or voice. This repository is public: no keys, no private details.

## Every episode

| Episode | Story, pictures, sound, hands-on scenes | Voices | Sharp pictures |
|---|---|---|---|
| 1 Hello, World (`s01e01-sharp`) | done | done | done |
| 2 to 6 (`s01e02` to `s01e06`) | done, sent to the owner, no verdict yet | done | done |
| 7 The Turning Light | done, played wide and phone with voices | done (weak: w01e and w05b are quiet, not whispered) | done |
| 8 The Machine With One Rule | done, played wide and phone with voices | done | done |
| 9 to 18 (`s02e09` to `s02e18`), all of Season 2 | done, played wide and phone with voices (check the last lines of `git log`) | done | done |
| 19 The Spark (`s03e19`) | done, played wide and phone with voices | done | done |
| 20 The Height You Cannot See (`s03e20`) | done, played wide and phone with voices | done | done |
| 21 The Slow River (`s03e21`) | done, played wide and phone with voices | done | done |
| 22 The Heat (`s03e22`) | done, played wide and phone with voices | done | done |
| 23 The Hidden Twin (`s03e23`) | done, played wide and phone with voices | done | done |
| 24 The Hand That Makes Light (`s03e24`) | done, played wide and phone with voices | done | done |
| 25 Through the Air (`s03e25`) | done, played wide and phone with voices | done | done |
| 26 The Switch With No Hands (`s03e26`) | done, played wide and phone with voices | done | done |
| 27 The Dice (`s04e27`) | **PARKED by the owner on 26 December 2026** ("stop and let they voice set in all episodes"): only the lines and three untested hands-on scenes (`play5.js`) exist, no pictures, not in the queue | no | no |
| 28 to 72 | one row each in `story/seasons.md` | | |

"Done" means it was built and played by a simulated hand on a wide screen and a phone, and the saved pictures were looked at. Nobody has judged the acting by ear since Episode 2.

## Older to-do list (all voices are done; kept only for the details)

1. **Voices of 7 to 17**, see "Voices" below. Each time one episode's voices are ready: build it, play it wide and as a phone, tell the owner where to watch it.
2. **Sharpen the soft pictures.** `python studio/pictures/sharpen_all.py`, then build those episodes. The graphics card should make this far faster than the processor (`GPU=0`); that is not tested on this PC.
3. **Episode 18**, see below.
4. **Season 3** (Episodes 19 to 26, electricity): the plan is `story/season-3-plan.md`, not judged by the owner yet. **19 The Spark** and **20 The Height You Cannot See** are painted, scored and cut (`studio/edit/s03e19.py`, `s03e20.py`, `cards.json` beside each episode); 19 is played silent and looked at, 20 is being played. Their voices are jobs 19 and 20 of the recording queue; the lineman's voice is auditioned after Episode 12. When NOTES.md has FINAL: copy voices and lines.json, build, play, look. Then add Season 3 to `studio/series.json`. Don't show an episode to the owner before its voices are in. Hands-on scenes: `cling`, `shove`, `lure` (play3.js), `basins`, `stick`, `hops` (play4.js). **21 The Slow River** is painted, scored and cut too (`march`, `fold`, `call`). **22 The Heat** is painted, scored and cut (`glow`, `crowd`, `think`); its building (`h04_zz` v5) and warm hall (`h09_zz` v4) are locked and used as `previous`. `python studio/pictures/copy_in.py <ep>` brings the newest pictures into the repository. **23 The Hidden Twin** is painted, scored and cut (`needle`, `coil`, `spin`); its corridor of doors is locked (`y25_zz` v5) and used as `previous`. A card always keeps a place, and the place `zq_door` brings its round door along: use `zq_million` with `previous` instead. **24 The Hand That Makes Light** is painted, scored and cut (`wake`, `turn`, `load`); its great wheel (`k20_zz` v6) and the wheel girl (`h01_zz` v6, voice `wheelgirl`) are locked and used as `previous`, because the Coframe project is full and she can have no sheet. For pictures in the wheel hall use the place `stage` and write "No audience, no stage, no spotlight". **25 Through the Air** is painted, scored and cut (`ripple`, `faster`, `dial`). **26 The Switch With No Hands** is painted, scored and cut (`valve`, `relay`, `shut`); it ends Season 3: the machine has rebuilt the boy's own house behind a steel door, with four hot plates. **The owner's order now: no new episodes. First the voices go into every episode that exists (13 to 26), each one is played and looked at.** `python studio/voice/voices_in.py <ids>` puts finished voices in and builds. The goal, confirmed by the owner on 26 December 2026: "yes entirely 26 episode end 2 end". All 26 with voices, played, looked at, fixed, in the series player (add Season 3 to `studio/series.json`), then Cutebot back on, a final report, and stop. Season 4 has a plan (`story/season-4-plan.md`) and waits for the owner's word. When no old cards are free, reuse the cards of an episode whose pictures are already in the repository (21 uses the cards of 19), but not the ones with `extras`, such as o04. The Coframe project is full (300 cards): give old unlocked scene cards without `extras` new texts, and keep the old texts in `studio/pictures/reused_cards.txt`.

## Voices

They can only be made on the owner's PC. The recipe is `studio/voice/RESUME.md`; how to write a line is `howto/voices.md`.

- A recording job may already be running on the PC, started by the cloud Claude on 26 December. **Read `studio/voice/STATUS.md` and `NOTES.md` in `Desktop\krux-lab\anime-course` first** (STATUS.md rewrites itself every minute; if its time is old, the recording has stopped), and look for running recordings before starting one. Never run two at once: they share one graphics card and one server (port 7861).
- That job records Episodes 7, 8, then 9 to 17, into `Desktop\krux-lab\anime-course\episodes\<id>\voice`. If you work in another copy of the repository, copy the `voice` folders over.
- `chain.sh` only knows Season 1. For Season 2: `python record.py s02e11`, one after the other, with `BREEZE_SERVER=http://127.0.0.1:7861` and `BREEZE_CFG=2.5`.
- The driver (a woman of about fifty) has a new voice, made on the PC on 26 December. It is not in this repository yet.
- **The recordings and the changed acting directions exist only in `Desktop\krux-lab\anime-course` on the PC. Git ignores that folder on the branch it is on, so nothing protects it. Never delete it, never run `git clean` there.** The `lines.json` files of Episodes 9 to 17 there have better directions than the ones here; the spoken words are the same. Take them over together with the voices.
- At 12:20 India time on 26 December: Episode 7 all 35 lines recorded, 10 being redone (the two screams w06b and w06f are the weakest). Episode 8: 34 of 39. Episodes 9 to 17 are queued. Cutebot is off while this runs and is started again at the end.
- After each episode: `python acting.py <id>`, then record flat lines once more with a more physical direction.
- Not everything about a voice can be measured. Let the owner hear one episode early.

## Coframe

Work in the owner's local Coframe. First check that the deployed project really arrived: **`prj_xveso1vzph2ik8nf`, "Episode 1: Hello, World (sharp cinematic)", 300 items**. These must be there and locked: `@look`, and the people `@boy @sister @mother @father @machine @villain @host @citymother @cityson @oldman @guru @stonegirl`. Open the sheet of `@boy` and compare it with `characters/boy/sheet.jpg`. If one is missing, say so and import the sheets from `characters/` and `places/`. Newer ones are there too: `characters/stonegirl`, `places/million` (`@zq_million`), `places/wall` (`@zq_wall`), and `frames/reference/` with the driver and the iron gate, closed and open. The places of Episodes 3 to 16 whose handle starts with `zq_` and the other locked frames exist only in Coframe; if they did not arrive, use a finished picture from `episodes/<id>/pictures` as the reference. Never paint without the locked sheets.

What was learned the expensive way:

- The deployed project is full (300 items), so old scene cards were rewritten and painted again as the next version. If the local one has no limit, make new cards with clear names.
- The words "her" and "line" and any card's own name are refused in a card's text.
- `previous` and `extras` stay on a card once they are set.
- **Sounds inside hands-on scenes** (`'s:tick'` in the scene's code) are packed by the build since 26 December; before that, most taps and hums were silent in every episode. The file must lie in the episode's `sound` folder. The build also refuses a page if two player files use the same name.
- **The driver has no sheet.** Use the locked frame `g06_eyes` as `previous`, and describe the woman in words, as in the Episode 18 cards.
- A locked frame as `previous` keeps a person or place the same: truck `g07_stranger`, bridge `h03_zz`, gorge `k01_zz`, white town `k24_zz`, camp fire `p07_zz`, the iron gate closed `r10_zz` and open `p25_zz`.
- Never use the place `@zq_door` for the iron gate: a round yellow lamp appears behind people.
- Night turns orange unless the light says "No lamp, no flame, no orange light."
- A picture that is right except for one thing: ask for a `change` of that version. It works very well.
- A close-up of only hands often gets a stranger's face. Make it as a `change` of a wider picture (Episode 18: `spark`).
- Look at every picture yourself: teeth, hands, rings or lamps behind heads, extra people.
- A picture cost about $0.06 to $0.10.

## How an episode is made

1. `episodes/<id>/lines.json`: 35 to 40 lines, at most 14 words, simple English, no names. `direction` is the acting.
2. Picture cards, about 35. One per moment, a big empty dark space in each for the bubble.
3. Paint, look, repair, sharpen to 1920 x 1080, into `episodes/<id>/pictures/<name>.jpg`.
4. Sounds: a new function in `studio/sound.py`, then `python studio/sound.py <id>`. Copy from `s02e17`.
5. Two or three hands-on scenes in `studio/player/play3.js`. **A name must be new across play.js, play2.js and play3.js.** Add a handler with the same name in `studio/tests/hands.js`.
6. The edit: copy `studio/edit/s02e17.py`. `shots` are cameras, `motion` is what lives, `AT` says where the bubble and the mouth are, `parts` is the film. All positions are in a 1024 x 576 copy of the picture, and must be inside what the zoom shows.
7. `python studio/edit/<id>.py`, then `python studio/studio.py build <id>`. For one part only: `python studio/edit/<id>.py p02`, then build `zz-p02`. Delete `episodes/zz-*` afterwards.
8. Play it: `node studio/tests/hands.js <id> 1000 563 wide 640`, and `412 892 phone 640`. On Windows set `CHROME`, `PLAYWRIGHT` and `OUT`. `studio/tests/sheet.py` puts the saved pictures on one sheet. Look at all of them.
9. `python studio/story.py <number>` writes the script page. Commit on `anime-course` and push.
10. The finished film is one file: `episodes/<id>/build/index.html`.

Every episode has the same bones: a shock in the first ten seconds, a problem that gets worse, the viewer's own hands find the idea, only then its name or formula, a high price is paid, one minute with the sister and the machine, and a last picture that makes you need the next episode.

## Episode 18, "The Rocket": ready to be made

Lines: `episodes/s02e18/lines.json`. Cards: `episodes/s02e18/cards.json`, in the order of the film, nothing painted yet. `_saved_in_deployed_coframe` only says which of them were already typed into the deployed Coframe; drop that field when you save them. Paint `yard` first, two tries, and lock the better one, because the other yard pictures use it as `previous`.

- **What it teaches:** a differential equation, felt before it is named. Everything changes every second, so nobody can plan the whole flight. You only need the rule for the next small step, from where you are now, again and again.
- **1. The voice at the gate.** Night. The teacher's voice outside: "Let me in, and I'll give you every answer." The boy steps back: "He never gave me an answer in his life." It is the machine. Its bubble is blue until that moment, then red.
- **2. The yard.** A second wall, twice as high. One old rocket, one seat, and a letter from the hooded man: "I built it for one person. I was never brave enough."
- **3. Hands-on `tosses`.** Sit on a wagon and throw five equal stones. Wagon and boy weigh as much as one stone. Each throw adds 1/6, 1/5, 1/4, 1/3, 1/2 of the throwing speed. The same stone pushes more, because you are lighter.
- **4. The problem, then hands-on `steps`.** The stone girl can't plan it. He remembers the fog of Episode 10: "Where am I now? And I took one step." The viewer chooses the size of the step. One big step hits the wall. Smaller and smaller steps bend over it. It must be a true Euler calculation of a rocket that loses weight.
- **5. The sister.** "What is behind the last wall?" "Me." "I am very hungry." This opens Season 3: the machine eats electricity.
- **6. Goodbye.** The gate moves. The whole village holds the wheel, because the teacher showed them where to stand. The driver gives bread. The stone girl: "I don't mean the stone."
- **7. Hands-on `soar`.** Hold to burn, move to lean, a small arrow shows only the next step. "You are going to fall." "Maybe. But not in this second."
- **8. The turn.** Outside, the teacher hears it: "Then you have lost." The hooded man: "No, teacher. I have waited thirty years for him." Then black, snow, a hum. One blue spark between his finger and the ground. "Careful. You are standing on me." Lights to the horizon. Title.
- Sounds to make: `ignite`, `burn` (loop), `wind`, `fall`, `spark`, `everyone` (a million small hums that start one after the other), and flight music on the four notes, the first time they are whole again since Episode 17.

## Small open things

- Episode 17, `gates`: when the wheel is turned too far, a stone is thrown in and the wheel stops. This case is written but was never tested.
- Episode 8 was built again after a hands-on scene got a new name. It was not played again.
- The owner has not seen the plan of Season 2 and has not judged Episodes 2 to 6.
- GPT 6.3's branch `gpt/episode-1-code-animation` is not merged and waits for the owner's opinion.
- Breeze voices are for non-commercial use only.

**Quiet lines (the owner heard one as missing, Episode 18 h06f):** six lines that were almost only breath now use clearer takes: r01c (3), v01c (6), y06g (9), z02a (10), d07w (14, spare take), h06f (18). Then eight more: r02d (3), t01d, t07a (4), u01e (5), w05c (7), y06c (9), z01c (10), e07c (15). The player may lift a quiet line further (`level` in `sharp.js`, 1.5 / peak). Measure new voices for this: under about 20% voiced means a viewer hears nothing under the music.
