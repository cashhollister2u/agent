"""Chat LLM served by a local Ollama instance (https://ollama.com).

Config via environment variables:
  OLLAMA_HOST   default http://localhost:11434
  OLLAMA_MODEL  default llama3.1:8b  (see `ollama list` for installed models)
"""
import json
import os
import urllib.error
import urllib.request

OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434").rstrip("/")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.5:4b")
TIMEOUT = 300  # seconds; the first request can be slow while the model loads into memory

SYSTEM_PROMPT = "You are a helpful, concise assistant."


def _post(path, payload):
    req = urllib.request.Request(
        f"{OLLAMA_HOST}{path}",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        # Ollama returns {"error": "..."} e.g. when the model isn't pulled
        detail = e.read().decode(errors="replace")
        try:
            detail = json.loads(detail).get("error", detail)
        except json.JSONDecodeError:
            pass
        raise RuntimeError(f"Ollama error ({e.code}): {detail}") from None
    except urllib.error.URLError as e:
        raise RuntimeError(
            f"Can't reach Ollama at {OLLAMA_HOST} ({e.reason}). Is `ollama serve` running?"
        ) from None


def chat(params):
    """params: {"message": str, "history": [{"role", "content"}, ...]}

    The UI's history already ends with the latest user message; fall back to
    `message` alone if no history was sent.
    """
    ### Todo
    # history = params.get("history") or [{"role": "user", "content": params["message"]}]
    history = [{"role": "user", "content": params["message"]}]
    messages = [{"role": "system", "content": SYSTEM_PROMPT}] + [
        {"role": m["role"], "content": m["content"]} for m in history
    ]

    data = _post("/api/chat", {
        "model": params.get("model") or OLLAMA_MODEL,
        "messages": messages,
        "stream": False,
    })
    return data["message"]["content"]
