import { ButtonInput } from "../app_components/VisualComponent/InputComponent/ButtonInput.js";
import { DataFunction } from "../app_components/DataComponent/DataFunction.js";
import { DisplayComponent } from "../app_components/VisualComponent/DisplayComponent/DisplayComponent.js";
import { NodeCanvas, NodeConnection } from "./builder_nodes/NodeCanvas.js";
import { InputButtonNode } from "./builder_nodes/InputButtonNode.js";
import { DataNode } from "./builder_nodes/DataNode.js";
import { DisplayNode } from "./builder_nodes/DisplayNode.js";
import { AppCanvas } from "../app_components/AppCanvas.js";
import { IntervalNode } from "./builder_nodes/IntervalNode.js";


// --- Wiring them together ---
const application = document.getElementById("application");
if (!application) throw new Error('No element with id "application" in index.html');
const nodeCanvas = new NodeCanvas(application, "3 / 11", "1 / 11");
const toolbar_canvas = new AppCanvas(application, "1 / 3", "1 / 11");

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


function buildComponentConnections (appCanvas:AppCanvas, nodeCanvas:NodeCanvas) {
  const nodeConnections = nodeCanvas.getConnections();
  const compConnections = [];
  nodeConnections.forEach((nodeConnection:NodeConnection) => {
    const fromComp = nodeConnection.from.Component;
    const toComp = nodeConnection.to.Component;
    compConnections.push({ fromComp, toComp })

  })

}
const buildButton = new ButtonInput(toolbar_canvas, "Build", "", 0, buttonHeight*toolbar_options.length, "100%", buttonHeight)
buildButton.element.addEventListener("click", () => {console.log("build app")}) // add build function here