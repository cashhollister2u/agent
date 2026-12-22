import { BuilderNode } from "./BuilderNode.js";
import { DisplayNode } from "./Nodes/DisplayNode.js";
import { Canvas } from "../../Abstract/Canvas.js";
import { ElementJSON, NodeCanvasJSON, STOREABLE_ELEMENT } from "../../Abstract/StoredJSON.js";


// Canvas that holds draggable nodes and the lines connecting them
const SVG_NS = "http://www.w3.org/2000/svg";

export type Point = { x: number; y: number };

export interface NodeConnection {
  from: BuilderNode;
  to: BuilderNode;
  path: SVGPathElement;
}

// Any node class (ButtonNode, DataNode, ...): its constructor picks its own AppComponent
export type NodeClass = new (label: string, canvas: NodeCanvas, x: number, y: number) => BuilderNode;

export class NodeCanvas extends Canvas {
  svg: SVGSVGElement;
  nodes: BuilderNode[];
  connections: NodeConnection[];

  constructor(grid_column:string = "3 / 11", grid_row:string = "1 / 11") {
    super(grid_column, grid_row)
    this.element.classList.add("node_canvas");
    this.svg = document.createElementNS(SVG_NS, "svg");
    this.element.appendChild(this.svg);

    this.nodes = [];
    this.connections = [];
  }
  
  setNodes(nodes:BuilderNode[]) { this.nodes = nodes; }

  setNodeConnections(connections:NodeConnection[]){
    this.connections = connections;
  }

  getNodeConnections() { return this.connections; }

  getNodes() { return this.nodes; }

  connect(parent:HTMLElement) {
    super.connect(parent);
    this.nodes.forEach((n) => n.setPosition(n.x, n.y));
    this.connections.forEach((c) => this.updateConnection(c));
  }

  disconnect() { 
    super.disconnect()
    this.getNodes().forEach((node:BuilderNode) => { node.stop() })
   }

  addNode(NodeType: NodeClass, label:string) {
    // Stagger new nodes so they don't stack exactly on top of each other
    const offset = (this.nodes.length % 10) * 20;
    // Each node class passes its own AppComponent to BuilderNode, so none is given here
    const newNode = new NodeType(label, this, 40 + offset, 40 + offset);
    this.nodes.push(newNode);
    return newNode;
  }

  // Center of a port element in canvas coordinates
  portCenter(port:HTMLElement) {
    const canvas_rect = this.element.getBoundingClientRect();
    const port_rect = port.getBoundingClientRect();
    return {
      x: port_rect.left + port_rect.width / 2 - canvas_rect.left,
      y: port_rect.top + port_rect.height / 2 - canvas_rect.top,
    };
  }

  // Client (mouse) coordinates -> canvas coordinates
  toCanvas(client_x:number, client_y:number) {
    const rect = this.element.getBoundingClientRect();
    return { x: client_x - rect.left, y: client_y - rect.top };
  }

  createPath() {
    const path = document.createElementNS(SVG_NS, "path");
    this.svg.appendChild(path);
    return path;
  }

  setPath(path:SVGPathElement, a:Point, b:Point) {
    const dx = Math.max(40, Math.abs(b.x - a.x) / 2);
    path.setAttribute("d", `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`);
  }

  connectNodes(from:BuilderNode, to:BuilderNode) {
    if (from === to) return;

    // Display nodes only allow for 1 input connection 
    if (to instanceof DisplayNode) {
      const existingConnections = this.inputsOf(to) 
      if (existingConnections.length > 0)
        return
    }
    if (this.connections.some((c) => c.from === from && c.to === to)) return;
    const connection = { from, to, path: this.createPath() };
    connection.path.classList.add("connection");
    connection.path.addEventListener("click", () => this.removeConnection(connection));
    this.connections.push(connection);
    this.updateConnection(connection);

    from.onConnect(to, "output");
    to.onConnect(from, "input");
  }

  removeConnection(connection:NodeConnection) {
    connection.path.remove();
    this.connections = this.connections.filter((c) => c !== connection);
    
    connection.from.onDisconnect(connection.to, "output");
    connection.to.onDisconnect(connection.from, "input");
  }

  // Removes a node and every line attached to it
  removeNode(node:BuilderNode) {
    this.connections
      .filter((c) => c.from === node || c.to === node)
      .forEach((c) => this.removeConnection(c));
    node.element.remove();
    this.nodes = this.nodes.filter((s) => s !== node);
  }

  updateConnection(connection:NodeConnection) {
    this.setPath(
      connection.path,
      this.portCenter(connection.from.output),
      this.portCenter(connection.to.input),
    );
  }

  updateConnectionsFor(node:BuilderNode) {
    this.connections
      .filter((c) => c.from === node || c.to === node)
      .forEach((c) => this.updateConnection(c));
  }

  nodeForInput(element:Element) {
    return this.nodes.find((s) => s.input === element);
  }

  toJSON() {
    return{
      id:this.id,
      name: this.appName,
      // Each node lists the ids it sends to; its inputs come from the other nodes' lists
      nodes: this.getNodes().map((node) => {
        const to = this.outputsOf(node).map((target) => target.id);
        return to.length ? { ...node.toJSON(), to } : node.toJSON();
      }),
    }
  }
  
  static fromJSON(json:NodeCanvasJSON): NodeCanvas {      
      const nodeCanvas = new NodeCanvas("3 / 11", "1 / 11")    
  
      const NodeById = new Map<string, BuilderNode>();
      json.nodes.forEach((elementJSON:ElementJSON) => {
        const Obj = STOREABLE_ELEMENT[elementJSON.type];
        if (!Obj) throw new Error(`Unknown node type: ${elementJSON.type}`);
        NodeById.set(elementJSON.id, Obj.fromJSON(elementJSON, nodeCanvas) as BuilderNode)
      })
  
      nodeCanvas.setNodes([...NodeById.values()])
      
      // Second pass: every node exists now, so each "to" id can be resolved
      json.nodes.forEach((elementJSON:ElementJSON) => {
        const fromNode = NodeById.get(elementJSON.id);
        (elementJSON.to ?? []).forEach((toId) => {
          const toNode = NodeById.get(toId);
          if (fromNode && toNode) nodeCanvas.connectNodes(fromNode, toNode);
        })
      })

      nodeCanvas.id = json.id
      nodeCanvas.setAppName(json.name)  
      
      return nodeCanvas
    }
}