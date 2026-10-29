import { BuilderNode } from "./BuilderNode.js";
import { InputPopup } from "../popup/InputPopup.js";
import { DataNode } from "./DataNode.js";
import { DisplayNode } from "./DisplayNode.js";


export class InputButtonNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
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