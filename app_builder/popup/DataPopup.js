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

    this.testBtn = document.createElement("button");
    this.testBtn.innerText = "Test";
    this.testBtn.addEventListener("click", () => this.testFunc(this.input.value.trim()));

    // Popup only adds what buildContent returns, so wrap both elements
    const buttons = document.createElement("div");
    buttons.classList.add("popup_buttons");
    buttons.append(this.testBtn)
    const content = document.createElement("div");
    content.classList.add("popup_content");
    content.append(this.input, this.testResult, buttons);
    return content;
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