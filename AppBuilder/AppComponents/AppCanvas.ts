import { AppComponent } from "./AppComponent.js";
import { Canvas } from "../../Abstract/Canvas.js";
import { STOREABLE_ELEMENT, ElementJSON, AppCanvasJSON } from "../../Abstract/StoredJSON.js";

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

  toJSON() {
    return {
      id: this.id,
      type: this.constructor.name,
      label: this.appName, 
      width: this.appWidth,
      height: this.appHeight,
      components: this.getComponents(),
      connections: this.connections.map((c) => ({ from: c.from.id, to: c.to.id })),
    };
  }

  static fromJSON(json:AppCanvasJSON): AppCanvas {
    const appCanvas = new AppCanvas()
    appCanvas.setID(json.id)
    appCanvas.setAppName(json.label)
    appCanvas.appWidth = json.width
    appCanvas.appHeight = json.height

    // Rebuild each component by its type name; keyed by saved id for the connections
    const CompById = new Map<string, AppComponent>();
    json.components.forEach((elementJSON:ElementJSON) => {
      const Obj = STOREABLE_ELEMENT[elementJSON.type];
      if (!Obj) throw new Error(`Unknown component type: ${elementJSON.type}`);
      CompById.set(elementJSON.id, Obj.fromJSON(elementJSON, appCanvas))
    })

    // Saved connections are ids; swap them back for the components
    const connections: CompConnection[] = [];
    json.connections.forEach(({ from, to }) => {
      const fromComp = CompById.get(from);
      const toComp = CompById.get(to);
      if (fromComp && toComp) connections.push({ from: fromComp, to: toComp });
    })

    appCanvas.setComponents([...CompById.values()])
    appCanvas.setCompConnections(connections)
    return appCanvas
  }
}