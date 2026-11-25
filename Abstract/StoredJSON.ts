import type { AppComponent } from "../AppBuilder/AppComponents/AppComponent.js";
import type { AppCanvas } from "../AppBuilder/AppComponents/AppCanvas.js";
import { DataComponent } from "../AppBuilder/AppComponents/Components/DataComponent.js";
import { DisplayComponent } from "../AppBuilder/AppComponents/Components/DisplayComponent.js";
import { IntervalComponent } from "../AppBuilder/AppComponents/Components/IntervalComponent.js";
import { ClearComponent } from "../AppBuilder/AppComponents/Components/ClearComponent.js";
import { ButtonComponent } from "../AppBuilder/AppComponents/Components/ButtonComponent.js";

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
  elements: StoredJSON[],
  connections: { from: string; to: string }[]
}

// Any class that can rebuild itself from its saved JSON
export interface StoredClass {
  fromJSON(json: StoredJSON, canvas: AppCanvas): AppComponent;
}

export const STOREABLE: Record<string, StoredClass> = {
  ButtonComponent, DataComponent, DisplayComponent, IntervalComponent, ClearComponent,
};
