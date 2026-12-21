import { DataComponent } from "../AppBuilder/AppComponents/Components/DataComponent.js";
import { DisplayComponent } from "../AppBuilder/AppComponents/Components/DisplayComponent.js";
import { IntervalComponent } from "../AppBuilder/AppComponents/Components/IntervalComponent.js";
import { ClearComponent } from "../AppBuilder/AppComponents/Components/ClearComponent.js";
import { ButtonComponent } from "../AppBuilder/AppComponents/Components/ButtonComponent.js";
import { Canvas } from "../Abstract/Canvas.js";
import { AppElement } from "./AppElement.js";
import { ButtonNode } from "../AppBuilder/BuilderNodes/Nodes/ButtonNode.js";
import { ClearNode } from "../AppBuilder/BuilderNodes/Nodes/ClearNode.js";
import { DisplayNode } from "../AppBuilder/BuilderNodes/Nodes/DisplayNode.js";
import { IntervalNode } from "../AppBuilder/BuilderNodes/Nodes/IntervalNode.js";
import { DataNode } from "../AppBuilder/BuilderNodes/Nodes/DataNode.js";

export interface SavedBuild {
  appCanvas: AppCanvasJSON,
  nodeCanvas: NodeCanvasJSON
}

export interface NodeCanvasJSON {
  id: ReturnType<typeof crypto.randomUUID>;
  type: string;
  nodes: ElementJSON[],
  connections: { from: string; to: string }[]; // I am not storing the svg path need to add in on load using "createPath()"
}

export interface AppCanvasJSON {
  id: ReturnType<typeof crypto.randomUUID>;
  type: string;
  label: string,
  width: number,
  height: number,
  components: ElementJSON[],
  connections: { from: string; to: string }[];
}

// What toJSON writes; saved connections hold ids, not objects
export interface ElementJSON {
  id: ReturnType<typeof crypto.randomUUID>;
  type: string;
  label: string,
  value: unknown,
  x: number,
  y: number,
  width: number,
  height: number,
  args?: unknown[],
}

// Any class that can rebuild itself from its saved JSON
export interface StoredClass {
  fromJSON(json: ElementJSON, canvas: Canvas): AppElement;
}

export const STOREABLE_ELEMENT: Record<string, StoredClass> = {
  ButtonComponent, 
  ClearComponent, 
  DataComponent,
  DisplayComponent,
  IntervalComponent,
  ButtonNode,
  ClearNode,
  DataNode,
  DisplayNode,
  IntervalNode
};
