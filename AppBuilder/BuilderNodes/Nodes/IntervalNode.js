import { BuilderNode } from "../BuilderNode.js";
import { IntervalPopup } from "../../Popups/IntervalPopup.js";
import { DataNode } from "./DataNode.js";
import { IntervalElement } from "../../../Abstract/Elements/IntervalElement.js";

export class IntervalNode extends IntervalElement(BuilderNode) {
  constructor(label, value, AppComponent, canvas, color, x, y, args=[]) {
    super(label, value, AppComponent, canvas, color, x, y)
    this.addOutputPort();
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

  onDelete() { this.stop() }

  changeValue() {
    new IntervalPopup(this.value, (newInterval) => {
      this.setinterval(newInterval);
    });
  }
}