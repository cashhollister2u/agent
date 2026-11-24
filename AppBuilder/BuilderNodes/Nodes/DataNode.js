import { BuilderNode } from "../BuilderNode.js";
import { DisplayNode } from "./DisplayNode.js";
import { DataPopup, cleanError } from "../../Popups/DataPopup.js";
import { DataElement } from "../../../Abstract/Elements/DataElement.js";


export class DataNode extends DataElement(BuilderNode) {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addInputPort();
    this.addOutputPort();

    this.element.appendChild(this.resultText);
    // Python source; the backend runs it with the inputs as one list
    this.setValue("def passthrough(args):\n    return args\n")
  }

  changeValue() {
    new DataPopup(this.label.innerText, this.value, (newLabel, newValue) => {
    this.setLabel(newLabel);
    this.setValue(newValue);
    this.run(); // show the new result and pass it downstream
    })
  }

  onConnect(other, port) {
    // if (port !== "input") return;
    this.run();
  }

  onDisconnect(other, port) {
    if (port !== "input") return
    this.removeArgsFrom(other.id)
    this.run()
  }
}
