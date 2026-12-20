"""Box: FastAPI service, the only door in or out. Endpoints match the architecture.

GET  /                    live dashboard
GET  /review              phone review page
GET  /api/counts          good, suspect, total, rate
GET  /api/stream          Server-Sent Events, one JSON per second
GET  /api/review/next     the oldest unanswered suspect
GET  /crops/{name}        suspect part image
POST /api/review/{id}     {"defect": true | false}
GET  /api/frame.jpg       latest annotated frame (extra, for the dashboard)
"""
import asyncio
import json
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel


class Answer(BaseModel):
    defect: bool


def build_app(pipeline, store, updater, root: Path, crops_dir: Path):
    app = FastAPI(title="Conveyor counter", version="0.1")

    @app.get("/")
    def dashboard():
        return FileResponse(root / "web" / "dashboard.html")

    @app.get("/review")
    def review_page():
        return FileResponse(root / "web" / "review.html")

    @app.get("/api/counts")
    def counts():
        return {**store.counts(pipeline.cycle_id), "pipeline": pipeline.status}

    @app.get("/api/frame.jpg")
    def frame():
        if pipeline.latest_jpeg is None:
            raise HTTPException(404, "no frame yet")
        return Response(pipeline.latest_jpeg, media_type="image/jpeg",
                        headers={"Cache-Control": "no-store"})

    @app.get("/api/stream")
    async def stream():
        async def gen():
            since = 0
            while True:
                new = store.parts_since(since)
                if new:
                    since = new[-1]["id"]
                c = store.counts(pipeline.cycle_id)
                payload = {"counts": c, "pipeline": pipeline.status, "new_parts": new,
                           "review_pending": c["reviews_pending"] > 0}
                yield f"data: {json.dumps(payload)}\n\n"
                await asyncio.sleep(1)
        return StreamingResponse(gen(), media_type="text/event-stream")

    @app.get("/api/review/next")
    def review_next():
        r = store.next_review()
        if r is None:
            return Response(status_code=204)
        return {"id": r["id"], "score": r["score"], "crop_url": f"/crops/{r['crop']}"}

    @app.post("/api/review/{part_id}", status_code=204)
    def review(part_id: int, answer: Answer):
        crop = store.answer_review(part_id, "defect" if answer.defect else "normal")
        if crop is None:
            raise HTTPException(404, "no pending review with that id")
        if not answer.defect:
            updater.enqueue(crops_dir / crop)
        return Response(status_code=204)

    app.mount("/crops", StaticFiles(directory=crops_dir), name="crops")
    return app
