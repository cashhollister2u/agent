import { NodeSquare } from "./NodeSquare.js";
import { DataPopup } from "../popup/DataPopup.js";

export class DataNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
    this.args = [];
    this.dataFunction = null;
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

  // Values coming in through the input port, one per connected node
  getArgs() {
    return this.canvas.inputsOf(this).map((node) => node.getOutput());
  }

  // Runs the saved function on the connected inputs; throws if it fails
  getOutput() {
    if (!this.dataFunction) throw new Error("No function saved");
    return this.dataFunction(...this.getArgs());
  }

  // Re-runs the function and shows the result (or the error) on the node
  run() {
    try {
      this.setValue(String(this.getOutput()));
    } catch (err) {
      this.setValue(`Error: ${err.message}`);
    }
  }

  onConnect(other, port) {
    if (port !== "input") return;
    this.run();
  }

  onDisconnect(other, port) {
    if (port !== "input") return;
    this.run();
  }
}
