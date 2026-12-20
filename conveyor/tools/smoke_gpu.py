"""Prove the GPU is used: CUDA visible, a matmul timed on GPU vs CPU, YOLO tracking on the GPU.

    python tools\\smoke_gpu.py
"""
import sys
import time
from pathlib import Path

import cv2
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def timed(fn, n):
    fn()
    if torch.cuda.is_available():
        torch.cuda.synchronize()
    t = time.perf_counter()
    for _ in range(n):
        fn()
    if torch.cuda.is_available():
        torch.cuda.synchronize()
    return (time.perf_counter() - t) / n


def main():
    print("torch", torch.__version__, "| built for CUDA", torch.version.cuda)
    if not torch.cuda.is_available():
        sys.exit("FAIL: torch.cuda.is_available() is False")
    print("GPU:", torch.cuda.get_device_name(0), "| compute capability", torch.cuda.get_device_capability(0))

    a_gpu = torch.randn(4096, 4096, device="cuda")
    a_cpu = a_gpu.cpu()
    g = timed(lambda: a_gpu @ a_gpu, 20)
    c = timed(lambda: a_cpu @ a_cpu, 3)
    print(f"4096x4096 matmul: GPU {g*1000:.1f} ms, CPU {c*1000:.1f} ms, GPU {c/g:.0f}x faster")

    from counter.perceive import Perceiver
    video = ROOT / "data" / "sample_conveyor.mp4"
    cap = cv2.VideoCapture(str(video))
    ok, frame = cap.read()
    if not ok:
        sys.exit(f"FAIL: no frame from {video}; run tools\\make_sample_video.py first")
    p = Perceiver("yolo26n.pt", device=0)
    frames = [frame]
    for _ in range(99):
        ok, f = cap.read()
        if ok:
            frames.append(f)
    torch.cuda.reset_peak_memory_stats()
    p.track(frames[0])  # warm-up
    t = time.perf_counter()
    n_tracks = 0
    for f in frames:
        tracks, _ = p.track(f)
        n_tracks += len(tracks)
    dt = (time.perf_counter() - t) / len(frames)
    # Ultralytics moves a copy of the weights into its predictor; that copy is what runs.
    dev = next(p.model.predictor.model.model.parameters()).device
    print(f"YOLO weights on: {dev} | {dt*1000:.1f} ms per frame ({1/dt:.0f} fps) over {len(frames)} frames"
          f" | peak GPU memory {torch.cuda.max_memory_allocated()/2**20:.0f} MiB")
    print(f"tracked boxes summed over those frames: {n_tracks}")
    if dev.type != "cuda":
        sys.exit("FAIL: YOLO is not on the GPU")
    print("PASS: GPU is used")


if __name__ == "__main__":
    main()
