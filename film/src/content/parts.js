// Plain-language notes for every part of the G1. Numbers are not written here:
// the inspector reads mass, limits and torque from the model at runtime.

const SIDE = (name) => (name.startsWith('left_') ? 'left' : name.startsWith('right_') ? 'right' : '');

const NOTES = {
  pelvis: {
    title: 'Pelvis',
    kind: 'The base',
    text: "Everything hangs off the pelvis. It is the only part not held by a motor: it floats freely, so the simulator gives it six ways to move (three to slide, three to turn). That is the robot's **floating base**. An inertial sensor (IMU) sits inside it in this model, at the site `imu_in_pelvis`. It feels which way is down and how fast the body is turning.",
    jump: 'In a jump, the pelvis is what you are actually trying to throw upwards.',
  },
  hip_pitch: {
    title: 'Hip, forward and back',
    kind: 'Joint + motor',
    text: 'Swings the thigh forward and back, like taking a step. One of the strongest motors in the legs.',
    jump: 'Drives the crouch and the push. Together with the knee, it decides how much the legs can straighten in the time available.',
  },
  hip_roll: {
    title: 'Hip, out to the side',
    kind: 'Joint + motor',
    text: 'Swings the leg out sideways. It keeps the body from tipping left or right when one foot carries more weight.',
    jump: 'Keeps the take-off symmetric. If the two sides push unevenly, the robot leaves the ground rotating.',
  },
  hip_yaw: {
    title: 'Hip, twist',
    kind: 'Joint + motor',
    text: 'Twists the leg around its own length, pointing the foot left or right.',
    jump: 'Mostly held still in a straight jump. A twisted foot lands badly.',
  },
  knee: {
    title: 'Knee',
    kind: 'Joint + motor',
    text: 'Bends the leg. It can only bend one way: its range starts almost at straight. Shares the highest torque limit in the leg with the hip roll.',
    jump: 'The engine of the jump. Straightening a bent knee fast is what launches the body. Landing is the reverse: the knee has to absorb the fall.',
  },
  ankle_pitch: {
    title: 'Ankle, toes up and down',
    kind: 'Joint + motor',
    text: "Tips the foot up and down. Small motor, big job: it shifts the pressure between heel and toe, which is how the robot keeps its balance while standing.",
    jump: 'The last push off the toes, and the first contact on landing.',
  },
  ankle_roll: {
    title: 'Ankle, side to side',
    kind: 'Joint + motor',
    text: 'Rolls the foot left and right so the sole can stay flat on the floor. Its range is small on purpose.',
    jump: 'Lands the foot flat. A foot that lands on its edge rolls the whole robot over.',
  },
  waist_yaw: {
    title: 'Waist, twist',
    kind: 'Joint + motor',
    text: 'Turns the upper body left and right on the hips.',
    jump: 'Can be used to cancel unwanted spin in the air.',
  },
  waist_roll: {
    title: 'Waist, lean sideways',
    kind: 'Joint + motor',
    text: 'Leans the upper body left and right.',
    jump: 'Small corrections to keep the centre of mass over the feet.',
  },
  waist_pitch: {
    title: 'Waist, bow',
    kind: 'Joint + motor',
    text: 'Leans the upper body forward and back.',
    jump: 'Humans bend forward in a crouch and straighten while pushing. Same here.',
  },
  torso: {
    title: 'Torso',
    kind: 'The heaviest part',
    text: "The single heaviest piece of the robot in this model. It has a second IMU, at `imu_in_torso`. Because so much mass sits high up, it largely decides where the robot's centre of mass is.",
    jump: 'You are not lifting legs. You are lifting this.',
  },
  shoulder_pitch: {
    title: 'Shoulder, forward and back',
    kind: 'Joint + motor',
    text: 'Swings the arm forward and back.',
    jump: 'Swinging the arms upward during the push adds speed. Athletes do it; so can robots.',
  },
  shoulder_roll: {
    title: 'Shoulder, out to the side',
    kind: 'Joint + motor',
    text: 'Raises the arm out to the side. This is the main joint in a wave.',
    jump: 'Arms out widen the body and slow its spin, like a skater opening their arms.',
  },
  shoulder_yaw: {
    title: 'Shoulder, twist',
    kind: 'Joint + motor',
    text: 'Rotates the upper arm around its own length.',
    jump: 'Mostly along for the ride.',
  },
  elbow: {
    title: 'Elbow',
    kind: 'Joint + motor',
    text: 'Bends the forearm.',
    jump: 'Bent elbows keep the arms compact so they swing faster.',
  },
  wrist_roll: { title: 'Wrist, roll', kind: 'Joint + motor', text: 'Rolls the hand.', jump: 'Not used in a jump.' },
  wrist_pitch: {
    title: 'Wrist, up and down',
    kind: 'Joint + motor',
    text: 'Tips the hand up and down. One of the weakest motors on the robot.',
    jump: 'Not used in a jump.',
  },
  wrist_yaw: {
    title: 'Wrist, side to side',
    kind: 'Joint + motor',
    text: 'Tips the hand left and right. Also one of the weakest motors.',
    jump: 'Not used in a jump.',
  },
};

export function partInfo(bodyName) {
  if (bodyName === 'pelvis') return { ...NOTES.pelvis, side: '' };
  if (bodyName === 'torso_link') return { ...NOTES.torso, side: '' };
  const side = SIDE(bodyName);
  const key = bodyName.replace(/^(left|right)_/, '').replace(/_link$/, '');
  const n = NOTES[key];
  if (!n) return { title: bodyName, kind: 'Part', text: '', jump: '', side };
  return { ...n, side, title: side ? `${n.title} (${side})` : n.title };
}

// Group actuators for UI: legs, waist, arms.
export function limbOf(name) {
  if (/hip|knee|ankle/.test(name)) return 'legs';
  if (/waist/.test(name)) return 'waist';
  return 'arms';
}
