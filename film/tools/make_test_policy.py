"""Write a RANDOM-weight policy that follows POLICY_CONTRACT.md, for testing the
browser runtime only. It is not trained and must never be shipped as hero_jump.

Usage (from krux-lab/):  .venv/Scripts/python film/tools/make_test_policy.py
"""
import json, pathlib
import numpy as np
import onnx
from onnx import helper, TensorProto, numpy_helper

OUT = pathlib.Path(__file__).parent / "fixtures"
rng = np.random.default_rng(0)
sizes = [96, 64, 64, 29]
nodes, inits = [], []
x = "obs"
for i in range(3):
    W = (rng.standard_normal((sizes[i], sizes[i + 1])) / np.sqrt(sizes[i])).astype(np.float32)
    b = np.zeros(sizes[i + 1], np.float32)
    inits += [numpy_helper.from_array(W, f"W{i}"), numpy_helper.from_array(b, f"b{i}")]
    nodes.append(helper.make_node("MatMul", [x, f"W{i}"], [f"m{i}"]))
    y = "actions" if i == 2 else f"h{i}"
    nodes.append(helper.make_node("Add", [f"m{i}", f"b{i}"], [y if i == 2 else f"a{i}"]))
    if i < 2:
        nodes.append(helper.make_node("Tanh", [f"a{i}"], [y]))
    x = y
graph = helper.make_graph(nodes, "random_test_policy",
    [helper.make_tensor_value_info("obs", TensorProto.FLOAT, [1, 96])],
    [helper.make_tensor_value_info("actions", TensorProto.FLOAT, [1, 29])], inits)
model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)])
model.ir_version = 9
onnx.checker.check_model(model)
OUT.mkdir(exist_ok=True)
onnx.save(model, OUT / "random_test.onnx")
key_ctrl = [0.0] * 15 + [0.2, 0.2, 0, 1.28, 0, 0, 0, 0.2, -0.2, 0, 1.28, 0, 0, 0]
meta = {"name": "random_test", "trained_with": "NOT TRAINED: random weights for runtime tests",
        "decimation": 10, "jump_duration": 2.0, "action_scale": 0.25,
        "default_qpos": key_ctrl, "kp": [100.0] * 29, "kd": [5.0] * 29,
        "obs_scales": {}, "start_keyframe": "stand",
        "eval": {"trials": 0, "landed": 0, "note": "random weights, not evaluated"}}
(OUT / "random_test.json").write_text(json.dumps(meta, indent=2))
print("wrote", OUT / "random_test.onnx")
