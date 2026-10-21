import { NodeSquare } from "./NodeSquare.js";
import { InputPopup } from "../popup/InputPopup.js";


export class InputButtonNode extends NodeSquare {
  constructor(label, app_component, canvas, color, x, y) {
    super(label, app_component, canvas, color, x, y)
    this.addOutputPort();
  }

  onClick() {
    new InputPopup(this.label.innerText, (new_label) => this.setLabel(new_label));
  }
}