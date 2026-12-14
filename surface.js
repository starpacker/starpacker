const filters = document.querySelector(".filters");
filters.hidden = false;
filters.querySelectorAll("button").forEach((button, index) => {
  button.onclick = () => {
    for (const b of filters.children)
      b.setAttribute("aria-pressed", b === button);
    for (const paper of document.querySelectorAll("#publications article")) {
      const preprint =
        paper.querySelector(".label").textContent.trim() === "Preprint";
      paper.hidden = index !== 0 && preprint !== (index === 2);
    }
  };
});

const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
const field = document.createElement("canvas");
field.width = canvas.width;
field.height = canvas.height;
const c = field.getContext("2d");
const orbit = document.querySelector("#orbit");
const tau = Math.PI * 2,
  initial = -0.3;
let angle = initial,
  phase = 0,
  running = false,
  last = 0,
  drag = null;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// z = r exp(it), w = sqrt(r) exp(it/2). Orthographic projection with a small roll.
function project(r, t) {
  const x = 515 * r * Math.cos(t + angle);
  const y =
    197 * r * Math.sin(t + angle) - 252 * Math.sqrt(r) * Math.cos(t / 2);
  return [700 + 0.957 * x + 0.29 * y, 500 - 0.29 * x + 0.957 * y];
}
function render() {
  c.clearRect(0, 0, 1400, 1000);
  let seed = 378;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 1400,
      y = rand() * 1000;
    const f = Math.max(0, 1 - ((x - 700) / 700) ** 2 - ((y - 500) / 500) ** 2);
    c.fillStyle = "rgba(155,198,255," + rand() * f * 0.72 + ")";
    const d = rand() * 2.6;
    c.fillRect(x, y, d, d);
  }
  const grad = c.createLinearGradient(330, 110, 985, 895);
  ["#39acff", "#4ce4ff", "#709aff", "#9771ff", "#ffaaef"].forEach((v, i) =>
    grad.addColorStop(i / 4, v),
  );
  c.strokeStyle = grad;
  for (let i = 1; i <= 86; i++) {
    const r = i / 86;
    c.beginPath();
    for (let j = 0; j <= 520; j++) c.lineTo(...project(r, (j * tau) / 260));
    c.closePath();
    c.globalAlpha = i === 86 ? 0.96 : 0.22 + 0.32 * r;
    c.lineWidth = i === 86 ? 3 : 1.65;
    c.stroke();
  }
  for (let j = 0; j < 330; j++) {
    const t = (tau * 2 * j) / 330;
    c.globalAlpha = 0.46;
    c.fillStyle = grad;
    for (let i = 1; i <= 70; i++) {
      const [x, y] = project(i / 70, t);
      c.fillRect(x, y, 1.65, 1.65);
    }
  }
  c.globalAlpha = 1;
  paint();
}
function paint() {
  ctx.clearRect(0, 0, 1400, 1000);
  ctx.drawImage(field, 0, 0);
  document.querySelector("#turn").textContent = phase
    ? (phase / tau).toFixed(2) + " / 2"
    : "w² = z";
  const point = (t) => project(0.8, t);
  if (phase) {
    ctx.beginPath();
    for (let t = 0; t < phase; t += 0.017) ctx.lineTo(...point(t));
    ctx.lineTo(...point(phase));
    ctx.strokeStyle = "#efffff";
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  const [x, y] = point(phase);
  ctx.shadowBlur = 28;
  ctx.shadowColor = "#fff";
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(x, y, 8, 0, tau);
  ctx.fill();
  ctx.shadowBlur = 0;
}
let animation;
function pause() {
  cancelAnimationFrame(animation);
  running = false;
  orbit.textContent = phase > 0 && phase < 2 * tau ? "Resume" : "Trace orbit";
}
function tick(now) {
  if (!running) return;
  phase = Math.min(2 * tau, phase + (Math.min(50, now - last) * tau) / 4800);
  last = now;
  paint();
  if (phase >= 2 * tau) pause();
  else animation = requestAnimationFrame(tick);
}
orbit.onclick = () => {
  if (running) return pause();
  if (phase >= 2 * tau) phase = 0;
  if (reduced.matches) {
    phase += tau;
    paint();
    orbit.textContent = phase === tau ? "Next turn" : "Trace orbit";
    return;
  }
  running = true;
  orbit.textContent = "Pause";
  last = performance.now();
  animation = requestAnimationFrame(tick);
};
document.querySelector("#reset").onclick = () => {
  phase = 0;
  pause();
  angle = initial;
  render();
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, angle };
};
let frame;
canvas.onpointermove = (e) => {
  if (!drag) return;
  angle = drag.angle + ((e.clientX - drag.x) * tau) / canvas.clientWidth;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(render);
};
canvas.onlostpointercapture = () => (drag = null);
render();
