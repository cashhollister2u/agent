import { BuilderNode } from "./BuilderNode.js";
import { InputPopup } from "../popup/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";
import { InputElement } from "../../abstract_class/InputElement.js";

export class InputButtonNode extends InputElement(BuilderNode) {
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