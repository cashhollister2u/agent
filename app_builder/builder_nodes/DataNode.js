import { BuilderNode } from "./BuilderNode.js";
import { DisplayNode } from "./DisplayNode.js";
import { DataPopup, cleanError } from "../popup/DataPopup.js";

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
    this.runCount = 0; // lets run() ignore results that arrive after a newer run started
    // Python source; the backend runs it with the inputs as one list
    this.setValue("def passthrough(args):\n    return args\n")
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

  // Runs the saved Python function on the connected inputs; rejects if it fails
  async getOutput() {
    if (typeof this.value !== "string" || !this.value.trim()) throw new Error("No function saved");
    return window.backend.call("run_function", { code: this.value, args: this.getArgs() });
  }

  // Re-runs the function and shows the result (or the error) on the node
  async run() {
    const thisRun = ++this.runCount;
    let result;
    try {
      result = await this.getOutput();
    } catch (err) {
      result = `Error: ${cleanError(err)}`;
    }
    if (thisRun !== this.runCount) return; // a newer run replaced this one
    this.result = result;
    this.resultText.innerText = typeof result === "string" ? result : JSON.stringify(result);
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
