const { contextBridge, ipcRenderer } = require('electron');

// Exposes window.backend.call(method, params) to pages; it only reaches main.js.
contextBridge.exposeInMainWorld('backend', {
  call: (method, params) => ipcRenderer.invoke('backend', method, params),
});
