import { BuilderNode } from "./BuilderNode.js";
import { DisplayNode } from "./Nodes/DisplayNode.js";
import { Canvas, Connection } from "../../Abstract/Canvas.js";

// Canvas that holds draggable nodes and the lines connecting them
const SVG_NS = "http://www.w3.org/2000/svg";

export interface NodeConnection extends Connection{
  from: BuilderNode;
  to: BuilderNode;
  path: SVGPathElement;
}

export type Point = { x: number; y: number };

// Any node class (ButtonNode, DataNode, ...): its constructor picks its own AppComponent
export type NodeClass = new (
  label: string, canvas: NodeCanvas, color: string, x: number, y: number,
) => BuilderNode;

export class NodeCanvas extends Canvas {
  svg: SVGSVGElement;
  nodes: BuilderNode[];
  connections: NodeConnection[];

  constructor(parent:HTMLElement, grid_column:string = "3 / 11", grid_row:string = "1 / 11") {
    super(parent, grid_column, grid_row)
    this.element.classList.add("node_canvas");
    this.svg = document.createElementNS(SVG_NS, "svg");
    this.element.appendChild(this.svg);

    this.nodes = [];
    this.connections = []
  }

  disconnect() { 
    this.element.remove();
    this.getNodes().forEach((node) => { node.stop() })
   }

  getNodes() { return this.nodes;}

  getConnections() { return this.connections; }

  // Nodes feeding into this node's input port
  inputsOf(node:BuilderNode) {
    return this.connections.filter((c) => c.to === node).map((c) => c.from);
  }

  // Nodes this node's output port feeds into
  outputsOf(node:BuilderNode) {
    return this.connections.filter((c) => c.from === node).map((c) => c.to);
  }


  addNode(NodeType: NodeClass, label:string, color:string) {
    // Stagger new nodes so they don't stack exactly on top of each other
    const offset = (this.nodes.length % 10) * 20;
    // Each node class passes its own AppComponent to BuilderNode, so none is given here
    const newNode = new NodeType(label, this, color, 40 + offset, 40 + offset);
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

  connect(from:BuilderNode, to:BuilderNode) {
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
}