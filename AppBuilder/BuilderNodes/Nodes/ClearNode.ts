import { BuilderNode } from "../BuilderNode.js";
import { ClearElement } from "../../../Abstract/Elements/ClearElement.js";
import { NodeCanvas } from "../NodeCanvas.js";
import { ClearComponent } from "../../AppComponents/Components/ClearComponent.js";


export class ClearNode extends ClearElement(BuilderNode) {
  constructor(label:string, canvas:NodeCanvas, color:string, x:number, y:number) {
    super(label, "", ClearComponent, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
  }

  

}
