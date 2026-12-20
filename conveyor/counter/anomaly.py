"""Boxes: Anomaly scorer + Normal memory bank + Model snapshot.

PatchCore-style "learn normal, flag distance":
  - A pretrained ResNet-18 turns a carton crop into a 14 x 14 grid of patch fingerprints
    (196 patches, 384 numbers each). Each fingerprint describes one small square of the carton.
  - The bank holds patch fingerprints from good cartons only.
  - A new carton's score = the distance from its *most unusual* patch to the nearest good
    patch. A dent is a small local thing, so it must be judged patch by patch: averaged over the
    whole carton it would vanish.
"""
from pathlib import Path

import cv2
import numpy as np
import torch
import torch.nn.functional as F
import torchvision

SIZE = 224  # crops are resized to this before the network


class Embedder:
    """Crop -> (196, 384) patch fingerprints, from ResNet-18 layers 2 and 3 (ImageNet weights)."""

    def __init__(self, device="cuda"):
        self.device = device
        net = torchvision.models.resnet18(weights=torchvision.models.ResNet18_Weights.DEFAULT)
        self.net = net.eval().to(device)
        self.mean = torch.tensor([0.485, 0.456, 0.406], device=device).view(1, 3, 1, 1)
        self.std = torch.tensor([0.229, 0.224, 0.225], device=device).view(1, 3, 1, 1)

    @torch.no_grad()
    def __call__(self, crop_bgr):
        rgb = cv2.cvtColor(cv2.resize(crop_bgr, (SIZE, SIZE)), cv2.COLOR_BGR2RGB)
        x = torch.from_numpy(rgb).to(self.device).permute(2, 0, 1)[None].float() / 255
        x = (x - self.mean) / self.std
        n = self.net
        x = n.maxpool(n.relu(n.bn1(n.conv1(x))))
        l2 = n.layer2(n.layer1(x))            # (1, 128, 28, 28): small details
        l3 = n.layer3(l2)                     # (1, 256, 14, 14): larger shapes
        l2 = F.avg_pool2d(l2, 3, stride=2, padding=1)  # 28x28 -> 14x14, smoothed
        feats = torch.cat([l2, l3], dim=1)    # (1, 384, 14, 14)
        feats = F.avg_pool2d(feats, 3, stride=1, padding=1)  # each patch sees its neighbours
        return feats[0].flatten(1).T.contiguous()  # (196, 384)


class MemoryBank:
    def __init__(self, path, device="cuda"):
        self.path = Path(path)
        self.device = device
        self.vectors = None
        if self.path.exists():
            self.vectors = torch.from_numpy(np.load(self.path)).to(device)

    def __len__(self):
        return 0 if self.vectors is None else self.vectors.shape[0]

    def append(self, patches):
        patches = patches.reshape(-1, patches.shape[-1])
        self.vectors = patches if self.vectors is None else torch.cat([self.vectors, patches])

    def save(self):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        np.save(self.path, self.vectors.cpu().numpy())

    def seed_from_folder(self, folder, embedder):
        """Step 0: fill the bank from images of good parts."""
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

    @torch.no_grad()
    def score(self, crop_bgr):
        if len(self.bank) == 0:
            return 0.0  # nothing known as normal yet
        patches = self.embedder(crop_bgr)                      # (196, 384)
        nearest = torch.full((patches.shape[0],), float("inf"), device=patches.device)
        for chunk in torch.split(self.bank.vectors, 20000):    # keep GPU memory bounded
            nearest = torch.minimum(nearest, torch.cdist(patches, chunk).min(dim=1).values)
        return float(nearest.max())  # the most unusual patch decides

    def verdict(self, score):
        return "suspect" if score > self.threshold else "good"
