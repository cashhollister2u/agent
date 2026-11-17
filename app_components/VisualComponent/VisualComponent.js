import { AppComponent } from "../AppComponent.js";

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
      this.element.classList.add("builder_node");

      this.label = document.createElement("span");
      this.label.classList.add("node_label");
      this.label.innerText = label;
      this.element.appendChild(this.label);

      canvas.element.appendChild(this.element);
      this.element.style.width = toCss(width);
      this.element.style.height = toCss(height);
      this.setPosition(x, y);
    }

    setPosition(x, y) {
      // Keep the node inside the canvas; uses the drawn size so "100%" works too
      const max_x = this.canvas.element.clientWidth - this.element.offsetWidth;
      const max_y = this.canvas.element.clientHeight - this.element.offsetHeight;
      this.x = Math.min(Math.max(0, x), Math.max(0, max_x));
      this.y = Math.min(Math.max(0, y), Math.max(0, max_y));
      this.element.style.left = `${this.x}px`;
      this.element.style.top = `${this.y}px`;
  }
}