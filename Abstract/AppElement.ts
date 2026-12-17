import { Canvas } from "./Canvas.js"
import { StoredJSON } from "./StoredJSON.js";

export type ElementClass = abstract new (...params: any[]) => AppElement;

export interface DataOptions {
  clear_args: boolean;
  append_args: boolean;
  run_only: boolean;
}

export abstract class AppElement{
    id: string;
    element: HTMLElement;
    canvas: Canvas;
    defaultLabel:string;
    defaultValue:unknown;
    label: HTMLElement;
    value: unknown;
    x:number;
    y:number;
    width:number;
    height:number;
    options: DataOptions;


    constructor(
        canvas:Canvas, 
        label:string, 
        value:unknown, 
        x:number, y:number, 
        width:number, height:number) {
        this.id = crypto.randomUUID();
        this.element = document.createElement("div");
        this.canvas = canvas;
        this.defaultLabel = label;
        this.defaultValue = value;
        this.value = value;
        this.options = {clear_args: false, append_args:false, run_only:false};
        
        // label lives in its own span so changing it doesn't wipe out the ports
        this.label = document.createElement("span");
        this.label.classList.add("label");
        this.label.innerText = label;
        this.element.appendChild(this.label);

        // Dims
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
    
    run() {}

    setID(id:string) {}

    setValue(newValue:unknown) {
        this.value = newValue;
    }

    setLabel(newLabel:string) {
        this.label.innerText = newLabel
    }

    onConnect(other:AppElement, port:string) {}

    onDisconnect(other:AppElement, port:string) {}

    // Sends the result to everything connected to this element's output;
    // each receiver handles it in its own onInput (no class checks needed here)
    updateConnections(output: unknown) {
        this.canvas.outputsOf(this).forEach((target) => target.onInput(this, output, this.options));
    }

    // Called when an element connected to this one's input sends a value.
    // Each subclass decides what receiving means; the default ignores it.
    onInput(from: AppElement, value: unknown, options: DataOptions) {}

    getOutput(): unknown {
        return this.value;
    }

    toJSON() {
        return { 
            id: this.id, 
            type: this.constructor.name, 
            label: this.label.innerText, 
            value: this.value,
            x: this.x, 
            y: this.y, 
            width: this.width, 
            height: this.height };
    }

    static fromJSON(json:StoredJSON, canvas:Canvas): AppElement {
      const Cls = this as unknown as new (...params: any[]) => AppElement;
      const appComponent = new Cls(canvas, json.label, json.value, json.x, json.y, json.width, json.height, json.args ?? [])
      appComponent.setID(json.id);
      return appComponent;
    }
}