import { BuilderNode } from "./BuilderNode.js";


export class DisplayNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addInputPort();
  }

  // Data nodes return a Promise (their function runs in Python); await works for plain values too
  async onConnect(other, port) {
    try {
      this.setValue(await other.getOutput());
    } catch (err) {
      this.setValue(`Error: ${err.message}`);
    }
    this.setLabel(String(this.value));
  }

  // A connected element sent a new value: show it
  onInput(from, value) {
    this.setValue(value);
    this.setLabel(typeof value === "string" ? value : JSON.stringify(value));
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.setValue(this.defaultValue)
    this.setLabel(this.defaultLabel)
  }
}