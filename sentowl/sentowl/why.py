"""The only place a big AI is used: "why did this station stop?"

It gets 3 face-blurred frames and must pick ONE reason from a fixed list.
Default: a vision model on your own GPU through Ollama (nothing leaves the PC).
Switch "provider" to "claude" in config.json to use the Claude API instead.
"""
import base64
import json
import re

import requests

REASONS = [
    "material_ran_out",
    "operator_away",
    "jig_or_fixture_issue",
    "machine_fault",
    "part_jammed",
    "changeover",
    "unknown",
]

PROMPT = (
    "You are watching one work station in a factory. These 3 photos are in time "
    "order and were taken just after the station stopped producing parts. "
    "Faces are blurred on purpose.\n"
    "Pick the single most likely reason it stopped, from this list only: "
    + ", ".join(REASONS) + ".\n"
    "Reply with JSON only, like this: "
    '{"reason": "operator_away", "detail": "one short sentence about what you see"}'
)


def _parse(text):
    m = re.search(r"\{.*\}", text or "", re.S)
    try:
        data = json.loads(m.group(0)) if m else {}
    except json.JSONDecodeError:
        data = {}
    reason = data.get("reason", "unknown")
    if reason not in REASONS:
        reason = "unknown"
    return {"reason": reason, "detail": str(data.get("detail", "")).strip()[:200]}


def _ask_ollama(cfg, jpegs):
    r = requests.post(
        cfg["ollama_url"].rstrip("/") + "/api/chat",
        json={
            "model": cfg["ollama_model"],
            "stream": False,
            "format": "json",
            "messages": [{
                "role": "user",
                "content": PROMPT,
                "images": [base64.b64encode(j).decode() for j in jpegs],
            }],
        },
        timeout=180,
    )
    r.raise_for_status()
    return r.json()["message"]["content"]


def _ask_claude(cfg, jpegs):
    import anthropic  # only needed if you pick "claude"

    client = anthropic.Anthropic()  # uses `ant auth login` or ANTHROPIC_API_KEY
    content = [{
        "type": "image",
        "source": {"type": "base64", "media_type": "image/jpeg",
                   "data": base64.standard_b64encode(j).decode("utf-8")},
    } for j in jpegs]
    content.append({"type": "text", "text": PROMPT})
    resp = client.beta.messages.create(
        model=cfg.get("claude_model", "claude-opus-5-5"),
        max_tokens=2000,
        output_config={"effort": "low"},
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",
        messages=[{"role": "user", "content": content}],
    )
    if resp.stop_reason == "refusal":
        return '{"reason": "unknown", "detail": "the AI declined to answer"}'
    return "".join(b.text for b in resp.content if b.type == "text")


def ask_why(cfg, jpegs):
    """cfg is the "why" block of config.json. Returns {"reason", "detail", "by"}."""
    provider = cfg.get("provider", "ollama")
    if provider == "off" or not jpegs:
        return {"reason": "unknown", "detail": "AI is switched off", "by": "off"}
    try:
        text = _ask_claude(cfg, jpegs) if provider == "claude" else _ask_ollama(cfg, jpegs)
        out = _parse(text)
        out["by"] = cfg.get("claude_model") if provider == "claude" else cfg.get("ollama_model")
        return out
    except Exception as e:
        return {"reason": "unknown", "detail": f"AI call failed: {e}"[:200], "by": provider}
