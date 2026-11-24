import { BuilderNode } from "../BuilderNode.js";
import { InputPopup } from "../Popups/InputPopup.js";
import { InputElement } from "../../../Abstract/Elements/InputElement.js";
import { ButtonComponent } from "../../AppComponents/Components/ButtonComponent.js";

export class ButtonNode extends InputElement(BuilderNode) {
  constructor(label, canvas, color, x, y) {
    super(label, "", ButtonComponent, canvas, color, x, y)
    this.addOutputPort();
  }

  changeValue() {
    new InputPopup(this.label.innerText, this.value, (newLabel, newValue) => {
      this.setValue(newValue);
      this.setLabel(newLabel);
    });
  }
}