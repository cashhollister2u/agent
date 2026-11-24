import { BuilderNode } from "../BuilderNode.js";
import { InputPopup } from "../../Popups/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";
import { InputElement } from "../../../Abstract/Elements/InputElement.js";

export class ButtonNode extends InputElement(BuilderNode) {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addOutputPort();
  }

  changeValue() {
    new InputPopup(this.label.innerText, this.value, (newLabel, newValue) => {
      this.setValue(newValue);
      this.setLabel(newLabel);
    });
  }
}