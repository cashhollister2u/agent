import { BuilderNode } from "../BuilderNode.js";
import { DataElement } from "../../../Abstract/Elements/DataElement.js";
import { NodeCanvas } from "../NodeCanvas.js";
import { AppComponent } from "../../../AppComponents/AppComponent.js";


export class ClearNode extends DataElement(BuilderNode) {
  constructor(label:string, value:string, Component: typeof AppComponent, canvas:NodeCanvas, color:string, x:number, y:number) {
    super(label, value, Component, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();
    this.setValue("def place_holder(args):\n    return ''\n")
    this.options = {clear_args: true, append_args:false, run_only:false}
  }

  run() {
    this.clearArgs();               
    this.updateConnections(null); 
    return Promise.resolve();
    }

}
