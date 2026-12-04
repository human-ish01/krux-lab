// Runs a trained policy (ONNX) on the simulated G1, following POLICY_CONTRACT.md.
// The network runs at `decimation` physics steps (50 Hz by default). Because
// browser inference is asynchronous, the world is held still (sim.gate) at each
// decision point until the network answers: the policy sees exactly the state
// it was trained to see, with no extra delay.

import { buildObservation, actionToTargets, OBS_SIZE, ACT_SIZE } from './observation.js';

const BASE = import.meta.env?.BASE_URL ?? '/';
let ortPromise = null;

async function getOrt() {
  if (!ortPromise) {
    // The bundler ships the runtime's .wasm next to it; no CDN is used.
    ortPromise = import('onnxruntime-web/wasm').then((ort) => {
      ort.env.wasm.numThreads = 1; // no cross-origin isolation needed
      return ort;
    });
  }
  return ortPromise;
}

// Returns null when the policy files do not exist (the honest "not trained yet" path).
export async function loadPolicy(name = 'hero_jump', dir = `${BASE}policies/`) {
  let meta;
  try {
    const res = await fetch(`${dir}${name}.json`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const type = res.headers.get('content-type') || '';
    if (!type.includes('json')) return null; // dev servers answer unknown paths with index.html
    meta = await res.json();
  } catch {
    return null;
  }
  const check = validateMeta(meta);
  if (check) throw new Error(`${name}.json does not follow POLICY_CONTRACT.md: ${check}`);
  const ort = await getOrt();
  const session = await ort.InferenceSession.create(`${dir}${name}.onnx`, { executionProviders: ['wasm'] });
  let metrics = null;
  try {
    const r = await fetch(`${dir}${name}.metrics.json`, { cache: 'no-cache' });
    if (r.ok && (r.headers.get('content-type') || '').includes('json')) metrics = await r.json();
  } catch {}
  return { name, meta, session, ort, metrics };
}

function validateMeta(m) {
  const need29 = ['default_qpos', 'kp', 'kd'];
  for (const k of need29) if (!Array.isArray(m[k]) || m[k].length !== ACT_SIZE) return `"${k}" must be ${ACT_SIZE} numbers`;
  if (!(m.decimation > 0)) return '"decimation" must be a positive integer';
  if (!(m.action_scale > 0)) return '"action_scale" must be positive';
  if (!(m.jump_duration > 0)) return '"jump_duration" must be positive';
  return null;
}

// Attach a policy to the main world. Returns a handle: { trigger(), detach(), state }.
export function attachPolicy(sim, policy, { onDecision = null } = {}) {
  const { meta, session, ort } = policy;
  const defaultQpos = Float64Array.from(meta.default_qpos);
  const lastAction = new Float32Array(ACT_SIZE);
  const obs = new Float32Array(OBS_SIZE);
  const targets = new Float64Array(ACT_SIZE);
  const inputName = session.inputNames.includes('obs') ? 'obs' : session.inputNames[0];
  const outputName = session.outputNames.includes('actions') ? 'actions' : session.outputNames[0];
  const state = { go: 0, goTime: null, steps: 0, pending: false, ready: false, decisions: 0, lastMs: 0, error: null };

  // gains from the policy's metadata
  sim.kp.set(meta.kp);
  sim.kd.set(meta.kd);
  sim.setMotors(true);

  const phase = () => {
    if (!state.go || state.goTime == null) return 0;
    return Math.max(0, Math.min(1, (sim.time - state.goTime) / meta.jump_duration));
  };

  sim.gate = () => {
    if (state.error) return true;
    if (state.steps % meta.decimation !== 0) return true;
    if (state.ready) return true;
    if (!state.pending) {
      state.pending = true;
      buildObservation(sim, sim.d, {
        defaultQpos,
        lastAction,
        cmd: { go: state.go, phase: phase() },
        scales: meta.obs_scales,
        out: obs,
      });
      const t0 = performance.now();
      session
        .run({ [inputName]: new ort.Tensor('float32', obs, [1, OBS_SIZE]) })
        .then((out) => {
          const a = out[outputName].data;
          for (let i = 0; i < ACT_SIZE; i++) lastAction[i] = a[i];
          actionToTargets(lastAction, defaultQpos, meta.action_scale, sim, targets);
          sim.setTargets(targets);
          state.lastMs = performance.now() - t0;
          state.decisions++;
          state.pending = false;
          state.ready = true;
          onDecision?.(obs, lastAction);
        })
        .catch((e) => {
          state.error = e;
          state.pending = false;
          console.error(e);
        });
    }
    return false;
  };
  const counter = () => {
    state.steps++;
    if (state.steps % meta.decimation === 0) state.ready = false;
  };
  sim.stepListeners.add(counter);

  return {
    state,
    lastAction,
    obs,
    trigger() {
      state.go = 1;
      state.goTime = sim.time;
    },
    rearm() {
      state.go = 0;
      state.goTime = null;
      state.steps = 0;
      state.ready = false;
      lastAction.fill(0);
    },
    detach() {
      sim.gate = null;
      sim.stepListeners.delete(counter);
    },
  };
}
