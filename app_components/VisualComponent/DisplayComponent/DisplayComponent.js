import { AppComponent } from "../../AppComponent.js";
import { VisualComponent } from "../VisualComponent.js";

// Displays the data_string from a DataFunction in its own div inside parent

export class DisplayComponent extends VisualComponent {
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.display = document.createElement("div");
    this.display.classList.add("display_component");
    this.element.appendChild(this.display)
  }

  async onConnect(other, port) {
    try {
      this.setValue(await other.getOutput());
    } catch (err) {
      this.setValue(`Error: ${err.message}`);
    }
    this.setLabel(String(this.value));
  }

  // A connected element sent a new value: show it
  onInput(from, value) {
    this.setValue(value);
    this.setLabel(typeof value === "string" ? value : JSON.stringify(value));
  }
}
