import { AppComponent } from "./AppComponent.js";

export interface ComponentConnection {
  from: AppComponent;
  to: AppComponent;
}

export class AppCanvas {
  element: HTMLElement;
  components:AppComponent[];
  connections:ComponentConnection[];

  constructor(parent:HTMLElement, grid_column = "1 / 11", grid_row = "1 / 11") {
    this.element = document.createElement("div");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
    this.element.style.position = "relative";
    
    parent.appendChild(this.element);

    this.components = [];
    this.connections = []
  }
  
  disconnect() { this.element.remove(); }
  
  setComponents(components:AppComponent[]) {
    this.components = components;
  }

  setConnections(connections:ComponentConnection[]){
    this.connections = connections;
  }

  inputsOf(c: AppComponent)  { return this.connections.filter((x) => x.to === c).map((x) => x.from); }
  outputsOf(c: AppComponent) { return this.connections.filter((x) => x.from === c).map((x) => x.to); }

}