// Real photographs. The files are in public/photos, and photos.json says who took
// each one, when, under which licence, and where it came from. A screen whose photo
// is missing falls back to plain dark paper, so the film still plays.

import LIST from './photos.json';

// How each photo is framed, and what is really in it. `side` stands the picture on
// the right, that many percent wide, so nobody's face is under the words. `low` puts
// the words at the top because the subject sits at the bottom. `at` is the part to keep, and
// `dim` darkens a bright picture so the words stay easy to read. `file` and `zoom` make a
// close-up of another photo.
const LOOK = {
  fold: { at: '50% 40%', cap: 'a Scottish Fold' },
  sphynx: { side: 62, at: '50% 40%', cap: 'a sphynx' },
  catback: { at: '50% 50%', cap: 'a cat, from above' },
  fox: { side: 58, at: '50% 40%', cap: 'a red fox' },
  papert: { side: 50, at: '50% 30%', cap: 'Seymour Papert with a turtle robot' },
  pdp6: { at: '50% 40%', dim: 0.8, cap: 'a DEC PDP-10, in a museum' },
  detector: { side: 72, at: '40% 50%', cap: 'a beach in Galicia, Spain, 2012' },
  hubel: { side: 48, at: '50% 20%', cap: 'David Hubel in 1984' },
  nobelmedal: { at: '50% 40%', dim: 0.85, cap: 'a Nobel medal' },
  ilya: { side: 60, at: '50% 88%', zoom: 1.5, cap: 'Sam Altman and Ilya Sutskever on a stage in Tel Aviv, 2023' },
  lecun: { side: 52, at: '50% 20%', cap: 'Yann LeCun in 2018' },
  feifei: { side: 48, at: '50% 14%', cap: 'Fei-Fei Li in 2017' },
  turk: { side: 58, at: '50% 40%', cap: 'the chess robot, in an engraving from 1789' },
  pentium2: { at: '50% 50%', dim: 0.8, cap: 'a Pentium II, the chip in a good PC of 1998' },
  london1820: { at: '50% 40%', dim: 0.66, cap: 'Regent Street, London, in a print from 1828' },
  lanparty: { at: '50% 40%', dim: 0.8, cap: 'a LAN party in the Basque Country, Spain' },
  hinton2012: { side: 50, at: '50% 25%', cap: 'Geoffrey Hinton in 2013' },
  jensen: { side: 56, at: '50% 20%', cap: 'Jensen Huang in 2023' },
  florence: { at: '50% 60%', cap: 'Florence at dusk' },
  karpathy: { side: 48, at: '50% 20%', cap: 'Andrej Karpathy in 2019' },
  tahoe: { at: '50% 50%', dim: 0.8, cap: 'Harrah\'s at Lake Tahoe, in 2022' },
  faceunlock: { at: '30% 40%', dim: 0.85, cap: 'passport control at an airport near Washington, 2016' },
  mammogram: { side: 44, at: '50% 50%', cap: 'a mammogram' },
  werbos: { side: 50, at: '50% 22%', cap: 'Paul Werbos at a conference in Seattle, 1991' },
  rumelhart: { side: 52, at: '50% 22%', cap: 'David Rumelhart at the same conference, 1991' },
  freud: { side: 48, at: '50% 22%', cap: 'Sigmund Freud, about 1921' },
  harvard_snow: { at: '50% 55%', cap: 'Harvard in the snow, in 2020' },
  computer_room: { at: '50% 45%', dim: 0.8, cap: 'a computer room in Quebec, 1972' },
  lisp: { at: '50% 40%', dim: 0.8, cap: 'two of those computers, now in a museum' },
  navlab: { low: true, at: '0% 70%', cap: 'the self-driving cars of Carnegie Mellon, from 1986 to 1995' },
  cheque: { at: '50% 40%', dim: 0.62, cap: 'an old cheque, from 1916' },
  crosses: { low: true, at: '50% 85%', dim: 0.9, cap: 'the border in Baarle at dusk' },
  door_numbers: { side: 56, at: '50% 50%', cap: 'a front door in Baarle' },
  dc_outside: { cap: 'a Google data centre in Iowa, from the air' },
  dc_inside: { cap: 'a server room in the UK' },
  crowd: { at: '50% 60%', cap: 'a subway platform in New York' },
  amodei: { side: 60, at: '42% 30%', cap: 'Dario Amodei on stage in 2023' },
  cajal: { side: 48, at: '50% 40%', cap: 'one brain cell from a human cerebellum, drawn by Cajal' },
  ibm704: { at: '50% 40%', cap: 'the same kind of computer, an IBM 704, at a NASA lab in 1957' },
  rosenblatt: { side: 48, at: '50% 30%', cap: 'Frank Rosenblatt as a student, around 1950' },
  daguerre: { at: '50% 60%', cap: 'a street in Paris, about 1838, one of the first photos of a city' },
  cauchy: { side: 50, at: '50% 12%', cap: 'Augustin-Louis Cauchy, about 1840' },
  comet: { at: '30% 60%', cap: 'comet NEOWISE in 2020' },
  guncrew: { at: '60% 60%', cap: 'a US anti-aircraft gun crew, 1943' },
  cauchy536: { cap: 'the first page of Cauchy\'s paper, 1847' },
  cauchy537: { cap: 'the second page of Cauchy\'s paper, 1847' },
  gpu: { side: 74, at: '0% 45%', cap: 'an Nvidia server that holds eight of these chips' },
  turing: { side: 46, at: '50% 20%', cap: 'Alan Turing in 1951' },
  openai_hq: { cap: 'OpenAI\'s office in San Francisco' },
  mark1: { at: '50% 38%', cap: 'the Mark I Perceptron looking at a letter C' },
  mark1b: { cap: 'from the machine\'s own manual, 1960' },
  houdini: { side: 48, at: '50% 14%', cap: 'Harry Houdini, about 1913' },
  demaine: { side: 60, at: '40% 40%', cap: 'Erik Demaine in 2016, from a film by the Dutch broadcaster VPRO' },
  kyiv: { low: true, at: '50% 40%', dim: 0.9, cap: 'the main street of Kyiv in 1960' },
  burj: { at: '70% 30%', cap: 'the Burj Khalifa above the clouds' },
  toilet_paper: { side: 60, at: '50% 50%', dim: 0.8, cap: 'a shop shelf in Canada' },
  moon: { at: '50% 50%', cap: 'the full Moon' },
  webb: { side: 56, at: '50% 40%', cap: 'the James Webb telescope, folded up for launch, 2021' },
  brain: { side: 54, at: '50% 45%', cap: 'a real human brain, in a jar in a museum' },
  theatre: { at: '50% 60%', cap: 'the Bradford Theater, seen from its stage, 1907' },
  lift_dial: { at: '50% 42%', dim: 0.8, cap: 'the floor dial of a real old lift, in Asheville City Hall' },
  robot_face: { file: 'humanoid', at: '50% 30%', zoom: 2.5 },
  humanoid: { at: '50% 30%', cap: 'an AgiBot X2 in 2026' },
  microphone: { side: 50, at: '50% 60%', cap: 'a studio microphone' },
  waymo: { at: '50% 60%', cap: 'a Waymo robotaxi in San Francisco, January 2026' },
  phone: { at: '50% 40%', cap: 'a phone' },
  cat: { side: 66, at: '50% 40%', cap: 'not the cat he tested' },
  dog: { side: 66, at: '45% 30%', cap: 'an Airedale terrier' },
  minsky: { side: 58, at: '75% 30%', cap: 'Marvin Minsky in 2012' },
  sutskever: { side: 74, at: '50% 0%', cap: 'Naveen Rao and Ilya Sutskever at Stanford in 2014' },
  india_ai: { low: true, dim: 0.8, at: '50% 100%', cap: 'leaders and AI bosses at the India AI Impact Summit, New Delhi, February 2026' },
  widrow: { side: 66, at: '30% 30%', cap: 'Bernard Widrow in 1963, with the machine he built' },
  hinton: { side: 50, at: '40% 40%', cap: 'Geoffrey Hinton giving his Nobel lecture, December 2024' },
  mnist: { cap: 'digits from the MNIST collection' },
  gtx580: { cap: 'a GeForce GTX 580' },
  power: { low: true, at: '10% 100%', cap: 'a nuclear plant in Pennsylvania' },
  classroom: { at: '40% 60%', dim: 0.85, cap: 'an empty old schoolroom in New York' },
  washing: { at: '50% 40%', dim: 0.72, cap: 'a laundromat, seen from inside a washing machine' },
  wave: { at: '50% 40%', cap: 'a wave breaking in California' },
  sandiego: { low: true, at: '60% 80%', cap: 'San Diego at night' },
  sky: { at: '50% 40%', dim: 0.78, cap: 'the sky, being blue' },
  hangzhou: { at: '40% 40%', dim: 0.8, cap: 'Hangzhou in China, DeepSeek\'s home city' },
  neurons: { side: 56, at: '50% 60%', dim: 0.85, cap: 'real brain cells, four weeks old, under a microscope' },
  altair: { at: '50% 40%', cap: 'the front of an Altair 8800' },
  eniac: { at: '50% 35%', cap: 'Betty Jennings and Frances Bilas setting up ENIAC, 1946' },
  die: { at: '40% 50%', cap: 'an Nvidia GP100 chip with its lid off' },
  flux: { at: '6% 40%', cap: 'nobody. This man doesn\'t exist. FLUX drew him' },
};

export function photo(id) {
  const look = LOOK[id] || {}, file = look.file || id, p = LIST[file];
  if (!p) return null;
  return {
    id,
    src: `./photos/${file}.jpg`,
    side: look.side || (p.h > p.w * 1.02 ? 48 : 0),
    low: !!look.low,
    dim: look.dim || 1,
    zoom: look.zoom || 1,
    at: look.at || '50% 40%',
    what: p.what,
    cap: look.cap,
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

// For the credits page: what is in each photo, who took it, and its licence.
export const photoCredits = () => Object.entries(LIST).map(([id, p]) => ({ what: LOOK[id]?.cap || p.what, author: p.author.replace(/\s*\(www\.[^)]*\)/, ''), licence: p.licence }));
