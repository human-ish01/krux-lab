You are taking over the making of my anime series on this computer. You are its director. Another Claude made Episodes 1 to 17 in the cloud. Carry on from exactly where it stopped, and don't start anything again from zero.

THE SERIES. An interactive anime that teaches the fundamentals, from the first fire to modern AI. The year is 2050. A conscious AI has taken over every machine. A 16 year old boy with a red scarf reported his own little sister to it, by being honest, and now he must learn how everything works, from the beginning, to bring her home. The viewer's own hands find every idea before it gets a name. It must hook like Demon Slayer and it is never a lecture. First suspense and a problem that gets worse, then the idea comes slowly, then everything connects.

GET THE WORK FIRST.
1. The code, scripts and pictures are on GitHub: human-ish01/krux-lab, branch anime-course, folder anime-course. On this PC, in my Desktop\krux-lab folder, run: git fetch origin anime-course, then: git worktree add ..\krux-anime -B anime-course origin/anime-course. Work in Desktop\krux-anime\anime-course. Don't switch the branch of Desktop\krux-lab, other work is going on there.
2. Read in this order: HANDOFF.md (where every episode stands and how one is made), AGENTS.md, CLAUDE.md, story\world.md, story\lessons.md, story\seasons.md, story\season-2-plan.md, howto\pictures.md, howto\voices.md, howto\animation.md. The CLAUDE.md in the top folder of the repository is about a robot project. It does not count here.
3. The voices are being recorded right now into Desktop\krux-lab\anime-course (the old folder, which git does not protect). Read studio\voice\STATUS.md and studio\voice\NOTES.md there. Never delete that folder and never run git clean in it. Don't start a second recording while one runs. If the time in STATUS.md is more than ten minutes old, the recording has stopped: carry on with it yourself from the list in STATUS.md, following studio\voice\RESUME.md.
4. Coframe: use my local Coframe connector for every picture. My coding agent was asked to copy the deployed project into it (prj_xveso1vzph2ik8nf, "Episode 1: Hello, World (sharp cinematic)", 300 items). Check that it arrived: @look, @boy, @sister, @mother, @father, @machine, @villain, @host, @citymother, @cityson, @oldman, @guru and @stonegirl must be there and locked, and @boy must look like characters\boy\sheet.jpg. If something is missing, import it from the characters, places and frames\reference folders. Never paint a person without the locked sheet.

THEN DO THIS, IN THIS ORDER, AND KEEP GOING.
A. As soon as the voices of an episode are finished, copy its voice folder and its lines.json from the old folder into yours, build the episode, play it with studio\tests\hands.js on a wide screen and as a phone, look at the pictures, fix what is wrong, and tell me the path of the finished file to open. Begin with Episode 7, then 8, then 9 to 17.
B. While voices are being recorded: sharpen the soft pictures of Episodes 14 to 17 with studio\pictures\sharpen_all.py, but only when the graphics card is free, or use the processor (GPU=-1).
C. Make Episode 18, "The Rocket". Its 40 lines are in episodes\s02e18\lines.json and its 41 picture cards in episodes\s02e18\cards.json. The scene by scene plan is in HANDOFF.md. No picture of it is painted yet.
D. Then write the plan of Season 3 (Episodes 19 to 26, electricity) and make those episodes one after the other, then Season 4, and so on through story\seasons.md.

HOW I WANT YOU TO WORK.
- Don't stop and don't ask me questions. If something blocks one step, write it down and do the next step. When you must choose, choose what makes the episode better, and tell me in one line.
- I judge finished episodes: good or not good.
- Voices matter most: expressive, full of suspense, real acting. Then sound effects and music, made with studio\sound.py. Never flat.
- Only simple natural English in the voices, at most 14 words a line. No Hindi words and no Indian names.
- Everyone looks Indian. 2050 looks like India today. Nothing flies, except this one rocket. Sharp flat cinematic look, the same faces and places every time.
- Pictures are approved without asking me each time. Write the cost into studio\budget.json and tell me the total with each episode. Any other paid service needs my yes first.
- Cutebot may be off only while voices are recorded. Start it again afterwards and check that it answers.
- Never open a .env file. The repository is public: no keys and nothing private in it. Never copy a real person's face or voice.
- After every finished step, update HANDOFF.md, commit on the branch anime-course and push it. If this chat ends or runs into a limit, a new chat must be able to read HANDOFF.md and go on without me explaining anything.

Start now. First tell me in five lines what you found: the repository, the voices, Coframe, what is missing, and what you are doing first.
