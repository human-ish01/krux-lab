"""Sound numbers for every WAV in a folder: measure.py FOLDER. Run with Breeze's Python. Writes FOLDER/sound.json."""
import json, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import librosa, numpy as np, soundfile as sf
def one(p):
    x, r = sf.read(p, dtype="float32"); hop = 240
    f0, _, _ = librosa.pyin(x, fmin=80, fmax=900, sr=r, hop_length=hop)
    level = 20 * np.log10(librosa.feature.rms(y=x, frame_length=960, hop_length=hop)[0] + 1e-6)
    n = min(len(level), len(f0)); f0, level = f0[:n], level[:n]
    loud = level > level.max() - 30; voiced = ~np.isnan(f0)
    step = np.abs(np.diff(x)); mf = librosa.feature.mfcc(y=x, sr=r, n_mfcc=20, hop_length=hop)[1:, :n][:, loud]
    return p.stem, dict(seconds=len(x) / r, peak=float(np.abs(x).max()), clipped=int((np.abs(x) >= .999).sum()),
        loud_db=float(20 * np.log10(np.sqrt((x**2).mean()) + 1e-9)), pitch=float(np.nanmedian(f0)) if voiced.any() else 0,
        move=float(np.std(12 * np.log2(f0[voiced & loud]))) if (voiced & loud).sum() > 5 else 0,  # how much the tune of the voice moves
        voiced=float(voiced[loud].mean()), end_db=float(level[-3:].max() - level.max()),
        click=float(step.max() / (np.abs(x).max() + 1e-9)), mfcc=mf.mean(1).tolist())
if __name__ == "__main__":
    folder = Path(sys.argv[1])
    done = folder / "sound.json"
    out = json.loads(done.read_text()) if done.exists() else {}
    with ProcessPoolExecutor(3) as pool:
        out.update(pool.map(one, [p for p in sorted(folder.glob("*.wav")) if p.stem not in out]))
    done.write_text(json.dumps(out, indent=1))
