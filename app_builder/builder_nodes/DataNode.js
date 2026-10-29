import { BuilderNode } from "./BuilderNode.js";
import { DisplayNode } from "./DisplayNode.js";
import { DataPopup } from "../popup/DataPopup.js";

export class DataNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
    this.args = []; // [{ fromId, value }] in the order they arrived

    // Latest result shows under the label so the label can stay a name
    this.resultText = document.createElement("span");
    this.resultText.classList.add("node_result");
    this.element.appendChild(this.resultText);
    this.setValue(function(args) { return args; })
  }

  changeValue() {
    new DataPopup(this.label.innerText, this.value, (newLabel, newValue) => {
    this.setLabel(newLabel);
    this.setValue(newValue);
    this.run(); // show the new result and pass it downstream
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
    return this.args.map((arg) => arg.value).flat(Infinity);;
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
    if (typeof this.value !== "function") throw new Error("No function saved");
    console.log(this.getArgs())
    return this.value(this.getArgs());
  }

  // Re-runs the function and shows the result (or the error) on the node
  run() {
    try {
      this.result = this.getOutput();
    } catch (err) {
      this.result = `Error: ${err.message}`;
    }
    this.resultText.innerText = String(this.result);
    this.updateConnections(this.result);
  }

  updateConnections(output) {
    const nodes = this.canvas.outputsOf(this);
    nodes.forEach(node => {
      if (node instanceof DataNode) {
        node.setArg(this.id, output)
        node.run()
      };
      if (node instanceof DisplayNode) {
        node.setLabel(String(output))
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
