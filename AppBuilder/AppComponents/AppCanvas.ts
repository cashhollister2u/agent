import { AppComponent } from "./AppComponent.js";
import { Canvas } from "../../Abstract/Canvas.js";
import { STOREABLE_ELEMENT, StoredJSON } from "../../Abstract/StoredJSON.js";
import { BuilderNode } from "../BuilderNodes/BuilderNode.js";
import { NodeCanvas, NodeConnection } from "../BuilderNodes/NodeCanvas.js";

export interface CompConnection {
  from: AppComponent;
  to: AppComponent;
}

export class AppCanvas extends Canvas {
  XPAD:number = 4
  YPAD:number = 40
  appWidth: number;
  appHeight: number;
  nodeCanvas: NodeCanvas | undefined;
  components: AppComponent[];


  constructor(parent:HTMLElement, grid_column:string = "1 / 11", grid_row:string = "1 / 11") {
    super(parent, grid_column, grid_row)
    this.element.style.position = "relative";
    this.appWidth = 0;
    this.appHeight = 0;
    this.nodeCanvas = undefined;
    this.components = [];
  }

  setID(id:ReturnType<typeof crypto.randomUUID>) {
    this.id = id;
  }
  
  disconnect() { this.element.remove(); }
  
  setDims(appWidth:number, appHeight:number) {
    this.appWidth = appWidth + this.XPAD
    this.appHeight = appHeight + this.YPAD
  }

  setComponents(components:AppComponent[]) { this.components = components; }

  setNodeCanvas(nodeCanvas:NodeCanvas) { this.nodeCanvas = nodeCanvas}

  setCompConnections(connections:CompConnection[]){
    this.connections = connections;
  }

  getComponents() { return this.components; }

  getCompConnections() { return this.connections; }

  getNodeCanvas() { return this.nodeCanvas; }
  
  toJSON() {
    if (!this.nodeCanvas) throw new Error(`Need to define NodeCanvas before serializing Application`);
    return {
      id: this.id,
      type: this.constructor.name,
      label: this.appName, 
      value: "",
      x: undefined, 
      y: undefined,
      width: this.appWidth,
      height: this.appHeight,
      nodes: this.nodeCanvas?.getNodes(),   // JSON.stringify calls each element's toJSON
      components: this.getComponents(),
      compConnections: this.connections.map((c) => ({ from: c.from.id, to: c.to.id })),
      nodeConnections: this.nodeCanvas.getNodeConnections().map((c) => ({ from: c.from.id, to: c.to.id })),
    };
  }

  static fromJSON(json:StoredJSON, appBuilder:HTMLElement|null=null): AppCanvas {
    const appCanvas = new AppCanvas(document.createElement("div"))
    appCanvas.setID(json.id)
    appCanvas.setAppName(json.label)
    appCanvas.appWidth = json.width
    appCanvas.appHeight = json.height

    // Rebuild each component by its type name; keyed by saved id for the connections
    const CompById = new Map<string, AppComponent>();
    json.components.forEach((elementJSON:StoredJSON) => {
      const Obj = STOREABLE_ELEMENT[elementJSON.type];
      if (!Obj) throw new Error(`Unknown component type: ${elementJSON.type}`);
      CompById.set(elementJSON.id, Obj.fromJSON(elementJSON, appCanvas))
    })

    // Saved connections are ids; swap them back for the components
    const connections: CompConnection[] = [];
    json.compConnections.forEach(({ from, to }) => {
      const fromComp = CompById.get(from);
      const toComp = CompById.get(to);
      if (fromComp && toComp) connections.push({ from: fromComp, to: toComp });
    })

    let nodeCanvas = new NodeCanvas(document.createElement("div"), "3 / 11", "1 / 11")
    if (appBuilder)
      nodeCanvas = new NodeCanvas(appBuilder, "3 / 11", "1 / 11");
    

    const NodeById = new Map<string, BuilderNode>();
    json.nodes.forEach((elementJSON:StoredJSON) => {
      const Obj = STOREABLE_ELEMENT[elementJSON.type];
      if (!Obj) throw new Error(`Unknown node type: ${elementJSON.type}`);
      NodeById.set(elementJSON.id, Obj.fromJSON(elementJSON, nodeCanvas) as BuilderNode)
    })

    nodeCanvas.setNodes([...NodeById.values()])

    json.nodeConnections.forEach(({ from, to }) => {
      const fromNode = NodeById.get(from);
      const toNode = NodeById.get(to);
      if (fromNode && toNode) nodeCanvas.connect(fromNode, toNode);
    })

    appCanvas.setNodeCanvas(nodeCanvas)

    appCanvas.setComponents([...CompById.values()])
    appCanvas.setCompConnections(connections)
    return appCanvas
  }
}