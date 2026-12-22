// Real-world facts, quotes and news shown in the course. Each has a source the
// reader can open. Checked 2026-12-22. When one goes stale, update it here.
// Quotes are word for word from the linked page, and short.

const a = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
export const BOOK_SRC = '<i>The Welch Labs Illustrated Guide to AI</i>';
const FORTUNE = a('https://fortune.com/2026/12/16/openai-struggles-to-close-funding-round-investors-anthropic-ipo/', 'Fortune, 16 Dec 2026');
const EPOCH_SITES = a('https://epoch.ai/graphs/largest-ai-data-centers-by-power-capacity', 'Epoch AI, Dec 2026');
const MITTR = a('https://technologyreview.com/2026/12/17/1153367/charts-ai-2026', 'MIT Technology Review, 17 Dec 2026');
const CBS = a('https://www.cbsnews.com/news/anthropic-ceo-dario-amodei-on-promises-and-perils-of-ai-60-minutes-transcript/', 'CBS 60 Minutes transcript');
const CORNELL = a('https://news.cornell.edu/node/313946', 'Cornell Chronicle');

// Where each screen's facts come from.
export const SRC = {
  users: FORTUNE,
  amodei: CBS,
  cajal: a('https://www.nobelprize.org/prizes/medicine/1906/cajal/article/', 'Nobel Prize, on Cajal'),
  demo: `${CORNELL} · ${BOOK_SRC}, chapter 1`,
  newyorker: `The New Yorker, 1958, quoted by ${CORNELL}`,
  chip: a('https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/', 'Nvidia, Blackwell'),
  turing: 'A. M. Turing, ' + a('https://web.mit.edu/practicum/www/turingab.htm', 'Computing Machinery and Intelligence') + ', 1950',
  incident: a('https://openai.com/index/hugging-face-incident-and-the-road-ahead/', 'OpenAI report') + ' · ' + a('https://huggingface.co/blog/agent-intrusion-technical-timeline', 'Hugging Face report'),
  code: `${MITTR} · ${CBS}`,
  cats: `${BOOK_SRC}, figure 1.16`,
  minsky: `${BOOK_SRC}, pages 25 to 26 · ` + a('https://en.wikipedia.org/wiki/Frank_Rosenblatt', 'Wikipedia, Frank Rosenblatt'),
  sutskever: a('https://www.dwarkesh.com/p/ilya-sutskever-2', 'Dwarkesh Podcast, 25 Nov 2025'),
  smith: 'BBC Big Boss Interview, quoted by ' + a('https://www.itpro.com/uk/business/policy-and-legislation/right-now-your-washing-machine-is-subject-to-more-safety-rules-than-ai-microsofts-brad-smith-wants-more-ai-kill-switches', 'IT Pro, 12 Oct 2026'),
  nanda: a('https://www.dawn.com/news/2052362/google-deepmind-ai-safety-researcher-resigns-warns-ai-development-is-moving-too-fast', 'Posted on X, 18 Dec 2026, quoted by Dawn'),
  weekend: `${BOOK_SRC}, chapter 1, from Widrow's own interviews`,
  navier: a('https://www.npr.org/2026/09/22/nx-s1-5968588/openai-navier-stokes-problem-mathematicians-learn-little', 'NPR, 22 Sep 2026') + ' · Who gets the credit is still argued about: ' + a('https://www.quantamagazine.org/ai-has-solved-one-of-maths-1-million-millennium-prize-problems-20260908/?facet=app&mode=light', 'Quanta'),
  backprop: `${BOOK_SRC}, chapters 1 to 3`,
  hinton: 'The Atlantic, quoted by ' + a('https://fortune.com/2026/09/26/geoffrey-hinton-godfather-of-ai-humanity-end-existential-threat-subgoals-rogue-agents/', 'Fortune, 26 Sep 2026'),
  site: `Estimate of the power its chips can use: ${EPOCH_SITES}`,
  bans: MITTR,
  memory: a('https://www.deloitte.com/us/en/insights/industry/technology/why-memory-chip-crunch-is-greater-than-expected.html', 'Deloitte, Jul 2026'),
  huang: 'CBS, quoted by ' + a('https://fortune.com/2026/09/21/jensen-huang-ai-leaders-doomsday-narratives/', 'Fortune, 21 Sep 2026'),
  pew: a('https://www.pewresearch.org/internet/2026/12/09/americans-views-of-ai-turned-more-negative-in-2026/', 'Pew Research Center, 5,273 US adults, Oct 2026'),
  karpathy: a('https://x.com/karpathy/status/1991910395720925418', 'Andrej Karpathy on X, Nov 2025'),
};

const PACE = 'https://rits.shanghai.nyu.edu/ai/amodei-calls-to-pace-the-frontier-altman-and-musk-agree/';
// One Saturday, three rivals. 12 September 2026.
export const SATURDAY = [
  { who: 'Dario Amodei', role: 'runs Anthropic', img: 'amodei', text: 'We must slow the pace at which we improve the capabilities of AI models.', where: 'From an essay he posted on X', link: 'https://darioamodei.com/post/we-must-pace-the-frontier' },
  { who: 'Elon Musk', role: 'the man behind xAI', text: 'Dario is right.', where: 'On X, the same day', link: PACE },
  { who: 'Sam Altman', role: 'runs OpenAI', img: 'altman', text: 'I agree with Dario that we need to pace the frontier.', where: 'On X, the same day', link: PACE },
];

// The six things the 1958 newspaper report promised, and where each stands now.
export const PROMISES = [
  { word: 'walk', state: 'yes', img: 'humanoid', head: 'It walks.', body: 'More than 22,000 human-shaped robots were shipped in the first half of 2026.', src: a('https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026', 'Counterpoint, H1 2026') },
  { word: 'talk', state: 'yes', img: 'microphone', head: 'It talks.', body: 'One company, ElevenLabs, sells computer voices that sound like a real person. It was valued at $11 billion this year.', src: a('https://elevenlabs.io/blog/500m-arr-and-new-investors', 'ElevenLabs') + ' · ' + a('https://www.eweek.com/news/elevenlabs-500m-funding/', 'eWeek') },
  { word: 'see', state: 'yes', img: 'waymo', head: 'It sees.', body: 'Waymo cars drive themselves around real cities. In February 2026 they gave more than 400,000 rides a week.', src: a('https://waymo.com/blog/2026/02/waymo-raises-usd16-billion-investment-round', 'Waymo, Feb 2026') },
  { word: 'write', state: 'yes', img: 'phone', head: 'It writes.', body: 'You just watched it do that.', src: FORTUNE },
  { word: 'copy itself', state: 'half', img: 'dc_inside', head: 'Sort of.', body: 'The trained part is a list of numbers, and you can copy a list. But it doesn\'t build a new machine for itself.', src: `${BOOK_SRC}, figure 1.7` },
  { word: 'know it exists', state: 'no', big: '?', head: 'Nobody knows.', body: 'We don\'t even have a test for it. How would you check? How would you check it for me?', src: `${BOOK_SRC}, figure 1.7` },
];

// Who is betting on more knobs, and what they believe.
export const BETS = [
  { word: 'OpenAI', img: 'openai_hq', head: 'Just keep making it bigger.', body: 'They made ChatGPT. In March 2026 they raised $122 billion. We build that idea in chapter 6.', src: FORTUNE },
  { word: 'Anthropic', img: 'amodei', head: 'Make it, but learn to look inside.', body: 'They make Claude, and they study what single neurons have learned. Sales were $33.2 billion in nine months. That\'s chapter 7.', src: FORTUNE },
  { word: 'Safe Superintelligence', img: 'sutskever', head: 'Bigger isn\'t enough. Find the next idea.', body: 'Ilya Sutskever helped start OpenAI, then left and started this. It has nothing to sell. It was still valued at $32 billion in 2025. Chapter 5 is where he comes in.', src: a('https://techcrunch.com/2026/07/27/ilya-sutskevers-safe-superintelligence-partners-with-nvidia-to-scale-its-ai-research/', 'TechCrunch, Jul 2026') },
  { word: 'DeepSeek', img: 'deepseek', head: 'Do the same thing with much less.', body: 'In January 2025 this Chinese lab gave away a strong model for free. It had found a way to remember a chat in 57 times less space. Chapter 8.', src: `${BOOK_SRC}, chapter 8` },
  { word: 'Black Forest Labs', img: 'flux', head: 'Teach it to make pictures.', body: 'They make FLUX, which draws what you ask for. $300 million raised in December 2025. How that works is chapter 9.', src: a('https://bfl.ai/blog/our-300m-series-b', 'Black Forest Labs') },
];
