"""Build the entire approved Episode 1 using live code-only visuals.

The original episode and its player files are not edited. All approved lines,
recordings, effects, cuts, camera keys and bubble timing are loaded from the
canonical episode. Only the painting renderer is swapped for the vector engine.
"""
from pathlib import Path
import json
import sys
import base64
import re
import xml.etree.ElementTree as ET
import studio
from draw import draw as source_draw

ROOT = studio.ROOT
PLAYER = studio.STUDIO / "player"
BASE = ROOT / "episodes/s01e01-sharp"
OUT = ROOT / "episodes/s01e01-code/build"


def boy_vector_rig():
    """Compile the existing authored vector character into Canvas path commands.
    No PNG or SVG image is loaded. Each mouth/eye pose is drawn live as vectors.
    """
    red = {**source_draw.MOON, "lit":"#ad4c3f", "shade":"#312332", "under":"#4b2d32", "nose":"#782e30", "white":"#d0ada0", "white2":"#8b7583", "rim":"#b3373d"}
    out = {}
    for light,colors in (("warm",source_draw.LAMP),("night",source_draw.MOON),("red",red)):
        for mood, frown in (("hard",1.0),("soft",.12)):
            for lid, openness in (("open",1.0 if mood=="soft" else .85),("half",.42),("closed",.035)):
                for mouth in ("shut","open","scream"):
                    raw = source_draw.boy(colors, open_=openness, frown=frown, mouth="shut" if mouth=="shut" else "open")
                    if mouth=="scream":
                        raw=raw.replace("M462 694 Q500 684 540 693 Q530 712 500 714 Q474 712 462 694 Z", "M450 694 Q500 665 552 694 Q543 753 500 758 Q463 750 450 694 Z")
                    root=ET.fromstring("<g>"+raw+"</g>")
                    clip_elements=list(root.iter("clipPath"))
                    clip_ids={e.attrib["id"]: f"eye{i}" for i,e in enumerate(clip_elements)}
                    clips={clip_ids[e.attrib["id"]]: next(iter(e)).attrib["d"] for e in clip_elements}
                    def encode(e):
                        attrs=dict(e.attrib)
                        if "clip-path" in attrs: attrs["clip"]=clip_ids[attrs.pop("clip-path")[5:-1]]
                        return [e.tag,attrs,[encode(c) for c in e if c.tag!="clipPath"]]
                    out[f"{light}-{mood}-{lid}-{mouth}"]={"clips":clips,"nodes":[encode(e) for e in root if e.tag!="clipPath"]}
    return out


def render_pack():
    ep = studio.load(BASE / "episode.json")
    beats = [b for p in ep["parts"] for b in p["beats"]]
    said = {b["say"] for b in beats if b.get("say")}
    lines = {l["id"]: l for l in studio.load(BASE / "lines.json")}
    def uri(path):
        return "data:audio/mpeg;base64," + base64.b64encode(path.read_bytes()).decode()
    code = (PLAYER / "code-scenes.js").read_text()
    scene_names = set(re.findall(r'^    (?:\x27([^\x27]+)\x27|([a-z]+))\(\)\{', code, re.M))
    scene_names = {a or b for a,b in scene_names}
    needed = {s["picture"] for s in ep["shots"].values()}
    missing = needed - scene_names
    if missing:
        raise ValueError(f"Missing code scenes: {sorted(missing)}")
    assert not any(b.get("play") for b in beats), "This replacement is scoped to Episode 1."
    return {"episode": ep, "lines": {i: {"text": lines[i]["text"], "who": re.sub(r"-\w\d$", "", lines[i]["who"])} for i in sorted(said)},
            "voice": {i: uri(BASE / "voice" / f"{i}.mp3") for i in sorted(said)},
            "sound": {s: uri(BASE / "sound" / f"{s}.mp3") for s in sorted({b["sound"] for b in beats if b.get("sound")})},
            "pictures": {}, "codeBoy": boy_vector_rig()}


def with_comparison_controls(html):
    # Both comparison frames decode/play the very same recordings for equal
    # timing; the painted copy routes its audio only to the analyser, not speakers.
    html = html.replace("master.connect(ac.destination);", "if(!new URLSearchParams(location.search).has('silent')) master.connect(ac.destination);")
    # Start both edits only after both frames have decoded their assets, so
    # the original's image decode cost does not shift the first cut.
    html = html.replace("$('go').blur();", "$('go').blur(); if(new URLSearchParams(location.search).has('compare')) await window.kruxBarrier();")
    html = html.replace("$('turn').remove();", "$('turn').hidden = true;")
    html = html.replace("window.__beat = 'end';", "window.__beat = 'end'; if(new URLSearchParams(location.search).has('compare')) parent.postMessage('krux-finished','*');")
    tag = """<script>
    let releaseKrux;
    window.kruxBarrier = () => new Promise(resolve => {
      releaseKrux=resolve;
      parent.postMessage('krux-ready','*');
    });
    addEventListener('message', e => {
      if (e.source !== parent) return;
      if (e.data === 'krux-go') { if(releaseKrux) releaseKrux(); releaseKrux=null; return; }
      if (e.data !== 'krux-start') return;
      const go=document.getElementById('go');
      if(go&&!go.disabled)go.click();
    });
    </script>"""
    return html.replace("</body>", tag+"</body>")


def build():
    bad, _ = studio.check("s01e01-sharp")
    if bad:
        raise ValueError("Approved source fails checks: " + "; ".join(bad))
    pack = render_pack()
    sharp = (PLAYER/"sharp.js").read_text()
    # Keep the shared transport, captions and edit executor intact. Animated
    # code has its own drawing surface and frame function; the two players use
    # the same beat data and audio rather than duplicating a 5:40 timeline.
    intro, rest = sharp.split("// ---------- paintings ----------", 1)
    _, rest = rest.split("// ---------- speech bubbles ----------", 1)
    bubble, rest = rest.split("function frame(dt) {",1)
    _, editing = rest.split("// ---------- the edit ----------",1)
    core = intro+(PLAYER/"code-boy.js").read_text()+"\n"+(PLAYER/"code-scenes.js").read_text()+"\n"+(PLAYER/"code-camera.js").read_text()+"\n"+bubble+"\n"+editing
    core = core.replace("Object.keys(PACK.pictures).map(openPicture)", "Object.values(PACK.episode.shots).map(s => openPicture(s.picture))")
    core = core.replace("$('turn').remove();", "$('turn').hidden = true;")
    engine = (PLAYER/"dots.js").read_text()+"\n"+core+"\n"+(PLAYER/"play.js").read_text()
    page = (PLAYER/"sharp.html").read_text()
    data=pack["episode"]
    for mark, value in (("@TITLE", data["title"]+" · Code animation"), ("@ABOUT",data["about"]), ("@NAME",data["name"])):
        page=page.replace(mark,value)
    page=page.replace("/*ENGINE*/", engine).replace('"@PACK"',json.dumps(pack).replace("</","<\\/"))
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT/"index.html").write_text(with_comparison_controls(page),encoding="utf-8")
    studio.build("s01e01-sharp")
    original=(BASE/"build/index.html").read_text()
    (OUT/"painted-comparison.html").write_text(with_comparison_controls(original),encoding="utf-8")
    compare=r"""<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Krux Lab · Episode 1 comparison</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b1020;color:#f2eadb;font:14px system-ui,sans-serif}header{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 24px;border-bottom:1px solid #343848}h1{font-size:17px;margin:0;letter-spacing:.04em}p{margin:4px 0 0;color:#b7bbc5}button{background:#e5d7bb;color:#191b25;border:0;border-radius:8px;padding:11px 18px;font-weight:650;cursor:pointer}button:focus-visible,a:focus-visible{outline:2px solid #ecbb79;outline-offset:3px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#343848}.panel{min-width:0;background:#0b1020;padding:12px}.label{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600;color:#e5d7bb;letter-spacing:.04em;margin:3px 0 10px}a{color:#bec8d9;font-weight:400}iframe{display:block;width:100%;height:calc(100vh - 145px);min-height:285px;border:0;background:#000}.hint{padding:12px 24px;font-size:12px;color:#b7bbc5}@media(max-width:700px){header{padding:12px;flex-wrap:wrap}.pair{grid-template-columns:1fr}.panel{padding:8px}iframe{height:45vh;min-height:220px}.hint{padding:10px 12px}}
</style><header><div><h1>KRUX LAB / HELLO, WORLD</h1><p>Same episode. Same voices. Different visuals.</p></div><button id="sync" disabled>Play both</button></header>
<main class="pair"><section class="panel"><div class="label">01 · APPROVED PAINTINGS <a href="../../s01e01-sharp/build/index.html" target="_blank">Open original ↗</a></div><iframe title="Approved image episode" id="a" allow="autoplay" src="painted-comparison.html?silent=1&compare=1"></iframe></section><section class="panel"><div class="label">02 · LIVE CODE <a href="index.html" target="_blank">Open code version ↗</a></div><iframe title="Code animated episode" id="b" allow="autoplay" src="index.html?compare=1"></iframe></section></main>
<div class="hint">Audio is from the code version only in this comparison. Both films use the same original edit. Playback can vary slightly by device.</div>
<script>
let count=0;const frames=['a','b'].map(id=>document.getElementById(id));const sync=document.getElementById('sync');
for(const f of frames)f.addEventListener('load',()=>{if(++count>=2)sync.disabled=false;});
let ready=new Set(),finished=new Set();
addEventListener('message',e=>{
  if(!frames.some(f=>f.contentWindow===e.source))return;
  if(e.data==='krux-ready'){ready.add(e.source);if(ready.size===2){for(const f of frames)f.contentWindow.postMessage('krux-go','*');sync.textContent='Playing both';}}
  if(e.data==='krux-finished'){finished.add(e.source);if(finished.size===2){sync.textContent='Replay both';sync.disabled=false;}}
});
sync.onclick=()=>{ready=new Set();finished=new Set();sync.disabled=true;sync.textContent='Loading both…';for(const f of frames)f.contentWindow.postMessage('krux-start','*');};
</script></html>"""
    (OUT/"compare.html").write_text(compare,encoding="utf-8")
    print(f"Built {OUT/'index.html'} ({(OUT/'index.html').stat().st_size / 1e6:.1f} MB) and compare.html")
    print(f"{len(code_scene_names(pack))} unique code scenes; {len(pack['voice'])} original voice clips; {len(pack['sound'])} original sound clips; zero visual assets.")
def code_scene_names(pack):
    return {s["picture"] for s in pack["episode"]["shots"].values()}

if __name__=="__main__":
    if len(sys.argv)>1 and sys.argv[1]=="check":
        p=render_pack()
        print(f"Code coverage: {len(code_scene_names(p))} scenes / {len(p['episode']['shots'])} shots.")
    else:
        build()
