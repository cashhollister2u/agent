const { app, BrowserWindow, ipcMain } = require('electron');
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

app.whenReady().then(async () => {
  startBackend();
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  win.loadFile('chat/index.html');
  // win.loadFile('my_apps/clock/index.html');
  let response = await callBackend("ping",{})
  console.log(response)
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => py && py.kill());
