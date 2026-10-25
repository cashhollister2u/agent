import { DisplayNode } from "./DisplayNode.js";

// Canvas that holds draggable squares and the lines connecting them

const SVG_NS = "http://www.w3.org/2000/svg";

export class NodeCanvas {
  constructor(parent, grid_column = "3 / 11", grid_row = "1 / 11") {
    this.element = document.createElement("div");
    this.element.classList.add("node_canvas");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;

    this.svg = document.createElementNS(SVG_NS, "svg");
    this.element.appendChild(this.svg);
    parent.appendChild(this.element);

    this.squares = [];
    this.connections = []; // { from, to, path }
  }

    // Nodes feeding into this node's input port
    inputsOf(square) {
      return this.connections.filter((c) => c.to === square).map((c) => c.from);
    }

    // Nodes this node's output port feeds into
    outputsOf(square) {
      return this.connections.filter((c) => c.from === square).map((c) => c.to);
    }


  addSquare(NodeType, app_component, label, value, color) {
    // Stagger new squares so they don't stack exactly on top of each other
    const offset = (this.squares.length % 10) * 20;
    const square = new NodeType(label, value, app_component, this, color, 40 + offset, 40 + offset);
    this.squares.push(square);
    return square;
  }

  // Center of a port element in canvas coordinates
  portCenter(port) {
    const canvas_rect = this.element.getBoundingClientRect();
    const port_rect = port.getBoundingClientRect();
    return {
      x: port_rect.left + port_rect.width / 2 - canvas_rect.left,
      y: port_rect.top + port_rect.height / 2 - canvas_rect.top,
    };
  }

  // Client (mouse) coordinates -> canvas coordinates
  toCanvas(client_x, client_y) {
    const rect = this.element.getBoundingClientRect();
    return { x: client_x - rect.left, y: client_y - rect.top };
  }

  createPath() {
    const path = document.createElementNS(SVG_NS, "path");
    this.svg.appendChild(path);
    return path;
  }

  setPath(path, a, b) {
    const dx = Math.max(40, Math.abs(b.x - a.x) / 2);
    path.setAttribute("d", `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`);
  }

  connect(from, to) {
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

  removeConnection(connection) {
    connection.path.remove();
    this.connections = this.connections.filter((c) => c !== connection);
    
    connection.from.onDisconnect(connection.to, "output");
    connection.to.onDisconnect(connection.from, "input");
  }

  // Removes a square and every line attached to it
  removeSquare(square) {
    this.connections
      .filter((c) => c.from === square || c.to === square)
      .forEach((c) => this.removeConnection(c));
    square.element.remove();
    this.squares = this.squares.filter((s) => s !== square);
  }

  updateConnection(connection) {
    this.setPath(
      connection.path,
      this.portCenter(connection.from.output),
      this.portCenter(connection.to.input),
    );
  }

  updateConnectionsFor(square) {
    this.connections
      .filter((c) => c.from === square || c.to === square)
      .forEach((c) => this.updateConnection(c));
  }

  squareForInput(element) {
    return this.squares.find((s) => s.input === element);
  }
}