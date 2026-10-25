import { ButtonInput } from "../app_components/input_component/ButtonInput.js";
import { DataComponent } from "../app_components/DataComponent.js";
import { DisplayComponent } from "../app_components/DisplayComponent.js";
import { NodeCanvas } from "./builder_nodes/CanvasNode.js";
import { InputButtonNode } from "./builder_nodes/InputButtonNode.js";
import { DataNode } from "./builder_nodes/DataNode.js";
import { DisplayNode } from "./builder_nodes/DisplayNode.js";


// --- Wiring them together ---
const application = document.getElementById("application");
const node_canvas = new NodeCanvas(application, "3 / 11", "1 / 11");

const toolbar_options = [
  { NodeType: InputButtonNode, app_component: ButtonInput, label: "Input Button", value: "", color: "#4a3ce7", grid_row: "1 / 2" },
  { NodeType: DataNode, app_component: DataComponent, label: "Data", value: null, color: "#2ecc71", grid_row: "2 / 3" },
  { NodeType: DisplayNode, app_component:DisplayComponent, label: "Display", value: "", color: "#db3434", grid_row: "3 / 4" },
];

// Toolbar runs down the left two columns; canvas fills the rest
toolbar_options.forEach(({ NodeType, app_component, label, value, color, grid_row }) => {
  const button = new ButtonInput(application, label, "1 / 3", grid_row);
  button.element.addEventListener("click", () => node_canvas.addSquare(NodeType, app_component, label, value, color));
});
