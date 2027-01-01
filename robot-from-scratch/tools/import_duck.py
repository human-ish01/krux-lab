"""Bring the real Duck13 robot into this course.

    python tools/import_duck.py [path to wonderduck/duck13]

Reads (never writes) the robot's own project and makes three files in public/duck/:
  parts.json  every part, screw and build step, straight from the assembly checker
  duck.xml    the physics model, with the display meshes taken out (the page draws parts.json instead)
  walk.json   the walking policy that was trained for 4000 rounds: its layers as plain numbers
Only needs numpy.
"""
import base64
import json
import os
import shutil
import sys
import xml.etree.ElementTree as ET

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "duck")
DUCK = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Desktop/Projects/duckrobot/wonderduck/duck13")


def physics():
    root = ET.parse(os.path.join(DUCK, "duck13.xml")).getroot()
    root.find("compiler").attrib.pop("meshdir", None)
    root.remove(root.find("asset"))
    for body in root.iter("body"):
        for g in list(body.findall("geom")):
            if g.get("type") == "mesh":
                body.remove(g)
            elif g.get("name", "").endswith("_foot_collision"):      # same contact settings as in training
                g.attrib.update(friction="0.8", condim="3", priority="1")
            elif g.get("contype") == "0" and g.get("group") == "3":
                g.set("condim", "1")
    root.insert(1, ET.fromstring('<option timestep="0.005" integrator="implicitfast" iterations="10" ls_iterations="20"/>'))
    root.find("worldbody").insert(0, ET.fromstring('<geom name="floor" type="plane" size="0 0 0.1"/>'))
    root.append(ET.fromstring('<sensor><gyro name="gyro" site="imu"/><velocimeter name="velocity" site="imu"/>'
                              '<framequat name="orientation" objtype="site" objname="imu"/></sensor>'))
    ET.indent(root)
    with open(os.path.join(OUT, "duck.xml"), "w", encoding="utf-8") as f:
        f.write(ET.tostring(root, encoding="unicode") + "\n")


# --- a tiny ONNX reader: just enough protobuf to pull the named weight tables out -----------------
def fields(b):
    i = 0

    def varint():
        nonlocal i
        v = s = 0
        while True:
            c = b[i]
            i += 1
            v |= (c & 127) << s
            s += 7
            if c < 128:
                return v
    while i < len(b):
        key = varint()
        kind = key & 7
        if kind == 0:
            v = varint()
        elif kind == 1:
            v = b[i:i + 8]
            i += 8
        elif kind == 2:
            n = varint()
            v = b[i:i + n]
            i += n
        else:
            v = b[i:i + 4]
            i += 4
        yield key >> 3, v


def policy():
    runs = os.path.join(DUCK, "logs", "rsl_rl", "duck13_velocity")
    run = sorted(os.listdir(runs))[-1]                                 # the full 4000-round run
    blob = open(os.path.join(runs, run, run + ".onnx"), "rb").read()
    graph = next(v for k, v in fields(blob) if k == 7)
    table, meta = {}, {}
    for k, v in fields(graph):
        if k == 5:                                                    # initializer: a weight table
            dims, name, raw = [], "", b""
            for fk, fv in fields(v):
                if fk == 1:
                    dims.append(fv if isinstance(fv, int) else None)
                elif fk == 8:
                    name = fv.decode()
                elif fk == 9:
                    raw = fv
            table[name] = np.frombuffer(raw, "<f4").reshape(dims)
    for k, v in fields(blob):
        if k == 14:
            kv = dict(fields(v))
            meta[kv[1].decode()] = kv[2].decode()
    std = next(v for n, v in table.items() if n.startswith("onnx::Div"))
    flat = lambda a: base64.b64encode(np.asarray(a, "<f4").tobytes()).decode()
    out = {"joints": meta["joint_names"].split(","), "home": [float(x) for x in meta["default_joint_pos"].split(",")],
           "scale": 0.25, "obs": meta["observation_names"].split(","),
           "mean": flat(table["obs_normalizer._mean"]), "std": flat(std),
           "layers": [{"in": table[f"mlp.{i}.weight"].shape[1], "out": table[f"mlp.{i}.weight"].shape[0],
                       "w": flat(table[f"mlp.{i}.weight"]), "b": flat(table[f"mlp.{i}.bias"])} for i in (0, 2, 4, 6)]}
    json.dump(out, open(os.path.join(OUT, "walk.json"), "w"))
    print(run, meta.get("action_scale", "")[:60], [(l["in"], l["out"]) for l in out["layers"]],
          sum(l["in"] * l["out"] + l["out"] for l in out["layers"]), "numbers")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    shutil.copy(os.path.join(DUCK, "assembly", "data.json"), os.path.join(OUT, "parts.json"))
    physics()
    policy()
    lic = os.path.join(DUCK, "..", "odm_source")
    for f in ("LICENSE-Apache-2.0", "NOTICE.md"):
        shutil.copy(os.path.join(lic, f), os.path.join(OUT, f))
