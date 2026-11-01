import { ButtonInput } from "../app_components/VisualComponent/InputComponent/ButtonInput.js";
import { DataFunction } from "../app_components/DataComponent/DataFunction.js";
import { DisplayComponent } from "../app_components/VisualComponent/DisplayComponent/DisplayComponent.js";
import { NodeCanvas, NodeConnection } from "./builder_nodes/NodeCanvas.js";
import { InputButtonNode } from "./builder_nodes/InputButtonNode.js";
import { DataNode } from "./builder_nodes/DataNode.js";
import { DisplayNode } from "./builder_nodes/DisplayNode.js";
import { AppCanvas, ComponentConnection } from "../app_components/AppCanvas.js";
import { IntervalNode } from "./builder_nodes/IntervalNode.js";
import { BuilderNode } from "./builder_nodes/BuilderNode.js";
import { AppComponent } from "../app_components/AppComponent.js";


// --- Wiring them together ---
const appBuilder = document.getElementById("application");
if (!appBuilder) throw new Error('No element with id "application" in index.html');
const nodeCanvas = new NodeCanvas(appBuilder, "3 / 11", "1 / 11");
const toolbar_canvas = new AppCanvas(appBuilder, "1 / 3", "1 / 11");

const toolbar_options = [
  { NodeType: InputButtonNode, Component: ButtonInput, label: "Input Button", value: "", color: "#4a3ce7", grid_row: 0 },
  { NodeType: IntervalNode, Component: DataFunction, label: "Set Interval", value: "", color: "#e7e73c", grid_row: 1 },
  { NodeType: DataNode, Component: DataFunction, label: "Data", value: "", color: "#2ecc71", grid_row: 2 },
  { NodeType: DisplayNode, Component:DisplayComponent, label: "Display", value: "", color: "#db3434", grid_row: 3 },
];

const buttonHeight = 100;

// Toolbar runs down the left two columns; canvas fills the rest
toolbar_options.forEach(({ NodeType, Component, label, value, color, grid_row }) => {
  const button = new ButtonInput(toolbar_canvas, label, value, 0, buttonHeight*grid_row, "100%", buttonHeight);
  button.element.addEventListener("click", () => nodeCanvas.addNode(NodeType, Component, label, value, color));
});

function build (nodeCanvas:NodeCanvas) {
  const application = document.getElementById("application");
  if (!application) return;
  const appCanvas = new AppCanvas(application, "1/11", "1/11")
  
  const components:AppComponent[] = [];
  const nodeCompMap = new Map<BuilderNode, AppComponent>();

  nodeCanvas.getNodes().forEach((node) => {
    if (!node.Component) return;
    const newComponent = new node.Component(appCanvas, node.label.innerHTML, node.value, node.x, node.y, node.width, node.height);
    nodeCompMap.set(node, newComponent)
    components.push(newComponent);
  });

  const connections:ComponentConnection[] = [];
  nodeCanvas.getConnections().forEach((nodeConnection: NodeConnection) => {
    const fromComp = nodeCompMap.get(nodeConnection.from);
    const toComp = nodeCompMap.get(nodeConnection.to);
    if (!fromComp || !toComp) return;
    fromComp.onConnect(toComp, "output");
    toComp.onConnect(fromComp, "input");
  })

  appCanvas.setComponents(components)
  appCanvas.setConnections(connections);

  return appCanvas;
}
const buildButton = new ButtonInput(toolbar_canvas, "Build", "", 0, buttonHeight*toolbar_options.length, "100%", buttonHeight)
buildButton.element.addEventListener("click", () => { build }) 