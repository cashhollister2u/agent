import { DataComponent } from "../../app_components/DataComponent.js";
import { DisplayComponent } from "../../app_components/DisplayComponent.js";
import { ButtonInput } from "../../app_components/input_component/ButtonInput.js";

function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// --- Wiring them together ---
const data_component = new DataComponent(getCurrentTime);
const display_component = new DisplayComponent(document.getElementById("application"), data_component, "4 / 8", "4 / 8");

const display_component2 = new DisplayComponent(document.getElementById("application"), data_component, "1 / 2", "1 / 2");
