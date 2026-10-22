import { NodeSquare } from "./NodeSquare.js";


export class DisplayNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addInputPort();
  }

  onConnect(other, port) {
    if (port !== "input") return;
    this.setValue(`Showing: ${other.value.innerText}`);
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.setValue(this.defaultValue)
  }
}