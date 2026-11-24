import { AppComponent } from "../../AppComponent.js";
import { VisualComponent } from "../VisualComponent.js";
import { DisplayElement } from "../../../abstract_class/DisplayElement.js";

export class DisplayComponent extends DisplayElement(VisualComponent) {
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.display = document.createElement("div");
    this.display.classList.add("display_component");
    this.element.appendChild(this.display)
  }
}
