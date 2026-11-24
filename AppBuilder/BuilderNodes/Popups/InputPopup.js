import { Popup } from "../Popup.js";


// Popup with a single text field
export class InputPopup extends Popup {
  constructor(label, value, on_save){
    super("Assign Button Label/Value", { label, value }, on_save)
  }

  buildContent({ label, value }) {
    this.content = document.createElement("div");
    this.content.classList.add("popup_content");

    this.labelInput = document.createElement("input");
    this.labelInput.type = "text";
    this.labelInput.value = label;

    this.valueInput = document.createElement("input");
    this.valueInput.type = "text";
    this.valueInput.value = value;

    this.content.append(this.labelInput, this.valueInput)

    return this.content;
  }

  getLabel() {
    return this.labelInput.value.trim();
  }

  getValue() {
    return this.valueInput.value.trim();
  }

  // Save button: sends both fields instead of getValue() alone
  submit() {
    this.on_save(this.getLabel(), this.getValue());
    this.close();
  }

  focus() {
    this.valueInput.focus();
    this.valueInput.select();
  }
}
