"use strict";
/* Shelf decorations, drawn for this app. Each drawing stands on y=100 of a box w wide and 100 tall.
   w and h are the on-screen size in pixels on a medium shelf; c is the main colour. */
const leaf = (x, y, rx, ry, turn, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${turn} ${x} ${y})" fill="${fill}"/>`;
const pot = (c, x, y, w) => `<path d="M${x} ${y}h${w}l-${w * 0.14} ${100 - y}h-${w * 0.72}z" fill="${c}"/><rect x="${x - 2}" y="${y - 5}" width="${w + 4}" height="7" rx="2" fill="${c}"/><rect x="${x - 2}" y="${y - 5}" width="${w + 4}" height="7" rx="2" fill="#fff" opacity=".18"/>`;
const shine = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`;

/* Designs that can sit faintly behind a drawn spine's lettering. Each is one repeating tile:
   [name, width, height, drawing]. Shapes are filled with the design's colour; lines ask for their own width. */
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const stroke = (d, w) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;
const star = (x, y, r) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - 0.5), n = i % 2 ? r * 0.42 : r; return (x + n * Math.cos(a)).toFixed(2) + " " + (y + n * Math.sin(a)).toFixed(2); }).join("L")}z"/>`;
const heart = (x, y, s) => `<path d="M${x} ${y + s * 0.9}C${x - s * 1.3} ${y} ${x - s * 0.7} ${y - s * 0.9} ${x} ${y - s * 0.25}C${x + s * 0.7} ${y - s * 0.9} ${x + s * 1.3} ${y} ${x} ${y + s * 0.9}z"/>`;
const flower = (x, y, r) => [0, 1, 2, 3, 4].map(i => dot((x + r * Math.cos(i * 1.2566 - 1.5708)).toFixed(2), (y + r * Math.sin(i * 1.2566 - 1.5708)).toFixed(2), r * 0.55)).join("") + dot(x, y, r * 0.32);
const SPINE_DESIGNS = {
  stars: ["Stars", 24, 30, () => star(7, 8, 5) + star(18, 22, 3.5) + dot(19, 6, 0.9) + dot(5, 23, 0.8)],
  stripes: ["Stripes", 10, 10, () => stroke("M-2 2L2-2M0 10L10 0M8 12L12 8", 2.6)],
  waves: ["Waves", 20, 10, () => stroke("M0 5Q5 1 10 5T20 5", 1.6)],
  dots: ["Dots", 12, 12, () => dot(3, 3, 1.7) + dot(9, 9, 1.7)],
  chevrons: ["Chevrons", 14, 11, () => stroke("M-1 8.9L7 2.5L15 8.9", 1.9)],
  diamonds: ["Diamonds", 14, 18, () => stroke("M7 0L14 9L7 18L0 9Z", 1) + dot(7, 9, 1.3)],
  hearts: ["Hearts", 22, 26, () => heart(6, 7, 4.6) + heart(17, 20, 3.4)],
  flowers: ["Flowers", 24, 28, () => flower(7, 7, 3.4) + flower(18, 21, 2.5)],
  vines: ["Vines", 22, 34, c => stroke("M11 0C5 9 17 25 11 34", 1) + leaf(7, 8, 2, 4.6, -55, c) + leaf(15, 17, 2, 4.6, 55, c) + leaf(7.5, 27, 2, 4.6, -55, c)],
  moons: ["Moons", 26, 34, () => `<path d="M10 3a7 7 0 1 0 7 11a6 6 0 0 1-7-11z"/>` + star(20, 26, 3.2) + dot(5, 28, 0.9) + dot(21, 7, 0.9)]
};
/* the CSS that lays a design over a spine, or "" for none; k = shelf size */
function spineDesign(name, color, opacity, k) {
  if (!Object.hasOwn(SPINE_DESIGNS, name)) return "";
  const [, w, h, draw] = SPINE_DESIGNS[name];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}"><g fill="${color}" stroke="${color}" stroke-width="0" opacity="${opacity}">${draw(color)}</g></svg>`;
  return `background-image:url("data:image/svg+xml,${encodeURIComponent(svg)}");background-size:${w * k}px ${h * k}px`;
}

const DECOR = {
  succulent: { name: "Succulent", vw: 60, w: 54, h: 66, c: "#c8714f", draw: c =>
    [-70, -40, 0, 40, 70].map((a, i) => leaf(30 + a * 0.22, 50 + Math.abs(a) * 0.12, 7, 20, a * 0.8, i % 2 ? "#6f9e78" : "#83b38a")).join("") + leaf(30, 55, 6, 13, 0, "#a5cba0") + pot(c, 10, 68, 40) },
  leafy: { name: "Leafy plant", vw: 72, w: 66, h: 140, c: "#e8e0d2", draw: c =>
    `<path d="M36 76Q34 40 20 24M36 76Q38 44 54 30M36 76Q36 36 38 12" stroke="#4d6b3a" stroke-width="2" fill="none"/>` +
    [[18, 22, -45], [55, 28, 45], [38, 12, 5], [22, 46, -65], [52, 50, 60], [30, 32, -20], [48, 16, 30]].map(([x, y, a], i) => leaf(x, y, 8, 15, a, i % 2 ? "#3f7a4a" : "#559058")).join("") + pot(c, 20, 76, 32) },
  cactus: { name: "Cactus", vw: 54, w: 48, h: 92, c: "#b35c44", draw: c =>
    `<g fill="#4f8a5b"><rect x="19" y="12" width="16" height="68" rx="8"/><path d="M19 52h-6a7 7 0 0 1-7-7V32a4.5 4.5 0 0 1 9 0v10h4zM35 62h6a7 7 0 0 0 7-7V42a4.5 4.5 0 0 0-9 0v10h-4z"/></g><path d="M27 18v54M23 22v48M31 22v48" stroke="#cfe3c4" stroke-width=".8" stroke-dasharray="2 5"/><circle cx="27" cy="11" r="4" fill="#e8798f"/>` + pot(c, 11, 76, 32) },
  vine: { name: "Trailing vine", vw: 62, w: 62, h: 104, c: "#7d93a8", draw: c =>
    `<path d="M20 46Q4 60 12 96M42 46Q58 62 50 90M30 46Q26 66 30 78" stroke="#4d6b3a" stroke-width="1.8" fill="none"/>` +
    [[9, 60], [12, 74], [8, 86], [15, 94], [52, 60], [55, 73], [49, 86], [27, 64], [32, 76], [20, 28], [31, 22], [43, 29], [25, 36], [38, 36]].map(([x, y], i) => leaf(x, y, 5.5, 7.5, (i % 3 - 1) * 38, i % 2 ? "#4b8a55" : "#6aa664")).join("") +
    `<path d="M14 40h34q0 24-17 24T14 40z" fill="${c}"/><rect x="13" y="38" width="36" height="5" rx="2" fill="${c}"/>` + shine("M19 46q1 10 9 14") + `<path d="M25 63h12l3 37H22z" fill="${c}" opacity=".85"/>` },
  vase: { name: "Vase", vw: 44, w: 44, h: 98, c: "#2f6f8f", draw: c =>
    `<path d="M17 20h10v10q0 6 8 15 9 12 6 30-3 18-9 25H12q-6-7-9-25-3-18 6-30 8-9 8-15z" fill="${c}"/><rect x="14" y="15" width="16" height="7" rx="2" fill="${c}"/>` + shine("M12 52q-6 14 0 33") + `<path d="M5 68q17 8 34 0" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>` },
  candle: { name: "Candle", vw: 32, w: 32, h: 70, c: "#efe3c8", draw: c =>
    `<path d="M16 5q10 14 0 23-10-9 0-23z" fill="#ffb93b"/><path d="M16 14q5 7 0 12-5-5 0-12z" fill="#fff1b0"/><path d="M16 27v8" stroke="#3a2a1a" stroke-width="1.5"/><rect x="5" y="33" width="22" height="61" rx="3" fill="${c}"/><ellipse cx="16" cy="34" rx="11" ry="3" fill="#fff" opacity=".4"/><rect x="2" y="92" width="28" height="8" rx="3" fill="#8a6a35"/>` },
  cat: { name: "Cat statue", vw: 58, w: 52, h: 90, c: "#2d2a2c", draw: c =>
    `<path d="M10 100q-5-30 10-45-6-8-5-22l-1-23 11 11q4-1 8 0l11-11-1 23q1 14-6 22 16 13 11 45z" fill="${c}"/><path d="M38 98q16 0 11-22" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#e9c35a"><ellipse cx="23" cy="33" rx="3" ry="4"/><ellipse cx="35" cy="33" rx="3" ry="4"/></g><path d="M27 42h4l-2 3z" fill="#d98c8c"/><path d="M18 62q10 8 22 0" stroke="#d9ad5f" stroke-width="3" fill="none"/>` },
  bust: { name: "Bust", vw: 56, w: 54, h: 94, c: "#e6e1d6", draw: c =>
    `<path d="M20 12q16-12 26 4 4 10-2 18l4 8-6 2q1 10-10 10l-1 8q16 3 19 20H6q3-17 19-20v-9q-12-8-11-22 0-13 6-19z" fill="${c}"/><path d="M17 26q4-18 22-17-12 6-11 20-6 2-5 12-6-4-6-15z" fill="#000" opacity=".13"/><rect x="10" y="81" width="36" height="7" fill="${c}"/><rect x="14" y="88" width="28" height="12" fill="${c}"/><rect x="14" y="88" width="28" height="12" fill="#000" opacity=".18"/>` },
  globe: { name: "Globe", vw: 68, w: 68, h: 90, c: "#3d7ea6", draw: c =>
    `<circle cx="34" cy="38" r="27" fill="${c}"/><path d="M18 22q12-8 20 0t-4 12q-10 2-6 12t-10 6q-10-12 0-30zM44 36q12-2 14 6-4 14-14 16-6-10 0-22z" fill="#8fbf74"/>` + shine("M17 26q-6 12 1 25") + `<path d="M55 10a34 34 0 0 1-42 52" stroke="#b9904a" stroke-width="3.5" fill="none"/><path d="M31 71h6v18h-6z" fill="#8a6a35"/><ellipse cx="34" cy="94" rx="20" ry="6" fill="#b9904a"/>` },
  hourglass: { name: "Hourglass", vw: 42, w: 42, h: 80, c: "#8a5a2d", draw: c =>
    `<path d="M10 10h22q0 26-9 40 9 14 9 40H10q0-26 9-40-9-14-9-40z" fill="#dff0f5" opacity=".75"/><path d="M14 26h14q-3 14-7 20-4-6-7-20zM12 89q2-17 9-22 7 5 9 22z" fill="#d9b25f"/><path d="M21 46v28" stroke="#d9b25f" stroke-width="1"/><g fill="${c}"><rect x="3" y="2" width="36" height="9" rx="2"/><rect x="3" y="90" width="36" height="10" rx="2"/><rect x="4" y="10" width="3" height="80"/><rect x="35" y="10" width="3" height="80"/></g>` },
  clock: { name: "Mantel clock", vw: 70, w: 70, h: 80, c: "#6b3f22", draw: c =>
    `<path d="M7 94V46a28 38 0 0 1 56 0v48z" fill="${c}"/><rect x="2" y="90" width="66" height="10" rx="2" fill="${c}"/><circle cx="35" cy="48" r="23" fill="#f7efdc" stroke="#d9ad5f" stroke-width="4"/><path d="M35 48V32M35 48l12 7" stroke="#2d1d14" stroke-width="2.5" stroke-linecap="round"/><g fill="#2d1d14"><circle cx="35" cy="30" r="1.5"/><circle cx="53" cy="48" r="1.5"/><circle cx="35" cy="66" r="1.5"/><circle cx="17" cy="48" r="1.5"/></g><rect x="14" y="78" width="42" height="3" fill="#d9ad5f"/>` },
  /* bookends are drawn with the flat side on the left (the right-hand end of a row); flipped, they hold the left end.
     The flat side is at x=FLAT and vw is the drawing's far edge: nothing is left empty beside it, so it touches the books */
  bookends: { name: "Metal bookend", short: "Metal", bookend: true, vw: 36, h: 84, c: "#4b5158", draw: c =>
    `<path d="M2 8h9v84h25v8H2z" fill="${c}"/><circle cx="23" cy="80" r="12" fill="#d9ad5f"/><circle cx="23" cy="80" r="5" fill="${c}"/>` + shine("M6 14v70") },
  "bookend-wood": { name: "Wooden wedge", short: "Wedge", bookend: true, vw: 50, h: 82, c: "#8a5a33", draw: c =>
    `<path d="M2 14h13q4 44 35 80v6H2z" fill="${c}"/><path d="M9 20q3 40 24 74M6 38q2 32 15 56M5 62q1 18 8 32" stroke="#000" stroke-opacity=".28" fill="none" stroke-width="1.4"/><path d="M2 14h5v86H2z" fill="#fff" opacity=".16"/>` },
  "bookend-sphere": { name: "Stone sphere", short: "Sphere", bookend: true, vw: 50, h: 88, c: "#d9d4cc", draw: c =>
    `<rect x="2" y="8" width="12" height="92" rx="1" fill="${c}"/><rect x="2" y="90" width="48" height="10" rx="1" fill="${c}"/><circle cx="31" cy="72" r="18" fill="${c}"/><circle cx="31" cy="72" r="18" fill="#000" opacity=".12"/><circle cx="25" cy="66" r="6" fill="#fff" opacity=".45"/>` +
    `<path d="M4 20q8 14 2 30t5 34M14 94q10 4 18 0t14 3M24 84q4-12 18-14" stroke="#000" stroke-opacity=".25" fill="none" stroke-width="1"/>` },
  "bookend-cat": { name: "Cat bookend", short: "Cat", bookend: true, vw: 56, h: 92, c: "#2d2a2c", draw: c =>
    `<path d="M2 6h8v88h46v6H2z" fill="#8f7440"/><path d="M10 94V62q0-16 12-22l-2-20 10 9q5-2 10 0l9-9-1 20q3 11-6 18 12 14 10 36z" fill="${c}"/><path d="M40 92q14 2 13-14" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>` +
    `<g fill="#e9c35a"><ellipse cx="29" cy="41" rx="2.6" ry="3.4"/><ellipse cx="41" cy="41" rx="2.6" ry="3.4"/></g><path d="M33 48h4l-2 3z" fill="#d98c8c"/>` },
  "bookend-scroll": { name: "Iron scroll", short: "Scroll", bookend: true, vw: 48, h: 90, c: "#7b8090", draw: c =>
    `<g fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"><path d="M7 22C34 14 52 40 40 54C30 65 16 55 22 46C26 40 35 43 32 49"/><path d="M7 92C34 98 52 78 42 66C34 58 22 64 26 72C29 77 37 75 35 70"/></g><rect x="2" y="6" width="8" height="94" rx="2" fill="${c}"/><rect x="2" y="93" width="46" height="7" rx="2" fill="${c}"/>` + shine("M5 12v76") },
  "frame-wood": { name: "Wood frame", frame: true, c: "#8a5a33" },
  "frame-gold": { name: "Gold frame", frame: true, c: "#c9a14a" },
  "frame-oval": { name: "Oval frame", frame: true, oval: true, c: "#b08a45" }
};

const decorColor = d => /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : DECOR[d.kind].c;

const MIN_SIZE = 0.4, MAX_SIZE = 1.4; // how far one decoration can be shrunk or enlarged
const FLAT = 2; // where every bookend's flat side is drawn
function decorSize(d, k) {
  const t = DECOR[d.kind];
  k *= d.size || 1;
  if (t.bookend) return [Math.ceil((t.vw - FLAT) * t.h * k / 100), Math.round(t.h * k)];
  if (!t.frame) return [Math.round(t.w * k), Math.round(t.h * k)];
  const h = 100, ratio = d.image && d.ratio ? d.ratio : 0.75;
  return [Math.round(Math.max(54, Math.min(128, h * ratio)) * k), Math.round(h * k)];
}

/* the picture of one decoration, k = shelf size */
function decorArt(d, k) {
  const t = DECOR[d.kind], [w, h] = decorSize(d, k);
  if (t.frame) {
    const border = Math.max(2, Math.round(6 * k * (d.size || 1)));
    return el("span.frame-art" + (t.oval ? ".oval" : ""), { style: `width:${w}px;height:${h}px;--c:${decorColor(d)};border-width:${border}px` },
      d.image ? el("img", { src: imageUrl(d.image), alt: "", draggable: false }) : el("span", null, "Photo"));
  }
  const span = el("span.art-svg", { style: `width:${w}px;height:${h}px` });
  // only the drawing text above and a checked colour go in here
  const x = t.bookend ? FLAT : 0, align = t.bookend ? "xMinYMax" : "xMidYMax"; // any rounding slack goes on the far side
  span.innerHTML = `<svg viewBox="${x} 0 ${t.vw - x} 100" width="100%" height="100%" preserveAspectRatio="${align} meet" aria-hidden="true">${t.draw(decorColor(d))}</svg>`;
  if (d.flip) span.style.transform = "scaleX(-1)";
  return span;
}
