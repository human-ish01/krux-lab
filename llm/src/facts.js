// Real-world facts, quotes and news shown in the film, and where each one comes from.
// Checked 2026-12-22 and 2026-12-23. The film itself shows no links, so this file is
// the place to check a fact. When one goes stale, update it here and in the chapter's script.
// "The book" is The Welch Labs Illustrated Guide to AI.
// Quotes are word for word, and short.
//
// Scene 1  "We don't know how they work, right?"
//            Dario Amodei, 60 Minutes, https://www.cbsnews.com/news/anthropic-ceo-dario-amodei-on-promises-and-perils-of-ai-60-minutes-transcript/
//          Cajal's drawing: https://www.nobelprize.org/prizes/medicine/1906/cajal/article/
// Scene 2  The Navy's demo, July 1958, and The New Yorker's line: https://news.cornell.edu/node/313946
//          The Altair 8800, 1975, and its sixteen switches: count them in the photo, A15 to A0. How they were used:
//            https://twobithistory.org/2018/07/22/dawn-of-the-microcomputer.html
//          "Billions of switches": the chip in the photo is Nvidia's GP100, 15.3 billion transistors,
//            https://developer.nvidia.com/blog/parallelforall/inside-pascal/
// Scene 3  "add ecx, edx" is 01 D1: gcc -O1 on this very loop, written in C, for an ordinary PC chip (x86). Run here.
//          Python itself is a program that runs orders like this one. The blackboard page says so
//          ENIAC, 1946: the US Army's own photo, see photos.json
//          208 billion transistors: https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/
// Scene 4  Turing, Computing Machinery and Intelligence, 1950: https://web.mit.edu/practicum/www/turingab.htm
//          OpenAI's test and Hugging Face, July 2026: https://openai.com/index/hugging-face-incident-and-the-road-ahead/
//            and https://huggingface.co/blog/agent-intrusion-technical-timeline
// Scene 6  The 1958 promises: The Welch Labs Illustrated Guide to AI, figure 1.7
//          Robots: https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026
//          Waymo: https://waymo.com/blog/2026/02/waymo-raises-usd16-billion-investment-round
//          5,500 years: GPT-3's 175 billion weights at one a second is 5,545 years. Worked out in chapter1.js
// Scene 7  One in five cats and dogs wrong: the same book, figure 1.16. Minsky and Papert: pages 25 to 26
// Scene 8  Brad Smith, BBC, quoted by IT Pro, 12 Oct 2026:
//            https://www.itpro.com/uk/business/policy-and-legislation/right-now-your-washing-machine-is-subject-to-more-safety-rules-than-ai-microsofts-brad-smith-wants-more-ai-kill-switches
//          Last digit = exactly one is up, carry = both are up: this is the half adder in any book on chips.
//          Real chips build it from other small gates too, and chain many of them for bigger numbers
// Scene 9  Widrow and Hoff: the same book, chapter 1
//          The proof about how water moves (Navier-Stokes). A computer checked it, and mathematicians think it is right:
//            https://www.npr.org/2026/09/22/nx-s1-5968588/openai-navier-stokes-problem-mathematicians-learn-little
// Scene 10 1959 to 1986: the same book, chapters 1 to 3
// Scene 11 One AI site against San Diego: Epoch AI's estimate of the power its chips can use, against the city's average,
//            https://epoch.ai/graphs/largest-ai-data-centers-by-power-capacity
//          The posts: tweets.json, copied from X's public embed on 2026-12-23. The key is the post's id.
//          Karpathy: https://x.com/karpathy/status/1991910395720925418
//          The five teams: https://fortune.com/2026/12/16/openai-struggles-to-close-funding-round-investors-anthropic-ipo/
//            https://techcrunch.com/2026/07/27/ilya-sutskevers-safe-superintelligence-partners-with-nvidia-to-scale-its-ai-research/
//            https://bfl.ai/blog/our-300m-series-b
// Scene 12 Both Hinton quotes, "circa 1982", the year and more lost on Boltzmann machines, and the shock when the old
//            idea worked: the same book, pages 66 and 82, from the interview book Talking Nets, pages 376 and 377
//          "Shaking": a Boltzmann machine jumps at random to get out of dips. Ackley, Hinton and Sejnowski, 1985, section 2.2,
//            https://papers.cnl.salk.edu/PDFs/A%20learning%20algorithm%20for%20Boltzmann%20machines%201985-4616.pdf
//          "Nearly every AI learned this way": the same book, chapter 2, first page
//          The land, the balls and the opening ground are computed in net.js and sets/peaks.js. Nothing is drawn by hand.
//            In the book the same thing happens to a real language model, figure 2.21
//
// Chapter 2. Checked 2026-12-23.
// Llama    Llama 3.2 1B. Its bets after "The capital of France is", its 128,256 words, and the two knobs that
//            disturb each other (1.59, then 1.11): the book, chapter 2. We did not run Llama ourselves.
//          "It can answer 45 times a second": the speed printed in the book's own notebook, page 89.
//            1.2 billion knobs at 45 a second is 309 days. Worked out in chapter2.js
//          80 knobs, ten positions each, is 10 to the 80. The usual rough count of atoms we can see is about the same
// Tiny     A real language model with 5,771 knobs and 103 words, trained by tools/train-tiny.mjs on the 49 sentences in
//            tiny.js. Every percentage, landscape, walk and lie about Tiny is computed in the page
// Scene 1  Hinton did not expect it to work, and scene 11, "about 50 knobs", and his shock when it did: the book, pages 66
//            and 82, from Talking Nets. Told in our words, so it is not shown as a quote
// Scene 2  "Loss misses a lot about what makes models capable." Jared Kaplan, 4 Dec 2026,
//            https://anthropic.com/research/measuring-capabilities-pacing-frontier
// Scene 6  Cauchy, "Méthode générale pour la résolution des systèmes d'équations simultanées", Comptes Rendus, vol. 25,
//            18 Oct 1847, pages 536 to 538. The two pages shown are scans of the real ones, see photos.json. The marked
//            line on page 537 is the step: move each number by minus a small amount times its slope.
//            Why he wanted it (the path of a body in the sky, six unknowns), "it will suffice to let indefinitely
//            decrease the function u, until it vanishes", and that no second part is known: Lemaréchal, 2012,
//            https://ems.press/content/book-chapter-files/27368?nt=1
//          Our comet is made up. Its five dots and the walk onto them are computed in sets/orbit.js
//          1944: Haskell Curry, "The method of steepest descent for non-linear minimization problems", written at the
//            Frankford Arsenal's fire control design division. The usual method "failed to converge", and "Levenberg found
//            it set forth in a paper by Cauchy dated 1847".
//            https://bengravell.github.io/knowledge-base/papers/1944_curry_the_method_of_steepest/
//          1959: Bernard Widrow and his first graduate student, Ted Hoff: https://stanfordmag.org/contents/trailblazer-of-computers-that-learn
//            They call it "the method of steepest descent" too. We found no source for who first said "gradient descent",
//            so the film doesn't claim one. https://kube-dojo.github.io/ai-history/ch-15-the-gradient-descent-concept/
//          Karpathy's two posts, 4 Aug 2017 and 25 Feb 2026: tweets.json. The second says what the first one meant, so they
//            stay together. His article: "Software 2.0", 11 Nov 2017, https://karpathy.medium.com/software-2-0-a64152b37c35
// Scene 13 Llama 3.1 405B: 405 billion knobs, a plan of 1,200,000 steps: https://arxiv.org/abs/2407.21783
//            Multiplied, at one a second, that is 15.4 billion years. The universe is about 13.8 billion years old
//          OpenAI in 2025, "divided roughly evenly between R&D and inference": https://epoch.ai/latest/introducing-the-ai-chip-users-explorer
//            Most of the R&D half is experiments. The final training runs were about a tenth of it in 2024:
//            https://epoch.ai/gradient-updates/r-and-d-vs-training-compute
//          5,763 of Tiny's 5,771 knobs have a slope when it is taught, and none move when it is asked. Counted in acts.js
// Scene 14 The race: the same start and 1,200 looks at the sentences each. Run in race.js, slope 0.71, guessing 3.29
//          Shaking a finished AI: "ES matches or exceeds GRPO in single-task accuracy", with changes about 87 to 107 times
//            larger, 2026, https://arxiv.org/abs/2604.01499
//          Chollet, Domingos and LeCun: their own posts, in tweets.json. LeCun's is a reply to Gary Marcus, and he is
//            defending gradients there, as one part of learning
// Scene 12 250 documents: Anthropic, the UK AI Security Institute and the Alan Turing Institute, 9 Oct 2025. The switch
//            made the AI write nonsense when it saw a secret phrase. Tested up to 13 billion knobs.
//            https://www.anthropic.com/research/small-samples-poison
//          "In September we paused training and evaluation of our most capable models to undertake safety and security
//            work": OpenAI, 30 Nov 2026, https://openai.com/index/people-must-remain-in-control-of-the-future/
//          "We therefore delayed the pretraining of our next model by at least six weeks, from November to January":
//            Dario Amodei, 30 Nov 2026, https://darioamodei.com/post/we-must-pace-the-frontier-part-2
// Scene 15 Werbos and Minsky, early 1970s, and Minsky's words: the book, chapters 2 and 3, from Olazaran, 1996
//
// Chapter 3
// Everything Tiny does (Madrid 79%, 6.19 to 6.00, 206 knobs, 784 knobs, eighteen turns) is worked out live in blame.js.
// Scene 2  Minsky, "Steps Toward Artificial Intelligence", 1961: "how can we assign credit for the success among the
//            multitude of decisions?" https://www.mit.edu/~dxh/marvin/web.media.mit.edu/~minsky/papers/steps.html
//          One a minute: 5,771 minutes is 4 days, 405 billion minutes is 770,000 years
// Scene 3  48 teeth in front, 24, 16 or 12 at the back, a wheel that rolls about 2 metres. Multiplied in sets/bike.js
// Scene 4  Three cities and six knobs, then four cities and twelve: the book, chapter 3. The knobs here are our own, trained live
// Scene 5  Every number on the wall is worked out live in proof.js. The slope at the start is -2.1486, by nudging and by multiplying
//          The split into two halves, guess minus truth, and input times blame: the book, chapter 3, in our own words and numbers
// Scene 6  "We would have given our eye teeth to come up with something like backprop": Widrow, the book, page 36
// Scene 7  Llama 3.1 405B was trained on 15.6 trillion tokens: https://arxiv.org/abs/2407.21783. The film says "15 trillion pieces of text"
//          The 44 laps, 9% to 95%, are run live in proof.js: one place, one knob, a step of 0.1
//          A thumbs down doesn't turn a knob while you wait. OpenAI may train later models on chats, unless you say no:
//            https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance
// Scene 8  Werbos: "First, it was Freud, then it was an algorithm and then it was mathematics", and Minsky's answer as he
//            remembers it: https://mindmatters.ai/wp-content/uploads/sites/2/2022/04/Mind-Matters-Podcast-Transcript-Episode-184-Paul-Werbos-Bingecast.pdf
//            We have only his side of that talk, so the film says "as told by Paul Werbos"
//          "Too trivial and simple to be worthy of a Harvard Ph.D. thesis", and scene 10, Rumelhart's "I had no idea that Paul
//            Werbos had done work on it" and Hinton arguing it wouldn't work: https://yuxi.ml/essays/backstory-of-backpropagation
//            (from Talking Nets, chapters 12, 15 and 16)
//          Freud's idea as Werbos used it: https://nss.org/?p=29288
//          Seppo Linnainmaa, Finland, 1970: Schmidhuber's post, in tweets.json. Who gets the credit is still argued about
// Scene 9  The Lighthill report of 1973, the 3 million dollars a year cancelled in 1974, the half-billion-dollar Lisp machine
//            business gone in 1987, and people avoiding the words "AI": https://en.wikipedia.org/wiki/AI_winter
//          Hinton asking for six more months: https://groups.inf.ed.ac.uk/aics_history/AICSCSHistory_Interview005_GeoffreyHinton_publish.pdf
//          Rumelhart, the dog with a bone, the sock, his illness: https://www.psychologicalscience.org/observer/david-rumelhart
//          LeCun, a student in Paris, and the cheques of scene 10 (10 to 20% of those in the US): https://yann.lecun.com/ex/bio.html
//          The four never shared a room. The room is ours, and the film says so
// Scene 10 Rumelhart, Hinton and Williams, "Learning representations by back-propagating errors", Nature, 9 Oct 1986, pages 533 to 536
//          The van, 1986, and the network that steered it, 1989: https://en.wikipedia.org/wiki/Navlab
//          Minsky, "It converges slowly, and it cannot learn anything difficult": the book, page 107
// Scene 11 Llama 3.1 405B: its makers describe 54 days of its training, https://arxiv.org/abs/2407.21783. The whole run was
//            longer, so the film says "two months" and the wait is, if anything, too short
//          Twenty billion years: 54 days times 405 billion, divided by 3, because one trip in and one walk back cost about
//            three trips in. The Sun swells up in about 5 billion years
// Scene 12 Hinton, 2017, "My view is throw it all away and start again": Axios. He is "deeply suspicious" of it
//          Sakana AI, PC-ALM, 14 Sep 2026: https://sakana.ai/pc-alm/. Karpathy's posts: tweets.json
// Scene 13 Baarle: OpenStreetMap. Streets, houses, fields and the border are real. Heights, roofs, trees and lamps are not.
//            31% of the picture is Belgium, so always saying "Netherlands" is right 69% of the time. Counted in border.js
//
// Chapter 4
// Every number about folds and the map of Baarle was measured with tools/folds (big networks, 40,000 steps) or src/border.js
// (small ones, live), on the whole map. It is the same real map as in chapter 3.
// Scene 1  Houdini's five-pointed star, one cut: Paper Magic, 1922, pages 176 to 177. Any shape with straight sides, one
//            complete straight cut: Erik Demaine, Martin Demaine and Anna Lubiw, JCDCG 1998, https://erikdemaine.org/foldcut/
//            Erik Demaine was born on 28 February 1981
//          The last row of a network that picks between things makes straight cuts: the book, chapter 4
// Scene 2  Row two after row one, 3(2x + 1) + 4 = 6x + 7. Worked out, and run in Python by the reader
// Scene 3  max(0, h). Kunihiko Fukushima, "Visual feature extraction by a multilayered network of analog threshold
//            elements", 1969: https://en.wikipedia.org/wiki/Kunihiko_Fukushima. "Almost nobody" until about 2010
//          Six times faster than tanh, on small colour photos: Krizhevsky, Sutskever and Hinton, 2012, figure 1
// Scene 4  Cybenko, "Approximation by superpositions of a sigmoidal function", 1989. His bend is smooth. The same is true for
//            max(0, h). The proof gives no number of folds and no way to find them
//          One row, best of the step sizes tried: 128 folds 93.8%, 1,000 folds 96.0%. The try with 100,000 folds in one row,
//            which still missed parts of the border, is in the book, chapter 4. We did not repeat it
// Scene 5  Six folds in half, one hole, 64 holes. Six folds side by side: seven strips
//          "Worth billions" is a joke about depth, not a price
// Scene 6  0.1 mm, doubled: 10 folds 10.2 cm, 17 folds 13.1 m, 19 folds 52.4 m, 23 folds 839 m, 30 folds 107 km, 37 folds
//            13,744 km, 42 folds 439,805 km. The Moon is 384,400 km away on average, the Earth 12,742 km wide
//          Burj Khalifa, 828 m, was still the tallest building in October 2026 (Gulf News, 6 Oct 2026)
//          Britney Gallivan, twelve folds, 27 January 2002: Guinness World Records
// Scene 7  Four rows of 32: 98.4%. Flat pieces after each row, counted on 9 million spots: 244, 1,077, 3,588, 10,440.
//            One row of 128: about 3,124. In theory depth can do far more (Montufar and others, https://arxiv.org/abs/1402.1869)
// Scene 8  1,000 random starts of three folds, 600 steps each: 454 ended with at least one dead fold, 228 were no better than
//            always saying "Netherlands" (69%). 20 of the 128 folds in the 98% map never fire anywhere in town
// Scene 9  GPT-3 has 96 layers: https://arxiv.org/abs/2005.14165. Llama 3.1 405B has 126: https://arxiv.org/abs/2407.21783
//          50,000 floors: an answer of about 400 tokens (some 300 words), 126 floors each
//          One floor of a real model does more than fold. This chapter only shows the folding
// Scene 10 Alexey Ivakhnenko and Valentin Lapa in Kyiv, a network with eight layers by 1971: Schmidhuber, tweets.json, and
//            https://en.wikipedia.org/wiki/Alexey_Ivakhnenko. It was trained one layer at a time
//          20 floors beat 56, even on pictures already seen, then 152 with x + fold(x): https://arxiv.org/abs/1512.03385
//          Four floors fall over, sixteen walk, 256 climb over the wall: Wang and others, https://arxiv.org/abs/2503.14858
//          Almost half the floors pulled out, hardly worse on question tests: https://arxiv.org/abs/2403.17887
//          March 2026, Kimi's change to "keep what you had", and what Elon Musk answered: tweets.json
// Scene 11 The 98% map with its folds taken out and no knob changed: 36.2%. The small AI of chapter 3 without its bend: a full
//            stop, 99.7% sure. Run in src/tiny.js
//          6.7 million folds: 126 layers of 53,248 in Llama 3.1 405B, for one word. Its folds have soft edges
// Scene 12 Two rows of eight folds, 105 knobs: 36 of 40 places right, 14 of 40 without the fold. Over the whole map 88.2%, the
//            same as one row of 64 trained live
// Scene 13 The biggest picture contest of 2011 was won with hand-made features and straight cuts (XRCE, linear SVMs, 25.8%
//            wrong): https://arxiv.org/abs/1409.0575
//
// Chapter 5
//
// Scene 1  A photo, and the brain has its answer in about 150 ms: Thorpe, Fize and Marlot, Nature 381, 1996
//          The Summer Vision Project, MIT, July 1966, Seymour Papert: https://dspace.mit.edu/handle/1721.1/6125
//          224 x 224 dots x 3 colours = 150,528. How many of them change when she moves is counted on the spot
// Scene 2  Best results: 28.2% wrong in 2010, 25.8% in 2011, 16.4% and 26.2% in 2012, 11.7%, 6.7%, 3.57%. The book, chapter 5,
//          and https://arxiv.org/abs/1409.0575. "Wrong" means: not in the first five guesses
//          4,096 switches that each see every dot: 4,096 x 150,528 = 616,562,688 knobs. 4,096 is the width of AlexNet's own last rows
// Scene 3  AlexNet's first row: slides of 11 x 11 dots, 4 dots per step, 55 x 55 = 3,025 stops. 11 x 11 x 3 + 1 = 364 knobs each
// Scene 5  The 64 slides that learn: tools/alexnet/windows.py, on this film's own photos, own.json has the steps and the score
//          Hubel and Wiesel: https://www.nobelprize.org/uploads/2018/06/hubel-lecture.pdf ("went off like a machine gun"), and
//          https://nautil.us/the-accident-that-led-to-machines-that-can-see-238330. About four hours of dots in that session:
//          https://www.the-scientist.com/a-serendipitous-shadow-brought-the-brain-s-visual-pathways-to-light-73037
//          The cell on the scope is drawn by a formula with one best angle. The film's other cells are AlexNet's
// Scene 6  The knobs: torchvision's AlexNet (alexnet-owt-7be5be79.pth), Krizhevsky's later one-card version (2014), trained again by the PyTorch team: 64, 192, 384, 256, 256
//          windows = 1,152, then 4,096 numbers. Rows two to five are stored in 8 bits here (tools/alexnet/pack.py)
//          The face window: the book shows one like it in its own copy of AlexNet. In this copy it is number 124 of the last row,
//          found by adding up its 169 lamps on this film's photos: pizza 0, castle 0, a dog 16, the cat 40, and Turing 370,
//          Fei-Fei Li 396, Jensen Huang 428. With a card over the face 396 falls to 64 (tools/alexnet/said.py). It is not a
//          perfect face finder: small faces in a crowd leave it dark. None of the thousand answers of the contest is "face"
// Scene 7  LeCun, 1989: 9,760 knobs, zip codes from real envelopes: https://papers.baulab.info/papers/LeCun-1989.pdf
//          Our small eye: tools/alexnet/digits.py, 484 of 500 digits it had never seen
// Scene 8  90 years, the student's tip, the poster in a corner in 2009: https://qz.com/1034972
//          49,000 people, 167 countries, 14,197,122 photos: https://en.wikipedia.org/wiki/ImageNet
//          The Turk, a chess robot with a person inside, 1770: https://en.wikipedia.org/wiki/Mechanical_Turk
// Scene 9  Six days on two GTX 580 cards, 90 rounds, 1.2 million photos, 500 dollars each, his parents' house:
//          https://en.wikipedia.org/wiki/AlexNet and https://computerhistory.org/blog/chm-releases-alexnet-source-code
//          190 years: 6 days x 3,162 billion sums a second (two cards) / 0.27 billion (a Pentium II of 1998). Our estimate
//          Hinton's sentence: the Computer History Museum page above
//          Nvidia: 7.66 billion dollars at the end of 2012, 3,394 billion on 21 December 2026, fourth in the world:
//          https://companiesmarketcap.com/nvidia/marketcap/
// Scene 10 "An unequivocal turning point", LeCun, Florence 2012: the Computer History Museum page
//          Karpathy, 1,500 photos, 5.1% wrong: http://karpathy.github.io/2014/09/02/what-i-learned-from-competing-against-a-convnet-on-imagenet/
//          What AlexNet says about the photos: tools/alexnet/see.py and said.py, kept in said.json. The dog: Airedale, 98.7%. The
//          curled-up cat: wombat, 56.8%. The black cat on the sofa: schipperke (a small black dog), 97.2%
// Scene 11 The auction: Cade Metz, Genius Makers, retold at https://notrobots.beehiiv.com/p/secret-hotel-room-ai-auction and
//          https://www.aicoin.com/en/article/379873
//          The bids between 20 and 44 million go up one million at a time here. The real ones are not public
//          Hinton left Google in May 2023, to speak freely about the risks: https://en.wikipedia.org/wiki/Geoffrey_Hinton
// Scene 12 tools/alexnet/near.py: distances on all 4,096 numbers. The places in the hall are only a drawing of them. 96 photos, 16
//          kinds of thing, 6 of each. The closest photo shows the same kind for 6 of 96 by the dots, and for 46 of 96 by the 4,096
//          numbers. Sports cars 6 of 6, pizza 5 of 6, cats 0 of 6
// Scene 13 Row one without sliding: 64 x 55 x 55 windows x 150,528 dots, + 193,600 = 29,142,414,400. With sliding: 23,296
//          AlexNet has 61 million knobs (this version: 61,100,840)
//          The Swedish trial, MASAI, 106,000 women, 29% more cancers found, 44% less reading:
//          https://pubmed.ncbi.nlm.nih.gov/39904652/
// Scene 15 GPT-2, 1.5 billion. GPT-3, 175 billion. Kimi K2 (2025), 1 trillion: https://arxiv.org/abs/2507.20534
//          More than 100 million dollars for GPT-4, said Sam Altman: https://fortune.com/2024/04/04/ai-training-costs-how-much-is-too-much-openai-gpt-anthropic-microsoft/
//          The score written down before the training was finished: https://arxiv.org/abs/2303.08774, section 3
//
// This film was written with Claude, which Anthropic makes. Say so wherever Anthropic is shown (the credits do).

// The six things the 1958 newspaper report promised, and where each stands now.
export const PROMISES = [
  { img: 'humanoid', head: 'It walks.' },
  { img: 'microphone', head: 'It talks.' },
  { img: 'waymo', head: 'It sees.' },
  { img: 'phone', head: 'It writes.' },
  { img: 'dc_inside', head: 'It copies itself. Sort of.' },
  { img: 'robot_face', head: 'It knows it exists?', sub: 'Nobody has a test for that.' },
];

// Five companies, and what each one believes.
export const BETS = [
  { word: 'OpenAI', img: 'openai_hq', head: 'Make it bigger.' },
  { word: 'Anthropic', img: 'amodei', head: 'Look inside it.' },
  { word: 'Safe Superintelligence', img: 'sutskever', head: 'Find a new idea.' },
  { word: 'DeepSeek', img: 'hangzhou', head: 'Do more with less.' },
  { word: 'Black Forest Labs', img: 'flux', head: 'Teach it to draw.', sub: 'This man doesn\'t exist.' },
];
