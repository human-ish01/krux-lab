# Isaac Sim

NVIDIA Isaac Sim **6.2.0.0**, installed with pip into `isaac\.venv` (Python 3.12.14, about 17.5 GB).
PyTorch 2.11.0+cu128 is in the same environment and sees the RTX 5060 Ti.

Role in the plan: the conveyor counter's test bench. A simulated belt with known parts
(about 1 in 10 defective) gives ground-truth counts and labelled training images, and its
camera feeds the counter's Step 1 pipeline. Later, the same simulator is where the humanoid learns.

## First run: you accept NVIDIA's licence

Isaac Sim asks you to accept the NVIDIA Omniverse licence the first time it starts.
That is your call, so it was left for you. Read it at
https://docs.omniverse.nvidia.com/platform/latest/common/NVIDIA_Omniverse_License_Agreement.html
then, from `krux-lab`:

```powershell
isaac\.venv\Scripts\python isaac\smoke_test.py
```

Type `Yes` at the prompt. The first start builds a shader cache and can take 5 to 15 minutes; later starts are faster.

**Pass looks like:** `cube height: start 2.000 m -> end 0.100 m` and `PASS: cube fell and landed under physics`.

## Why 6.2 and not 5.x

Isaac Sim 6.2 is the current release (checked 2026-12-20 on docs.isaacsim.omniverse.nvidia.com and the
Isaac Lab install guide, which says 5.1 and older are no longer supported). 6.x needs Python 3.12; 5.x needed 3.11.

## Known risks on this PC

- **RAM: 15.9 GB, NVIDIA asks for 32 GB minimum.** Small headless scenes should run;
  large scenes, or rendering plus training at once, may run out of memory. Close the browser
  and other apps before big runs.
- **Windows long paths are off** (`LongPathsEnabled = 0`, changing it needs an admin).
  The install worked without it. If a future install fails on a long path, run this once
  in an admin PowerShell, then reboot:
  `Set-ItemProperty HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem LongPathsEnabled 1`
- Driver 610.88. Some forum reports tie Isaac Sim crashes on RTX 50-series to specific
  driver versions; if the GUI crashes, note the driver version before changing anything.

## Re-create the environment

```powershell
uv venv isaac\.venv --python 3.12
```

```powershell
uv pip install --python isaac\.venv\Scripts\python.exe torch==2.11.0 torchvision --index-url https://download.pytorch.org/whl/cu128
```

```powershell
$env:UV_HTTP_TIMEOUT="600"; uv pip install --python isaac\.venv\Scripts\python.exe "isaacsim[all,extscache]==6.2.0.0" --extra-index-url https://pypi.nvidia.com --index-strategy unsafe-best-match
```

The long timeout matters: the first attempt on 2026-12-20 failed when one wheel timed out at the default.
