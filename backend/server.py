"""Backend for the Electron app.

Talks only to main.js over stdin/stdout using one JSON object per line:
  request:  {"id": 1, "method": "ping", "params": {...}}
  response: {"id": 1, "result": ...}  or  {"id": 1, "error": "..."}
Use stderr (print(..., file=sys.stderr)) for logging; stdout is reserved for responses.
"""
import ast
import contextlib
import json
import sys

from generate_app import generate_nodes
from save_app import save_app, load_app, list_apps
from chat import chat, VectorDatabase

# vector_db = VectorDatabase()

# def retrieve_context(params):
#     query = params.get("query", None)
#     k = params.get("k", 1)
#     if not query:
#         return ""
#     ids = vector_db.retrieve_document_ids(query,k)
#     k_ids = [d['doc_id'][:1000] for d in ids]

#     k_docs = [vector_db.get_document(doc_id) for doc_id in k_ids]


#     return "\n".join(k_docs)

def ping(params):
    return "pong"


def load_function(code):
    """Turns user code into a callable: a lambda expression, or the last function the code defines."""
    try:
        fn = eval(compile(code, "<data node>", "eval"), {})
    except SyntaxError:
        namespace = {}
        exec(compile(code, "<data node>", "exec"), namespace)
        funcs = [v for k, v in namespace.items() if callable(v) and not k.startswith("__")]
        if not funcs:
            raise ValueError("No function found; define one with def or write a lambda")
        fn = funcs[-1]
    if not callable(fn):
        raise TypeError("The code did not produce a function")
    return fn


def run_function(params):
    """Runs a data node's Python code.

    params: {"code": str, "args": [...] } or {"code": str, "args_text": "1, 'hi', [2]"}
    The function gets the args as one list, like DataNode passes them.
    """
    if "args_text" in params:
        text = params["args_text"].strip()
        args = list(ast.literal_eval(f"[{text}]")) if text else []
    else:
        args = params.get("args") or []

    # User print() calls must not reach stdout, which carries the JSON protocol
    with contextlib.redirect_stdout(sys.stderr):
        fn = load_function(params["code"])
        result = fn(args)

    try:
        json.dumps(result)
        return result
    except (TypeError, ValueError):
        return repr(result)  # sets, objects, etc. come back as text

def check_function(params):
    """Validates code without running the function; used when saving."""
    with contextlib.redirect_stdout(sys.stderr):
        load_function(params["code"])
    return True


METHODS = {
    "ping": ping,
    "chat": chat,
    # "retrieve_context": retrieve_context,
    "save_app": save_app,
    "generate_nodes":generate_nodes,
    "load_app": load_app,
    "list_apps": list_apps,
    "run_function": run_function,
    "check_function": check_function,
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
