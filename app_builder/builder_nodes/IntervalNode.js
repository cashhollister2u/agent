import { BuilderNode } from "./BuilderNode.js";
import { IntervalPopup } from "../popup/IntervalPopup.js";
import { DataNode } from "./DataNode.js";


export class IntervalNode extends BuilderNode {
  constructor(label, value, AppComponent, canvas, color, x, y, args=[]) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addOutputPort();
    this.value = value;
    this.intervalId = null;
    this.options = {clear_args: false, append_args:true, run_only:true}
  }

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => this.updateConnections(null), this.value*1000);
  }

  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  setinterval(newInterval) {
    if (!newInterval) return;
    this.setValue(newInterval);
    this.setLabel(newInterval)
    if (this.intervalId) {
      this.stop()
      this.start()
    }
    else {
      this.start()
    }
  }

  updateConnections() {
    this.canvas.outputsOf(this).forEach((target) => target.run?.());
  }

  onDelete() { this.stop() }

  changeValue() {
    new IntervalPopup(this.value, (newInterval) => {
      this.setinterval(newInterval);
    });
  }
}