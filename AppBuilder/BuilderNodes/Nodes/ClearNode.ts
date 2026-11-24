import { BuilderNode } from "../BuilderNode.js";
import { ClearElement } from "../../../Abstract/Elements/ClearElement.js";
import { NodeCanvas } from "../NodeCanvas.js";
import { AppComponent } from "../../AppComponents/AppComponent.js";


export class ClearNode extends ClearElement(BuilderNode) {
  constructor(label:string, value:string, Component: typeof AppComponent, canvas:NodeCanvas, color:string, x:number, y:number) {
    super(label, value, Component, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
  }

  

}
