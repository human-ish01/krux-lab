"""Ask the Breeze server that Cutebot runs for one clip. It only sends requests; it never changes the server."""
import time, urllib.error, urllib.request, uuid, wave
from pathlib import Path
SERVER, RATE = "http://127.0.0.1:7860", 24000

def speak(text, prompt, seed, ref=None, ref_text=None):
    mark = uuid.uuid4().hex
    fields = {"text": text, "instruction": prompt, "seed": str(seed), "cfg_scale": "1"}
    if ref: fields["ref_text"] = ref_text
    body = b"".join(f'--{mark}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
    if ref:
        body += (f'--{mark}\r\nContent-Disposition: form-data; name="ref_audio"; filename="ref.wav"\r\n'
                 "Content-Type: audio/wav\r\n\r\n").encode() + Path(ref).read_bytes() + b"\r\n"
    body += f"--{mark}--\r\n".encode()
    req = urllib.request.Request(SERVER + "/v1/audio/speech", body, {"Content-Type": f"multipart/form-data; boundary={mark}"})
    for _ in range(60):
        try:
            with urllib.request.urlopen(req, timeout=90) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code != 409: raise RuntimeError(e.read().decode()) from e
            time.sleep(1)  # Cutebot is talking; wait for its turn to end
    raise RuntimeError("Breeze stayed busy")

def save(path, sound):
    path = Path(path); path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(sound)
