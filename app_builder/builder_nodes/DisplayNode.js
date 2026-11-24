import { BuilderNode } from "./BuilderNode.js";
import { DisplayElement } from "../../abstract_class/DisplayElement.js";

export class DisplayNode extends DisplayElement(BuilderNode) {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addInputPort();
  }
}