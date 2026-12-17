import { AppElement } from "./AppElement";

// A link between two elements; E says which kind of element it connects
export interface Connection<E extends AppElement = AppElement> {
  from: E;
  to: E;
}
export abstract class Canvas<E extends AppElement = AppElement, C extends Connection<E> = Connection<E>> {
  id: string;
  parent: HTMLElement;
  appName: string;
  element: HTMLDivElement;
  connections: C[];

  constructor(parent: HTMLElement, grid_column: string, grid_row: string) {
    this.id = crypto.randomUUID();
    this.parent = parent;
    this.appName = "Untitled";
    this.element = document.createElement("div");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
    parent.appendChild(this.element);

    this.connections = [];
  }

  setAppName(name:string) {
    this.appName = name;
  }

  // Take any AppElement (an element passes `this`); return this canvas's own element type
  inputsOf(c: AppElement): E[]  { return this.connections.filter((x) => x.to === c).map((x) => x.from); }
  outputsOf(c: AppElement): E[] { return this.connections.filter((x) => x.from === c).map((x) => x.to); }

}
