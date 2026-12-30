import json, sys
from pathlib import Path
from chat import chat


# MyApps/ next to backend/, wherever the app is started from
APPS_DIR = Path(__file__).resolve().parent.parent / "MyApps"
EXAMPLE1_PATH = APPS_DIR / "Tmp" / "example1.json"

# AUTO_PROMPT_CLEAR_NODE = """
# Example how to wire a clear button :
# {
#     "id": "UNIQUE_ID",
#     "type": "ButtonNode",
#     "label": "Clear",
#     "to": [
#         "clear1"
#     ]
# },
# {
#     "id": "clear1",
#     "type": "ClearNode",
#     "label": "Clear",
#     "to": [
#         "data1"
#     ]
# }
# """

NODE_TYPES = {
    "ButtonNode":{
        "auto_prompt": None
    },
    "DisplayNode":{
        "auto_prompt": None
    }, 
    "DataNode":{
        "auto_prompt": None
    }, 
    "IntervalNode":{
        "auto_prompt": None
    }, 
    "ClearNode": {
        "auto_prompt": None # AUTO_PROMPT_CLEAR_NODE
    }}


APP_SCHEMA = {
    "type": "object",
    "properties": {
        "nodeCanvas": {
            "type": "object",
            "properties": {
                "id":   {"type": "string"},
                "name": {"type": "string"},
                "nodes": {
                    "type": "array",
                    "minItems": 1,
                    "items": {
                        "type": "object",
                        "properties": {
                            "id":    {"type": "string"},
                            "type":  {"type": "string", "enum": list(NODE_TYPES.keys())},
                            "label": {"type": "string"},
                            "x":     {"type": "integer", "minimum": 0, "maximum": 760},
                            "y":     {"type": "integer", "minimum": 0, "maximum": 560},
                            "width": {"type": "integer", "minimum": 0, "maximum": 760},
                            "height":{"type": "integer", "minimum": 0, "maximum": 560},
                            "to":    {"type": "array", "items": {"type": "string"}},
                        },
                        "required": ["id", "type", "label", "x", "y"],
                        "additionalProperties": False,
                    },
                },
            },
            "required": ["id", "name", "nodes"],
            "additionalProperties": False,
        }
    },
    "required": ["nodeCanvas"],
    "additionalProperties": False,
}

def load_example(path):
    # json.load checks the file is valid; json.dumps turns it back into compact text for the prompt
    with open(path) as f:
        example = json.load(f)
    return json.dumps(example, indent=2)


def autoPrompt(jsonContent):
    nodes = jsonContent["nodeCanvas"]["nodes"]
    used_types = {node["type"] for node in nodes}   
    auto_prompt_types = set(t for t in NODE_TYPES if NODE_TYPES[t].get("auto_prompt", None))
    matches = used_types & auto_prompt_types 
    return matches


def generate_nodes(params):
    current_app = json.dumps(params["app"], indent=2)
    print(current_app, file=sys.stderr)
    message = message = f"""Design the nodes for this app.

App name: {params["app_name"]}
What it should do: {params["prompt"]}

## Node Types
| Type |  
|---|
| Button | 
| Display |
| Data |  
| Interval |
| Clear | 

The example below shows the FORMAT only. It is a different app (a clock).
Do NOT copy its nodes, ids, names or labels. Build the "{params["app_name"]}" app described above.

## Example App:
{load_example(EXAMPLE1_PATH)}

## Current App:
{current_app}

Now write the nodes for: {params["app_name"]}: {params["prompt"]}
    """

    content = chat({"message":message, "format": APP_SCHEMA, "num_predict": 2048}) # Forces a json output and increases the token output to 2048
    print(content, file=sys.stderr)
    jsonContent = json.loads(content)

    # matches = autoPrompt(jsonContent)

    # # Re-prompts for any auto-prompt matches
    # if matches:
    #     extra = "\n".join(NODE_TYPES[t]["auto_prompt"] for t in sorted(matches))
    #     content = chat({"message": message + "\n" + extra, "format": APP_SCHEMA, "num_predict": 2048})
    #     jsonContent = json.loads(content)

    return jsonContent