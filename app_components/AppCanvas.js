export class AppCanvas {
  constructor(parent, grid_column = "1 / 11", grid_row = "1 / 11") {
    this.element = document.createElement("div");
    this.element.style.gridColumn = grid_column;
    this.element.style.gridRow = grid_row;
    this.element.style.position = "relative";
    
    parent.appendChild(this.element);

    this.components = [];
  }

  addComponent(AppComponent, label, value, x, y) {
    const component = new AppComponent(this, label, value, x, y);
    this.components.push(component);
    return component;
  }
}