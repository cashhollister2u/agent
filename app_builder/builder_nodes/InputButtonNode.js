import { BuilderNode } from "./BuilderNode.js";
import { InputPopup } from "../popup/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";


export class InputButtonNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addOutputPort();
    this.options = {clear_args: false, append_args:true, run_only:false}
  }

  onClick() {
    this.updateConnections(this.value)
  }

  changeValue() {
    new InputPopup(this.label.innerText, this.value, (newLabel, newValue) => {
      this.setValue(newValue);
      this.setLabel(newLabel);
    });
  }
}