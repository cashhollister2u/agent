// Single chat session, kept in memory only. Reloading or closing the window clears it.
let history = []; // [{ role: 'user' | 'assistant', content: string }]

const log = document.getElementById('log');
const form = document.getElementById('composer');
const input = document.getElementById('input');
const sendBtn = document.getElementById('send');
const newChatBtn = document.getElementById('new-chat');

function addMessage(role, content) {
  const el = document.createElement('div');
  el.className = `msg ${role}`;
  el.textContent = content; // textContent, never innerHTML, so replies can't inject HTML
  log.appendChild(el);
  log.scrollTop = log.scrollHeight;
  return el;
}

function setBusy(busy) {
  input.disabled = busy;
  sendBtn.disabled = busy;
  if (!busy) input.focus();
}

async function send() {
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  addMessage('user', text);
  history.push({ role: 'user', content: text });

  setBusy(true);
  const pendingEl = addMessage('assistant pending', '…');
  try {
    const reply = await window.backend.call('chat', { message: text, history });
    pendingEl.className = 'msg assistant';
    pendingEl.textContent = reply;
    history.push({ role: 'assistant', content: reply });
  } catch (err) {
    pendingEl.className = 'msg error';
    pendingEl.textContent = `Error: ${err.message}`;
  } finally {
    setBusy(false);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  send();
});

// Enter sends, Shift+Enter adds a newline
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});

newChatBtn.addEventListener('click', () => {
  history = [];
  log.replaceChildren();
  input.focus();
});
