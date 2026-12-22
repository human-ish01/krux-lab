// Real-world facts shown in the course. Each has a date and a source the reader
// can open. Checked 2026-12-22. When one goes stale, update it here.

const a = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
const FORTUNE = a('https://fortune.com/2026/12/16/openai-struggles-to-close-funding-round-investors-anthropic-ipo/', 'Fortune, 16 Dec 2026');
const EPOCH = a('https://epoch.ai/trends', 'Epoch AI, Trends');
const DELOITTE = a('https://www.deloitte.com/us/en/insights/industry/technology/why-memory-chip-crunch-is-greater-than-expected.html', 'Deloitte, Jul 2026');
export const BOOK_SRC = '<i>The Welch Labs Illustrated Guide to AI</i>';

// The six things the 1958 newspaper report promised, and where each stands now.
export const PROMISES = [
  { word: 'walk', state: 'yes', head: 'Yes', body: 'More than <b>22,000</b> human-shaped robots were shipped in the first half of 2026.', src: a('https://counterpointresearch.com/en/insights/global-humanoid-robot-shipments-soar-nearly-300-percent-yoy-in-h1-2026', 'Counterpoint, H1 2026') },
  { word: 'talk', state: 'yes', head: 'Yes', body: 'ElevenLabs sells voices that sound human. It was valued at <b>$11 billion</b> in February 2026, and passed $500 million in yearly sales by May.', src: a('https://elevenlabs.io/blog/500m-arr-and-new-investors', 'ElevenLabs') + ' · ' + a('https://www.eweek.com/news/elevenlabs-500m-funding/', 'eWeek') },
  { word: 'see', state: 'yes', head: 'Yes', body: 'Waymo cars see the road and drive it. In February 2026 they gave over <b>400,000 rides a week</b>, and investors put in $16 billion.', src: a('https://waymo.com/blog/2026/02/waymo-raises-usd16-billion-investment-round', 'Waymo, Feb 2026') },
  { word: 'write', state: 'yes', head: 'Yes', body: 'This is what chatbots do. ChatGPT alone has <b>1.2 billion</b> users a week.', src: FORTUNE },
  { word: 'copy itself', state: 'half', head: 'Sort of', body: 'A trained model is a list of numbers. Any program can copy a list of numbers. It does not build a new machine.', src: BOOK_SRC + ', figure 1.7' },
  { word: 'know it exists', state: 'no', head: 'Nobody has shown this', body: 'There is no agreed test for it. We leave this one open.', src: BOOK_SRC + ', figure 1.7' },
];

// Who is betting on more knobs, and what they believe.
export const BETS = [
  { word: 'OpenAI', head: 'Bet: bigger keeps working', body: 'Built GPT-3 and ChatGPT. Raised <b>$122 billion</b> in March 2026. Its sales were reported to be running at about $50 billion a year in late November.', next: 'Chapter 6 · Bigger', src: FORTUNE },
  { word: 'Anthropic', head: 'Bet: you must be able to look inside', body: 'Makes Claude. Sales in the first nine months of 2026 were <b>$33.2 billion</b>, about 13 times the year before. It studies what single neurons learned.', next: 'Chapter 7 · Looking inside', src: FORTUNE },
  { word: 'Safe Superintelligence', head: 'Bet: the next idea matters more than the next sale', body: 'Started by Ilya Sutskever, who helped make AlexNet and OpenAI. It has <b>no product</b>. Investors valued it at $32 billion in 2025.', next: 'Chapter 5 · AlexNet', src: a('https://techcrunch.com/2026/07/27/ilya-sutskevers-safe-superintelligence-partners-with-nvidia-to-scale-its-ai-research/', 'TechCrunch, Jul 2026') },
  { word: 'DeepSeek', head: 'Bet: do the same with less', body: 'In January 2025 this Chinese lab gave away R1, a strong model that needs a fraction of the computing of its rivals. It had found a way to make the memory of a chat 57 times smaller.', next: 'Chapter 8 · Attention', src: BOOK_SRC + ', chapter 8' },
  { word: 'Black Forest Labs', head: 'Bet: machines that picture things', body: 'Makes FLUX, an image model. Its team includes inventors of the method behind Stable Diffusion. Raised <b>$300 million</b> at $3.25 billion in December 2025.', next: 'Chapter 9 · Pictures from noise', src: a('https://bfl.ai/blog/our-300m-series-b', 'Black Forest Labs') },
];

export const FACTS = {
  compute: { t: 'More computing, every month', b: 'The computing used to train the biggest language models has grown about <b>5 times a year</b> since 2020. It doubles every 5.2 months.', src: EPOCH },
  chips: { t: 'Chips that do more per dollar', b: 'For the same money, AI chips do about <b>49% more</b> each year.', src: EPOCH },
  think: { t: 'Models that think before they answer', b: 'Since September 2024 some models are trained to work through a problem step by step first. On Epoch\'s scale of ability, these climb about <b>14 points a year</b>. The others climb about 6.', src: EPOCH },
  memory: { b: 'The price of memory for AI servers roughly doubled in the first three months of 2026. New factories are not expected before 2029.', src: DELOITTE },
  power: { b: 'A one-gigawatt AI site uses about as much electricity as a large nuclear reactor makes. It costs about $38 billion and takes about two years to build.', src: EPOCH },
};
