# Timings behind Lesson 1 (CPU or GPU?)

`bench_add50.py` runs the same job on the CPU (NumPy) and on the GPU (an OpenGL compute shader through PyOpenGL) and stops if the two answers differ. `bench_add50.csv` holds both full runs.

- Run on 2026-12-28, 00:31 India time, twice in a row: `python bench_add50.py bench1.json`, then `bench2.json`.
- PC: Ryzen 5 5600, RTX 5060 Ti (16 GB), NVIDIA driver 610.88, Windows 11 Pro. Desktop and browser open.
- Python 3.13.17, numpy 2.5.5, glfw 2.11.0, PyOpenGL 3.1.10, from the project's `.venv`.
- The script does not use the course code. The repo was at commit f9b9586 when it ran.

Limits. "heavy" is 200 rounds of one multiply and one add. CPU heavy rows below 1 million are mostly Python overhead. `cpu6_ms` is six Python threads and is not a fair six-core number. `gpu_total_ms` is its own median, so it is not exactly in + run + out. The copies ran at only about 1.5 to 3 GB/s, so a tuned copy would be faster.

The lesson uses the middle of the two runs for `cpu1_ms` and for the GPU (`gpu_total_ms`, with `gpu_run_ms` as the "doing the sums" part).
