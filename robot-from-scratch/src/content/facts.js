// Every number in the course that comes from outside the robot itself, with the page it was read on.
// Checked 22 December 2026. If a number here can no longer be found on its page, fix it or take it out.
const a = (url, name) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;

export const FACTS = {
  deepblue: { title: 'May 1997', body: 'IBM\'s Deep Blue beat the world chess champion, Garry Kasparov, in a six-game match in New York.', src: a('https://www.ibm.com/history/deep-blue', 'IBM') },
  bulb: { title: '36 times out of 100', body: 'That is how often one of the best robot brains of 2026 managed to screw in a light bulb. Unscrewing went better: 92 out of 100.', src: a('https://deepmind.google/blog/gemini-robotics-2-brings-whole-body-intelligence-to-robots/', 'Google DeepMind, July 2026') },
  word: { title: 'Where the word comes from', body: 'A Czech play from 1920, R.U.R. by Karel Čapek. In Czech, "robota" means drudgery: the work nobody wants.', src: a('https://www.lindahall.org/about/news/scientist-of-the-day/karel-capek-2', 'Linda Hall Library') },
  unimate: { title: '1961, New Jersey', body: 'The first robot on a factory line was called Unimate. General Motors used it to lift hot metal out of a casting press.', src: a('https://www.thehenryford.org/collections/explore/artifact/183434', 'The Henry Ford museum') },
  opendc: { title: 'Our duck has a family', body: 'Its joints and body shells come from Open Duck Mini v2, a free design by Antoine Pirrone and friends, itself a small version of Disney\'s walking BDX droid.', src: a('https://github.com/apirrone/Open_Duck_Mini', 'Open Duck Mini, Apache-2.0') },
  servoSignal: { title: 'Fifty blinks a second', body: 'Hobby servos expect a pulse about every 20 milliseconds. 1.5 ms means the middle. How far 1 ms and 2 ms reach differs from servo to servo.', src: a('https://www.pololu.com/blog/17/servo-control-interface-in-detail', 'Pololu') },
  mg996r: { title: 'MG996R', body: '55 grams, metal gears. Its maker says 11 kg·cm at 6 volts, and 9.4 at 4.8.', src: a('https://www.towerpro.com.tw/product/mg996r/', 'Tower Pro') },
  stall: { title: 'How hungry is a stuck servo?', body: 'The maker says a stalled MG996R draws 1.4 amps. Shops that sell it say 2.5. When sources disagree, buy the power supply for the bigger number.', src: a('https://www.towerpro.com.tw/product/mg996r/', 'Tower Pro') + ' · ' + a('https://thepihut.com/products/towerpro-servo-motor-mg996r-metal-gear-180', 'The Pi Hut') },
  esp32: { title: 'Never 5 volts', body: 'The ESP32\'s pins can take 3.6 volts at most.', src: a('https://docs.espressif.com/projects/esp-faq/en/latest/hardware-related/hardware-design.html', 'Espressif') },
  fdm: { title: 'Weak between the layers', body: 'A print can be less than half as strong when you pull its layers apart as when you pull along them.', src: a('https://dbe.unibas.ch/en/research/core-facility-3d-print-lab/3d-printing/fdm-technology', 'University of Basel 3D Print Lab') },
  plastics: { title: 'Heat decides', body: 'Under load, one maker\'s PLA starts to bend at 55 °C and its PETG at 68 °C.', src: a('https://help.prusa3d.com/filament-material-guide', 'Prusa material guide') },
  solderMelt: { title: '183 to 190 °C', body: 'That is where ordinary 60/40 solder melts. The iron itself is set far hotter, about 330 to 370 °C, because the joint steals its heat.', src: a('https://www.kester.com/Portals/0/Documents/Knowledge%20Base/Alloy%20Properties.pdf', 'Kester') + ' · ' + a('https://ehs.mit.edu/wp-content/uploads/EHS-0167.pdf', 'MIT safety office') },
  li: { title: 'Respect the battery', body: 'The heat of a short circuit can start a fire that feeds itself. A protection board cuts the power before that.', src: a('https://www.ul.com/insights/safety-guidelines-large-lithium-ion-battery-systems', 'UL') + ' · ' + a('https://www.adafruit.com/product/328', 'Adafruit') },
  random: { title: 'Dumb luck, kept honest', body: 'In 2018 three researchers taught simulated robots to walk by nudging numbers at random and keeping what helped. It matched the clever methods of its day.', src: a('https://arxiv.org/abs/1803.07055', 'Mania, Guy and Recht, 2018') },
  openaiEs: { title: 'Same idea, 1,440 cores', body: 'In 2017 OpenAI used random nudges to teach a simulated 3D humanoid to walk in about 10 minutes, on 1,440 processor cores.', src: a('https://openai.com/index/evolution-strategies/', 'OpenAI') },
  ppo: { title: 'The method has a name', body: 'The walking brain was trained with PPO, published in 2017 and still the everyday choice for teaching legs.', src: a('https://arxiv.org/abs/1707.06347', 'Schulman and others, 2017') },
  mujoco: { title: 'The world inside your browser', body: 'The physics here is MuJoCo, a free engine that robot labs use. Falls, slips and pushes are calculated, not drawn.', src: a('https://mujoco.readthedocs.io/en/stable/overview.html', 'MuJoCo') },
};

// ------------------------------------------------------------------------------ who earns money
export const EARN = [
  { who: 'Intuitive', does: 'A surgeon sits at a console and steers tiny robot arms inside a patient.', big: '$10.06 billion', unit: 'in sales, 2025 (early figure)', src: ['https://www.sec.gov/Archives/edgar/data/1035267/000103526726000003/q425ex-991q4prexreleaseq4o.htm', 'company filing, January 2026'] },
  { who: 'Symbotic', does: 'Hundreds of small robots store and fetch boxes in warehouses.', big: '$2.8 billion', unit: 'in sales, year to September 2026', src: ['https://www.sec.gov/Archives/edgar/data/0001837240/000183724026000047/q4268-k_ex991.htm', 'company filing'] },
  { who: 'FANUC', does: 'Big yellow arms that weld, lift and assemble in factories.', big: '¥378.6 billion', unit: 'in robot sales, year to March 2026', src: ['https://www.fanuc.co.jp/en/ir/announce/pdf/2026/financialresult202603_e.pdf', 'company results'] },
  { who: 'Roborock', does: 'Vacuums your floor and tries not to eat your socks.', big: '5.8 million', unit: 'cleaning robots shipped, 2025', src: ['https://view.asiae.co.kr/en/article/2026042909530114757', 'Asia Business Daily, April 2026'] },
  { who: 'Amazon', does: 'Carries shelves, sorts parcels, never asks for a tea break.', big: '1 million +', unit: 'robots at work in its warehouses, April 2026', src: ['https://www.aboutamazon.com/news/company-news/amazon-ceo-andy-jassy-2025-letter-to-shareholders', 'letter to shareholders'] },
  { who: 'Waymo', does: 'A taxi with nobody in the driving seat.', big: 'over 500,000', unit: 'trips every week, November 2026', src: ['https://techcrunch.com/2026/11/17/waymo-suspends-freeway-rides-nationwide-after-california-dmv-order/', 'TechCrunch, November 2026'] },
  { who: 'Unitree', does: 'Cheap robot dogs, and humanoids that can dance.', big: 'RMB 1.7 billion', unit: 'in sales, 2025. It joined the stock market in August 2026', src: ['https://english.sse.com.cn/news/newsrelease/voice/c/c_20260811_10828578.shtml', 'Shanghai Stock Exchange'] },
  { who: 'UBTech', does: 'Humanoids for factories, robots for schools.', big: 'RMB 2.0 billion', unit: 'in sales, 2025. It still lost RMB 790 million', src: ['https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0331/2026033102607.pdf', 'annual results'] },
];

// ----------------------------------------------------------------- who raises money (millions of dollars)
export const RAISE = [
  { who: 'Physical Intelligence', does: 'One brain meant to run many kinds of robot.', m: 1500, when: 'reported December 2026', src: ['https://siliconangle.com/2026/12/16/physical-intelligence-a-startup-building-ai-brains-for-real-world-robots-raises-1-5b-in-funding/', 'SiliconANGLE'] },
  { who: 'Skild AI', does: 'Robot software that adapts to different bodies.', m: 1400, when: 'January 2026', src: ['https://www.techcrunch.com/2026/01/14/robotic-software-maker-skild-ai-hits-14b-valuation/', 'TechCrunch'] },
  { who: 'NEURA Robotics', does: 'Robots that sense and learn. Germany.', m: 1400, when: 'June 2026, "up to"', src: ['https://thenextweb.com/news/neura-robotics-1-4b-series-c-physical-ai', 'The Next Web'] },
  { who: 'Figure', does: 'General-purpose humanoids.', m: 1000, when: 'September 2025, "over"', src: ['https://figure.ai/news/series-c', 'Figure'] },
  { who: 'Apptronik', does: 'Apollo, a humanoid for warehouses and factories.', m: 520, when: 'February 2026', src: ['https://techcrunch.com/2026/02/11/humanoid-robot-startup-apptronik-has-now-raised-935m-at-a-5b-valuation/', 'TechCrunch'] },
  { who: 'Galbot', does: 'Humanoids trained on simulated practice plus real recordings. China.', m: 362, when: 'March 2026', src: ['https://www.caixinglobal.com/2026-03-03/galbot-raises-362-million-in-fresh-funding-eyes-hong-kong-ipo-102418742.html', 'Caixin'] },
  { who: 'Sunday', does: 'Memo, a home robot for laundry and clearing tables.', m: 165, when: 'March 2026', src: ['https://techcrunch.com/2026/03/12/humanoid-robotics-maker-sunday-reaches-1-15b-valuation-to-build-household-robots/', 'TechCrunch'] },
  { who: 'Humyn Labs', does: 'Films people doing chores, so robots can learn from it. Bengaluru.', m: 47, when: 'November 2026', src: ['https://techcrunch.com/2026/11/18/accel-backs-indias-humyn-labs-to-supply-training-data-needed-by-u-s-robotics-ai-developers/', 'TechCrunch'] },
  { who: 'General Autonomy', does: 'Humanoids and robot dogs. Bengaluru.', m: 3.3, when: 'May 2026', src: ['https://inc42.com/buzz/exclusive-robotics-startup-general-autonomy-raises-₹32-cr-at-₹280-cr-valuation/', 'Inc42'] },
];

// ------------------------------------------------------------------------------ the whole field
export const FIELD = {
  working: 5079078,
  bars: [['China', 354226], ['United States', 38428], ['Japan', 36219], ['India', 10500]], // new factory robots in 2025
  src: a('https://ifr.org/ifr-press-releases/news/five-million-robots-now-operate-in-factories-globally', 'International Federation of Robotics, World Robotics 2026'),
  venture: 'Startups raised $15 billion in all of 2025. In 2026 they had passed that by June.',
  ventureSrc: a('https://news.crunchbase.com/robotics/startup-venture-funding-surges-2026-data/', 'Crunchbase News, June 2026'),
};

// ------------------------------------------------------------------ the six things everyone is stuck on
export const PROBLEMS = [
  { id: 'data-gap', title: 'Not enough practice', line: 'Chatbots read the internet. There is no internet of picking things up.' },
  { id: 'robot-brain', title: 'One brain, any job', line: 'Today most robots learn one task. The next task starts from zero.' },
  { id: 'sim-to-real', title: 'The computer world is too tidy', line: 'What works in simulation can fall flat on a real floor.' },
  { id: 'touch', title: 'Hands that feel', line: 'Your fingertips know the cup is slipping. Robot fingers mostly don\'t.' },
  { id: 'heavy', title: 'The weight trap', line: 'Stronger motors weigh more, so you need stronger motors.' },
  { id: 'reliability', title: 'Doing it a thousand times', line: 'A demo has to work once. A job has to work all day.' },
];

// ------------------------------------------------------------------------------ prices
// Shop prices noted in the Krux Lab component list (one piece each, rupees).
export const PRICE = { esp32: 455, cam: 969, pca: 249, mg996r: 259, sg90: 182, mpu: 127, pir: 70, iron: 3650, solder: 369, meter: 1279 };
