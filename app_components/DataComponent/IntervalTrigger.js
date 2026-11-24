import { IntervalElement } from "../../abstract_class/IntervalElement.js";
import { AppComponent } from "../AppComponent.js";
import { DataFunction } from "./DataFunction.js";


export class IntervalTrigger extends IntervalElement(AppComponent) {
  // Updates subscribers every second by default
  constructor(canvas, label, value, x, y, width, height, args=[]) {
    super(canvas, label, value, x, y, width, height);
    this.start();
  }
}
