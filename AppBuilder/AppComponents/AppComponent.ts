import { AppElement } from "../../Abstract/AppElement.js";
import { ElementJSON } from "../../Abstract/StoredJSON.js";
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

  static fromJSON(json:ElementJSON, canvas:AppCanvas): AppComponent {
    const Cls = this as unknown as new (...params: any[]) => AppComponent;
    const appComponent = new Cls(canvas, json.label, json.value, json.x, json.y, json.width, json.height, json.args ?? [])
    appComponent.setID(json.id);
    return appComponent;
  }

  setID(id:string) {
    this.id = id;
  }
}