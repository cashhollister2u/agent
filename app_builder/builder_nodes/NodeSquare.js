// A colored, draggable square; subclasses add an input port (left) and/or output port (right)

import { ContextMenu } from "../popup/ContextMenu.js";

const SQUARE_SIZE = 90; // keep in sync with .node_square width/height in style.css


export class NodeSquare {
  constructor(label, value, app_component, canvas, color, x, y) {
    this.id = crypto.randomUUID();
    this.defaultLabel = label;
    this.defaultValue = value;
    this.value = value;
    this.app_component = app_component;
    this.canvas = canvas;
    this.element = document.createElement("div");
    this.element.classList.add("node_square");
    this.element.style.background = color;

    // label lives in its own span so changing it doesn't wipe out the ports
    this.label = document.createElement("span");
    this.label.classList.add("node_label");
    this.label.innerText = label;
    this.element.appendChild(this.label);

    canvas.element.appendChild(this.element);
    this.setPosition(x, y);

    this.element.addEventListener("pointerdown", (e) => this.startDrag(e));
    // Right-click opens a menu to change the value or delete the square
    this.element.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      this.openContextMenu(e.clientX, e.clientY);
    });
  }

  openContextMenu(client_x, client_y) {
    const items = [];
    // Only offer "Change value" on nodes that have an editor (they override changeValue)
    if (this.changeValue !== NodeSquare.prototype.changeValue) {
      items.push({ label: "Change value", action: () => this.changeValue() });
    }
    items.push({ label: "Delete", action: () => this.canvas.removeSquare(this) });
    new ContextMenu(client_x, client_y, items);
  }

  // Subclasses call these to choose which connection points they have
  addInputPort() {
    this.input = document.createElement("div");
    this.input.classList.add("node_port", "input");
    this.element.append(this.input);
  }

  addOutputPort() {
    this.output = document.createElement("div");
    this.output.classList.add("node_port", "output");
    this.element.append(this.output);
    this.output.addEventListener("pointerdown", (e) => this.startConnection(e));
  }

  setValue(newValue) {
    this.value = newValue;
  }

  setLabel(newLabel) {
    this.label.innerText = newLabel
  }

  changeValue() {}

  updateConnections() {}

  onConnect() {}

  onClick() {}

  onDisconnect() {}

  // Value this node sends out of its output port; subclasses override
  getOutput() {
    return this.value;
  }

  setPosition(x, y) {
    // Keep the square inside the canvas
    const max_x = this.canvas.element.clientWidth - SQUARE_SIZE;
    const max_y = this.canvas.element.clientHeight - SQUARE_SIZE;
    this.x = Math.min(Math.max(0, x), Math.max(0, max_x));
    this.y = Math.min(Math.max(0, y), Math.max(0, max_y));
    this.element.style.left = `${this.x}px`;
    this.element.style.top = `${this.y}px`;
  }

  startDrag(e) {
    if (e.button !== 0) return; // left button only; right-click opens the menu
    if (e.target !== this.element) return; // ports handle their own pointer events
    e.preventDefault();
    const start = this.canvas.toCanvas(e.clientX, e.clientY);
    const grab_x = start.x - this.x;
    const grab_y = start.y - this.y;
    let moved = false;
    this.element.classList.add("dragging");
    this.canvas.element.appendChild(this.element); // bring to front

    const move = (ev) => {
      const p = this.canvas.toCanvas(ev.clientX, ev.clientY);
      // Ignore tiny jitter so a click isn't mistaken for a drag
      if (!moved && Math.hypot(p.x - start.x, p.y - start.y) < 3) return;
      moved = true;
      this.setPosition(p.x - grab_x, p.y - grab_y);
      this.canvas.updateConnectionsFor(this);
    };
    const up = () => {
      this.element.classList.remove("dragging");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      if (!moved) this.onClick();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  startConnection(e) {
    e.preventDefault();
    e.stopPropagation();
    const canvas = this.canvas;
    const start = canvas.portCenter(this.output);
    const path = canvas.createPath();
    let hovered = null;

    const setHovered = (input) => {
      if (hovered === input) return;
      hovered?.classList.remove("hover");
      hovered = input;
      hovered?.classList.add("hover");
    };

    const move = (ev) => {
      canvas.setPath(path, start, canvas.toCanvas(ev.clientX, ev.clientY));
      const target = document.elementFromPoint(ev.clientX, ev.clientY);
      const over_input = target?.classList.contains("input") && target !== this.input;
      setHovered(over_input ? target : null);
    };
    const up = () => {
      path.remove();
      const target_square = hovered && canvas.squareForInput(hovered);
      setHovered(null);
      if (target_square) canvas.connect(this, target_square);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
}
