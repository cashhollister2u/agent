import { AppComponent } from "./AppComponent.js";
import { Canvas, Connection} from "../../Abstract/Canvas.js";
import { StoredJSON } from "../../Abstract/StoredJSON.js";
import { STOREABLE } from "../../Abstract/StoredJSON.js";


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

  static fromJSON(json:StoredJSON): AppCanvas {
    const appCanvas = new AppCanvas(document.createElement("div"))
    appCanvas.setID(json.id)
    appCanvas.setAppName(json.label)
    appCanvas.appWidth = json.width
    appCanvas.appHeight = json.height

    // Rebuild each component by its type name; keyed by saved id for the connections
    const byId = new Map<string, AppComponent>();
    json.elements.forEach((elementJSON:StoredJSON) => {
      const Obj = STOREABLE[elementJSON.type];
      if (!Obj) throw new Error(`Unknown component type: ${elementJSON.type}`);
      byId.set(elementJSON.id, Obj.fromJSON(elementJSON, appCanvas))
    })

    // Saved connections are ids; swap them back for the components
    const connections: Connection<AppComponent>[] = [];
    json.connections.forEach(({ from, to }) => {
      const fromComp = byId.get(from);
      const toComp = byId.get(to);
      if (fromComp && toComp) connections.push({ from: fromComp, to: toComp });
    })

    appCanvas.setComponents([...byId.values()])
    appCanvas.setConnections(connections)
    return appCanvas
  }

  setID(id:ReturnType<typeof crypto.randomUUID>) {
    this.id = id;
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

  toJSON() {
    return {
      ...super.toJSON(),       
      width: this.appWidth,
      height: this.appHeight,
    };
  }
  
}