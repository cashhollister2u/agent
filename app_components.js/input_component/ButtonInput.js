// Creates a button in its own element inside parent and calls on_click when pressed
export class ButtonInput {
  constructor(parent, value, grid_column = "1 / 2", grid_row = "1 / 2") {
    this.element = document.createElement("button");
    this.element.type = "button";
    this.element.classList.add("button_input");
    this.setValue(value);
    this.setPosition(grid_column, grid_row);
    parent.appendChild(this.element);

    this.handleClick = () => this.value;
    this.element.addEventListener("click", this.handleClick);
  }

  setPosition(grid_column, grid_row) {
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
  }

  setValue(value) {
    this.value = value;
    this.element.textContent = value;
  }

  setDisabled(disabled) {
    this.element.disabled = disabled;
  }

  destroy() {
    this.element.removeEventListener("click", this.handleClick);
    this.element.remove();
  }
}
