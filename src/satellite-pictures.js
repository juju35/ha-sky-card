// ---------------------------------------------------------------------------
// Pictures of a satellite pass
// ---------------------------------------------------------------------------
import { clamp } from "./helpers.js";
import { f1, H, HY, STARS, STRIP_STARS, W, skyGradient, starLight, starsSvg } from "./pictures.js";
import { passAt, passFacing, passWay } from "./satellites.js";

// The space station, its four pairs of golden panels on their truss; any other satellite: a body and two panels.
export const satBody = (name) => {
  const panel = (x, y, w, h) => `<rect class="panel" x="${x}" y="${y}" width="${w}" height="${h}" rx=".6"/><path class="cells" d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}"/>`;
  if (name === "ISS")
    return `<path class="truss" d="M-20 0H20"/>${[-20, -14.4, 9.8, 15.4].map((x) => panel(x, -10, 4.6, 8.5) + panel(x, 1.5, 4.6, 8.5)).join("")}<rect class="hull" x="-7" y="-2.2" width="14" height="4.4" rx="2"/><rect class="hull" x="-1.9" y="-7" width="3.8" height="14" rx="1.7"/>`;
  return `<path class="truss" d="M-12 0H12"/>${panel(-15, -3.5, 9, 7)}${panel(6, -3.5, 9, 7)}<rect class="hull" x="-3.6" y="-4.6" width="7.2" height="9.2" rx="1.6"/>`;
};

// The header's scene during a pass: the satellite where it is on its way across the sky, a glowing trail behind it.
export const HS_PASS = [
  [198, 60],
  [170, 10],
  [90, 4],
  [30, 50],
];
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export function headerPass(sat, sfx) {
  const way = passWay(sat.pass);
  const pts = HS_PASS.map(([x, y]) => [way < 0 ? x : 228 - x, y]);
  // Clear of the hills and of the card's edge from the very start to the very end.
  const t = 0.2 + 0.7 * sat.at.k;
  const [a, b, c] = [0, 1, 2].map((i) => mix(pts[i], pts[i + 1], t));
  const [d, e] = [mix(a, b, t), mix(b, c, t)];
  const [x, y] = mix(d, e, t);
  const p = ([px, py]) => `${f1(px)} ${f1(py)}`;
  const tilt = (Math.atan2(e[1] - d[1], e[0] - d[0]) * 180) / Math.PI;
  const svg =
    `<defs><linearGradient id="sk-trail${sfx}" gradientUnits="userSpaceOnUse" x1="${f1(pts[0][0])}" y1="0" x2="${f1(x)}" y2="0"><stop class="tr" offset="0" stop-opacity="0"/><stop class="tr" offset="1"/></linearGradient>` +
    `<radialGradient id="sk-satglow${sfx}"><stop class="gl" offset=".15"/><stop class="gl" offset="1" stop-opacity="0"/></radialGradient></defs>` +
    `<path class="sat-way" d="M${p([x, y])}C${p(e)} ${p(c)} ${p(pts[3])}"/><path class="sat-trail" stroke="url(#sk-trail${sfx})" d="M${p(pts[0])}C${p(a)} ${p(d)} ${p([x, y])}"/>` +
    `<g class="sat" style="transform:translate(${f1(x)}px,${f1(y)}px)"><circle class="sat-glow" r="25" fill="url(#sk-satglow${sfx})"/><g transform="rotate(${f1(way < 0 ? tilt - 180 : tilt)})">${satBody(sat.pass.name)}</g><path class="glint" d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z"/></g>`;
  return { svg, x, y };
}
// Someone at a telescope on the hill, pointed at (x, y): out from an hour before a pass until its end.
export function watcher(x, y) {
  const flip = x > 172;
  const angle = (Math.atan2(y - 62, Math.abs(x - (flip ? 176 : 168))) * 180) / Math.PI;
  return (
    `<g class="watcher"${flip ? ' transform="translate(344 0) scale(-1 1)"' : ""}><path class="legs" d="M165 71l3 -8l3 8M168 63v8"/>` +
    `<g class="scope" style="transform:translate(168px,62px) rotate(${f1(180 - angle)}deg)"><rect x="-3.5" y="-1.3" width="7" height="2.6" rx=".7"/><rect x="3" y="-1.9" width="7" height="3.8" rx=".8"/></g>` +
    `<circle cx="177.5" cy="58.5" r="2.3"/><path d="M175.2 71v-6.5a2.3 2.3 0 0 1 4.6 0V71z"/><path class="arm" d="M176.5 64.5L172.5 64"/></g>`
  );
}

// The sky band during a pass, seen facing its highest point: azimuth across (90° on each side), elevation up.
export const PASS_TOP = 14;
// The band's stars, but the ones under the label of its top left corner.
export const PASS_STARS = STARS.filter(([x, y]) => x > 110 || y > 30);
export const passXY = (way, { el, off }) => [clamp(W / 2 + (way * off * (W / 2 - 22)) / 90, 12, W - 12), HY - ((HY - PASS_TOP) * (el ?? 60 * Math.cos((off * Math.PI) / 180))) / 90];
export function passBandSvg(m, still, compass) {
  const { sat, sun } = m;
  const p = sat.pass;
  const way = passWay(p);
  const point = (t) => passXY(way, passAt(p, t));
  const path = (from, to) => {
    const n = 40;
    return `M${Array.from({ length: n + 1 }, (_, i) => point(from + ((to - from) * i) / n).map(f1).join(" ")).join("L")}`;
  };
  const [x, y] = point(m.now);
  const facing = passFacing(p);
  const marks =
    facing === null
      ? ""
      : [-45, 0, 45].map((d) => `<text class="mark${d ? "" : " main"}" x="${f1(W / 2 + (d * (W / 2 - 22)) / 90)}" y="${HY + 14}">${compass(facing + d)}</text>`).join("");
  return (
    `<svg class="band-svg p-pass${still ? " still" : ""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">` +
    `<defs>${skyGradient("sk-sky", Math.min(sun.elevation ?? -12, -6))}</defs><rect class="sky-fill" width="${W}" height="${H}" fill="url(#sk-sky)"/>${starsSvg(PASS_STARS, Math.max(0.6, starLight(sun.elevation)))}` +
    `<rect class="ground" y="${HY}" width="${W}" height="${H - HY}"/><path class="horizon" d="M0 ${HY}H${W}"/>${marks}` +
    `<path class="arc" d="${path(m.now, p.end)}"/><path class="arc done" pathLength="1" d="${path(p.start, m.now)}"/>` +
    `<g class="sat" style="transform:translate(${f1(x)}px,${f1(y)}px)"><circle class="sat-halo" r="15"/><g transform="scale(.8)">${satBody(p.name)}</g></g></svg>`
  );
}

// The tile's little picture: the pass from where it appears to where it goes, its highest elevation on top.
export function passGraph(p, compass, deg) {
  if (p.el === null) return "";
  const y = 48 - 10 - (22 * clamp(p.el, 0, 90)) / 90;
  // A cubic Bézier's middle is three quarters of the way to its control points.
  const c = f1(48 - (48 - y) / 0.75);
  const mark = (x, az) => (az === null ? "" : `<text x="${x}" y="59">${compass(az)}</text>`);
  return `<svg class="pass-graph" viewBox="0 0 138 62" aria-hidden="true"><path class="g-ground" d="M4 48H134"/><path class="g-arc" d="M18 48C46 ${c} 92 ${c} 120 48"/><circle cx="69" cy="${f1(y)}" r="3.2"/><text class="g-el" x="69" y="${f1(y - 6)}">${deg(p.el)}</text>${mark(18, p.from)}${mark(69, p.top)}${mark(120, p.to)}</svg>`;
}

// The mini card's strip during a pass: the satellite on its way, from its rise to its set.
export function passStripHtml(m, back, icon) {
  const k = m.sat.at.k.toFixed(4);
  const side = back ? "right" : "left";
  return `<div class="strip p-night pass-strip"><svg class="strip-stars" viewBox="0 0 200 24" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${starsSvg(STRIP_STARS, 1)}</svg><span class="track"></span><span class="track done" style="${back ? "left:auto;right:10px" : "left:10px"};width:calc((100% - 20px) * ${k})"></span><span class="sat-dot" style="${side}:calc(10px + (100% - 20px) * ${k})">${icon}</span></div>`;
}
