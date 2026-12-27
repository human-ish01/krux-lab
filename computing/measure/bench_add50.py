"""Same job on the CPU and the GPU, only with numpy, glfw and PyOpenGL (compute shader).
Jobs: "add50" = x + 50 once. "heavy" = 200 rounds of x = x*0.999 + 0.5 per number.
GPU time = copy in + run + copy out. Each stage ends with glFinish. Median of several runs, first runs thrown away."""
import time, json, sys, statistics as st
from concurrent.futures import ThreadPoolExecutor
import numpy as np, glfw
from OpenGL import GL as G
import OpenGL, ctypes
from OpenGL.raw.GL.VERSION import GL_1_5 as R
OpenGL.ERROR_CHECKING = True

ROUNDS = 200
assert glfw.init()
glfw.window_hint(glfw.VISIBLE, glfw.FALSE)
glfw.window_hint(glfw.CONTEXT_VERSION_MAJOR, 4); glfw.window_hint(glfw.CONTEXT_VERSION_MINOR, 3)
win = glfw.create_window(64, 64, "bench", None, None); assert win
glfw.make_context_current(win)
renderer = G.glGetString(G.GL_RENDERER).decode()
print("GPU:", renderer, "| GL", G.glGetString(G.GL_VERSION).decode(), flush=True)
assert "NVIDIA" in renderer.upper() or "RTX" in renderer.upper(), "not running on the NVIDIA card"

def prog(body):
    src = f"""#version 430
layout(local_size_x=1024) in;
layout(std430,binding=0) readonly buffer A {{ float a[]; }};
layout(std430,binding=1) writeonly buffer B {{ float b[]; }};
uniform uint n;
void main() {{ uint i = gl_GlobalInvocationID.x; if (i >= n) return; float x = a[i]; {body} b[i] = x; }}"""
    s = G.glCreateShader(G.GL_COMPUTE_SHADER); G.glShaderSource(s, src); G.glCompileShader(s)
    assert G.glGetShaderiv(s, G.GL_COMPILE_STATUS), G.glGetShaderInfoLog(s)
    p = G.glCreateProgram(); G.glAttachShader(p, s); G.glLinkProgram(p)
    assert G.glGetProgramiv(p, G.GL_LINK_STATUS), G.glGetProgramInfoLog(p)
    return p

P = {"add50": prog("x = x + 50.0;"),
     "heavy": prog(f"for (int k = 0; k < {ROUNDS}; k++) x = x * 0.999 + 0.5;")}

def gpu(job, x, out, bufs):
    n = x.size; p = P[job]; G.glUseProgram(p); G.glUniform1ui(G.glGetUniformLocation(p, "n"), n)
    G.glFinish(); t0 = time.perf_counter()
    G.glBindBuffer(G.GL_SHADER_STORAGE_BUFFER, bufs[0]); R.glBufferSubData(G.GL_SHADER_STORAGE_BUFFER, 0, x.nbytes, x.ctypes.data_as(ctypes.c_void_p)); G.glFinish()
    t1 = time.perf_counter()
    G.glDispatchCompute((n + 1023) // 1024, 1, 1); G.glMemoryBarrier(G.GL_ALL_BARRIER_BITS); G.glFinish()
    t2 = time.perf_counter()
    G.glBindBuffer(G.GL_SHADER_STORAGE_BUFFER, bufs[1]); R.glGetBufferSubData(G.GL_SHADER_STORAGE_BUFFER, 0, out.nbytes, out.ctypes.data_as(ctypes.c_void_p)); G.glFinish()
    t3 = time.perf_counter()
    return t1 - t0, t2 - t1, t3 - t2, t3 - t0

CH = 65536  # work in pieces that fit in the CPU's cache
def cpu_piece(job, x, out):
    if job == "add50":
        np.add(x, np.float32(50), out=out); return
    a, b = np.float32(0.999), np.float32(0.5)
    for i in range(0, x.size, CH):
        o = out[i:i + CH]; np.copyto(o, x[i:i + CH])
        for _ in range(ROUNDS): np.multiply(o, a, out=o); np.add(o, b, out=o)

pool = ThreadPoolExecutor(6)
def cpu1(job, x, out):
    t = time.perf_counter(); cpu_piece(job, x, out); return time.perf_counter() - t
def cpu6(job, x, out):
    c = [(k * x.size) // 6 for k in range(7)]
    t = time.perf_counter(); list(pool.map(lambda k: cpu_piece(job, x[c[k]:c[k + 1]], out[c[k]:c[k + 1]]), range(6))); return time.perf_counter() - t

def loop(f, limit, lo=3, hi=30, skip=2):
    r = []; t = time.perf_counter()
    while len(r) < lo + skip or (len(r) < hi + skip and time.perf_counter() - t < limit): r.append(f())
    return r[skip:]

rows = []
for job, sizes in (("add50", [25, 1000, 10_000, 100_000, 1_000_000, 10_000_000, 25_000_000, 50_000_000]),
                   ("heavy", [25, 1000, 10_000, 100_000, 1_000_000, 10_000_000])):
    for n in sizes:
        x = (np.arange(n, dtype=np.uint32) % 200).astype(np.float32); o1 = np.zeros_like(x); og = np.zeros_like(x)
        bufs = G.glGenBuffers(2)
        for i, b in enumerate(bufs):
            G.glBindBuffer(G.GL_SHADER_STORAGE_BUFFER, b); G.glBufferData(G.GL_SHADER_STORAGE_BUFFER, x.nbytes, None, G.GL_DYNAMIC_COPY); G.glBindBufferBase(G.GL_SHADER_STORAGE_BUFFER, i, b)
        big = job == "heavy" and n >= 10_000_000
        c1 = loop(lambda: cpu1(job, x, o1), 1.5, lo=2 if big else 3, skip=0 if big else 2)
        c6 = loop(lambda: cpu6(job, x, o1), 1.5, lo=2 if big else 3, skip=0 if big else 2)
        g = loop(lambda: gpu(job, x, og, bufs), 2.0)
        ok = bool(np.allclose(o1, og, rtol=1e-4))
        assert ok, (job, n, o1[:4], og[:4])
        up, run, down, tot = (st.median(v[k] for v in g) for k in range(4))
        ms = lambda s: round(s * 1000, 5)
        rows.append(dict(job=job, n=n, cpu1_ms=ms(st.median(c1)), cpu6_ms=ms(st.median(c6)), gpu_total_ms=ms(tot), gpu_in_ms=ms(up), gpu_run_ms=ms(run), gpu_out_ms=ms(down), runs=len(g), same_answer=ok))
        print(json.dumps(rows[-1]), flush=True)
        G.glDeleteBuffers(2, bufs)
json.dump(dict(gpu=renderer, rows=rows), open(sys.argv[1], "w"), indent=1)
pool.shutdown(); glfw.terminate()
