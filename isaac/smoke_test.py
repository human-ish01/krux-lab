"""Headless Isaac Sim smoke test: start the app with no window, drop a cube under real
physics, check it lands on the ground, print the GPU and timings.

    isaac\\.venv\\Scripts\\python isaac\\smoke_test.py

First run: Isaac Sim asks you to accept NVIDIA's licence (type Yes), and it builds its
shader cache, which can take several minutes. Later runs are faster.
"""
import sys
import time

t_start = time.perf_counter()
from isaacsim import SimulationApp  # noqa: E402

app = SimulationApp({"headless": True})
t_boot = time.perf_counter() - t_start

# Omniverse imports only work after SimulationApp exists.
import omni.timeline  # noqa: E402
import omni.usd  # noqa: E402
from pxr import Gf, UsdGeom, UsdPhysics  # noqa: E402

stage = omni.usd.get_context().get_stage()
UsdGeom.SetStageUpAxis(stage, UsdGeom.Tokens.z)
UsdGeom.SetStageMetersPerUnit(stage, 1.0)
scene = UsdPhysics.Scene.Define(stage, "/World/physicsScene")
scene.CreateGravityDirectionAttr(Gf.Vec3f(0, 0, -1))
scene.CreateGravityMagnitudeAttr(9.81)

ground = UsdGeom.Cube.Define(stage, "/World/ground")
ground.CreateSizeAttr(1.0)
UsdGeom.XformCommonAPI(ground).SetScale(Gf.Vec3f(10, 10, 0.1))
UsdGeom.XformCommonAPI(ground).SetTranslate(Gf.Vec3d(0, 0, -0.05))
UsdPhysics.CollisionAPI.Apply(ground.GetPrim())

cube = UsdGeom.Cube.Define(stage, "/World/cube")
cube.CreateSizeAttr(0.2)
UsdGeom.XformCommonAPI(cube).SetTranslate(Gf.Vec3d(0, 0, 2.0))
UsdPhysics.CollisionAPI.Apply(cube.GetPrim())
UsdPhysics.RigidBodyAPI.Apply(cube.GetPrim())
UsdPhysics.MassAPI.Apply(cube.GetPrim()).CreateMassAttr(1.0)


def cube_z():
    try:
        from omni.physx import get_physx_interface
        return float(get_physx_interface().get_rigidbody_transformation("/World/cube")["position"][2])
    except Exception:  # noqa: BLE001 - fall back to USD
        m = UsdGeom.Xformable(cube.GetPrim()).ComputeLocalToWorldTransform(0)
        return float(m.ExtractTranslation()[2])


timeline = omni.timeline.get_timeline_interface()
timeline.play()
z0 = None
t_sim = time.perf_counter()
steps = 240
for i in range(steps):
    app.update()
    if i == 1:
        z0 = cube_z()
t_sim = time.perf_counter() - t_sim
z1 = cube_z()
timeline.stop()

try:
    import carb
    gpu = carb.settings.get_settings().get("/renderer/activeGpu")
except Exception:  # noqa: BLE001
    gpu = None
try:
    import torch
    gpu_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else "torch sees no CUDA"
except Exception as e:  # noqa: BLE001
    gpu_name = f"torch not importable ({e})"

print("=" * 60)
print(f"boot {t_boot:.1f} s | {steps} app updates in {t_sim:.1f} s")
print(f"cube height: start {z0:.3f} m -> end {z1:.3f} m (expected end about 0.10 m)")
print(f"torch GPU: {gpu_name} | renderer activeGpu setting: {gpu}")
ok = z0 is not None and z0 > 1.5 and 0.05 < z1 < 0.2
print("PASS: cube fell and landed under physics" if ok else "FAIL: cube did not fall and land")
print("=" * 60)
app.close()
sys.exit(0 if ok else 1)
