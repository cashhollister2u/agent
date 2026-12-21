import type { SavedBuild } from "../Abstract/StoredJSON.js";
import { AppCanvas } from "./AppComponents/AppCanvas.js";
import { NodeCanvas } from "./BuilderNodes/NodeCanvas.js";

export class Build {
    appCanvas: AppCanvas;
    nodeCanvas: NodeCanvas;

    constructor(appCanvas: AppCanvas, nodeCanvas: NodeCanvas) {
        this.appCanvas = appCanvas;
        this.nodeCanvas = nodeCanvas;
    }

    toJSON() {
        return {
            appCanvas: this.appCanvas,
            nodeCanvas: this.nodeCanvas,
        };
    }

    static fromJSON(json:SavedBuild): Build {
        return new Build(AppCanvas.fromJSON(json.appCanvas), NodeCanvas.fromJSON(json.nodeCanvas))
    }
}
