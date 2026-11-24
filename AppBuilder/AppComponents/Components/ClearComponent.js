import { AppComponent } from "../AppComponent.js";
import { DataElement } from "../../../Abstract/Elements/DataElement.js";

export class ClearComponent extends DataElement(AppComponent) {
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
