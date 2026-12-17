import type { AppComponent } from "../AppBuilder/AppComponents/AppComponent.js";
import { DataComponent } from "../AppBuilder/AppComponents/Components/DataComponent.js";
import { DisplayComponent } from "../AppBuilder/AppComponents/Components/DisplayComponent.js";
import { IntervalComponent } from "../AppBuilder/AppComponents/Components/IntervalComponent.js";
import { ClearComponent } from "../AppBuilder/AppComponents/Components/ClearComponent.js";
import { ButtonComponent } from "../AppBuilder/AppComponents/Components/ButtonComponent.js";
import { BuilderNode } from "../AppBuilder/BuilderNodes/BuilderNode.js";
import { Canvas } from "../Abstract/Canvas.js";
import { AppElement } from "./AppElement.js";
import { ButtonNode } from "../AppBuilder/BuilderNodes/Nodes/ButtonNode.js";
import { ClearNode } from "../AppBuilder/BuilderNodes/Nodes/ClearNode.js";
import { DisplayNode } from "../AppBuilder/BuilderNodes/Nodes/DisplayNode.js";
import { IntervalNode } from "../AppBuilder/BuilderNodes/Nodes/IntervalNode.js";
import { DataNode } from "../AppBuilder/BuilderNodes/Nodes/DataNode.js";

export interface SavedApp {
  app: StoredJSON,
  nodes: BuilderNode[]
}

// What toJSON writes; saved connections hold ids, not objects
export interface StoredJSON {
  id: ReturnType<typeof crypto.randomUUID>;
  type: string;
  label: string,
  value: unknown,
  x: number,
  y: number,
  width: number,
  height: number,
  args?: unknown[],
  components: StoredJSON[],
  nodes: StoredJSON[],
  compConnections: { from: string; to: string }[];
  nodeConnections: { from: string; to: string }[]; // I am not storing the svg path need to add in on load using "createPath()"
}

// Any class that can rebuild itself from its saved JSON
export interface StoredClass {
  fromJSON(json: StoredJSON, canvas: Canvas): AppElement;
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
