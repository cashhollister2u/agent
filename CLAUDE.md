# CLAUDE.md

Electron app for building small apps from nodes. Wire nodes on a canvas, then build: each node becomes a component in an app window. Data nodes run Python in a backend process.


## Elements
| Type | Visible | Behaviour | Effect on a downstream Data node's `args` |
|---|---|---|
| Button | yes | On click, sends its `value` (auto-typed: `"7"` → `7`) | 
| Display | yes | Shows its single input (non-strings as JSON). 3rem font |
| Data | no | Runs Python on `args`. Errors are sent on as `"Error: ..."` | 
| Interval | no | Fires every `value` seconds |
| Clear | no | Fires on any input | 

Data node Python:
- `def f(args)` or a lambda; the last function defined is used.
- Return JSON-serializable values.
- Functions are stateless: rebuild state by replaying `args`.
- Handle `[]`.

## app.json
```json
{ "nodeCanvas": { "id": "<uuid>", "name": "<Name>", "nodes": [
  { "id": "button1", "type": "ButtonNode", "label": "7", "value": 7,
    "x": 0, "y": 0, "width": 90, "height": 90, "to": ["data1"] } ] } }
```
- Only the node canvas is saved; `buildApp()` makes the app on load.
- `to` lists outputs; inputs aren't stored. Data nodes also have `args: []`.
- IDs are short (`button1`, `data2`). Set loaded IDs with `setID()`, not `id =`, so `newId()` won't reuse them.
- Visible nodes are shifted to 20px padding. If they span more than 760×560 they're scaled down.
- Hidden nodes can go anywhere. Display labels are the initial text.

