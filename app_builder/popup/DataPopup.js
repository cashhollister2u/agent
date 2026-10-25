import { Popup } from "./Popup.js";

// Popup with a single text area
export class DataPopup extends Popup {
  constructor(label, dataFunction, on_save){
    super("Enter Function", { label, dataFunction }, on_save)
  }

  buildContent({ label, dataFunction }) {
    this.labelInput = document.createElement("input");
    this.labelInput.type = "text";
    this.labelInput.placeholder = "Label";
    this.labelInput.value = label;

    this.input = document.createElement("textarea");
    this.input.rows = 30;                  
    this.input.cols = 80;                
    this.input.placeholder = 'Type your JavaScript function here...';
    this.input.value = dataFunction ? String(dataFunction) : "";

    this.testResult = document.createElement("span")
    this.testResult.innerText = "";

    // Arguments for the test run only; not saved with the function
    this.testParams = document.createElement("input");
    this.testParams.type = "text";
    this.testParams.placeholder = 'Test parameters, e.g. 2, "hi", [1, 2]';

    this.testBtn = document.createElement("button");
    this.testBtn.innerText = "Test";
    this.testBtn.addEventListener("click", () => this.runTest());

    // Popup only adds what buildContent returns, so wrap both elements
    const buttons = document.createElement("div");
    buttons.classList.add("popup_buttons", "popup_test_row");
    buttons.append(this.testParams, this.testBtn)
    const content = document.createElement("div");
    content.classList.add("popup_content");
    content.append(this.labelInput, this.input, this.testResult, buttons);
    return content;
  }

  // Parses the parameters field and runs the function with them
  runTest() {
    let args;
    try {
      args = this.parseParams(this.testParams.value.trim());
    } catch (err) {
      this.testResult.innerText = `Invalid parameters: ${err.message}`;
      return;
    }
    this.testFunc(this.input.value.trim(), ...args);
  }

  // Turns 'a, b, c' into [a, b, c] using JavaScript syntax, so strings need quotes
  parseParams(paramString) {
    if (!paramString) return [];
    return new Function(`return [${paramString}]`)();
  }

  // Turns the typed code into a real function; throws if it isn't one
  parseFunction(funcString) {
    // We use "return" so that the expression inside the string is evaluated and returned
    const actualFunction = new Function(`return (${funcString})`)();
    if (typeof actualFunction !== 'function') {
        throw new TypeError('The provided string did not resolve to a valid function.');
    }
    return actualFunction;
  }

  // Save button: hands the parsed function to the node instead of a single value
  submit() {
    let newFunction;
    try {
      newFunction = this.parseFunction(this.input.value.trim());
    } catch (err) {
      // Keep the popup open so the user can fix the code
      this.testResult.innerText = String(err.message);
      return;
    }
    // Keep the old label if the field was left empty
    const newLabel = this.labelInput.value.trim() || this.value.label;

    this.on_save(newLabel, newFunction);
    this.close();
  }

  testFunc(funcString, ...args) {
    try {
        const actualFunction = this.parseFunction(funcString);

        // Execute the function with any provided arguments and return the result
        const output = actualFunction(...args);
        
        this.testResult.innerText = String(output)
        
        return {
            success: true,
            output: output,
            error: null
        };
        
    } catch (err) {
        // Catch any compilation or runtime execution errors
        this.testResult.innerText = String(err.message)
        return {
            success: false,
            output: null,
            error: err.message
        };
    }
    };
  
  getValue() {
    try { args = this.parseParams(this.testParams.value.trim()); } catch {}
    const testResult = this.testFunc(this.input.value.trim(), ...args)
    if (testResult.success) {
        return testResult.output
    }
    return "Failed"
  }

  focus() {
    this.input.focus();
    this.input.select();
  }
}