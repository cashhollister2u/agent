import { NodeSquare } from "./NodeSquare.js";
import { InputPopup } from "../popup/InputPopup.js";


export class InputButtonNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addOutputPort();
  }

  onClick() {

  }

  changeValue() {
    new InputPopup(this.value.innerText, (new_value) => this.setValue(new_value));
  }
}