# Policy contract: what a trained jump brain must look like

The film's finale (Act 8) loads a trained policy and runs it in the browser on
the same G1 model. Any training setup (mjlab, Isaac Lab, MuJoCo Playground)
can produce it, as long as it matches this contract exactly.

## Files

```
public/policies/hero_jump.onnx      the network
public/policies/hero_jump.json      metadata (below)
public/policies/hero_jump.metrics.json   optional: real training curve
```

## Model and timing

- Robot: `public/models/g1/scene.xml` (MuJoCo Menagerie `unitree_g1`, commit 79a68d4).
- Physics time step: 0.002 s (as in the model file).
- Policy runs every `decimation` physics steps (default 10, i.e. 50 Hz).
- Joint order: the 29 actuators in the model's order (`left_hip_pitch_joint` … `right_wrist_yaw_joint`).

## Observation (float32, shape `[1, 96]`, input name `obs`)

| Slice | Size | Meaning |
|---|---|---|
| 0:3 | 3 | Pelvis angular velocity in the pelvis frame (rad/s): sensor `imu-pelvis-angular-velocity` |
| 3:6 | 3 | Gravity direction in the pelvis frame (unit vector) |
| 6:35 | 29 | Joint positions minus `default_qpos` (rad) |
| 35:64 | 29 | Joint velocities (rad/s) |
| 64:93 | 29 | Previous action (raw network output) |
| 93:96 | 3 | Jump command: `[go, sin(2πφ), cos(2πφ)]`, where `go` is 0 before the jump is triggered and 1 after, and `φ = clamp(t_since_go / jump_duration, 0, 1)` |

Each block may be multiplied by a scale given in `obs_scales` (default 1).

## Action (float32, shape `[1, 29]`, output name `actions`)

Joint target = `default_qpos + action_scale * action`, sent to position
motors with stiffness `kp[i]` and damping `kd[i]` (these override the model
file's 500 / damping), torque clamped to the model's force range.

## `hero_jump.json`

```json
{
  "name": "hero_jump",
  "trained_with": "mjlab x.y.z, commit ...",
  "decimation": 10,
  "jump_duration": 2.0,
  "action_scale": 0.25,
  "default_qpos": [29 numbers],
  "kp": [29 numbers],
  "kd": [29 numbers],
  "obs_scales": {"ang_vel": 1, "gravity": 1, "qpos": 1, "qvel": 1, "last_action": 1, "command": 1},
  "start_keyframe": "stand",
  "eval": {"trials": 50, "landed": 0, "note": "fill in from your own evaluation"}
}
```

The `eval` block is shown on screen as-is, so it must be a real measurement.

## `hero_jump.metrics.json` (optional)

```json
{ "reward": [mean episode reward per training iteration, in order], "x_label": "iteration" }
```

Shown as the real training curve in Acts VII and VIII.

## Testing the runtime without a trained policy

`tools/make_test_policy.py` writes a random-weight network that follows this
contract to `tools/fixtures/` (never to `public/policies/`), and
`node tools/test-policy-runtime.mjs` runs it on the simulated G1. As of
2026-12-01 it made 152 decisions in 3.02 simulated seconds (one every 20 ms)
at about 0.07 ms each, and the untrained robot fell at 1.76 s, as expected.
