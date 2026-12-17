// abstract_class/InputElement.ts
import { AppCanvas } from "../../AppBuilder/AppComponents/AppCanvas.js";
import type { AppElement, ElementClass } from "../AppElement.js";
import { StoredJSON } from "../StoredJSON.js";


export function InputElement<TBase extends ElementClass>(Base: TBase) {
  abstract class InputElement extends Base {

    constructor(...params: any[]) {
        super(...params)
        this.options = {clear_args: false, append_args:true, run_only:false}
    }
    
    onClick() {
      this.updateConnections(this.value)
    }
  }
  return InputElement;
}
