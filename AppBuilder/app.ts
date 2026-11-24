import { ButtonComponent } from "./AppComponents/Components/ButtonComponent.js";
import { DataComponent } from "./AppComponents/Components/DataComponent.js";
import { DisplayComponent } from "./AppComponents/Components/DisplayComponent.js";
import { NodeCanvas, NodeConnection } from "./BuilderNodes/NodeCanvas.js";
import { ButtonNode } from "./BuilderNodes/Nodes/ButtonNode.js";
import { DataNode } from "./BuilderNodes/Nodes/DataNode.js";
import { DisplayNode } from "./BuilderNodes/Nodes/DisplayNode.js";
import { AppCanvas } from "./AppComponents/AppCanvas.js";
import { Connection } from "../Abstract/Canvas.js";
import { IntervalNode } from "./BuilderNodes/Nodes/IntervalNode.js";
import { BuilderNode } from "./BuilderNodes/BuilderNode.js";
import { AppComponent } from "./AppComponents/AppComponent.js";
import { IntervalTrigger } from "./AppComponents/Components/IntervalTrigger.js";
import { openApp } from "../MyApps/openApp.js";
import { VisualComponent } from "./AppComponents/VisualComponent.js";
import { ClearNode } from "./BuilderNodes/Nodes/ClearNode.js";
import { ClearComponent } from "./AppComponents/Components/ClearComponent.js";


// --- Wiring them together ---
const appBuilder = document.getElementById("application");
if (!appBuilder) throw new Error('No element with id "application" in index.html');
const nodeCanvas = new NodeCanvas(appBuilder, "3 / 11", "1 / 11");
const toolbarCanvas = new AppCanvas(appBuilder, "1 / 3", "1 / 11");

// --- Built App --- 
let buildWindow: Window | null = null;

const toolbar_options = [
  { NodeType: ButtonNode, Component: ButtonComponent, label: "Button", value: "", color: "#4a3ce7", grid_row: 0 },
  { NodeType: IntervalNode, Component: IntervalTrigger, label: "Interval", value: "", color: "#e7e73c", grid_row: 1 },
  { NodeType: DataNode, Component: DataComponent, label: "Data", value: "", color: "#2ecc71", grid_row: 2 },
  { NodeType: DisplayNode, Component:DisplayComponent, label: "Display", value: "", color: "#db3434", grid_row: 3 },
  { NodeType: ClearNode, Component: ClearComponent, label: "Clear", value: "", color: "#2eccc1", grid_row: 4 },
];

const buttonHeight = 100;

// Toolbar runs down the left two columns; canvas fills the rest
toolbar_options.forEach(({ NodeType, Component, label, value, color, grid_row }) => {
  const button = new ButtonComponent(toolbarCanvas, label, value, 0, buttonHeight*grid_row, "100%", buttonHeight);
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
const buildButton = new ButtonComponent(toolbarCanvas, "Build", "", 0, buttonHeight*toolbar_options.length, "100%", buttonHeight)
buildButton.element.addEventListener("click", () => { 
  build() }) 