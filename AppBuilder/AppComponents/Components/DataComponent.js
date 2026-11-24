import { AppComponent } from "../AppComponent.js";
import { cleanError } from "../../BuilderNodes/Popups/DataPopup.js";
import { DataElement } from "../../../Abstract/Elements/DataElement.js";


export class DataComponent extends DataElement(AppComponent) {
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.args = args;
  }
}
