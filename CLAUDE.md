# CLAUDE.md

Agent is an Electron app for building small apps out of nodes. You place nodes on a node canvas, wire them together, and build. The build turns each node into a component inside an app window. Data nodes hold Python functions, which run in a Python backend process.

## Commands

- `npm start`: compiles with `tsc` into `dist/`, then launches Electron.
- `npm run build` / `npm run watch`: compile only.
- The backend (`backend/server.py`) is spawned by `main.js`. Set `PYTHON` to pick the interpreter (defaults to `python3`).

## Layout

- `Abstract/AppElement.ts`: base class for all nodes and components. It handles connections, `updateConnections` and `onInput`.
- `Abstract/Elements/*.ts`: behaviour mixins (Input, Data, Display, Interval, Clear). Each node and its component share one mixin, so they behave the same.
- `AppBuilder/BuilderNodes/`: editor nodes (`*Node`), the `NodeCanvas`, and editing popups.
- `AppBuilder/AppComponents/`: runtime components (`*Component`) and the `AppCanvas`.
- `AppBuilder/app.ts`: builder UI. `buildApp()` converts the node canvas into an app canvas; `saveApp` / `loadNodeCanvas` save and load.
- `Abstract/StoredJSON.ts`: saved JSON types. `STOREABLE_ELEMENT` maps the saved `type` names to classes.
- `backend/server.py`: JSON-lines RPC over stdin/stdout (`run_function`, `save_app`, `load_app`, `list_apps`, `chat`). Never print to stdout there, because stdout carries the protocol.
- `MyApps/<Name>/app.json`: saved apps. Note that `/MyApps` is in `.gitignore`, so apps are not committed unless force-added.
- Imports use `.js` extensions even for `.ts` files (`moduleResolution: bundler`). Mixed `.ts` and `.js` is intentional.

## Element semantics

| Type | Visible | Ports | Behaviour |
|---|---|---|---|
| Button | yes | out | On click it sends its `value` and **appends** it to each downstream Data node's args. Values are auto-typed (`"7"` → `7`, `"true"` → `true`, JSON parsed; other strings stay strings). |
| Display | yes | in (max 1) | Shows the input it receives: strings as-is, anything else as JSON. `\n` gives line breaks. The font is 3rem, so keep the text short. |
| Data | no | in, out | Runs its Python on `args` and sends the result downstream. Errors are sent on as the string `"Error: ..."`. |
| Interval | no | out | Every `value` seconds it **re-runs** downstream Data nodes with their existing args. |
| Clear | no | in, out | Any input makes it **clear all args** of downstream Data nodes, which then re-run with `[]`. |

How a Data node's `args` list fills, depending on the sender:
- Button: one entry is appended per press. The list is the whole press history, in order.
- Another Data node: **one slot per sender id**, replaced on each update. Use this to chain a parser into formatters.
- Interval: nothing is added; the node just re-runs.
- Clear: the list is emptied.

Python functions for Data nodes:
- They are written as `def f(args): ...`, which receives the args as one list, or as a lambda. If the code defines several functions, the last one is used.
- Return JSON-serializable values. Anything else is returned as its `repr()`.
- They are stateless. Keep state by replaying the full args history (Button appends), as Calculator and TipCalculator do.
- Handle `args == []`. Data nodes run on connect and on clear.

## app.json format

Only the node canvas is saved. The app canvas is rebuilt from it by `buildApp()` on build and on load.

```json
{ "nodeCanvas": { "id": "<uuid>", "name": "<Name>",
                  "nodes": [<element>...] } }
```

- An element looks like `{id, type, label, value, x, y, width, height}`, and Data nodes also have `args: []`. A node with outgoing wires has `to: [ids]`, listing the nodes it sends to; inputs aren't stored, since they come from the other nodes' `to` lists. Types are node class names: `ButtonNode`, `DisplayNode`, `DataNode`, `IntervalNode`, `ClearNode`.
- Element IDs are short and readable: the type name without `Node`, plus a number (`button1`, `data2`, `display1`). Any string unique within the file works. In code, assign loaded IDs with `setID()` (not `id =`), so the canvas's `newId()` never hands them out again. Saved Display labels are the initial text shown.
- Positions are node-canvas coordinates. `buildApp()` shifts the visible nodes (Button, Display) so their top-left sits at 20px padding, and the app window fits around them. Hidden nodes can be placed anywhere.
- `buildApp()` scales the layout down if the visible nodes span more than 760×560, so keep layouts within that.

## Writing a new app

1. Copy the wiring pattern from an existing app (`MyApps/Calculator`, `MyApps/Clock`, `MyApps/TipCalculator`). Read this file's semantics section rather than the source.
2. Don't write `app.json` by hand. It's verbose: one entry per node, with coordinates. Generate it with a short Python script that defines each element and connection once.
3. Before saving, test the Data functions with `server.run_function({"code": ..., "args": [...]})` from inside `backend/`. Importing `server` also imports `chat`. If its dependencies aren't installed, stub it first: `sys.modules['chat']` with `chat` and `VectorDatabase` set to `None`.
4. Name the folder with letters, digits, `-` or `_` only (`save_app` rejects anything else).
