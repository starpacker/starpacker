// Project (Re z, Im z, Re sqrt(z)) over two turns around the origin.
const surface = document.querySelector("#surface");
const figure = surface.closest("figure");
const tau = 2 * Math.PI;
function draw(angle) {
  let paths = "";
  function curve(start, end, count, position) {
    let d = "";
    for (let i = 0; i <= count; i++) {
      const [r, t] = position(start + ((end - start) * i) / count);
      const x = 214 * r * Math.cos(t + angle);
      const y =
        78 * r * Math.sin(t + angle) - 107 * Math.sqrt(r) * Math.cos(t / 2);
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }
  for (let sheet = 0; sheet < 2; sheet++) {
    const start = sheet * tau - Math.PI;
    let rings = "",
      rays = "";
    for (let i = 1; i <= 63; i++)
      rings += curve(start, start + tau, 144, (t) => [i / 63, t]);
    for (let i = 0; i < 92; i++)
      rays += curve(0, 1, 36, (u) => [u * u, start + (tau * i) / 92]);
    paths += `<g stroke="${sheet ? "#1c2931" : "#e33d13"}"><path d="${rings}"/><path opacity=".5" d="${rays}"/></g>`;
  }
  surface.innerHTML = paths;
}
draw(0.65);
if (
  matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches
) {
  let frame;
  function rotate(angle) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => draw(angle));
  }
  figure.onpointermove = (e) =>
    rotate(
      0.65 +
        (e.clientX - figure.getBoundingClientRect().left) / figure.clientWidth -
        0.5,
    );
  figure.onpointerleave = () => rotate(0.65);
}
