import { AppElement } from "./AppElement";

// A link between two elements; E says which kind of element it connects
export interface Connection<E extends AppElement = AppElement> {
  from: E;
  to: E;
}
export abstract class Canvas<E extends AppElement = AppElement, C extends Connection<E> = Connection<E>> {
  id: string;
  parent: HTMLElement | undefined;
  appName: string;
  element: HTMLDivElement;
  connections: C[];
  // Every element id handed out or loaded on this canvas, so new ids never collide
  usedIds: Set<string> = new Set();

  constructor(grid_column: string, grid_row: string) {
    this.id = crypto.randomUUID();
    this.parent = undefined;
    this.appName = "Untitled";
    this.element = document.createElement("div");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;

    this.connections = [];
  }

  connect(parent:HTMLElement) {
    this.parent = parent;
    this.parent.appendChild(this.element)
  }

  disconnect() { 
      this.element.remove();
  }

  newId(prefix:string): string {
    let n = 1;
    while (this.usedIds.has(`${prefix}${n}`)) n++;
    const id = `${prefix}${n}`;
    this.usedIds.add(id);
    return id;
  }

  claimId(id:string) {
    this.usedIds.add(id);
  }

  setAppName(name:string) {
    this.appName = name;
  }

  // Take any AppElement (an element passes `this`); return this canvas's own element type
  inputsOf(c: AppElement): E[]  { return this.connections.filter((x) => x.to === c).map((x) => x.from); }
  outputsOf(c: AppElement): E[] { return this.connections.filter((x) => x.from === c).map((x) => x.to); }

}
