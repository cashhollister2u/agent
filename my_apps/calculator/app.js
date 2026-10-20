import { DataComponent } from "../../app_components.js/DataComponent.js";
import { DisplayComponent } from "../../app_components.js/DisplayComponent.js";
import { ButtonInput } from "../../app_components.js/input_component/ButtonInput.js";


function test() {
    return "test"
}
const data_component = new DataComponent(test);


const button_input_1 = new ButtonInput(document.getElementById("application"), "1", "1/1", "4/4" )
const button_input_2 = new ButtonInput(document.getElementById("application"), "2", "2/2", "5/4" )
const button_input_3 = new ButtonInput(document.getElementById("application"), "3", "3/3", "5/4" )
const button_input_plus = new ButtonInput(document.getElementById("application"), "+", "4/4", "5/4" )
const display_component = new DisplayComponent(document.getElementById("application"), data_component, "1 / 11", "1 / 3");
