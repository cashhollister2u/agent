// abstract_class/ClearElement.ts
import type { ElementClass } from "../AppElement.js";


export function ClearElement<TBase extends ElementClass>(Base: TBase) {
  abstract class ClearElement extends Base {

    constructor(...params: any[]) {
        super(...params)
        this.options = {clear_args: true, append_args:false, run_only:false}

    }

    run() {
        this.updateConnections(null);
        return Promise.resolve();
        }

    // Any input (a button press, a data result) triggers the clear signal.
    // Without this, AppElement's default onInput ignores the input and run() never happens.
    onInput() {
        this.run();
    }
        
  }
  return ClearElement;
}