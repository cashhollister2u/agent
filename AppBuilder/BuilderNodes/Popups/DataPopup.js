import { Popup } from "../Popup.js";

// Popup for editing a data node's Python function.
// The code is kept as a string and run by the Python backend (backend/server.py).
export class DataPopup extends Popup {
  constructor(label, DataComponent, on_save){
    super("Enter Function", { label, DataComponent }, on_save)
  }

  buildContent({ label, DataComponent }) {
    this.labelInput = document.createElement("input");
    this.labelInput.type = "text";
    this.labelInput.placeholder = "Label";
    this.labelInput.value = label;

    this.input = document.createElement("textarea");
    this.input.rows = 30;
    this.input.cols = 80;
    this.input.spellcheck = false;
    this.input.placeholder = 'def transform(args):\n    return sum(args)';
    this.input.value = DataComponent || "";
    // Tab inserts 4 spaces instead of leaving the textarea, since Python needs indentation
    this.input.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      e.preventDefault();
      this.input.setRangeText("    ", this.input.selectionStart, this.input.selectionEnd, "end");
    });

    this.testResult = document.createElement("span")
    this.testResult.innerText = "";

    // Arguments for the test run only; not saved with the function
    this.askAI = document.createElement("input");
    this.askAI.type = "text";
    this.askAI.placeholder = 'Ask AI to generate a function.';

    this.aiBtn = document.createElement("button");
    this.aiBtn.innerText = "Send";
    this.aiBtn.addEventListener("click", () => this.chat());

    const AiOptions = document.createElement("div");
    AiOptions.classList.add("popup_buttons", "popup_test_row");
    AiOptions.append(this.askAI, this.aiBtn)
    // AiOptions.append(this.aiBtn)

    // Arguments for the test run only; not saved with the function
    this.testParams = document.createElement("input");
    this.testParams.type = "text";
    this.testParams.placeholder = 'Test parameters (Python), e.g. 2, "hi", [1, 2]';

    this.testBtn = document.createElement("button");
    this.testBtn.innerText = "Test";
    this.testBtn.addEventListener("click", () => this.runTest());

    // Popup only adds what buildContent returns, so wrap both elements
    const testOptions = document.createElement("div");
    testOptions.classList.add("popup_buttons", "popup_test_row");
    testOptions.append(this.testParams, this.testBtn)
    // testOptions.append(this.testBtn)

    const content = document.createElement("div");
    content.classList.add("popup_content");
    content.append(this.labelInput, this.input, this.testResult, AiOptions, testOptions);
    return content;
  }

  async chat() {
    const request = this.askAI.value.trim();
    if (!request) return;
    const original = this.input.value;
    let context = ""

    // if (this.labelInput.value != "Data")
    //   context = await window.backend.call("retrieve_context", { query:this.labelInput.value, k:1});

    // console.log("context", context)

    const history = [
      { role: "system", content: "You generate Python functions. Reply with only the function code. Every function definition should have 'args' as a parameter. No explanation and no markdown fences." },
      // { role: "system", content: `Example function: ${context}`},
      { role: "user", content: `Current code:\n${original}\n\nRewrite or replace it to do this: ${request}` },
    ];

    this.askAI.value = "";
    this.input.value = "Thinking...";
    try {
      const reply = await window.backend.call("chat", { history });
      this.input.value = reply.replace(/^```\w*\n?|```\s*$/g, "").trim();
    } catch (err) {
      this.input.value = original;            
      this.testResult.innerText = cleanError(err);
    }
  }

  // Sends the code and the typed parameters to Python and shows the result
  async runTest() {
    this.testResult.innerText = "Running...";
    try {
      const output = await window.backend.call("run_function", {
        code: this.input.value,
        args_text: this.testParams.value,
      });
      this.testResult.innerText = JSON.stringify(output);
    } catch (err) {
      this.testResult.innerText = cleanError(err);
    }
  }

  // Save button: checks the code compiles in Python, then hands the code string to the node
  async submit() {
    const code = this.input.value;
    try {
      await window.backend.call("check_function", { code });
    } catch (err) {
      // Keep the popup open so the user can fix the code
      this.testResult.innerText = cleanError(err);
      return;
    }
    // Keep the old label if the field was left empty
    const newLabel = this.labelInput.value.trim() || this.value.label;

    this.on_save(newLabel, code);
    this.close();
  }

  focus() {
    this.input.focus();
    this.input.select();
  }
}

// Electron wraps IPC errors as "Error invoking remote method 'backend': Error: ..."
export function cleanError(err) {
  return String(err.message).replace(/^Error invoking remote method '[^']+': (Error: )?/, "");
}
