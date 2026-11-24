import { VisualComponent } from "../VisualComponent.js";
import { DataComponent } from "./DataComponent.js";
import { InputElement } from "../../../Abstract/Elements/InputElement.js";


// Creates a button in its own element inside parent and calls on_click when pressed
export class ButtonComponent extends InputElement(VisualComponent) {
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.classList.add("button_input");
    this.button.textContent = label;
    // Fill the component's box so the visible button is the whole clickable area
    this.button.style.width = "100%";
    this.button.style.height = "100%";
    this.label.remove();

    this.element.appendChild(this.button);

    this.handleClick = () => this.value;
    this.element.addEventListener("click", () => this.onClick());
  }
}