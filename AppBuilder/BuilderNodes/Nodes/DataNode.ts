import { BuilderNode } from "../BuilderNode.js";
import { DataPopup } from "../Popups/DataPopup.js";
import { DataElement } from "../../../Abstract/Elements/DataElement.js";
import { DataComponent } from "../../AppComponents/Components/DataComponent.js";
import { NodeCanvas } from "../NodeCanvas.js";
import { ElementJSON } from "../../../Abstract/StoredJSON.js";


const DEFAULT_FUNCTION = "def passthrough(args):\n    return args\n"

export class DataNode extends DataElement(BuilderNode) {
  constructor(label:string, canvas:NodeCanvas, x:number, y:number) {
    super(label, "", DataComponent, canvas, "#2ecc71", x, y)
    this.addInputPort();
    this.addOutputPort();

    this.element.appendChild(this.resultText);
    // Python source; the backend runs it with the inputs as one list
    this.setValue(DEFAULT_FUNCTION)
  }

  changeValue() {
    new DataPopup(this.label.innerText, this.value, (newLabel:string, newValue:string) => {
    this.setLabel(newLabel);
    this.setValue(newValue);
    this.run(); // show the new result and pass it downstream
    })
  }

  onConnect(other:BuilderNode, port:string) {
    // if (port !== "input") return;
    this.run();
  }

  onDisconnect(other:BuilderNode, port:string) {
    if (port !== "input") return
    this.removeArgsFrom(other.id)
    this.run()
  }

  static fromJSON(json:ElementJSON , canvas: NodeCanvas): BuilderNode {
    // super (not BuilderNode.) keeps `this` = DataNode, so fromJSON constructs a DataNode
    const node = super.fromJSON(json, canvas)
    node.setValue(json.value ?? DEFAULT_FUNCTION);
    return node
  }
}
