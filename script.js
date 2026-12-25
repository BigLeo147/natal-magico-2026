// Neve leve em canvas: não depende de bibliotecas externas.
const canvas = document.getElementById("snow");
const ctx = canvas.getContext("2d");
let flakes = [];
let width = 0, height = 0;

function resizeSnow() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  flakes = Array.from({ length: Math.min(105, Math.floor(width / 7)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.2 + .5,
    speed: Math.random() * 1 + .35,
    drift: (Math.random() - .5) * .55
  }));
}
function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(255,255,255,.8)";
  for (const f of flakes) {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
    f.y += f.speed;
    f.x += f.drift + Math.sin(f.y / 55) * .25;
    if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
    if (f.x < -5) f.x = width + 5;
    if (f.x > width + 5) f.x = -5;
  }
  requestAnimationFrame(drawSnow);
}
window.addEventListener("resize", resizeSnow);
resizeSnow();
drawSnow();

const revealButton = document.getElementById("revealButton");
const letter = document.getElementById("letter");
revealButton.addEventListener("click", () => {
  letter.hidden = false;
  revealButton.textContent = "Mensagem aberta ✨";
  revealButton.disabled = true;
  letter.scrollIntoView({ behavior: "smooth", block: "center" });
});

// Pequena melodia original gerada no próprio navegador (sem arquivo de música).
let audioContext = null;
let musicTimer = null;
let noteIndex = 0;
const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
const musicButton = document.getElementById("musicButton");

function playNote() {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = notes[noteIndex % notes.length];
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.58);
  noteIndex++;
}
musicButton.addEventListener("click", async () => {
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") await audioContext.resume();
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
    musicButton.textContent = "♫ Ativar música";
    musicButton.setAttribute("aria-pressed", "false");
    return;
  }
  playNote();
  musicTimer = setInterval(playNote, 620);
  musicButton.textContent = "♫ Pausar música";
  musicButton.setAttribute("aria-pressed", "true");
});

document.getElementById("shareButton").addEventListener("click", async () => {
  const shareData = { title: "Feliz Natal ✨", text: "Preparei uma mensagem de Natal para você!" };
  if (navigator.share) {
    try { await navigator.share(shareData); } catch (error) { /* compartilhamento cancelado */ }
  } else if (navigator.clipboard && window.location.protocol === "https:") {
    await navigator.clipboard.writeText(window.location.href);
    const button = document.getElementById("shareButton");
    button.textContent = "Link copiado ✓";
    setTimeout(() => button.textContent = "↗ Compartilhar", 2200);
  } else {
    window.prompt("Copie o link do cartão:", window.location.href);
  }
});
