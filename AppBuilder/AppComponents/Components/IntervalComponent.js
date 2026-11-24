import { IntervalElement } from "../../../Abstract/Elements/IntervalElement.js";
import { AppComponent } from "../AppComponent.js";
import { DataComponent } from "./DataComponent.js";


export class IntervalComponent extends IntervalElement(AppComponent) {
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.start();
  }
}
