import { NodeSquare } from "./NodeSquare.js";


export class DisplayNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addInputPort();
  }

  onConnect(other, port) {
    if (port !== "input") return;
    this.setLabel(`Showing: ${other.label.innerText}`);
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.setLabel(this.defaultLabel)
  }
}