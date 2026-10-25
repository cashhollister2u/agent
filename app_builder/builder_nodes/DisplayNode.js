import { NodeSquare } from "./NodeSquare.js";


export class DisplayNode extends NodeSquare {
  constructor(label, value, app_component, canvas, color, x, y) {
    super(label, value, app_component, canvas, color, x, y)
    this.addInputPort();
  }

  onConnect(other, port) {
    this.setValue(other.getOutput());
    this.setLabel(String(this.value));
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.setValue(this.defaultValue)
    this.setLabel(this.defaultLabel)
  }
}