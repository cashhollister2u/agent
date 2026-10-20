// Displays the data_string from a DataComponent in its own div inside parent
export class DisplayComponent {
  constructor(parent, data_component, grid_column = "1 / 2", grid_row = "1 / 2") {
    this.element = document.createElement("div");
    this.element.classList.add("display_component");
    this.setPosition(grid_column, grid_row);
    parent.appendChild(this.element);

    this.data_component = data_component;
    this.unsubscribe = data_component.subscribe((data_string) => this.render(data_string));
    data_component.start();
  }

  setPosition(grid_column, grid_row) {
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
  }

  render( data_string ) {
    this.element.textContent = data_string;
  }

  destroy() {
    this.unsubscribe();
    this.element.remove();
  }
}
