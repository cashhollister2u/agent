// abstract_class/InputElement.ts
import type { ElementClass } from "../AppElement.js";

export type AutoTyped =
  | string
  | number
  | bigint
  | boolean
  | null
  | undefined
  | AutoTyped[]
  | { [key: string]: AutoTyped };


export function InputElement<TBase extends ElementClass>(Base: TBase) {
  abstract class InputElement extends Base {

    constructor(...params: any[]) {
        super(...params)
        this.options = {clear_args: false, append_args:true, run_only:false}
        this.value = this.autoType(this.value)
    }
    
    onClick() {
      this.updateConnections(this.value)
    }

    setValue(newValue:unknown) {
        this.value = this.autoType(newValue);
    }

    

    autoType(value: unknown): AutoTyped {
      /**
       * Converts a string to the type its contents look like.
       *
       *   "42"          -> 42
       *   "-3.5e2"      -> -350
       *   "0x1F"        -> 31
       *   "9007199254740993" -> 9007199254740993n (too big for a number, kept exact as a bigint)
       *   "true"/"FALSE"-> true / false
       *   "null"        -> null
       *   "undefined"   -> undefined
       *   "NaN"/"Infinity"/"-Infinity" -> the matching number
       *   '[1,"a"]'     -> [1, "a"]
       *   '{"a":1}'     -> { a: 1 }
       *   '"quoted"'    -> "quoted"
       *   anything else -> the original string, unchanged
       *
       * Whitespace around the value is ignored when detecting the type. An empty or
       * whitespace-only string comes back as it was.
      */
      // Already typed (e.g. a node's value copied into a component on build/save, or a loaded JSON value)
      if (typeof value !== "string") return value as AutoTyped;

      const trimmed = value.trim();
      if (trimmed === "") return value;

      const lower = trimmed.toLowerCase();
      if (lower === "true") return true;
      if (lower === "false") return false;
      if (lower === "null") return null;
      if (lower === "undefined") return undefined;
      if (trimmed === "NaN") return NaN;
      if (trimmed === "Infinity" || trimmed === "+Infinity") return Infinity;
      if (trimmed === "-Infinity") return -Infinity;

      // Integers: keep them exact, falling back to bigint past Number's safe range
      if (/^[+-]?\d+$/.test(trimmed)) {
        const n = Number(trimmed);
        return Number.isSafeInteger(n) ? n : BigInt(trimmed);
      }

      // Decimals and exponent notation: 1.5, .5, 5., 1e10, -2.3E-4
      if (/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(trimmed)) {
        return Number(trimmed);
      }

      // Hex, octal and binary literals: 0x1F, 0o17, 0b101
      if (/^0x[\da-f]+$|^0o[0-7]+$|^0b[01]+$/i.test(trimmed)) {
        return Number(trimmed);
      }

      // JSON objects, arrays and quoted strings
      const first = trimmed[0];
      const last = trimmed[trimmed.length - 1];
      if (
        (first === "{" && last === "}") ||
        (first === "[" && last === "]") ||
        (first === '"' && last === '"')
      ) {
        try {
          return JSON.parse(trimmed);
        } catch {
          // Not valid JSON: fall through and return the string
        }
      }

      return value;
    }
  }
  return InputElement;
}

// Abstract/autoType.ts





