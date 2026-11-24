// abstract_class/DisplayElement.ts
import type { AppElement } from "./AppElement.js";


// Any class whose constructor builds an AppElement (abstract allowed)
type ElementClass = abstract new (...params: any[]) => AppElement;

export function DisplayElement<TBase extends ElementClass>(Base: TBase) {
  abstract class DisplayElement extends Base {

    constructor(...params: any[]) {
        super(...params)

    }

    async onConnect(other:AppElement, port:string) {
        try {
            this.setValue(await other.getOutput());
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            this.setValue(`Error: ${message}`);
        }
        this.setLabel(String(this.value));
    }

    onInput(from:AppElement, value:unknown) {
        this.setValue(value);
        this.setLabel(typeof value === "string" ? value : JSON.stringify(value));
    }
    
  }
  return DisplayElement;
}
