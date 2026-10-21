import { Popup } from "./Popup.js";

// Popup with a single text area
export class DataPopup extends Popup {
  constructor(value, on_save){
    super("Enter Function", value, on_save)
  }

  buildContent(value) {
    this.input = document.createElement("textarea");
    this.input.rows = 30;                  
    this.input.cols = 80;                
    this.input.placeholder = 'Type your JavaScript function here...';

    this.testResult = document.createElement("span")
    this.testResult.innerText = ""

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
    content.append(this.input, this.testResult, buttons);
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

  testFunc(funcString, ...args) {
    try {
        // 1. Convert the string into an executable function wrapper
        // We use "return" so that the expression inside the string is evaluated and returned
        const parsedFunction = new Function(`return (${funcString})`);
        
        // 2. Extract the actual function reference
        const actualFunction = parsedFunction();
        
        // 3. Check if the parsed result is a valid function before calling it
        if (typeof actualFunction !== 'function') {
            throw new TypeError('The provided string did not resolve to a valid function.');
        }
        
        // 4. Execute the function with any provided arguments and return the result
        const output = actualFunction(...args);
        
        this.testResult.innerText = String(output)
        
        return {
            success: true,
            output: output,
            error: null
        };
        
    } catch (err) {
        // 5. Catch any compilation or runtime execution errors
        this.testResult.innerText = String(err.message)
        return {
            success: false,
            output: null,
            error: err.message
        };
    }
    };

  getValue() {
    const testResult = this.testFunc(this.input.value.trim())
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