import { AppComponent } from "../../AppComponent.js";
import { VisualComponent } from "../VisualComponent.js";

// Displays the data_string from a DataFunction in its own div inside parent

export class DisplayComponent extends VisualComponent {
  constructor(canvas, label, value, x, y, width, height, data_component) {
    super(canvas, label, value, x, y, width, height);
    this.display = document.createElement("div");
    this.display.classList.add("display_component");
  }

  onConnect() {
    this.setValue(other.getOutput());
    this.setLabel(String(this.value));
  }
}
