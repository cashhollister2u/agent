import { NodeSquare } from "./NodeSquare.js";
import { DataPopup } from "../popup/DataPopup.js";

export class DataNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
  }

  onClick() {
      new DataPopup(this.label.innerText, (new_label) => this.setLabel(new_label));
    }
}