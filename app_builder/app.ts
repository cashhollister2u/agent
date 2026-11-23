import { ButtonInput } from "../app_components/VisualComponent/InputComponent/ButtonInput.js";
import { DataFunction } from "../app_components/DataComponent/DataFunction.js";
import { DisplayComponent } from "../app_components/VisualComponent/DisplayComponent/DisplayComponent.js";
import { NodeCanvas, NodeConnection } from "./builder_nodes/NodeCanvas.js";
import { InputButtonNode } from "./builder_nodes/InputButtonNode.js";
import { DataNode } from "./builder_nodes/DataNode.js";
import { DisplayNode } from "./builder_nodes/DisplayNode.js";
import { AppCanvas } from "../app_components/AppCanvas.js";
import { Connection } from "../abstract_class/Canvas.js";
import { IntervalNode } from "./builder_nodes/IntervalNode.js";
import { BuilderNode } from "./builder_nodes/BuilderNode.js";
import { AppComponent } from "../app_components/AppComponent.js";
import { IntervalTrigger } from "../app_components/DataComponent/IntervalTrigger.js";
import { openApp } from "../my_apps/openApp.js";
import { VisualComponent } from "../app_components/VisualComponent/VisualComponent.js";
import { ClearNode } from "./builder_nodes/ClearNode.js";


// --- Wiring them together ---
const appBuilder = document.getElementById("application");
if (!appBuilder) throw new Error('No element with id "application" in index.html');
const nodeCanvas = new NodeCanvas(appBuilder, "3 / 11", "1 / 11");
const toolbarCanvas = new AppCanvas(appBuilder, "1 / 3", "1 / 11");

// --- Built App --- 
let buildWindow: Window | null = null;

const toolbar_options = [
  { NodeType: InputButtonNode, Component: ButtonInput, label: "Input Button", value: "", color: "#4a3ce7", grid_row: 0 },
  { NodeType: IntervalNode, Component: IntervalTrigger, label: "Set Interval", value: "", color: "#e7e73c", grid_row: 1 },
  { NodeType: DataNode, Component: DataFunction, label: "Data", value: "", color: "#2ecc71", grid_row: 2 },
  { NodeType: DisplayNode, Component:DisplayComponent, label: "Display", value: "", color: "#db3434", grid_row: 3 },
  { NodeType: ClearNode, Component: DataFunction, label: "Clear", value: "", color: "#2eccc1", grid_row: 4 },
];

const buttonHeight = 100;

// Toolbar runs down the left two columns; canvas fills the rest
toolbar_options.forEach(({ NodeType, Component, label, value, color, grid_row }) => {
  const button = new ButtonInput(toolbarCanvas, label, value, 0, buttonHeight*grid_row, "100%", buttonHeight);
  button.element.addEventListener("click", () => nodeCanvas.addNode(NodeType, Component, label, value, color));
});

function build() {
  if (nodeCanvas.getNodes().length == 0) return;

  const application = document.getElementById("application");
  if (!application) return;
  const appCanvas = new AppCanvas(application, "1/11", "1/11")
  
  const components:AppComponent[] = [];
  const nodeCompMap = new Map<BuilderNode, AppComponent>();

  const MAX_W = 800, MAX_H = 600; // largest the app window should be
  const PAD = 20;
  const YPAD = 40;
  const XPAD = 4

  const visible = nodeCanvas.getNodes().filter(
    (n) => n.Component && n.Component.prototype instanceof VisualComponent
  );

  const minX = visible.length ? Math.min(...visible.map((n) => n.x)) : 0;
  const minY = visible.length ? Math.min(...visible.map((n) => n.y)) : 0;
  const maxX = visible.length ? Math.max(...visible.map((n) => n.x + n.width)) : 0;
  const maxY = visible.length ? Math.max(...visible.map((n) => n.y + n.height)) : 0;

  // One factor for both axes so buttons keep their shape; never enlarge past 1:1
  const scale = Math.min(1, (MAX_W - 2 * PAD) / (maxX - minX || 1), (MAX_H - 2 * PAD) / (maxY - minY || 1));

  let appWidth = 0;
  let appHeight = 0;

  nodeCanvas.getNodes().forEach((node) => {
    if (!node.Component) return;
    const x = (node.x - minX) * scale + PAD;
    const y = (node.y - minY) * scale + PAD;
    const width = node.width * scale;
    const height = node.height * scale;

    if (visible.includes(node)) {
      appWidth  = Math.max(appWidth,  x + width + PAD);
      appHeight = Math.max(appHeight, y + height + PAD);
    }

    const newComponent = new node.Component(
      appCanvas, node.label.innerText, node.value, x, y, width, height,
    );
    nodeCompMap.set(node, newComponent);
    components.push(newComponent);
  });


  const connections:Connection[] = [];
  nodeCanvas.getConnections().forEach((nodeConnection: NodeConnection) => {
    const fromComp = nodeCompMap.get(nodeConnection.from);
    const toComp = nodeCompMap.get(nodeConnection.to);
    if (!fromComp || !toComp) return;
    fromComp.onConnect(toComp, "output");
    toComp.onConnect(fromComp, "input");
    connections.push( {from: fromComp, to: toComp} )
  })

  appCanvas.setComponents(components)
  appCanvas.setConnections(connections);

  if (buildWindow) buildWindow.close()

  buildWindow = openApp(appCanvas.element, "TODO: App name", appWidth + XPAD, appHeight + YPAD)
}
const buildButton = new ButtonInput(toolbarCanvas, "Build", "", 0, buttonHeight*toolbar_options.length, "100%", buttonHeight)
buildButton.element.addEventListener("click", () => { 
  build() }) 