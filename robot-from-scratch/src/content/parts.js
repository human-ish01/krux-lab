// The shopping bag: every bought part in the duck, in plain words, and what happens without it.
// `out` is what the lab does to the live duck when the reader pulls the part (labs/parts.js).
import { PRICE } from './facts.js';

export const BAG = [
  {
    id: 'servo', comps: ['sv_left_knee', 'horn_left_knee'], name: 'MG996R servo', kind: 'Muscle', count: 8, price: PRICE.mg996r, page: 'servo',
    what: 'A motor, a stack of gears and a tiny checker in one box. You say an angle, it goes there and stays there.',
    job: 'Eight of these carry the whole body: two at each hip, one in each knee, one in each ankle.',
    out: 'knee', gone: 'One loose knee, and down it goes. A leg is a stack of joints, and each one holds up everything above it.',
  },
  {
    id: 'small', comps: ['sv_head_yaw', 'horn_head_yaw'], name: 'SG90 and MG90S servos', kind: 'Small muscle', count: 5, price: PRICE.sg90, priceOf: 'an SG90', page: 'servo',
    what: 'The same idea, nine to thirteen grams. The MG90S is the one with metal gears inside.',
    job: 'They turn the head, nod it, lift the neck, and swing each leg in and out a little.',
    out: 'neck', gone: 'The legs are fine. The head just flops. Notice how much less alive it looks when the head stops moving.',
  },
  {
    id: 'esp32', comps: ['comp_esp32_devkit'], name: 'ESP32', kind: 'Brain', count: 1, price: PRICE.esp32, page: 'esp32',
    what: 'A whole small computer, with Wi-Fi, for about the price of a pizza. It runs one program, over and over, from the moment it gets power.',
    job: 'It reads the senses, decides, and tells every muscle where to be, fifty times a second.',
    out: 'brain', gone: 'It froze mid-breath. The muscles keep holding the last angle they heard, because nobody is telling them anything new.',
  },
  {
    id: 'pca', comps: ['comp_pca9685'], name: 'PCA9685 servo driver', kind: 'Nerve hub', count: 1, price: PRICE.pca, page: 'pwm',
    what: 'A helper that does one boring thing very well: it keeps up to 16 servo signals going, perfectly on time.',
    job: 'Thirteen servos plug in here. The brain says "knee, 57 degrees" once, and this board repeats it to the knee fifty times a second.',
    out: 'driver', gone: 'The face is still awake, but no muscle hears a thing. All that thinking and no way to move.',
  },
  {
    id: 'mpu', comps: ['comp_imu_mpu6050'], name: 'MPU6050 motion sensor', kind: 'Balance', count: 1, price: PRICE.mpu, page: 'imu', live: 'tilt',
    what: 'Your inner ear, on a board the size of a stamp. It feels which way is down and how fast it is turning.',
    job: 'It is how the duck knows it is tipping over. You will use it to teach balance.',
    out: 'ear', gone: 'Look at that face. It is lying on the floor and it has no idea.',
  },
  {
    id: 'pir', comps: ['comp_pir_hcsr501'], name: 'HC-SR501 motion detector', kind: 'Hunch', count: 1, price: PRICE.pir, page: 'pir', live: 'wave',
    what: 'The white dome from hallway lights that switch on when you walk in. It notices warm things that move.',
    job: 'It sits in the chest and wakes the duck when somebody comes near.',
    out: 'pir', gone: 'You are right there, waving, and it sleeps on.',
  },
  {
    id: 'cam', comps: ['comp_esp32cam'], name: 'ESP32-CAM', kind: 'Eye', count: 1, price: PRICE.cam, page: null,
    what: 'A camera with its own small brain. It sends pictures over Wi-Fi, so it needs only two wires: power and ground.',
    job: 'It looks out through a small hole in the face plate, so the duck can turn towards you.',
    out: 'cam', gone: 'It still moves its head. It just isn\'t looking at you any more. Funny how you can tell.',
  },
  {
    id: 'oled', comps: ['comp_oled13'], name: '1.3 inch OLED display', kind: 'Face', count: 1, price: null, page: 'i2c',
    what: '128 by 64 dots of light. Each dot is on or off, and that is enough for a face.',
    job: 'Its eyes. Two blocks and a blink, and people start talking to it.',
    out: 'face', gone: 'Same robot, same everything. No face, and now it\'s a machine again.',
  },
  {
    id: 'voice', comps: ['comp_speaker_40'], name: 'VC-02 voice board and speaker', kind: 'Ears and voice', count: 1, price: null, page: 'uart',
    what: 'A microphone and a chip that knows a list of spoken commands, with a 40 mm speaker to answer.',
    job: 'You say "hello" and it chirps back. The listening happens on the chip. Nothing goes to the internet.',
    out: 'mute', gone: 'It said something just now. You missed it.',
  },
  {
    id: 'power', comps: ['comp_battery_2x18650', 'comp_belly_bay'], name: 'Battery and buck converter', kind: 'Food and stomach', count: 1, price: null, page: 'voltage',
    what: 'Two fat 18650 cells give about 7.4 volts. The buck converter turns that into the steady 6 volts the servos want.',
    job: 'It has to feed eight hungry servos at the same time, so it is rated for 10 amps or more.',
    out: 'power', gone: 'And that is everything. No food, no robot.',
  },
];
