import { AppComponent } from "./AppComponent.js";

// Numbers are pixels; strings like "100%" are used as-is
const toCss = (size) => (typeof size === "number" ? `${size}px` : size);

export class VisualComponent extends AppComponent {
    constructor(canvas, label, value, x, y, width, height, args=[]) {
      super(canvas, label, value, x, y, width, height);
      this.canvas = canvas;
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;

      this.value = value;

      this.element = document.createElement("div");
      this.element.classList.add("visual_component");

      this.label = document.createElement("span");
      this.label.classList.add("label");
      this.label.innerText = label;
      this.element.appendChild(this.label);

      canvas.element.appendChild(this.element);
      this.element.style.width = toCss(width);
      this.element.style.height = toCss(height);
      this.setPosition(x, y);
    }

    setPosition(x, y) {
      this.x = x;
      this.y = y;
      this.element.style.left = `${x}px`;
      this.element.style.top = `${y}px`;
    }
}