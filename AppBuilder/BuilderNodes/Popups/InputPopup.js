import { Popup } from "../Popup.js";


// Popup with a single text field
export class InputPopup extends Popup {
  constructor(label, value, on_save, label_only=false, desc="Assign Button Label/Value"){
    super(desc, { label, value, label_only }, on_save)
  }

  buildContent({ label, value, label_only }) {
    this.label_only = label_only;
    this.content = document.createElement("div");
    this.content.classList.add("popup_content");

    this.labelInput = document.createElement("input");
    this.labelInput.type = "text";
    this.labelInput.value = label;

    this.content.append(this.labelInput)

    if (!label_only) {
      this.valueInput = document.createElement("input");
      this.valueInput.type = "text";
      this.valueInput.value = value;
      this.content.append(this.valueInput)
    }
    return this.content;
  }

  getLabel() {
    return this.labelInput.value.trim();
  }

  getValue() {
    return this.label_only ? this.value.value : this.valueInput.value.trim();
  }

  // Save button: sends both fields instead of getValue() alone
  submit() {
    this.on_save(this.getLabel(), this.getValue());
    this.close();
  }

  focus() {
    const field = this.label_only ? this.labelInput : this.valueInput;
    field.focus();
    field.select();
  }
}
