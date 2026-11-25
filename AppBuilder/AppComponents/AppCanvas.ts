import { AppComponent } from "./AppComponent.js";
import { Canvas, Connection} from "../../Abstract/Canvas.js";

export class AppCanvas extends Canvas<AppComponent> {

  constructor(parent:HTMLElement, grid_column:string = "1 / 11", grid_row:string = "1 / 11") {
    super(parent, grid_column, grid_row)
    this.element.style.position = "relative";
  }
  
  disconnect() { this.element.remove(); }
  
  setComponents(components:AppComponent[]) {
    this.appElements = components;
  }

  setConnections(connections:Connection<AppComponent>[]){
    this.connections = connections;
  }

  
}