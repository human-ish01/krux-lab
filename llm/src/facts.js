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
// Scene 7  LeCun, 1989: 9,760 knobs, zip codes from real envelopes: Backpropagation Applied to Handwritten Zip Code Recognition, Neural Computation 1(4), 1989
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
// Chapter 6
//
// Scene 1  GPT-4, 14 March 2023, its report, section 3 "Predictable Scaling": the final loss was predicted from models
//            "using at most 10,000x less compute", the prediction "made shortly after the run started, without use of any
//            partial results": https://arxiv.org/abs/2303.08774
//          Our own envelope: tools/scale. The guess for machine 7 was committed and pushed before machine 7 started (the time
//            is in scale.json, from the commit). The film says "one home computer" and nothing more about whose
// Scene 2  Cross-entropy is minus the natural log of the bet on the real next word, averaged: the book, chapter 6. Our machines
//            bet on 2,048 words and bits of words (a byte-level BPE trained for this run). Their bets and the per-word surprise
//            on a story they never saw are in scale.json
// Scene 3  The Einstein endings are from the book's footnote to chapter 6, sent in by viewers of Welch Labs' video
//          1.69 for MassiveText: Hoffmann et al. 2022, https://arxiv.org/abs/2203.15556 (Chinchilla), as the book reports it
// Scene 4  Kaplan et al., January 2020, https://arxiv.org/abs/2001.08361: trends "spanning more than seven orders of magnitude";
//            slopes −0.050 (computing), −0.076 (knobs), −0.095 (data); "no signs of deviation from these trends on the upper end"
//            (quoted by the book). Jared Kaplan was a physics professor at Johns Hopkins working with OpenAI
//          Our six: same text (TinyStories, GPT-4 stories, CDLA-Sharing-1.0, https://huggingface.co/datasets/roneneldan/TinyStories),
//            same recipe, 20 words read per knob. The line is a least-squares fit of log score against log computing (scale.json)
// Scene 5  A V100 does about 30 TeraFLOP/s (fp16), so about 33 make a petaflop; about 10,000 dollars each; Kaplan's largest
//            model, 1.5 billion knobs, about 10 petaflop-days; GPT-3, 3,640 petaflop-days on a Microsoft machine with 10,000
//            V100s: the book, chapter 6, and the GPT-3 paper, https://arxiv.org/abs/2005.14165
//          Our biggest machine on the cart: its computing (6 × knobs × words read, scale.json) divided by 10^15 a second
//          In this drawing a rack holds 6 servers of 8 cards; 24 racks an aisle, 4 of them for the network
//          Memphis, end of 2026: Colossus 2 in Epoch AI's data centre directory (updated 27 November 2026), 1,475 thousand
//            H100-equivalents and 1,246 megawatts. Estimates: https://epoch.ai/data/ai-data-centers/directory/colossus-2
//          Three Mile Island unit 1, closed in 2019, being restarted for Microsoft as the Crane Clean Energy Center, 20-year deal:
//            https://www.inquirer.com/business/three-mile-island-tmi-nuclear-plant-microsoft-early-restart-20250627.html
// Scene 6  The compute-efficient frontier: the book, figure 6.1. Ours is the lowest of our six curves at every amount of computing
// Scene 7  Gopher, 280 billion knobs, 300 billion words, December 2021: https://arxiv.org/abs/2112.11446
//          Chinchilla, 70 billion knobs, 1.4 trillion words, same computing, "uniformly and significantly outperforms Gopher":
//            https://arxiv.org/abs/2203.15556 and https://deepmind.google/discover/blog/an-empirical-analysis-of-compute-optimal-large-language-model-training/
//          About 20 words a knob is the rule of thumb people took from it
// Scene 8  L(N, D) = 1.69 + 406.4 / N^0.34 + 410.7 / D^0.28: Hoffmann et al. 2022, approach 3, as the book reports it.
//            Gopher 1.993, Chinchilla 1.937 by that formula
//          Llama 3, April 2024, 8 billion knobs, more than 15 trillion words: https://ai.meta.com/blog/meta-llama-3/
//          Karpathy's post: tweets.json
// Scene 10 tools/scale/manifold.py: a reader with layers of 32 and 16 trained on 1,297 real digits (UCI, CC BY 4.0). 462 of the
//            500 it never saw read right. 1,000 random pictures: the closest real digit is a median 3.55 away; for real digits,
//            1.13. The map squashes its 16 numbers to 2 with t-SNE, same settings before and after
//          x3 = 1 + cos(x2): the book's own example of a bent sheet
// Scene 11 s = L · D^(−1/d), and loss ∝ D^(−4/d); 0.095 ≥ 4/d gives d ≥ 42; measured another way about 100 (Sharma and Kaplan):
//            the book, chapter 6, figures 6.20 to 6.24. 2^100 = 1,267,650,600,228,229,401,496,703,205,376
// Scene 12 Our 40 who-is-who questions, made from stories the machines never saw: scale.json
//          Emergent abilities: Wei et al. 2022, https://arxiv.org/abs/2206.07682. The mirage: Schaeffer, Miranda and Koyejo,
//            NeurIPS 2023, https://arxiv.org/abs/2304.15004
// Scene 13 Sutton, The Bitter Lesson, 13 March 2019: http://www.incompleteideas.net/IncIdeas/BitterLesson.html
//          Marcus, "Deep Learning Is Hitting a Wall", Nautilus, 10 March 2022: https://nautil.us/deep-learning-is-hitting-a-wall-238440/
//          Altman's post and Marcus's reply, November 2024: tweets.json
//          Sutskever at NeurIPS, Vancouver, 13 December 2024 ("the data is not growing, because we have but one internet"), Reuters:
//            https://thestar.com.my/tech/tech-news/2024/12/14/ai-with-reasoning-power-will-be-less-predictable-ilya-sutskever-says
//          Sutskever with Dwarkesh Patel, 25 November 2025: https://www.dwarkesh.com/p/ilya-sutskever-2
// Scene 15 Two dots and a ruler: machines 1 and 6 only, carried on to machine 7 (programs6.js)
//
// Chapter 7 (checked 24 December 2026)
// Scenes 1 and 11  The Boston chat, and the answer with "internal conflict" held at twice its maximum: Templeton et al., Scaling
//            Monosemanticity, 21 May 2024, https://transformer-circuits.pub/2024/scaling-monosemanticity/ , as printed in the book, figure 7.1
// Scene 2  Gemma 2, 2 billion knobs: its ten bets, how they go on, the loop without dice, and the chat version's bets: the book, chapter 7
// Scene 3  26 floors, 2,304 numbers, and the bets after every floor: the book, figure 7.9 (src/lens7.json). Floor 0 is the start
// Scene 4  The wall: colours read off the book's figure 7.10 (src/lamps7.json). Numbers printed there: lamp 1393 is −41.4, 1945 is
//            28.3. 186 lamps lie under a table in the figure and repeat a neighbour. Lamp 1393 held at −160 and 160: the same figure.
//            The book's text and its table disagree about the direction. The film follows the table
//          What moves lamp 1393 most, out of 100,000 texts of the Pile: the book, figure 7.11
// Scene 5  The grandmother cell: Jerome Lettvin's joke to his students at MIT, about 1969
//          The Jennifer Aniston cell: Quiroga et al., Nature, 23 June 2005, https://www.nature.com/articles/nature03687
//          Chris Olah: no degree, Google Brain, OpenAI, co-founder of Anthropic. "AI systems are not engineered the way a bridge or an
//            airplane is engineered", "They are grown": his talk at the Vatican, 25 May 2026
// Scene 6  12 keys, three at a time: 220. 2,304 lamps, three at a time: 2,035,778,304
// Scene 7  Elhage et al., Toy Models of Superposition, 2022, https://arxiv.org/abs/2209.10652. Ours is trained on the page (mind7.js)
//          One neuron at a time, still mixed: Bricken et al. 2023, as the book reports it
// Scene 8  2,304 in, 16,384 ideas: Gemma Scope, Lieberum et al. 2024, https://arxiv.org/abs/2408.05147. ‖a − â‖² + λ Σ|f| is the classic
//            form; Gemma Scope's own version pushes ideas to zero in another way
// Scenes 10 and 11  Idea 8,249, the texts that light it, and the bets and texts at 30, 100 and 500: the book, figures 7.13 and 7.14.
//            Ten strong ideas are placed as in the book's picture; only 7,344, 8,353 and 8,249 are named there
// Scene 11 Golden Gate Claude: https://www.anthropic.com/news/mapping-mind-language-model (the quote) and
//            https://www.anthropic.com/news/golden-gate-claude (23 May 2024, online for a day, the ten dollars)
// Scene 12 1, 4 and 34 million ideas, about 65% of the biggest never lit: Scaling Monosemanticity
//          "a telescope, allowing us to stare into neural networks and observe features", 'a kind of "dark matter" of interpretability',
//            San Francisco: Olah, July 2024, https://transformer-circuits.pub/2024/july-update/ . "Less than 1%" is the book's estimate, not his
// Scene 13 Amodei, The Urgency of Interpretability, April 2025: https://www.darioamodei.com/post/the-urgency-of-interpretability
//          DeepMind's team puts untanglers lower on its list, 2025: Smith et al., cited in https://arxiv.org/abs/2506.23845
//          9% of the known ideas found, random ones nearly as good, February 2026: https://arxiv.org/abs/2602.14111 (a test with made-up data)
//          Natural Language Autoencoders, Anthropic, 7 May 2026: "This feels like a constructed scenario designed to manipulate me"
// Scene 14 36 + 59: Tracing the thoughts of a large language model, 27 March 2025, https://www.anthropic.com/research/tracing-thoughts-language-model
// Scene 15 The film reads floor 21 at the last word, "very". That the doubt came from "Wikipedia" is the next chapter's question
//
// Chapter 8 (checked 24 December 2026)
// Scenes 1, 4, 5, 6 and 15  What the six words want, have and tell is made up by hand (src/mind8.js), so it can be checked on paper. Which word
//            Gemma's own cords pulled is not known here. The match is divided by √4 = 2 because each list has 4 numbers. The book says "the
//            square root of our embedding dimension"; the paper and the book's own code use the length of a head's list. The film does too
// Scene 2  "bank", river and money: Google's own example, 31 August 2017, https://research.google/blog/transformer-a-novel-neural-network-architecture-for-language-understanding/
// Scene 3  75% per whisper is made up; 0.75 to the 7th is 13%
//          2014: Sutskever, Vinyals, Le, https://arxiv.org/abs/1409.3215 . Long sentences go wrong: Cho et al., https://arxiv.org/abs/1409.1259
//          Bahdanau, the school exercises, RNNSearch, and Bengio's better word: Bahdanau's letter, published by Andrej Karpathy on 3 December
//            2024, https://threadreaderapp.com/thread/1864023344435380613.html . The paper: https://arxiv.org/abs/1409.0473
//          Attention Is All You Need, 2017: https://arxiv.org/abs/1706.03762 . The Beatles, more than 250,000 citations, all eight gone from
//            Google: https://en.wikipedia.org/wiki/Attention_Is_All_You_Need
// Scene 8  A machine with one attention head, trained on the page (src/mind8.js): sentences of nine words, eight of them say nothing
// Scene 9  Seat numbers: the 2017 paper's position waves. Most machines now turn the lists instead (RoPE, https://arxiv.org/abs/2104.09864)
// Scene 10 GPT-2 small: 12 × 12. Third floor, first head, "flag" to "American"; eleventh floor, eighth head, "and" to "flag", "red", "white",
//            and it says "blue": the book, figure 8.4. How strong each cord is, and the 144 little pages, are drawn by us
//          DeepSeek R1: 61 × 128 = 7,808
// Scene 11 100,000 pieces, about the first Harry Potter: the book, figure 8.9
// Scenes 12 and 13  2 bytes × 2 × 128 × 128 × 61 = 3,997,696 bytes for a word; 576 × 61 × 2 = 70,272; 56.9 times: the book, figure 8.14.
//            One card in the room is about 7 KB. Of the 576, 512 are the shared note and 64 carry the position
//          Sharing costs quality; the short note beat even the full version in their tests; first published May 2024, updated June:
//            DeepSeek-V2, https://arxiv.org/abs/2405.04434 . There: 93.3% less cache and 5.76 times the speed, against their own older model
//          An Nvidia B200 carries 192 GB
//          Phones: average price up 14% to 523 dollars, IDC, February 2026, as reported by
//            https://tech-insider.org/memory-chip-shortage-2026-ai-consumer-electronics/
//          Nvidia, −589 billion dollars on 27 January 2025: https://www.bloomberg.com/news/articles/2025-01-27/asml-sinks-as-china-ai-startup-triggers-panic-in-tech-stocks
// Scene 14 "I'm explicitly now exploring and looking for the next big thing": Llion Jones, TED AI, San Francisco, October 2025,
//            https://venturebeat.com/ai/sakana-ais-cto-says-hes-absolutely-sick-of-transformers-the-tech-that-powers
//          Mixed models, and MiniMax going back to calls everywhere: https://blog.korolevalab.com/blog/2026/hybrid-attention/ and
//            https://huggingface.co/blog/MiniMax-AI/why-did-m2-end-up-as-a-full-attention-model
//          "Attention is not Explanation", February 2019, https://arxiv.org/abs/1902.10186 ; "Attention is not not Explanation", August 2019,
//            https://arxiv.org/abs/1908.04626
//
// Chapter 9 (checked 24 December 2026)
// Everywhere The two-dot pictures and their curl are made up (the idea of a spiral of points is the book's). The net that moves the dots has 4,002
//            knobs and was trained with this page's code (tools/diffusion/train.mjs). A smaller training runs live in scene 8 and is used in scene 12.
//            The faces are ten of the film's own animal photographs. The machine that draws them is not trained: for ten photos the best guess can
//            be written down (src/mind9.js). The film says so in scene 13
// Scene 2  Ian Goodfellow, the bar and "It worked the first time": MIT Technology Review, 21 February 2018,
//            https://www.technologyreview.com/2018/02/21/145289/the-ganfather-the-man-whos-given-machines-the-gift-of-imagination/
//            The napkin is ours. A 12-megapixel photo has 12 million dots
// Scene 3  Sohl-Dickstein, the ink, "I don't think at the time this was seen as exciting", and the quiet years: Quanta, 5 January 2023,
//            https://www.quantamagazine.org/the-physics-principle-that-inspired-modern-ai-art-20230105/
//          2015: https://arxiv.org/abs/1503.03585 . 2020, Ho, Jain, Abbeel: https://arxiv.org/abs/2006.11239 (also: guessing the picture was worse)
// Scene 6  The score: Song and Ermon, 2019, https://arxiv.org/abs/1907.05600
// Scene 9  No dice, a blurry tree: the book tried it with a real model
// Scene 10 About 20 hours for 50,000 pictures of 32 x 32, under a minute for a GAN, 10 to 50 times faster: DDIM, https://arxiv.org/abs/2010.02502
//            "Half as far" is how the smooth road compares with the random one: https://arxiv.org/abs/2011.13456
// Scene 11 CLIP: https://arxiv.org/abs/2103.00020 . The hat: the book's own test, 0.1652, 0.1129, 0.1064. The little man is our drawing
// Scene 12 The desert, the shadow and the missing tree: the book. Our drawing. Guidance: Ho and Salimans, https://arxiv.org/abs/2207.12598
//            The list of what not to draw comes with Alibaba's Wan 2.1 and is in Chinese; some of its lines, translated
// Scene 13 Kamb and Ganguli: https://arxiv.org/abs/2412.20292 . 350,000 captions, 175 million pictures, 94 near copies: https://arxiv.org/abs/2301.13188
//          Getty Images v Stability AI: the Court of Appeal in London dismissed the appeal on 10 December 2026. Getty had accepted that the model holds
//            no copy of its photos: https://pitch.law
// Scene 14 Over 700 million pictures in the first week, and drawing in order: https://en.wikipedia.org/wiki/GPT_Image . People suspect that a small
//            diffusion step polishes them at the end. OpenAI has not said
//          Mercury 2.5, over 1,100 pieces of words a second, as its makers claim, reported by shattered.io, 8 September 2026
//          Sora: app in September 2025, end announced on 25 March 2026 (Euronews)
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
