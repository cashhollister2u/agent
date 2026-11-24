import { AppElement } from "../abstract_class/AppElement.js";
import { AppCanvas } from "./AppCanvas.js";

export class AppComponent extends AppElement {

  constructor(
    canvas:AppCanvas, 
    label:string, 
    value:unknown, 
    x:number, y:number, 
    width:number, height:number) {
    super(canvas, label, value, x, y, width, height) 
  }
}