import { Canvas } from "./Canvas.js"

export abstract class AppElement{
    id: ReturnType<typeof crypto.randomUUID>;
    element: HTMLElement;
    canvas: Canvas;
    defaultLabel:string;
    defaultValue:string;
    label: HTMLElement;
    value: string;
    x:number;
    y:number;
    width:number;
    height:number;

    constructor(
        canvas:Canvas, 
        label:string, 
        value:string, 
        x:number, y:number, 
        width:number, height:number) {
        this.id = crypto.randomUUID();
        this.element = document.createElement("div");
        this.canvas = canvas;
        this.defaultLabel = label;
        this.defaultValue = value;
        this.value = value;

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
    
    setValue(newValue:string) {
        this.value = newValue;
    }

    setLabel(newLabel:string) {
        this.label.innerText = newLabel
    }

    onConnect(other:AppElement, port:string) {}

    onDisconnect(other:AppElement, port:string) {}

    updateConnections() {}

    getOutput(): unknown {
        return this.value;
    }
}