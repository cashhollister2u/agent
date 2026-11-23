import { AppComponent } from "../AppComponent.js";
import { DisplayComponent } from "../VisualComponent/DisplayComponent/DisplayComponent.js";
import { cleanError } from "../../app_builder/popup/DataPopup.js";
import { DataElement } from "../../abstract_class/DataElement.js";


export class DataFunction extends DataElement(AppComponent) {
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.args = args;
  }
}
