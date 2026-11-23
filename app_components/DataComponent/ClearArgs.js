import { AppComponent } from "../AppComponent.js";
import { DataElement } from "../../abstract_class/DataElement.js";

export class ClearArgs extends DataElement(AppComponent) {
  constructor(...params) {
    super(...params);
    this.options = { clear_args: true };
  }
  
  run() {
    this.clearArgs();
    this.updateConnections(null);
    return Promise.resolve();
  }
}
