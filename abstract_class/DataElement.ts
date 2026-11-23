// abstract_class/DataElement.ts
import type { AppElement, DataOptions } from "./AppElement.js";
import { cleanError } from "../app_builder/popup/DataPopup.js";


// window.backend comes from preload.js
declare global {
  interface Window {
    backend: { call(method: string, params?: object): Promise<unknown> };
  }
}

export interface Arg { fromId: string; value: unknown; }

// Any class whose constructor builds an AppElement (abstract allowed)
type ElementClass = abstract new (...params: any[]) => AppElement;

export function DataElement<TBase extends ElementClass>(Base: TBase) {
  abstract class DataElement extends Base {
    args: Arg[];
    resultText:HTMLSpanElement;
    runCount: number;
    result:any;

    constructor(...params: any[]) {
        super(...params)
        this.args = []; // [{ fromId, value }] in the order they arrived
        // Latest result shows under the label so the label can stay a name
        this.resultText = document.createElement("span");
        this.resultText.classList.add("node_result");

        this.runCount = 0;
    }

    setArg(fromId: string, value: unknown) {
      const existing = this.args.find((a) => a.fromId === fromId);
      if (existing) existing.value = value;
      else this.args.push({ fromId, value });
    }
    appendArg(fromId: string, value: unknown) { this.args.push({ fromId, value }); }
    removeArgsFrom(fromId: string) { this.args = this.args.filter((a) => a.fromId !== fromId); }
    clearArgs() { 
        this.args = [];
     }
    getArgs() { return this.args.map((a) => a.value); }

    getOptions() { return this.options}

    // Runs the saved Python function on the connected inputs; rejects if it fails
    async getOutput() {
        if (typeof this.value !== "string" || !this.value.trim()) throw new Error("No function saved");
        return window.backend.call("run_function", { code: this.value, args: this.getArgs(), options: this.getOptions()});
    }

    // Re-runs the function and shows the result (or the error) on the node
    async run() {
        const thisRun = ++this.runCount;
        let result;
        try {
        result = await this.getOutput();
        } catch (err) {
        result = `Error: ${cleanError(err)}`;
        }
        if (thisRun !== this.runCount) return; // a newer run replaced this one
        this.result = result;
        this.resultText.innerText = typeof result === "string" ? result : JSON.stringify(result);
        this.updateConnections(this.result);
    }

    // Another element sent us a value: keep one slot per sender and re-run
    onInput(from: AppElement, value: unknown, options:DataOptions) {
        if (options?.clear_args) { this.clearArgs(); } 
        else if (options?.append_args) this.appendArg(from.id, value);
        else if (!options?.run_only) this.setArg(from.id, value);
        this.run();
    }
  }
  return DataElement;
}
