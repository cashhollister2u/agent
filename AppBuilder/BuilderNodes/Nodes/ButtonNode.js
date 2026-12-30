import { BuilderNode } from "../BuilderNode.js";
import { InputPopup } from "../Popups/InputPopup.js";
import { InputElement } from "../../../Abstract/Elements/InputElement.js";
import { ButtonComponent } from "../../AppComponents/Components/ButtonComponent.js";

export class ButtonNode extends InputElement(BuilderNode) {
  constructor(label, canvas, x, y) {
    super(label, "", ButtonComponent, canvas, "#4a3ce7", x, y)
    this.addOutputPort();
  }

  changeValue() {
    new InputPopup(this.label.innerText, this.value, (newLabel, newValue) => {
      this.setValue(newValue);
      this.setLabel(newLabel);
    });
  }

  static fromJSON(json , canvas) {
      const node = super.fromJSON(json, canvas)
      node.setValue(json.value ?? json.label);
      return node
  }
}