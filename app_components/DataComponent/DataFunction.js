import { AppComponent } from "../AppComponent.js";

export class DataFunction extends AppComponent{
  // Updates subscribers every second by default
  constructor(func, inputs=[]) {
    this.inputs = inputs
    this.func = func
    this.listeners = new Set()
    this.intervalId = null
  }
  
  data_function() {
    return this.func(...this.inputs)
  }

  // Let others listen for updates; returns an unsubscribe function
  subscribe(callback) {
    this.listeners.add(callback);
    callback(this.data_function()); // send the current value immediately
    return () => this.listeners.delete(callback);
  }

  start() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      const data_string = this.data_function();
      this.listeners.forEach((cb) => cb(data_string));
    }, 1000);
  }

  stop() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }
}
