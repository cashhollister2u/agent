// abstract_class/IntervalElement.ts
import type { ElementClass } from "../AppElement.js";


export function IntervalElement<TBase extends ElementClass>(Base: TBase) {
  abstract class IntervalElement extends Base {
    intervalId: number | undefined = undefined;

    constructor(...params: any[]) {
        super(...params)
        this.intervalId = undefined;
        this.options = {clear_args: false, append_args:true, run_only:true}
    }
    start() {
        const seconds = Number(this.value); 
        if (this.intervalId || !(seconds > 0)) return;
        this.intervalId = setInterval(() => this.updateConnections(), seconds * 1000);
        }


    stop() {
        clearInterval(this.intervalId);
        this.intervalId = undefined;
    }
    
    updateConnections() {
        this.canvas.outputsOf(this).forEach((target) => target.run?.());
    }

  }
  return IntervalElement;
}
