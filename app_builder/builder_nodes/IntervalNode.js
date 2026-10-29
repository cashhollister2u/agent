import { BuilderNode } from "./BuilderNode.js";
import { IntervalPopup } from "../popup/IntervalPopup.js";
import { DataNode } from "./DataNode.js";


export class IntervalNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addOutputPort();
    this.interval = value;
    this.intervalId = null;
  }

  
  updateConnections() {
    const nodes = this.canvas.outputsOf(this);
    console.log("running...")
    nodes.forEach(node => {
      if (node instanceof DataNode) {
        node.run()
      };
    });
  }


  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.updateConnections(), this.interval*1000);
  }

  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  setinterval(newInterval) {
    if (!newInterval) return;
    this.interval = newInterval;
    this.setLabel(newInterval)
    if (this.intervalId) {
      this.stop()
      this.start()
    }
    else {
      this.start()
    }
  }


  onDelete() { this.stop() }

  changeValue() {
    new IntervalPopup(this.interval, (newInterval) => {
      this.setinterval(newInterval);
    });
  }
}