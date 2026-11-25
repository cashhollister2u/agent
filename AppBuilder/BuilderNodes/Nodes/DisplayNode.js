import { BuilderNode } from "../BuilderNode.js";
import { DisplayElement } from "../../../Abstract/Elements/DisplayElement.js";
import { DisplayComponent } from "../../AppComponents/Components/DisplayComponent.js";

export class DisplayNode extends DisplayElement(BuilderNode) {
  constructor(label, canvas, x, y) {
    super(label, "", DisplayComponent, canvas, "#db3434", x, y)
    this.addInputPort();
  }
}