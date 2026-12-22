// Real photographs. The files are in public/photos, and photos.json says who took
// each one, when, under which licence, and where it came from. A screen whose photo
// is missing falls back to plain dark paper, so the film still plays.

import LIST from './photos.json';

// How each photo is framed, and what is really in it. `side` stands the picture on
// the right, that many percent wide, so nobody's face is under the words. `low` puts
// the words at the top because the subject sits at the bottom. `at` is the part to keep, and
// `dim` darkens a bright picture so the words stay easy to read.
const LOOK = {
  dc_outside: { cap: 'a Google data centre in Iowa, from the air' },
  dc_inside: { cap: 'a server room in the UK' },
  crowd: { at: '50% 60%', cap: 'a subway platform in New York' },
  amodei: { side: 60, at: '42% 30%', cap: 'Dario Amodei on stage in 2023' },
  cajal: { side: 48, at: '50% 40%', cap: 'one brain cell from a human cerebellum, drawn by Cajal' },
  ibm704: { at: '50% 40%', cap: 'the same kind of computer, an IBM 704, at a NASA lab in 1957' },
  rosenblatt: { side: 48, at: '50% 30%', cap: 'Frank Rosenblatt as a student, around 1950' },
  gpu: { side: 74, at: '0% 45%', cap: 'an Nvidia server that holds eight of these chips' },
  turing: { side: 46, at: '50% 20%', cap: 'Alan Turing in 1951' },
  openai_hq: { cap: 'OpenAI\'s office in San Francisco' },
  mark1: { at: '50% 38%', cap: 'the Mark I Perceptron looking at a letter C' },
  mark1b: { cap: 'from the machine\'s own manual, 1960' },
  humanoid: { at: '50% 30%', cap: 'an AgiBot X2 in 2026' },
  microphone: { side: 50, at: '50% 60%', cap: 'a studio microphone' },
  waymo: { at: '50% 60%', cap: 'a Waymo robotaxi in San Francisco, January 2026' },
  phone: { at: '50% 40%', cap: 'a phone' },
  cat: { side: 66, at: '50% 40%', cap: 'not the cat he tested' },
  dog: { side: 66, at: '45% 30%', cap: 'an Airedale terrier' },
  minsky: { side: 58, at: '75% 30%', cap: 'Marvin Minsky in 2012' },
  sutskever: { side: 74, at: '50% 0%', cap: 'Naveen Rao and Ilya Sutskever at Stanford in 2014' },
  india_ai: { low: true, dim: 0.8, at: '50% 100%', cap: 'leaders and AI bosses at the India AI Impact Summit, New Delhi, February 2026' },
  protest: { low: true, at: '50% 80%', cap: 'protesters outside OpenAI, San Francisco, September 2025' },
  widrow: { side: 66, at: '30% 30%', cap: 'Bernard Widrow in 1963, with the machine he built' },
  intel4004: { cap: 'an Intel 4004' },
  hinton: { side: 50, at: '40% 40%', cap: 'Geoffrey Hinton giving his Nobel lecture, December 2024' },
  mnist: { cap: 'digits from the MNIST collection' },
  gtx580: { cap: 'a GeForce GTX 580' },
  power: { low: true, at: '50% 100%', cap: 'a nuclear plant in Pennsylvania' },
  dcprotest: { low: true, at: '50% 75%', cap: '“Milan says no to AI data centres”, October 2026' },
  memory: { cap: 'a computer memory module' },
  huang: { side: 62, at: '50% 100%', cap: 'Jensen Huang\'s keynote in January 2025. He\'s the tiny one under the chip' },
  altman: { side: 50, at: '50% 10%', cap: 'Sam Altman at TED, April 2025' },
  classroom: { at: '40% 60%', dim: 0.85, cap: 'an empty old schoolroom in New York' },
  code: { at: '40% 50%', dim: 0.8, cap: 'the code of an ordinary web page' },
  washing: { at: '50% 40%', dim: 0.72, cap: 'a laundromat, seen from inside a washing machine' },
  wave: { at: '50% 40%', cap: 'a wave breaking in California' },
  equations: { side: 62, at: '50% 40%', cap: 'a blackboard Einstein filled at Oxford in 1931' },
  solder: { side: 70, at: '60% 60%', cap: 'an old soldering iron, photographed in 2022' },
  sandiego: { low: true, at: '60% 80%', cap: 'San Diego at night' },
  sky: { at: '50% 40%', dim: 0.78, cap: 'the sky, being blue' },
  hangzhou: { at: '40% 40%', dim: 0.8, cap: 'Hangzhou in China, DeepSeek\'s home city' },
  neurons: { side: 56, at: '50% 60%', dim: 0.85, cap: 'real brain cells, four weeks old, under a microscope' },
  flux: { cap: 'nobody. This man doesn\'t exist. FLUX drew him' },
};

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function photo(id) {
  const p = LIST[id];
  if (!p) return null;
  const look = LOOK[id] || {};
  return {
    id,
    src: `./photos/${id}.jpg`,
    side: look.side || (p.h > p.w * 1.02 ? 48 : 0),
    low: !!look.low,
    dim: look.dim || 1,
    at: look.at || '50% 40%',
    what: p.what,
    cap: look.cap,
    credit: `<a href="${esc(p.page)}" target="_blank" rel="noopener">Photo</a>: ${esc(p.author)}, ${p.licenceUrl ? `<a href="${esc(p.licenceUrl)}" target="_blank" rel="noopener">${esc(p.licence)}</a>` : esc(p.licence)}`,
  };
}

const warm = new Set();
export function preload(ids) {
  for (const id of ids) {
    const p = photo(id);
    if (!p || warm.has(id)) continue;
    warm.add(id);
    new Image().src = p.src;
  }
}
