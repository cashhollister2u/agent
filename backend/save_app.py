import re,json
from pathlib import Path

# MyApps/ next to backend/, wherever the app is started from
APPS_DIR = Path(__file__).resolve().parent.parent / "MyApps"
NAME_OK = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _app_path(name):
    # Only simple names: blocks "../../somewhere" from writing outside MyApps
    if not isinstance(name, str) or not NAME_OK.match(name):
        raise ValueError("App names can only use letters, numbers, - and _")
    return APPS_DIR / name / "app.json"

def save_app(params):
    path = _app_path(params["name"])
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(params["app"], indent=2))
    return str(path)

def load_app(params):
    return json.loads(_app_path(params["name"]).read_text())

def list_apps(params):
    return sorted(p.parent.name for p in APPS_DIR.glob("*/app.json"))