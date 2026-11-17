export class AppComponent {
  constructor(canvas, label, value, x, y, width, height) { 
    this.id = crypto.randomUUID();
    this.canvas = canvas;
    this.label = label;
    this.value = value;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }
  
  updateConnections() {}

  onConnect(other, port) {}

  setLabel(newLabel) {
    this.label.innerText = newLabel
  }

  setValue(newValue) {
    this.value = newValue;
  }

  getOutput() { return this.value; }

}