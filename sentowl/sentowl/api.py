"""The factory's live data feed. The TV page uses it; tomorrow an ERP or an AI agent can too.

GET  /api/stations          every station's live state
GET  /api/events            history (?type=stopped&since_id=0&limit=200)
GET  /api/stream            live updates (Server-Sent Events, one JSON per second)
GET  /api/summary           shift summary so far
GET  /api/frame.jpg         latest face-blurred camera frame
POST /api/machine/{cmd}     run | stop | slow | normal  (desk demo only)
"""
import asyncio
import json
import time
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles


def build_app(stations, store, root: Path):
    app = FastAPI(title="SentOwl edge box", version="0.1")
    by_name = {s.name: s for s in stations}
    started = time.time()

    @app.get("/")
    def tv():
        return FileResponse(root / "web" / "tv.html")

    @app.get("/api/stations")
    def list_stations():
        return [s.snapshot() for s in stations]

    @app.get("/api/events")
    def events(since_id: int = 0, type: str = None, limit: int = 200):
        return store.list(since_id, type, min(limit, 1000))

    @app.get("/api/summary")
    def summary():
        out = []
        for s in stations:
            snap = s.snapshot()
            stops = [e for e in store.list(0, "stopped", 1000) if e["station"] == s.name
                     and e["ts"] >= started]
            resumes = [e for e in store.list(0, "resumed", 1000) if e["station"] == s.name
                       and e["ts"] >= started]
            down = sum(e["data"].get("downtime_s", 0) for e in resumes)
            if snap["stopped_for_s"]:
                down += snap["stopped_for_s"]
            reasons = {}
            for e in stops:
                r = e["data"].get("reason", "unknown")
                reasons[r] = reasons.get(r, 0) + 1
            out.append({
                "station": s.name,
                "running_for_min": round((time.time() - started) / 60, 1),
                "parts": snap["count"],
                "true_parts": snap["true_count"],
                "ideal_cycle_s": snap["ideal_cycle_s"],
                "stops": len(stops),
                "downtime_min": round(down / 60, 1),
                "stop_reasons": reasons,
                "clips": [e["data"].get("clip") for e in stops if e["data"].get("clip")],
            })
        return out

    @app.get("/api/frame.jpg")
    def frame(station: str = None):
        s = by_name.get(station) if station else stations[0]
        if s is None or s.latest_jpeg is None:
            raise HTTPException(404, "no frame yet")
        return Response(s.latest_jpeg, media_type="image/jpeg",
                        headers={"Cache-Control": "no-store"})

    @app.get("/api/stream")
    async def stream():
        async def gen():
            last_id = 0
            while True:
                new = store.list(last_id, None, 50)
                if new:
                    last_id = new[0]["id"]
                payload = {"stations": [s.snapshot() for s in stations],
                           "events": list(reversed(new))}
                yield f"data: {json.dumps(payload)}\n\n"
                await asyncio.sleep(1)
        return StreamingResponse(gen(), media_type="text/event-stream")

    @app.post("/api/machine/{cmd}")
    def machine(cmd: str, station: str = None):
        letters = {"run": "R", "stop": "S", "slow": "F", "normal": "N"}
        if cmd not in letters:
            raise HTTPException(400, "use run, stop, slow or normal")
        s = by_name.get(station) if station else stations[0]
        s.machine.send(letters[cmd])
        store.add(s.name, "operator_command", {"cmd": cmd})
        return {"ok": True, "sent": letters[cmd]}

    app.mount("/clips", StaticFiles(directory=root / "data" / "clips"), name="clips")
    return app
