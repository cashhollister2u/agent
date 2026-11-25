import type { AppElement } from "./AppElement.js";

// A link between two elements; E says which kind of element it connects
export interface Connection<E extends AppElement = AppElement> {
  from: E;
  to: E;
}

// E: the elements this canvas holds (BuilderNode for the editor, AppComponent for a built app).
// C: its connection type, so NodeCanvas can add the SVG path to each connection.
export abstract class Canvas<E extends AppElement = AppElement, C extends Connection<E> = Connection<E>> {
  id: string;
  parent: HTMLElement;
  appName: string;
  element: HTMLDivElement;
  appElements: E[];
  connections: C[];

  constructor(parent: HTMLElement, grid_column: string, grid_row: string) {
    this.id = crypto.randomUUID();
    this.parent = parent;
    this.appName = "Untitled";
    this.element = document.createElement("div");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
    parent.appendChild(this.element);

    this.appElements = [];
    this.connections = [];
  }

  setAppName(name:string) {
    this.appName = name;
  }

  getElements() { return this.appElements; }

  // Take any AppElement (an element passes `this`); return this canvas's own element type
  inputsOf(c: AppElement): E[]  { return this.connections.filter((x) => x.to === c).map((x) => x.from); }
  outputsOf(c: AppElement): E[] { return this.connections.filter((x) => x.from === c).map((x) => x.to); }

  toJSON() {
    return {
      id: this.id,
      type: this.constructor.name,
      label: this.appName, 
      value: this.getElements(),
      x: undefined, 
      y: undefined,
      elements: this.getElements(),   // JSON.stringify calls each element's toJSON
      connections: this.connections.map((c) => ({ from: c.from.id, to: c.to.id })),
    };
  }
}
