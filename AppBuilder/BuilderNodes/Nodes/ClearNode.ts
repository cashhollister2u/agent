import { BuilderNode } from "../BuilderNode.js";
import { ClearElement } from "../../../Abstract/Elements/ClearElement.js";
import { NodeCanvas } from "../NodeCanvas.js";
import { ClearComponent } from "../../AppComponents/Components/ClearComponent.js";
import { ElementJSON } from "../../../Abstract/StoredJSON.js";
import { ButtonNode } from "./ButtonNode.js";


export class ClearNode extends ClearElement(BuilderNode) {
  constructor(label:string, canvas:NodeCanvas, x:number, y:number) {
    super(label, "", ClearComponent, canvas, "#2eccc1", x, y)
    this.addInputPort();
    this.addOutputPort();
  }

  static fromJSON(json:ElementJSON , canvas: NodeCanvas): BuilderNode {
      const node = super.fromJSON(json, canvas)
      const inputs = canvas.inputsOf(node)
      // Adds a button trigger if the ai forgot to generate one
      if (inputs.length === 0) {
        const clearBtn = canvas.addNode(ButtonNode, "Clear")
        canvas.connectNodes(clearBtn, node)
      }
      return node
  }

}
