import { AppComponent } from "./AppComponent.js";
import { Canvas } from "../../Abstract/Canvas.js";


export interface CompConnection {
  from: AppComponent;
  to: AppComponent;
}

export class AppCanvas extends Canvas {
  XPAD:number = 4
  YPAD:number = 40
  appWidth: number;
  appHeight: number;
  components: AppComponent[];


  constructor(grid_column:string = "1 / 11", grid_row:string = "1 / 11") {
    super(grid_column, grid_row)
    this.element.style.position = "relative";
    this.appWidth = 0;
    this.appHeight = 0;
    this.components = [];
  }

  setID(id:ReturnType<typeof crypto.randomUUID>) {
    this.id = id;
  }
  
  setDims(appWidth:number, appHeight:number) {
    this.appWidth = appWidth + this.XPAD
    this.appHeight = appHeight + this.YPAD
  }

  setComponents(components:AppComponent[]) { this.components = components; }

  setCompConnections(connections:CompConnection[]){
    this.connections = connections;
  }

  getComponents() { return this.components; }

  getCompConnections() { return this.connections; }
}