// Modal popup; subclasses fill in the body via buildContent()
export class Popup {
  constructor(title, value, on_save) {
    this.value = value;
    this.on_save = on_save;
    this.overlay = document.createElement("div");
    this.overlay.classList.add("popup_overlay");

    const popup = document.createElement("div");
    popup.classList.add("popup");

    const heading = document.createElement("h3");
    heading.innerText = title;

    const buttons = document.createElement("div");
    buttons.classList.add("popup_buttons");
    const cancel = document.createElement("button");
    cancel.innerText = "Cancel";
    const save = document.createElement("button");
    save.innerText = "Save";
    buttons.append(cancel, save);

    popup.append(heading, this.buildContent(value), buttons);
    this.overlay.appendChild(popup);
    document.body.appendChild(this.overlay);

    save.addEventListener("click", () => this.submit());
    cancel.addEventListener("click", () => this.close());
    // Clicking the dimmed background closes the popup
    this.overlay.addEventListener("pointerdown", (e) => {
      if (e.target === this.overlay) this.close();
    });
    this.overlay.addEventListener("keydown", (e) => {
      // if (e.key === "Enter") this.submit();
      if (e.key === "Escape") this.close();
    });

    this.focus();
  }

  // Save button; subclasses can override to pass more than getValue() to on_save
  submit() {
    const new_value = this.getValue();
    if (new_value) this.on_save(new_value);
    this.close();
  }

  // Subclasses override these
  buildContent(value) { return document.createElement("div"); }
  getValue() { return null; }
  focus() {}

  close() {
    this.overlay.remove();
  }
}

