import { NodeSquare } from "./NodeSquare.js";
import { InputPopup } from "../popup/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";


export class InputButtonNode extends NodeSquare {
  constructor(value, app_component, canvas, color, x, y) {
    super(value, app_component, canvas, color, x, y)
    this.addOutputPort();
  }

  updateConnections() {
    const nodes = this.canvas.outputsOf(this);
    nodes.forEach(node => {
      if (node instanceof DataNode) {
        node.appendArg(this.id, this.value.innerText)
        node.run()
      };
      if (node instanceof DisplayNode) {
        node.setValue(this.value.innerText)
      }
    });
  }

  onClick() {
    this.updateConnections()
  }

  changeValue() {
    new InputPopup(this.value.innerText, (new_value) => this.setValue(new_value));
  }
}