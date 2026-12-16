const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const readline = require('readline');

// --- Python backend (stdin/stdout only, no network port) ---
let py;
let nextId = 1;
const pending = new Map();

function startBackend() {
  const python = process.env.PYTHON || 'python3';
  py = spawn(python, ['-u', path.join(__dirname, 'backend', 'server.py')], {
    stdio: ['pipe', 'pipe', 'inherit'], // stderr goes to this terminal for logs
  });

  readline.createInterface({ input: py.stdout }).on('line', (line) => {
    const msg = JSON.parse(line);
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    msg.error ? p.reject(new Error(msg.error)) : p.resolve(msg.result);
  });

  py.on('exit', (code) => {
    console.log(`Python backend exited (${code})`);
    for (const p of pending.values()) p.reject(new Error('backend exited'));
    pending.clear();
  });
}

function callBackend(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    py.stdin.write(JSON.stringify({ id, method, params }) + '\n');
  });
}

// Renderer -> main -> Python
ipcMain.handle('backend', (_event, method, params) => callBackend(method, params));

function createWindow(width = 800, height = 600) {
  return new BrowserWindow({
    width,
    height,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
}

// Opens an app from MyApps/<name> in its own window, using the shared template.
// (Main-process only; to open a live HTML element, use MyApps/openApp.ts from a page.)
// function openApp(name) {
//   const win = createWindow();
//   win.loadFile('MyApps/index.html', { query: { app: name } });
//   return win;
// }

app.whenReady().then(async () => {
  startBackend();
  // server.py builds VectorDatabase (loads the weights) before it starts reading requests,
  // so this ping only answers once the weights are loaded
  try {
    console.log(await callBackend("ping", {}));
  } catch (err) {
    dialog.showErrorBox("Backend failed to start", String(err));
    app.quit();
    return;
  }
  // createWindow().loadFile('chat/index.html');
  // openApp('clock');
  createWindow(1200, 900).loadFile('AppBuilder/index.html');
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => py && py.kill());
