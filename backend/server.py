"""Backend for the Electron app.

Talks only to main.js over stdin/stdout using one JSON object per line:
  request:  {"id": 1, "method": "ping", "params": {...}}
  response: {"id": 1, "result": ...}  or  {"id": 1, "error": "..."}
Use stderr (print(..., file=sys.stderr)) for logging; stdout is reserved for responses.
"""
import json
import sys
import time

from chat import chat


def ping(params):
    return "pong"


def add(params):
    return params["a"] + params["b"]


def server_time(params):
    return time.strftime("%Y-%m-%d %H:%M:%S")


METHODS = {
    "ping": ping,
    "chat": chat,
    "add": add,
    "time": server_time,
}


def send(msg):
    sys.stdout.write(json.dumps(msg) + "\n")
    sys.stdout.flush()


def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = json.loads(line)
        req_id = req.get("id")
        try:
            handler = METHODS[req["method"]]
            send({"id": req_id, "result": handler(req.get("params") or {})})
        except Exception as e:
            send({"id": req_id, "error": f"{type(e).__name__}: {e}"})


if __name__ == "__main__":
    main()
