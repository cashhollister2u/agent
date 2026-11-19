import { AppComponent } from "./AppComponent.js";
import { Canvas, Connection} from "../abstract_class/Canvas.js";

export class AppCanvas extends Canvas {
  components:AppComponent[];

  constructor(parent:HTMLElement, grid_column:string = "1 / 11", grid_row:string = "1 / 11") {
    super(parent, grid_column, grid_row)
    this.element.style.position = "relative";

    this.components = [];
  }
  
  disconnect() { this.element.remove(); }
  
  setComponents(components:AppComponent[]) {
    this.components = components;
  }

  setConnections(connections:Connection[]){
    this.connections = connections;
  }

  
}