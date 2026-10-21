import { Popup } from "./Popup.js";


// Popup with a single text field
export class InputPopup extends Popup {
  constructor(value, on_save){
    super("Assign Button Value", value, on_save)
  }

  buildContent(value) {
    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.value = value;
    return this.input;
  }

  getValue() {
    return this.input.value.trim();
  }

  focus() {
    this.input.focus();
    this.input.select();
  }
}
