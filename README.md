# Agent 
### Status: In-Progress
#


### Abstract
Agent is an application-building agent designed to make LLM-driven development more efficient. It makes local LLMs more viable for building applications and reduces token usage when working with remote models such as Grok, Claude, and ChatGPT. Agent handles boilerplate code and architecture, and adds guardrails in the form of nodes: predefined building blocks that streamline development. The trade-off is that an application's functionality is limited to the available nodes.
#


## QuickStart
🚧 Early development. Agent currently supports:

- Adding nodes and linking them to chain outputs
- Building applications from connected nodes
- LLM-assisted code generation for data nodes

More LLM-assisted features are planned.

### Add Nodes
<p align="center">
  <img src="Assets/add_nodes.gif" alt="Demo" width="600">
</p>

| Node     | Type   | Description |
|----------|--------|-------------|
| Button   | Visual | A clickable button that outputs a user-specified value. |
| Display  | Visual | Displays the input it receives from a connected node. |
| Interval | Hidden | Triggers its connected node(s) at a user-specified interval. |
| Data     | Hidden | Runs a user- or AI-generated function, using the node's inputs as arguments, and outputs the result. |

### Change Node Values
<p align="center">
  <img src="Assets/change_node_values.gif" alt="Changing node values" width="600">
</p>

Users set each node's value, except for Data nodes, whose value comes from their function. A node's value is passed as its output to any connected nodes.

### Build and Save Your Application
<p align="center">
  <img src="Assets/build_and_save.gif" alt="Building and saving an application" width="600">
</p>

Run test builds and save your work. Saved applications can be loaded and edited later. Agent stores each node's attributes and connections.

## Examples

### Calculator
<p align="center">
  <img src="Assets/calculator.gif" alt="Demo" width="600">
</p>
