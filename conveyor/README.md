# Conveyor counter, Step 1

Video file in, trusted part count out, suspect parts sent to a phone for a yes/no that
teaches the model. Built to the architecture in the project library
(`kruxlab/conveyor-counter-architecture.html`, revision 1, 20 Dec 2026).

## Run it (PowerShell, from `krux-lab\conveyor`)

The environment is already installed in `.venv` (Python 3.11.16).

```powershell
.venv\Scripts\python tools\make_sample_video.py
```

```powershell
.venv\Scripts\python tools\smoke_gpu.py
```

```powershell
.venv\Scripts\python run.py
```

Then open http://localhost:8000 (dashboard). On the phone, same Wi-Fi:
`http://<this PC's IP>:8000/review`. Find the IP with `ipconfig` (the IPv4 line of the Wi-Fi adapter).
Windows Firewall may ask to allow Python on private networks the first time; allow it for the phone to connect.

Use your own clip: `.venv\Scripts\python run.py --source data\my_clip.mp4`. Put videos in `data\` (git-ignored).

## Where each box of the architecture lives

| Architecture box | File | State |
|---|---|---|
| Video file, Frame ingest, Preprocess (ROI) | `counter/ingest.py` | done |
| YOLO detector + ByteTrack tracker | `counter/perceive.py` | done (YOLO26n, `tracker="bytetrack.yaml"`) |
| Count line | `counter/countline.py` | done (21/21 on val_s2, 34/34 on val_dents) |
| Anomaly scorer | `counter/anomaly.py` `AnomalyScorer.score` | done: PatchCore-style patch k-NN; dents 10/10, false alarms 0/24 on val_dents |
| Normal memory bank, model snapshot | `counter/anomaly.py` `MemoryBank` | done (GPU tensor, saved to `data/memory_bank.npy`) |
| Model updater | `counter/updater.py` | done (thread, appends embedding on "not a defect") |
| SQLite (parts, reviews, cycles) | `counter/store.py` | done (`data/counter.db`), pattern from `sentowl/sentowl/store.py` |
| Crop store | `data/crops/` | done |
| FastAPI + SSE | `counter/api.py` | done, endpoints exactly as drawn |
| Live dashboard / Review app | `web/dashboard.html`, `web/review.html` | done |
| Pipeline thread tying steps 1 to 9 | `counter/pipeline.py` | done |

All boxes are filled (Manish asked for the count line and anomaly score to be written for him, 2026-12-20).

Rebuild the good-carton bank and threshold: `.venv\Scripts\python tools\build_bank.py data\isaac_belt\train_s1`
Score any Isaac run: `.venv\Scripts\python tools\eval_count.py data\isaac_belt\val_dents`
Retrain the detector: `.venv\Scripts\python train_cartons.py`

Settings are in `config.json` (count line position, YOLO weights and confidence,
anomaly threshold, seed folder for good images, port).

## What was measured on 2026-12-20 (this PC)

- `tools/smoke_gpu.py`: torch 2.11.0+cu128 sees the RTX 5060 Ti (compute capability 12.0).
  4096×4096 matmul 8.3 ms on GPU vs 385.6 ms on CPU. YOLO26n weights on `cuda:0`,
  18.3 ms per frame (55 fps) over 100 frames, peak 99 MiB GPU memory. PASS.
- `run.py` on the sample clip: pipeline ran at 29.5 fps (the clip's own 30 fps, played in real time),
  every endpoint answered (`/api/counts`, `/api/frame.jpg`, `/api/stream`, `/api/review/next` → 204, `/review`).
  Screenshot: `dashboard_first_run.jpg`.
- Sample clip ground truth (`data/sample_conveyor.truth.json`): 19 cartons cross the middle, 3 of them dented.

## First wall, already visible

**YOLO tracked 0 boxes in 100 frames of the sample clip.** The off-the-shelf model was
trained on COCO's 80 everyday classes, and "carton on a belt" is not one of them. So with
the defaults, nothing reaches the count line. That is the first bottleneck to put in
`BOTTLENECKS.md`, with your prediction, before trying fixes.

## Labelled cartons from Isaac Sim

`isaac\belt_scene.py` renders a physics belt and writes YOLO-format labels (see `isaac\README.md`).
Two runs exist: `data\isaac_belt\train_s1` (120 s, seed 1) and `data\isaac_belt\val_s2`
(40 s, seed 2, held out). `isaac_cartons.yaml` points YOLO at them. Each run also has a
`belt.mp4` with its own `truth.json`, which Step 1 can read directly:

```powershell
.venv\Scripts\python run.py --source data\isaac_belt\val_s2\belt.mp4
```

What to do with the labelled images is the fix for the current wall, so it's your call.

## Not set up, and why

- **No real conveyor video was downloaded.** Free stock sites need sign-up or a licence check,
  so `tools/make_sample_video.py` draws a synthetic clip with known ground truth instead.
  Drop any real clip in `data\` and pass `--source`.
- **MVTec AD was not downloaded.** It is several GB and its licence is non-commercial
  (CC BY-NC-SA 4.0). When you want it, download it yourself from https://www.mvtec.com/company/research/datasets/mvtec-ad,
  point `seed_good_dir` in `config.json` at one category's `train/good` folder, delete
  `data/memory_bank.npy`, and restart.
- No login or TLS: Step 1 stays on the LAN, as the architecture says.

## Re-create the environment from scratch

```powershell
uv venv .venv --python 3.11
```

```powershell
uv pip install --python .venv\Scripts\python.exe torch torchvision --index-url https://download.pytorch.org/whl/cu128
```

```powershell
uv pip install --python .venv\Scripts\python.exe -r requirements.txt
```

The cu128 index matters: RTX 50-series (Blackwell) cards need CUDA 12.8 or newer builds of PyTorch.
