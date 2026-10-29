import { BuilderNode } from "./BuilderNode.js";


export class DisplayNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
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