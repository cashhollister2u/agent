import json, sys
from pathlib import Path
from chat import chat


# MyApps/ next to backend/, wherever the app is started from
APPS_DIR = Path(__file__).resolve().parent.parent / "MyApps"
EXAMPLE1_PATH = APPS_DIR / "Tmp" / "example1.json"


def load_example(path):
    # json.load checks the file is valid; json.dumps turns it back into compact text for the prompt
    with open(path) as f:
        example = json.load(f)
    return json.dumps(example, indent=2)


def generate_nodes(params):
    message = f"""
        Generate only the json for a {params["app_name"]} app using ONLY the elemets available and example only add fields listed in the example:
        ## Elements
        | Type |  
        |---|
        | Button | 
        | Display |
        | Data |  
        | Interval |
        | Clear | 

        ## Example App:
        {load_example(EXAMPLE1_PATH)}

        ## Request
        {params["prompt"]} 
    """

    content = chat({"message":message, "format": "json", "num_predict": 2048}) # Forces a json output and increases the token output to 2048
    print(content, file=sys.stderr)
    return json.loads(content)