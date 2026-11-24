import { AppComponent } from "../AppComponent.js";
import { ClearElement } from "../../../Abstract/Elements/ClearElement.js";

export class ClearComponent extends ClearElement(AppComponent) {
  constructor(...params) {
    super(...params);
  }
}
