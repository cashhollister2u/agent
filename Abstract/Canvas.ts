import { AppElement } from "./AppElement.js";

export interface Connection {
  from: AppElement;
  to: AppElement;
}

export abstract class Canvas{
  element: HTMLDivElement;
  connections:Connection[];
    constructor(parent:HTMLElement, grid_column:string, grid_row:string) {
        this.element = document.createElement("div");
        this.element.style.gridColumn = grid_column;
        this.element.style.gridRow = grid_row;
        parent.appendChild(this.element);
        this.connections = [];
    }
    inputsOf(c: AppElement)  { return this.connections.filter((x) => x.to === c).map((x) => x.from); }
    outputsOf(c: AppElement) { return this.connections.filter((x) => x.from === c).map((x) => x.to); }

}