// abstract_class/DataElement.ts
import type { AppElement } from "./AppElement.js";


// Any class whose constructor builds an AppElement (abstract allowed)
type ElementClass = abstract new (...params: any[]) => AppElement;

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
