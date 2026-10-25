import { NodeSquare } from "./NodeSquare.js";
import { InputPopup } from "../popup/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";


export class InputButtonNode extends NodeSquare {
  constructor(label, value, app_component, canvas, color, x, y) {
    super(label, value, app_component, canvas, color, x, y)
    this.addOutputPort();
  }

  updateConnections() {
    const nodes = this.canvas.outputsOf(this);
    nodes.forEach(node => {
      if (node instanceof DataNode) {
        node.appendArg(this.id, this.value)
        node.run()
      };
      if (node instanceof DisplayNode) {
        node.setLabel(String(this.value))
      }
    });
  }

  onClick() {
    this.updateConnections()
  }

  changeValue() {
    new InputPopup(this.label.innerText, this.value, (newLabel, newValue) => {
      this.setValue(newValue);
      this.setLabel(newLabel);
    });
  }
}