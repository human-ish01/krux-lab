# Chapter 6: our own scaling run

Seven small GPT-style machines that write children's stories, trained on one home computer with one graphics card.
Six are trained first. A curve is fitted through their scores, the score of the seventh is written down and pushed,
and only then is the seventh trained. Hit or miss, the film shows both numbers.

- `train.py`: the exact script that ran (copied from the run). TinyStories (GPT-4 stories, CDLA-Sharing-1.0), a 2,048-token
  byte-level BPE, sizes from 2 layers of 64 to 8 layers of 384, 20 tokens read per knob, the score on 1,000,000 tokens of the
  validation file.
- `pack.py`: turns what the run wrote (`run.json`, `prediction.json`, `probe.json`) into `src/scale.json`, the only file the
  film reads.
- `manifold.py`: a small digit reader for scene 10, and where it puts 500 digits it never saw, before and after learning
  (`src/cloud.json`). Needs the UCI digits as `digits.csv.gz` (as they come inside scikit-learn), numpy and jax.
