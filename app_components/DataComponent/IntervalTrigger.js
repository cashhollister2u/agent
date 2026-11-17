import { AppComponent } from "../AppComponent.js";
import { DataFunction } from "./DataFunction.js";


export class IntervalTrigger extends AppComponent {
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.intervalId = null
    this.start();
  }

  updateConnections() {
      const nodes = this.canvas.outputsOf(this);
      nodes.forEach(node => {
        if (node instanceof DataFunction) {
          node.run()
        };
      });
    }
  
  start() {
    const seconds = Number(this.value);
    if (this.intervalId || !(seconds > 0)) return;
    this.intervalId = setInterval(() => this.updateConnections(), seconds * 1000);
    }


  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }
}
