"""Boxes: Anomaly scorer + Normal memory bank + Model snapshot.

The plumbing is done: a pretrained feature extractor on the GPU that turns a crop into
one vector, and a bank that holds vectors, grows, and saves to memory_bank.npy.

YOURS TO WRITE: AnomalyScorer.score(). It is the "learn normal, flag distance" idea.
Contract: score(crop_bgr) -> float, higher = less like anything in the bank.
Until written, every part scores 0.0 (verdict "good").
"""
from pathlib import Path

import cv2
import numpy as np
import torch
import torchvision


class Embedder:
    """Crop -> 512-number vector, using ResNet-18 pretrained on ImageNet (torchvision)."""

    def __init__(self, device="cuda"):
        self.device = device
        weights = torchvision.models.ResNet18_Weights.DEFAULT
        net = torchvision.models.resnet18(weights=weights)
        net.fc = torch.nn.Identity()
        self.net = net.eval().to(device)
        self.mean = torch.tensor([0.485, 0.456, 0.406], device=device).view(1, 3, 1, 1)
        self.std = torch.tensor([0.229, 0.224, 0.225], device=device).view(1, 3, 1, 1)

    @torch.no_grad()
    def __call__(self, crop_bgr):
        rgb = cv2.cvtColor(cv2.resize(crop_bgr, (224, 224)), cv2.COLOR_BGR2RGB)
        x = torch.from_numpy(rgb).to(self.device).permute(2, 0, 1)[None].float() / 255
        return self.net((x - self.mean) / self.std)[0]  # shape (512,), on the GPU


class MemoryBank:
    def __init__(self, path, device="cuda"):
        self.path = Path(path)
        self.device = device
        self.vectors = torch.empty((0, 512), device=device)
        if self.path.exists():
            self.vectors = torch.from_numpy(np.load(self.path)).to(device)

    def __len__(self):
        return self.vectors.shape[0]

    def append(self, vec):
        self.vectors = torch.cat([self.vectors, vec[None]], dim=0)

    def save(self):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        np.save(self.path, self.vectors.cpu().numpy())

    def seed_from_folder(self, folder, embedder):
        """Step 0: fill the bank from images of good parts (e.g. MVTec AD 'train/good')."""
        n = 0
        for p in sorted(Path(folder).glob("*.*")):
            img = cv2.imread(str(p))
            if img is not None:
                self.append(embedder(img))
                n += 1
        return n


class AnomalyScorer:
    def __init__(self, embedder, bank, threshold):
        self.embedder = embedder
        self.bank = bank
        self.threshold = threshold

    def score(self, crop_bgr):
        # TODO(Manish): embed the crop, compare it with self.bank.vectors, return a distance.
        return 0.0

    def verdict(self, score):
        return "suspect" if score > self.threshold else "good"
