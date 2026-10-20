// Creates a button in its own element inside parent and calls on_click when pressed
export class ButtonInput {
  constructor(parent, label, on_click, grid_column = "1 / 2", grid_row = "1 / 2") {
    this.element = document.createElement("button");
    this.element.type = "button";
    this.element.classList.add("button_input");
    this.setLabel(label);
    this.setPosition(grid_column, grid_row);
    parent.appendChild(this.element);

    this.on_click = on_click;
    this.handleClick = () => this.on_click(this.label);
    this.element.addEventListener("click", this.handleClick);
  }

  setPosition(grid_column, grid_row) {
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
  }

  setLabel(label) {
    this.label = label;
    this.element.textContent = label;
  }

  setDisabled(disabled) {
    this.element.disabled = disabled;
  }

  destroy() {
    this.element.removeEventListener("click", this.handleClick);
    this.element.remove();
  }
}
