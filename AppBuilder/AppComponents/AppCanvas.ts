import { AppComponent } from "./AppComponent.js";
import { Canvas, Connection} from "../../Abstract/Canvas.js";

export class AppCanvas extends Canvas<AppComponent> {
  XPAD:number = 4
  YPAD:number = 40
  appWidth: number;
  appHeight: number;

  constructor(parent:HTMLElement, grid_column:string = "1 / 11", grid_row:string = "1 / 11") {
    super(parent, grid_column, grid_row)
    this.element.style.position = "relative";
    this.appWidth = 0;
    this.appHeight = 0;
  }
  
  disconnect() { this.element.remove(); }
  
  setDims(appWidth:number, appHeight:number) {
    this.appWidth = appWidth + this.XPAD
    this.appHeight = appHeight + this.YPAD
  }
  setComponents(components:AppComponent[]) {
    this.appElements = components;
  }

  setConnections(connections:Connection<AppComponent>[]){
    this.connections = connections;
  }
  
}