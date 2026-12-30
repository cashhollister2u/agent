// A colored, draggable node; subclasses add an input port (left) and/or output port (right)

import { AppComponent } from "../AppComponents/AppComponent.js";
import { ContextMenu } from "./Popups/ContextMenu.js";
import { NodeCanvas } from "./NodeCanvas.js";
import { AppElement } from "../../Abstract/AppElement.js"
import { ElementJSON } from "../../Abstract/StoredJSON.js";

const NODE_SIZE = 90; // starting width/height of a new node
const MIN_SIZE = 50; // smallest a node can be resized to

// Edges and corners that can be dragged to resize; n/s/e/w = top/bottom/right/left
const RESIZE_HANDLES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];


export class BuilderNode extends AppElement {
  Component: typeof AppComponent;
  input:HTMLElement;
  output:HTMLElement;
  canvas: NodeCanvas;

  constructor(
    label:string, 
    value:string, 
    Component:typeof AppComponent, 
    canvas:NodeCanvas, 
    color:string, 
    x:number, y:number) {
    super(canvas, label, value, x, y, NODE_SIZE, NODE_SIZE)
    this.Component = Component;
    this.element.classList.add("visual_component");
    this.element.classList.add("builder_node");
    this.element.style.background = color;

    this.canvas = canvas;

    // Init divs for input and output ports
    this.input = document.createElement("div");
    this.output = document.createElement("div");

    // Added before the ports so the ports sit on top where they overlap an edge
    RESIZE_HANDLES.forEach((dir) => {
      const handle = document.createElement("div");
      handle.classList.add("resize_handle", dir);
      handle.addEventListener("pointerdown", (e) => this.startResize(e, dir));
      this.element.appendChild(handle);
    });

    canvas.element.appendChild(this.element);
    this.setSize(NODE_SIZE, NODE_SIZE);
    this.setPosition(x, y);

    this.element.addEventListener("pointerdown", (e) => this.startDrag(e));
    // Right-click opens a menu to change the value or delete the node
    this.element.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      this.openContextMenu(e.clientX, e.clientY);
    });
  }

  openContextMenu(client_x:number, client_y:number) {
    const items = [];
    // Only offer "Change value" on nodes that have an editor (they override changeValue)
    if (this.changeValue !== BuilderNode.prototype.changeValue) {
      items.push({ label: "Change value", action: () => this.changeValue() });
    }
    items.push({ label: "Delete", action: () => {
      this.onDelete();
      this.canvas.removeNode(this);
    }});
    new ContextMenu(client_x, client_y, items);
  }

  // Subclasses call these to choose which connection points they have
  addInputPort() {
    this.input.classList.add("node_port", "input");
    this.element.append(this.input);
  }

  addOutputPort() {
    this.output.classList.add("node_port", "output");
    this.element.append(this.output);
    this.output.addEventListener("pointerdown", (e) => this.startConnection(e));
  }

  stop() {}
  
  changeValue() {}

  onClick() {}

  onDelete() {}

  setSize(width:number, height:number) {
    this.width = width;
    this.height = height;
    this.element.style.width = `${width}px`;
    this.element.style.height = `${height}px`;
  }

  setPosition(x:number, y:number) {
    const el = this.canvas.element;
    if (el.isConnected && el.clientWidth > 0) {
      x = Math.min(Math.max(0, x), Math.max(0, el.clientWidth - this.width));
      y = Math.min(Math.max(0, y), Math.max(0, el.clientHeight - this.height));
    }
    this.x = x;
    this.y = y;
    this.element.style.left = `${this.x}px`;
    this.element.style.top = `${this.y}px`;
  }

  startDrag(e: PointerEvent) {
    if (e.button !== 0) return; // left button only; right-click opens the menu
    if (e.target !== this.element) return; // ports handle their own pointer events
    e.preventDefault();
    const start = this.canvas.toCanvas(e.clientX, e.clientY);
    const grab_x = start.x - this.x;
    const grab_y = start.y - this.y;
    let moved = false;
    this.element.classList.add("dragging");
    this.canvas.element.appendChild(this.element); // bring to front

    const move = (ev: PointerEvent) => {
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

  // dir says which edge/corner is being dragged, e.g. "e" (right edge) or "nw" (top-left corner)
  startResize(e: PointerEvent, dir: string) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation(); // don't also start moving the node
    const start = this.canvas.toCanvas(e.clientX, e.clientY);
    const { x: x0, y: y0, width: w0, height: h0 } = this;
    const canvas_w = this.canvas.element.clientWidth;
    const canvas_h = this.canvas.element.clientHeight;
    const clamp = (v:number, lo:number, hi:number) => Math.min(Math.max(v, lo), hi);
    this.element.classList.add("resizing");

    const move = (ev:PointerEvent) => {
      const p = this.canvas.toCanvas(ev.clientX, ev.clientY);
      const dx = p.x - start.x;
      const dy = p.y - start.y;
      let x = x0, y = y0, w = w0, h = h0;

      // Right/bottom edges grow away from a fixed left/top
      if (dir.includes("e")) w = clamp(w0 + dx, MIN_SIZE, canvas_w - x0);
      if (dir.includes("s")) h = clamp(h0 + dy, MIN_SIZE, canvas_h - y0);
      // Left/top edges move, so the opposite edge stays put
      if (dir.includes("w")) {
        x = clamp(x0 + dx, 0, x0 + w0 - MIN_SIZE);
        w = x0 + w0 - x;
      }
      if (dir.includes("n")) {
        y = clamp(y0 + dy, 0, y0 + h0 - MIN_SIZE);
        h = y0 + h0 - y;
      }

      this.setSize(w, h);
      this.setPosition(x, y);
      this.canvas.updateConnectionsFor(this);
    };
    const up = () => {
      this.element.classList.remove("resizing");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  startConnection(e:PointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    const canvas = this.canvas;
    const start = canvas.portCenter(this.output);
    const path = canvas.createPath();
    let hovered: Element | null = null;

    const setHovered = (input:Element | null) => {
      if (hovered === input) return;
      hovered?.classList.remove("hover");
      hovered = input;
      hovered?.classList.add("hover");
    };

    const move = (ev: PointerEvent) => {
      canvas.setPath(path, start, canvas.toCanvas(ev.clientX, ev.clientY));
      const target = document.elementFromPoint(ev.clientX, ev.clientY);
      const over_input = target?.classList.contains("input") && target !== this.input;
      setHovered(over_input ? target : null);
    };
    const up = () => {
      path.remove();
      if (!hovered) { return; }
      const targetNode = hovered && canvas.nodeForInput(hovered);
      setHovered(null);
      if (targetNode) canvas.connectNodes(this, targetNode);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }
  
  static fromJSON(json:ElementJSON , canvas: NodeCanvas): BuilderNode {
    const Cls = this as unknown as new (label: string, canvas: NodeCanvas, x: number, y: number) => BuilderNode;
    const node = new Cls(json.label, canvas, json.x, json.y);
    node.setID(json.id);
    node.setValue(json.value);
    node.setSize(json.width ?? NODE_SIZE, json.height ?? NODE_SIZE);
    return node;
  }
}
