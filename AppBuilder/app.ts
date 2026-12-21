import { ButtonComponent } from "./AppComponents/Components/ButtonComponent.js";
import { NodeCanvas, NodeConnection } from "./BuilderNodes/NodeCanvas.js";
import { ButtonNode } from "./BuilderNodes/Nodes/ButtonNode.js";
import { DataNode } from "./BuilderNodes/Nodes/DataNode.js";
import { DisplayNode } from "./BuilderNodes/Nodes/DisplayNode.js";
import { AppCanvas, CompConnection } from "./AppComponents/AppCanvas.js";
import { IntervalNode } from "./BuilderNodes/Nodes/IntervalNode.js";
import { BuilderNode } from "./BuilderNodes/BuilderNode.js";
import { AppComponent } from "./AppComponents/AppComponent.js";
import { openApp } from "../MyApps/openApp.js";
import { VisualComponent } from "./AppComponents/VisualComponent.js";
import { ClearNode } from "./BuilderNodes/Nodes/ClearNode.js";
import { InputPopup } from "./BuilderNodes/Popups/InputPopup.js";
import { cleanError } from "./BuilderNodes/Popups/DataPopup.js";
import { Build } from "./Build.js";
import { SavedBuild } from "../Abstract/StoredJSON.js";


// --- Wiring them together ---
const appBuilder = document.getElementById("application");
if (!appBuilder) throw new Error('No element with id "application" in index.html');
let nodeCanvas = new NodeCanvas("3 / 11", "1 / 11");
const toolbarCanvas = new AppCanvas("1 / 3", "1 / 11");

nodeCanvas.connect(appBuilder)
toolbarCanvas.connect(appBuilder)

// --- Built App --- 
let buildWindow: Window | null = null;

const toolbar_options = [
  { NodeType: ButtonNode,  label: "Button", grid_row: 0 },
  { NodeType: IntervalNode, label: "Interval", grid_row: 1 },
  { NodeType: DataNode, label: "Data", grid_row: 2 },
  { NodeType: DisplayNode, label: "Display", grid_row: 3 },
  { NodeType: ClearNode, label: "Clear", grid_row: 4 },
];

const buttonHeight = 100;

// Toolbar runs down the left two columns; canvas fills the rest
toolbar_options.forEach(({ NodeType, label, grid_row }) => {
  const button = new ButtonComponent(toolbarCanvas, label, "", 0, buttonHeight*grid_row, "100%", buttonHeight);
  button.element.addEventListener("click", () => nodeCanvas.addNode(NodeType, label));
});


// Build Button
function createBuild(load=true) {
  if (nodeCanvas.getNodes().length == 0) return;

  const appCanvas = new AppCanvas()
  
  const components:AppComponent[] = [];
  const nodeCompMap = new Map<BuilderNode, AppComponent>();

  const MAX_W = 800, MAX_H = 600; // largest the app window should be
  const PAD = 20;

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

  const connections:CompConnection[] = [];
  nodeCanvas.getNodeConnections().forEach((nodeConnection: NodeConnection) => {
    const fromComp = nodeCompMap.get(nodeConnection.from);
    const toComp = nodeCompMap.get(nodeConnection.to);
    if (!fromComp || !toComp) return;
    fromComp.onConnect(toComp, "output");
    toComp.onConnect(fromComp, "input");
    connections.push( {from: fromComp, to: toComp} )
  })

  appCanvas.setDims(appWidth,appHeight)
  appCanvas.setComponents(components)
  appCanvas.setCompConnections(connections);

  if (load) {
    const application = document.getElementById("application");
    if (!application) return;
    
    appCanvas.connect(application)

    if (buildWindow) buildWindow.close()
    buildWindow = openApp(appCanvas.element, "TODO: App name", appCanvas.appWidth, appCanvas.appHeight)
  }

  return new Build(appCanvas, nodeCanvas)
}

const buildButton = new ButtonComponent(toolbarCanvas, "Build", "", 0, buttonHeight*toolbar_options.length, "100%", buttonHeight)
buildButton.element.addEventListener("click", () => { createBuild() }) 


// Save Button
async function saveApp(name: string) {
  const build = createBuild(false)
  if  (!build){
    return new Error("Failed to save app: Failed to create build app.")
  }

  build.appCanvas.setAppName(name);
  
  const app = JSON.parse(JSON.stringify({ build:build }));  
  const path = await window.backend.call("save_app", { name, app });
  console.log("Saved to", path);
}

const saveButton = new ButtonComponent(toolbarCanvas, "Save", "", 0,
  buttonHeight * (toolbar_options.length + 1), "100%", buttonHeight);

saveButton.element.addEventListener("click", () => {
  new InputPopup("Type app name...", "", async (name: string) => {
    try {
      await saveApp(name.trim());
    } catch (err) {
      alert(cleanError(err));  
    }
  }, true, "Enter the app name:");
});









// Reads MyApps/<name>/app.json, rebuilds the app with its saved state and opens it
async function loadApp(name:string){
  const saved = await window.backend.call("load_app", { name }) as { build: SavedBuild };
  if (!saved?.build) throw new Error(`Saved app "${name}" has no build data`);
  const json = saved.build;
  const build = Build.fromJSON(json);

  if (buildWindow) buildWindow.close();
  buildWindow = openApp(build.appCanvas.element, build.appCanvas.appName, build.appCanvas.appWidth, build.appCanvas.appHeight);
  return build
}


async function loadNodes(build:Build) {
  nodeCanvas.disconnect()
  nodeCanvas = build.nodeCanvas;
  if (!appBuilder) return;
  nodeCanvas.connect(appBuilder)
}


// For Testing
const build = await loadApp("Clock").catch((err) => alert(cleanError(err))) as Build;
loadNodes(build).catch((err) => alert(cleanError(err)));