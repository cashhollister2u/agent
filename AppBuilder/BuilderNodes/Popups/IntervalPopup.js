import { Popup } from "../Popup.js";


// Popup with a single text field
export class IntervalPopup extends Popup {
  constructor(value, on_save){
    super("Assign Interval in Seconds", { value }, on_save)
  }

  buildContent({ value }) {
    this.content = document.createElement("div");
    this.content.classList.add("popup_content");

    this.valueInput = document.createElement("input");
    this.valueInput.type = "text";
    this.valueInput.value = value;

    this.content.append(this.valueInput)

    return this.content;
  }

  getValue() {
    return this.valueInput.value.trim();
  }

  submit() {
    this.on_save(this.getValue());
    this.close();
  }

  focus() {
    this.valueInput.focus();
    this.valueInput.select();
  }
}
