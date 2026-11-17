import { AppComponent } from "../AppComponent.js";
import { DisplayComponent } from "../VisualComponent/DisplayComponent/DisplayComponent.js";
import { cleanError } from "../../app_builder/popup/DataPopup.js";

export class DataFunction extends AppComponent{
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.args = args;
    this.runCount = 0;
  }

  getArgs() {
    return this.args.map((arg) => arg.value).flat(Infinity);;
  }

  setArg(fromId, value) {
    const existing = this.args.find((arg) => arg.fromId === fromId);
    if (existing) existing.value = value;
    else this.args.push({ fromId, value });
  }

  appendArg(fromId, value) {
    this.args.push({ fromId, value });
  }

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
    this.updateConnections(this.result);
  }

  updateConnections(output) {
      const nodes = this.canvas.outputsOf(this);
      nodes.forEach(node => {
        if (node instanceof DataFunction) {
          node.setArg(this.id, output)
          node.run()
        };
        if (node instanceof DisplayComponent) {
          node.setLabel(String(output))
        }
      });
    }
}
