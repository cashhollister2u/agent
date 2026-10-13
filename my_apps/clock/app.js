const timeEl = document.getElementById('time');
const dateEl = document.getElementById('date');

function tick() {
  const now = new Date();
  timeEl.textContent = now.toLocaleTimeString();
  dateEl.textContent = now.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

tick();
setInterval(tick, 1000);