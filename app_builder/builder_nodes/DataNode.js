import { NodeSquare } from "./NodeSquare.js";
import { DisplayNode } from "./DisplayNode.js";
import { DataPopup } from "../popup/DataPopup.js";

export class DataNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
    this.args = []; // [{ fromId, value }] in the order they arrived
    this.dataFunction = function(args) { return args; };
  }

  setDataFunction(newFunction) {
    this.dataFunction = newFunction;
  }

  changeValue() {
    new DataPopup(this.dataFunction, (new_value, newFunction) => {
    this.setValue(new_value);
    this.setDataFunction(newFunction)
    })
  }

  // Button presses: every press adds a new value at the end
  appendArg(fromId, value) {
    this.args.push({ fromId, value });
  }

  // Data node inputs: one slot per node, updated where it already sits
  setArg(fromId, value) {
    const existing = this.args.find((arg) => arg.fromId === fromId);
    if (existing) existing.value = value;
    else this.args.push({ fromId, value });
  }

  getArgs() {
    return this.args.map((arg) => arg.value);
  }

  // Drop everything a node sent when its link is removed
  removeArgsFrom(fromId) {
    this.args = this.args.filter((arg) => arg.fromId !== fromId);
  }

  clearArgs() {
    this.args = []
  }

  // Runs the saved function on the connected inputs; throws if it fails
  getOutput() {
    if (!this.dataFunction) throw new Error("No function saved");
    return this.dataFunction(this.getArgs());
  }

  // Re-runs the function and shows the result (or the error) on the node
  run() {
    try {
      const output = this.getOutput()
      this.setValue(String(output));
      this.updateConnections(output)
    } catch (err) {
      const output = `Error: ${err.message}`
      this.setValue(output);
      this.updateConnections(output)
    }
  }

  updateConnections(output) {
    const nodes = this.canvas.outputsOf(this);
    nodes.forEach(node => {
      if (node instanceof DataNode) {
        node.setArg(this.id, output)
        node.run()
      };
      if (node instanceof DisplayNode) {
        node.setValue(this.value.innerText)
      }
    });
  }

  onConnect(other, port) {
    // if (port !== "input") return;
    this.run();
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.removeArgsFrom(other.id)
    this.run()
  }
}
