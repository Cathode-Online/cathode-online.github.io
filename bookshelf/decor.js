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
  moons: ["Moons", 26, 34, () => `<path d="M10 3a7 7 0 1 0 7 11a6 6 0 0 1-7-11z"/>` + star(20, 26, 3.2) + dot(5, 28, 0.9) + dot(21, 7, 0.9)],
  /* dragons and grit */
  scales: ["Scales", 12, 12, () => stroke("M0 6A6 6 0 0 1 12 6M-6 12A6 6 0 0 1 6 12M6 12A6 6 0 0 1 18 12", 1)],
  dragon: ["Dragon scales", 16, 16, () => stroke("M0 8A8 8 0 0 1 16 8M3 8A5 5 0 0 1 13 8M-8 16A8 8 0 0 1 8 16M-5 16A5 5 0 0 1 5 16M8 16A8 8 0 0 1 24 16M11 16A5 5 0 0 1 21 16", 1)],
  claws: ["Claw marks", 16, 18, () => stroke("M1 0Q5 9 2 18M6.5 0Q10.5 9 7.5 18M12 0Q16 9 13 18", 1.3)],
  flames: ["Flames", 14, 20, () => `<path d="M7 1C9 6 12 8 12 13A5 5 0 0 1 2 13C2 10 4 9 5 6C6 8 6 9 7 9C6 6 6 4 7 1z"/>`],
  fangs: ["Fangs", 14, 12, () => `<path d="M1 0L4 10L7 0zM8 0L11 10L14 0z"/>`],
  eyes: ["Dragon eyes", 22, 14, () => `<path d="M1 7Q11 -1 21 7Q11 15 1 7z" fill="none" stroke-width="1"/><path d="M11 2.5Q13 7 11 11.5Q9 7 11 2.5z"/>`],
  cracks: ["Cracks", 22, 14, () => stroke("M0 3L6 6L10 2L15 7L22 4M15 7L14 13M6 6L5 12", 0.9)],
  grit: ["Grit", 16, 16, () => dot(2, 3, 0.6) + dot(9, 2, 0.8) + dot(13, 7, 0.5) + dot(5, 9, 0.7) + dot(11, 13, 0.6) + dot(2, 14, 0.5) + dot(8, 7, 0.4)],
  barbed: ["Barbed wire", 20, 12, () => stroke("M0 6Q5 2 10 6T20 6", 1) + stroke("M3 2L7 9M7 2L3 9M13 3L17 10M17 3L13 10", 0.9)],
  bullets: ["Bullets", 10, 22, () => `<path d="M2 22V9Q5 0 8 9V22z"/>`],
  hatch: ["Crosshatch", 8, 8, () => stroke("M0 0L8 8M8 0L0 8", 0.8)],
  rivets: ["Rivets", 12, 12, () => dot(6, 6, 1.8) + `<circle cx="6" cy="6" r="3.8" fill="none" stroke-width="0.6"/>`],
  chains: ["Chains", 16, 24, () => `<ellipse cx="8" cy="6" rx="3.5" ry="6" fill="none" stroke-width="1.2"/>` + stroke("M8 13V23", 2.2)],
  /* the mob */
  pinstripes: ["Pinstripes", 6, 6, () => stroke("M3 -1V7", 0.7)],
  fedoras: ["Fedoras", 20, 16, () => `<ellipse cx="10" cy="11" rx="9" ry="2.6"/><path d="M4.5 10Q4.5 2 10 2Q15.5 2 15.5 10z"/>`],
  dice: ["Dice", 22, 22, () => `<rect x="2" y="2" width="10" height="10" rx="2" fill="none" stroke-width="1"/>` + dot(5, 5, 1) + dot(7, 7, 1) + dot(9, 9, 1)
    + `<rect x="13" y="13" width="8" height="8" rx="2" fill="none" stroke-width="1"/>` + dot(15.5, 15.5, 0.9) + dot(18.5, 18.5, 0.9)],
  spades: ["Spades", 16, 22, () => `<path d="M8 1C10 6 15 8 15 12A3.6 3.6 0 0 1 8 12.5A3.6 3.6 0 0 1 1 12C1 8 6 6 8 1zM8 12L6 19H10z"/>`],
  skulls: ["Skulls", 18, 20, () => stroke("M3 9A6 6 0 0 1 15 9V13H12V16H6V13H3Z", 1) + dot(6.5, 9, 1.3) + dot(11.5, 9, 1.3) + stroke("M9 11.5V13", 0.8)],
  dollars: ["Dollars", 14, 16, () => `<text x="7" y="13" font-size="14" font-weight="bold" text-anchor="middle" font-family="Georgia,serif" stroke-width="0">$</text>`],
  /* horror, romantasy, villains, thrillers */
  webs: ["Spiderwebs", 16, 16, () => stroke("M8 8L0 0M8 8L16 0M8 8L0 16M8 8L16 16M8 8V0M8 8V16M8 8H0M8 8H16M8 4.5L10.5 5.5L11.5 8L10.5 10.5L8 11.5L5.5 10.5L4.5 8L5.5 5.5ZM8 1L13 3L15 8L13 13L8 15L3 13L1 8L3 3Z", 0.45)],
  bats: ["Bats", 24, 14, () => `<path d="M12 4C11 2 10 1 9 0V3C7 4 5 3 1 2C2 5 3 8 6 8C7 7 9 7 10 9L12 12L14 9C15 7 17 7 18 8C21 8 22 5 23 2C19 3 17 4 15 3V0C14 1 13 2 12 4Z"/>`],
  drips: ["Blood drips", 14, 20, () => `<rect x="0" y="0" width="14" height="3"/>` + stroke("M3 3V11M10 3V8", 2) + dot(3, 12, 1.7) + dot(10, 9.5, 1.5)],
  roses: ["Roses", 26, 26, c => stroke("M8 8m-1.5 0a1.5 1.5 0 1 1 3 0a3 3 0 1 1-6 0a4.5 4.5 0 1 1 9 0", 0.9) + leaf(15, 14, 1.4, 3.4, -45, c) + leaf(3, 15, 1.4, 3.4, 40, c)
    + stroke("M20 20m-1 0a1 1 0 1 1 2 0a2 2 0 1 1-4 0a3 3 0 1 1 6 0", 0.8)],
  sparkles: ["Sparkles", 22, 22, () => `<path d="M6 0Q6.6 5.4 12 6Q6.6 6.6 6 12Q5.4 6.6 0 6Q5.4 5.4 6 0ZM17 12Q17.4 15.6 21 16Q17.4 16.4 17 20Q16.6 16.4 13 16Q16.6 15.6 17 12Z"/>` + dot(17, 4, 0.8) + dot(4, 18, 0.8)],
  thorns: ["Thorns", 24, 18, () => stroke("M0 9Q6 3 12 9T24 9", 1) + `<path d="M5 5.2L3.5 1.5L7 4.2ZM17 12.8L18.5 16.5L15 13.8Z"/>`],
  wings: ["Dragon wings", 26, 16, () => { const w = "M0 13C2 6 8 2 13 3C10 5 11 8 8 8C8 10 6 10 5 12C4 12 2 13 0 13Z"; return `<path d="${w}"/><path d="${w}" transform="translate(26 0) scale(-1 1)"/>`; }],
  spikes: ["Spikes", 10, 14, () => `<path d="M0 14L5 0L10 14Z"/>`],
  crowns: ["Crowns", 24, 22, () => `<path d="M3 16L2 6L7 10L12 3L17 10L22 6L21 16Z"/><rect x="3" y="17" width="18" height="3"/>`],
  daggers: ["Daggers", 12, 26, () => `<path d="M6 0L9 14H3Z"/><rect x="1" y="14" width="10" height="2"/><rect x="5" y="16" width="2" height="7"/>` + dot(6, 24.2, 1.4)],
  snakes: ["Snakes", 26, 20, () => stroke("M1 17C6 17 8 10 13 12C18 14 18 5 23 6", 2.2) + `<path d="M22 3.5L26.5 6L22.5 9.5Z"/>`],
  prints: ["Fingerprints", 16, 20, () => [[2.5, 4], [4.5, 7], [6.5, 9.5]].map(([rx, ry]) => `<ellipse cx="8" cy="11" rx="${rx}" ry="${ry}" fill="none" stroke-width="0.6"/>`).join("")],
  keyholes: ["Keyholes", 14, 20, () => `<circle cx="7" cy="7" r="3.4"/><path d="M5.2 9L4 17H10L8.8 9z"/>`],
  tape: ["Hazard tape", 12, 12, () => stroke("M-1 13L13 -1M-1 1L1 -1M11 13L13 11", 4)]
};
/* the CSS that lays a design over a spine, or "" for none; k = shelf size */
function spineDesign(name, color, opacity, k) {
  if (!Object.hasOwn(SPINE_DESIGNS, name)) return "";
  const [, w, h, draw] = SPINE_DESIGNS[name];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 4}" height="${h * 4}" viewBox="0 0 ${w} ${h}"><g fill="${color}" stroke="${color}" stroke-width="0" opacity="${opacity}">${draw(color)}</g></svg>`;
  return `background-image:url("data:image/svg+xml,${encodeURIComponent(svg)}");background-size:${w * k}px ${h * k}px`;
}

/* more decorations */
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const box = (x, y, w, h, fill, r = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const oval = (x, y, rx, ry, fill, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const shade = (d, amount = 0.25) => path(d, "#000", `opacity="${amount}"`);
const glow = (x, y, rx, ry) => [1, 0.72, 0.46].map(s => oval(x, y, rx * s, ry * s, "#ffcf75", 'opacity=".13"')).join("");
const eye = (x, y, r) => oval(x, y, r, r, "#f2c14e") + oval(x, y, r * 0.3, r * 0.85, "#1d120a");
const BRASS = "#b9904a", BRASS_DARK = "#8a6a35";
const decoration = (group, name, vw, h, c, draw) => ({ group, name, vw, w: Math.round(vw * h / 100), h, c, draw });
/* a drawing with a light: draw(colour, lit). Whatever only shows when it is switched on goes through on(). */
const lamp = (name, vw, h, c, draw) => ({ ...decoration("Lamps & light", name, vw, h, c, draw), light: true });
const on = (lit, svg) => lit ? svg : "";
const bookend = (name, short, vw, h, c, draw) => ({ name, short, bookend: true, vw, h, c, draw });

/* dragons. Each main shape gets a faint light edge so a dark dragon still shows against a dark shelf. */
const rim = svg => `<g stroke="#fff" stroke-opacity=".28" stroke-width=".7" stroke-linejoin="round">${svg}</g>`;
const darker = (d, c, amount = 0.3) => path(d, c) + shade(d, amount);
/* sitting, wings raised, head turned to the left; drawn in a box 92 wide */
function sittingDragon(c) {
  const farWing = "M31 53C17 46 8 28 12 7Q14 1 20 3Q18 15 28 21Q23 26 31 31Q27 38 37 43Q36 50 40 54Z";
  const nearWing = "M40 57C46 47 52 43 54 34C58 22 72 11 90 10Q91 12 87 14Q80 20 83 29Q74 28 75 40Q66 37 66 49Q58 46 55 57Q50 54 46 62Z";
  const tail = "M58 91C74 99 92 92 88 79Q86 72 79 75C84 80 80 88 70 87C66 86 62 83 56 82Z";
  const haunch = "M42 62C60 57 73 70 69 85C66 93 57 95 47 93L36 84Z";
  const hindFoot = "M50 89Q62 86 66 93Q68 99 62 99L46 99Q46 93 50 89Z";
  const body = "M17 27C26 28 30 35 29 41C38 45 48 54 51 66C53 78 46 86 36 88L21 83C14 74 13 63 18 55C22 47 22 41 15 36Z";
  const backLeg = "M19 66C15 76 17 85 14 92Q7 93 7 99L25 99Q27 95 23 91C24 84 29 77 30 69Z";
  const frontLeg = "M33 65C29 74 36 83 33 92Q27 94 28 99L47 99Q49 94 42 91C42 83 47 75 44 66C41 61 36 61 33 65Z";
  const head = "M24 16C17 14 12 18 9 23L2 31Q1 35 5 36L14 34L9 39Q16 43 24 38C32 36 35 26 31 21Q28 17 24 16Z";
  return rim(darker(farWing, c, 0.4) + darker(nearWing, c, 0.22)) +
    line("M40 59C48 49 54 42 54 33M54 33Q70 15 89 11M54 33Q72 22 83 29M54 33Q68 30 75 40M54 33Q64 39 66 49M54 33Q57 46 55 57M31 52C20 42 14 25 14 6M26 40L28 21M28 43L31 31M31 48L37 43", "#fff", 1.1, 'opacity=".28"') +
    line("M40 59C48 49 55 42 54 33", c, 4.5) + path("M53 34l-1-9 5 7z", "#d8d0bc") +
    rim(path(tail, c) + path("M79 75l-9-7 14 0z", c)) +
    path("M85 77l8-3-5 8zM86 87l8 3-9 3zM74 94l3 6-8-3zM64 92l1 7-6-6z", c) +
    rim(path(haunch, c) + path(hindFoot, c) + darker(backLeg, c, 0.3) + path(body, c) + path(frontLeg, c)) +
    path("M28 30l9 1-6 5zM30 39l10 3-8 5zM37 46l10 2-7 5zM44 53l10 3-8 4zM49 62l9 5-9 2z", c, 'stroke="#fff" stroke-opacity=".3" stroke-width=".6"') +
    line("M17 40Q22 42 27 39M19 47Q25 50 31 46M18 54Q26 59 35 54M17 61Q25 67 35 62M17 69Q25 75 32 71M20 76Q26 81 32 78", "#fff", 1.4, 'opacity=".26"') +
    line("M46 68q5-3 8 2M55 72q5-2 7 3M49 77q5-2 8 3M58 81q4-1 6 3M43 60q5-2 8 2M60 65q4 0 5 4M40 74q3 3 6 1", "#fff", 1, 'opacity=".24"') +
    rim(path("M23 18C28 8 37 8 46 1C43 12 35 19 28 23Z", "#8d8678") + path("M18 17C17 9 21 5 24 0C27 9 26 15 23 19Z", "#8d8678")) +
    line("M30 15l3 2M34 12l3 2.500M39 8l2.500 3M21 12l4 0M21.500 8l3.500-.500", "#000", 0.8, 'opacity=".4"') +
    rim(path(head, c) + path("M29 22l11-4-6 8zM31 28l11 1-9 5zM27 35l8 5-10 1z", c)) +
    line("M10 24Q17 18 26 22", "#fff", 1.3, 'opacity=".35"') + eye(18, 26, 2.3) + oval(6, 31, 1.1, 0.8, "#000") + line("M4 35L15 33L22 34", "#000", 0.9, 'opacity=".65"') + path("M8 35l1.5 3 1.5-3.300zM13 34l1.200 2.800 1.500-3z", "#fff") +
    line("M9 97v2M13 97v2M17 97v2M31 97v2M35 97v2M39 97v2M54 97v2M58 97v2", "#d8d0bc", 1.7);
}
/* in flight above a rock stand: wings spread, neck curving down to the left, tail curling under; a box 130 wide */
function flyingDragon(c) {
  const leftWing = "M60 45C46 41 34 28 24 23L2 7Q9 18 6 34Q17 28 19 43Q29 36 32 51Q41 44 48 57Q54 52 61 58Z";
  const rightWing = "M72 45C84 37 94 26 104 16L128 1Q119 15 126 29Q113 25 112 39Q101 32 100 48Q90 42 85 55Q80 50 74 57Z";
  const tail = "M72 58C94 66 92 87 70 86C58 85 50 79 40 80L33 76L35 85Q44 86 50 87C66 96 102 92 98 70C95 57 84 51 76 50Z";
  const neck = "M60 44C50 33 36 34 30 45L38 51C42 46 47 49 50 53C53 59 59 60 63 56Z";
  const head = "M36 43C29 40 22 44 19 51L11 62Q10 67 16 67L25 62C33 63 40 55 39 49Q39 45 36 43Z";
  const body = "M52 47C58 37 76 38 81 49C85 61 75 71 64 69C54 67 48 56 52 47Z";
  const legs = "M56 60Q50 68 53 75L48 79L54 78L54 83L57 78L61 80L59 74Q60 69 64 66ZM71 64Q70 72 75 77L72 83L77 80L79 85L80 78L85 78L80 74Q78 69 79 62Z";
  return line("M66 68V90", "#8a8580", 3) + rim(path("M40 100L48 91L58 93L66 87L76 91L84 89L92 100Z", "#5b5552")) + shade("M66 87L76 91L84 89L92 100H70Z", 0.25) +
    rim(darker(leftWing, c, 0.2) + darker(rightWing, c, 0.2)) +
    line("M61 47Q44 38 24 23L3 8M24 23Q11 24 6 34M24 23Q22 33 19 43M24 23Q31 36 32 51M24 23Q41 40 48 57M71 47Q86 35 104 16L127 2M104 16Q118 18 126 29M104 16Q111 27 112 39M104 16Q102 32 100 48M104 16Q93 34 85 55", "#fff", 1.1, 'opacity=".28"') +
    line("M60 46Q44 39 24 23M72 46Q88 34 104 16", c, 4) + path("M24 23l-3-9 7 7zM104 16l2-10 4 9z", "#d8d0bc") +
    rim(path(tail, c)) + path("M82 54l7-6-1 9zM93 63l9-2-7 8zM96 76l9 4-10 3zM86 89l4 8-10-5zM66 92l0 7-7-8z", c) +
    rim(path(legs, c) + path(body, c) + path(neck, c)) +
    path("M33 40l1-9 6 6zM42 37l4-8 3 9zM51 40l6-8 1 10zM62 39l6-7 1 9zM72 42l8-5-2 9z", c, 'stroke="#fff" stroke-opacity=".3" stroke-width=".6"') +
    line("M39 48Q42 46 45 50M44 52Q48 51 50 56M55 54Q62 62 74 58M56 60Q63 67 72 64M54 48Q60 55 76 51", "#fff", 1.2, 'opacity=".26"') +
    rim(path("M31 43C34 32 42 30 49 22C46 34 41 42 36 46Z", "#8d8678") + path("M25 45C23 36 27 30 28 24C33 33 31 40 31 44Z", "#8d8678")) +
    rim(path(head, c) + path("M37 52l9 2-8 4zM33 59l6 7-10-3z", c)) +
    line("M20 51Q27 45 35 48", "#fff", 1.2, 'opacity=".35"') + eye(26, 52, 2) + oval(15, 62, 1, 0.8, "#000") + line("M13 65L22 61L29 60", "#000", 0.9, 'opacity=".65"') + path("M16 64l1 3 1.500-3.500z", "#fff");
}

const MORE_DECOR = {
  dragon: decoration("Dragons", "Dragon statue", 94, 124, "#34333b", c => sittingDragon(c)),
  "dragon-flying": decoration("Dragons", "Flying dragon", 130, 100, "#2f5d45", c => flyingDragon(c)),
  "dragon-sleeping": decoration("Dragons", "Sleeping dragon", 132, 74, "#8e3b46", c => rim(
    path("M24 97C16 62 46 40 76 44C110 48 128 70 120 97Z", c) + shade("M40 97C50 74 96 70 120 97Z") +
    path("M48 58C62 20 94 14 120 26C108 32 110 40 116 48C103 44 97 52 100 62C87 55 77 62 73 73Z", c) + shade("M48 58C62 20 94 14 120 26C108 32 110 40 116 48C103 44 97 52 100 62C87 55 77 62 73 73Z", 0.3) + line("M52 60L117 28M64 56L113 47M70 60L97 60", "#000", 1.1, 'opacity=".35"') +
    path("M38 55l3-11 6 8zM27 66l1-11 8 7zM112 63l10-7-2 12z", BRASS) +
    line("M118 88C128 104 78 101 54 94", c, 9) + path("M58 87l-18 5 16 8z", c) +
    path("M5 90C3 79 14 72 26 69L28 55L36 68L48 60L43 74C52 82 50 95 40 98H13C8 98 5 95 5 90Z", c) +
    line("M17 81q6 5 12 0", "#f2c14e", 1.8) + oval(10, 88, 1.5, 1.1, "#000") + line("M8 93q14 3 28-1", "#000", 1, 'opacity=".45"') +
    path("M30 69C34 58 44 55 54 48C50 60 44 67 37 72ZM24 70C22 62 25 55 29 50C32 58 32 64 31 69Z", "#8d8678") + line("M52 78q6-4 10 0M66 74q6-4 10 1M82 80q6-4 10 1M62 88q5-4 9 0M96 70q5-2 8 3M100 88q5-3 8 1", "#fff", 1.3, 'opacity=".3"'))),
  "dragon-egg": decoration("Dragons", "Dragon egg", 56, 70, "#2f6f78", c =>
    path("M28 5C44 7 52 37 52 57C52 77 41 88 28 88S4 77 4 57C4 37 12 7 28 5Z", c) +
    line([18, 28, 38, 48, 58, 68].map((y, i) => { const n = i < 1 ? 1 : i < 2 ? 2 : 3, x = 28 - n * 7; return `M${x} ${y}` + "q7 9 14 0".repeat(n); }).join(""), "#000", 1.6, 'opacity=".38"') +
    shine("M15 28Q7 46 10 62") + shade("M40 18C56 46 52 80 28 88C50 78 50 48 40 18Z", 0.28) +
    path("M6 100L10 80L18 92L22 78L28 90L34 78L38 92L46 80L50 100Z", BRASS) + box(5, 95, 46, 5, BRASS_DARK, 2)),
  "lamp-salt": lamp("Salt lamp", 60, 76, "#ee8250", (c, lit) =>
    on(lit, glow(30, 52, 30, 48)) + path("M13 85L7 61L13 41L21 29L29 14L39 21L45 35L53 49L50 70L45 85Z", c) +
    path("M29 14L25 40L13 41L21 29ZM45 35L36 52L53 49ZM7 61L22 66L13 85Z", "#fff", 'opacity=".2"') + shade("M39 21L45 35L36 52L43 70L45 85L50 70L53 49L45 35Z", 0.18) +
    on(lit, oval(28, 60, 14, 21, "#ffd08a", 'opacity=".5"') + oval(28, 64, 7, 12, "#fff0c4", 'opacity=".7"')) + on(!lit, shade("M13 85L7 61L13 41L21 29L29 14L39 21L45 35L53 49L50 70L45 85Z", 0.22)) + line("M25 40L31 52L22 66M36 52L31 52", "#fff", 0.8, 'opacity=".45"') +
    box(9, 84, 42, 8, "#7a4a28", 2) + box(13, 92, 34, 8, "#5e3820", 2)),
  "lamp-table": lamp("Table lamp", 64, 122, "#b3262e", (c, lit) =>
    on(lit, glow(32, 38, 32, 38)) + box(29, 42, 6, 14, BRASS) + path("M17 8H47L61 45H3Z", lit ? "#fff0c8" : "#cdc3b0") + shade("M38 8H47L61 45H46Z", 0.1) + line("M17 8H47M3 45H61", BRASS_DARK, 2) +
    path("M32 54C47 56 52 70 47 82C44 90 39 93 39 93H25C25 93 20 90 17 82C12 70 17 56 32 54Z", c) + shine("M23 63q-6 9-2 19") + box(21, 92, 22, 8, "#3a261a", 2)),
  "lamp-pleated": lamp("Pleated lamp", 58, 108, "#8c9f7a", (c, lit) =>
    on(lit, glow(29, 40, 29, 36)) + line("M29 36V90", BRASS, 4) + oval(29, 62, 6, 5, BRASS) + oval(29, 76, 4, 6, BRASS) +
    path("M18 11Q29 6 40 11Q51 23 55 40Q49 46 42.5 41Q36 47 29 41Q22 47 15.5 41Q9 46 3 40Q7 23 18 11Z", c) + on(lit, path("M18 11Q29 6 40 11Q51 23 55 40Q49 46 42.5 41Q36 47 29 41Q22 47 15.5 41Q9 46 3 40Q7 23 18 11Z", "#ffe6a0", 'opacity=".35"')) + on(!lit, shade("M18 11Q29 6 40 11Q51 23 55 40Q49 46 42.5 41Q36 47 29 41Q22 47 15.5 41Q9 46 3 40Q7 23 18 11Z", 0.18)) + line("M21 11L9 41M25 10L19 43M29 9V42M33 10L39 43M37 11L49 41", "#fff", 1.1, 'opacity=".4"') + box(24, 6, 10, 5, BRASS, 2) +
    path("M15 100Q15 90 29 89Q43 90 43 100Z", BRASS) + box(13, 96, 32, 4, BRASS_DARK, 1)),
  "lamp-banker": lamp("Banker's lamp", 80, 70, "#1f6b48", (c, lit) =>
    on(lit, glow(40, 54, 38, 34) + oval(40, 43, 30, 3.500, "#fff0bd")) + line("M40 36V90", BRASS, 5) + line("M54 36V58", BRASS_DARK, 1) + oval(54, 60, 2, 2.5, BRASS) +
    path("M6 40C8 18 22 12 40 12S72 18 74 40Z", c) + on(!lit, shade("M6 40C8 18 22 12 40 12S72 18 74 40Z", 0.28)) + line("M14 30C20 20 30 17 40 17", "#fff", 3, 'opacity=".4"') + box(4, 38, 72, 5, BRASS, 2) + box(34, 7, 12, 7, BRASS, 2) +
    path("M16 100Q18 86 40 86T64 100Z", BRASS) + box(14, 96, 52, 4, BRASS_DARK, 1)),
  "lamp-tiffany": lamp("Stained glass lamp", 78, 102, "#d08a2e", (c, lit) =>
    on(lit, glow(39, 40, 38, 40) + oval(39, 49, 28, 4, "#ffe9ad")) + line("M39 44C33 62 45 74 39 90", "#4c3a24", 6) + path("M18 100Q22 87 39 86Q56 87 60 100Z", "#4c3a24") +
    path("M4 46C6 20 22 8 39 8S72 20 74 46Q65.500 53 56.500 46Q48 54 39 46Q30 54 21.500 46Q12.500 53 4 46Z", c) +
    path("M9 36Q18 28 24 36T39 36T54 36T69 36L72 45Q64 49 56 44Q47 50 39 44Q31 50 22 44Q14 49 6 45Z", "#2f7d74") +
    [[17, 29], [39, 25], [61, 29]].map(([x, y]) => flower(x, y, 4.2).replace(/<circle/g, '<circle fill="#b5313b"')).join("") + dot(17, 29, 1.6).replace("<circle", '<circle fill="#f6d36a"') + dot(39, 25, 1.6).replace("<circle", '<circle fill="#f6d36a"') + dot(61, 29, 1.6).replace("<circle", '<circle fill="#f6d36a"') +
    on(!lit, shade("M4 46C6 20 22 8 39 8S72 20 74 46Q65.500 53 56.500 46Q48 54 39 46Q30 54 21.500 46Q12.500 53 4 46Z", 0.34)) + line("M39 9C28 18 24 28 24 36M39 9C50 18 54 28 54 36M39 9V20M9 36Q18 28 24 36T39 36T54 36T69 36M22 44L24 36M39 44V36M56 44L54 36M4 46C6 20 22 8 39 8S72 20 74 46", "#2a1d12", 1.2) + oval(39, 7, 4, 3, "#4c3a24")),
  "lamp-mushroom": lamp("Mushroom lamp (modern)", 68, 78, "#e8643c", (c, lit) =>
    on(lit, glow(34, 60, 33, 38)) + path("M28 48C28 68 21 86 16 96Q16 100 21 100H47Q52 100 52 96C47 86 40 68 40 48Z", c) + shade("M28 48C28 68 21 86 16 96Q16 100 21 100H47Q52 100 52 96C47 86 40 68 40 48Z", 0.18) +
    oval(34, 49, 27, 5, lit ? "#fff1c9" : "#7d756b") + path("M3 45C3 18 18 6 34 6S65 18 65 45Q65 51 56 50Q34 43 12 50Q3 51 3 45Z", c) + shine("M13 33Q17 17 31 13")),
  "lamp-orb": lamp("Orb lamp (modern)", 56, 74, "#2e2b2f", (c, lit) =>
    on(lit, glow(28, 38, 28, 38)) + oval(28, 40, 25, 25, lit ? "#fff0cf" : "#bdbab4") + oval(28, 40, 17, 17, lit ? "#fff8e6" : "#cbc9c4") + shine("M12 32Q16 21 27 19") + box(16, 63, 24, 7, BRASS, 2) + path("M19 70H37L41 100H15Z", c) + shade("M30 70H37L41 100H31Z", 0.25)),
  "lamp-arc": lamp("Arc lamp (modern)", 72, 124, "#b9904a", (c, lit) =>
    on(lit, path("M8 30L1 62H37L30 30Z", "#ffd98a", 'opacity=".2"')) + line("M56 94C58 36 46 6 19 15", c, 3.4) + path("M5 31C5 19 11 13 19 13S33 19 33 31Z", c) + shine("M10 26q2-7 8-9") + oval(19, 31, 11, 2.4, lit ? "#ffe9ad" : "#6f6a62") + box(40, 92, 28, 8, c, 3)),
  "lamp-desk": lamp("Swing-arm lamp", 70, 94, "#8f979e", (c, lit) =>
    on(lit, path("M18 32L1 78H46L32 25Z", "#ffd98a", 'opacity=".2"')) + line("M50 92L60 58L34 22", c, 4) + line("M54 90L63 61L40 26", c, 1.4) + oval(60, 58, 4, 4, BRASS) + oval(34, 22, 4, 4, BRASS) +
    path("M33 14L38 26L24 38Q12 38 8 30Z", c) + oval(16, 34, 10, 4, lit ? "#ffe9ad" : "#6f6a62", 'transform="rotate(28 16 34)"') + box(34, 91, 32, 9, c, 4)),
  "lamp-lava": lamp("Lava lamp", 38, 104, "#d6417a", (c, lit) =>
    on(lit, glow(19, 50, 19, 42)) + path("M13 14H25L31 72H7Z", c, 'opacity=".32"') + oval(19, 66, 9, 7, c) + oval(15, 47, 5, 7, c) + oval(22, 32, 4.500, 5, c) + oval(19, 20, 3, 2.500, c) + on(!lit, shade("M13 14H25L31 72H7Z", 0.38)) + shine("M14 20L10 66") +
    path("M15 5H23L26 15H12Z", "#b9bcc4") + path("M7 71H31L25 84L33 100H5L13 84Z", "#b9bcc4") + shade("M19 71H31L25 84L33 100H19Z", 0.2)),
  lantern: lamp("Candle lantern", 46, 92, "#6d6660", (c, lit) =>
    on(lit, glow(23, 56, 23, 34)) + line("M17 16Q23 -2 29 16", c, 2.6) + path("M6 32L15 15H31L40 32Z", c) + box(8, 32, 30, 57, lit ? "#ffdf9a" : "#a9c0c8", 0).replace("/>", ' opacity=".3"/>') +
    box(19, 62, 8, 27, "#f2e6ca") + on(lit, path("M23 46Q29 55 23 62Q17 55 23 46Z", "#ffb02e") + path("M23 52q3 5 0 8-3-3 0-8z", "#fff0b0")) + on(!lit, line("M23 62v-5", "#2a1d12", 1.4)) + line("M9 32V89M23 32V40M37 32V89", c, 2.6) + box(5, 30, 36, 5, c) + box(5, 88, 36, 6, c) + box(9, 94, 6, 6, c) + box(31, 94, 6, 6, c)),
  horse: decoration("Statues & curios", "Horse statue", 84, 84, "#6a4128", c =>
    line("M68 44C82 46 82 66 74 76", c, 6) + path("M10 40C7 34 12 28 18 25L21 11L27 21C37 22 40 30 42 37C50 40 60 36 68 40C76 44 75 55 70 61L74 90H67L61 67C55 65 50 66 45 65L42 90H35L35 62C29 56 27 49 26 41L20 41C16 45 12 44 10 40Z", c) +
    line("M27 21C37 25 37 34 43 38", "#1d120a", 4, 'opacity=".55"') + oval(18, 31, 1.600, 1.600, "#f2e3c0") + shine("M48 46q10-4 18 2") + box(24, 89, 60, 5, BRASS, 1) + box(28, 94, 52, 6, "#3a261a", 1)),
  owl: decoration("Statues & curios", "Owl statue", 52, 70, "#8a6a4a", c =>
    path("M8 8L18 15Q26 11 34 15L44 8L43 25Q50 40 46 64Q42 87 26 88Q10 87 6 64Q2 40 9 25Z", c) + oval(26, 66, 13, 19, "#f0e2c4") + line("M19 58l3 3 3-3M27 58l3 3 3-3M23 68l3 3 3-3M19 76l3 3 3-3M27 76l3 3 3-3", c, 1.200) +
    path("M8 45Q2 66 18 82Q12 64 16 50ZM44 45Q50 66 34 82Q40 64 36 50Z", "#000", 'opacity=".25"') + oval(17, 30, 9, 9, "#f0e2c4") + oval(35, 30, 9, 9, "#f0e2c4") + eye(17, 30, 5) + eye(35, 30, 5) + path("M22 37H30L26 46Z", "#d99a2b") + box(5, 88, 42, 5, BRASS_DARK, 2) + box(9, 93, 34, 7, "#3a261a", 1)),
  figure: decoration("Statues & curios", "Marble figure", 40, 108, "#ece8df", c =>
    oval(21, 11, 6, 7, c) + path("M15 8Q18 0 26 4Q30 8 27 13Q25 6 15 8Z", "#000", 'opacity=".12"') + path("M17 17H25L30 24Q38 30 36 44L31 42L29 32L28 48Q34 66 31 88H10Q8 68 15 50L13 34L6 46L2 42Q6 26 17 22Z", c) +
    line("M17 52Q14 70 17 87M23 50Q22 70 27 87M16 28Q22 40 29 34", "#000", 1.100, 'opacity=".2"') + box(7, 88, 28, 5, c) + box(4, 93, 34, 7, c) + box(4, 93, 34, 7, "#000").replace("/>", ' opacity=".14"/>')),
  mask: decoration("Statues & curios", "Carved mask on stand", 48, 90, "#7c4322", c =>
    line("M24 66V93", "#2c1d12", 3) + box(10, 92, 28, 8, "#2c1d12", 2) + path("M24 2Q43 6 42 30Q40 58 24 72Q8 58 6 30Q5 6 24 2Z", c) + line("M24 6V28M13 14Q24 20 35 14", "#e0b05a", 1.800) +
    path("M11 28Q17 22 22 29Q16 34 11 28ZM37 28Q31 22 26 29Q32 34 37 28Z", "#1d0f07") + path("M24 30L20 48H28Z", "#000", 'opacity=".25"') + path("M16 55Q24 51 32 55Q24 63 16 55Z", "#1d0f07") + line("M10 40l6 3M10 45l6 3M38 40l-6 3M38 45l-6 3", "#e0b05a", 1.600) + shine("M11 18Q8 30 11 40")),
  chess: decoration("Statues & curios", "Chess knight", 44, 76, "#2d2622", c =>
    path("M12 76C12 62 22 58 24 48C19 49 17 54 11 55L5 48C8 36 14 28 20 22L20 8L27 17C40 22 42 38 38 52Q34 64 34 76Z", c) + oval(18, 31, 2, 2.200, "#f2e3c0") + line("M30 22C37 32 35 46 31 54", "#fff", 1.600, 'opacity=".3"') + box(8, 75, 30, 7, c, 3) + box(10, 82, 26, 8, c) + box(5, 89, 36, 11, c, 3) + box(8, 82, 30, 2.500, BRASS)),
  car: decoration("Statues & curios", "Vintage car model", 96, 64, "#2f4f46", c =>
    path("M6 74V56Q8 50 20 50L28 48V22Q28 18 33 18H66Q70 18 70 22V50H82Q92 52 92 66V74Z", c) + path("M32 24H48V46H32ZM52 24H66V46H52Z", "#cfe6ee") + box(24, 14, 52, 6, "#1d1a18", 3) + line("M4 74H94", BRASS, 3) + box(88, 54, 6, 10, BRASS, 3) +
    [24, 74].map(x => oval(x, 83, 17, 17, "#1d1a18") + oval(x, 83, 10, 10, "#d9d2c4") + line(`M${x - 10} 83H${x + 10}M${x} 73V93M${x - 7} 76L${x + 7} 90M${x - 7} 90L${x + 7} 76`, "#1d1a18", 1.200) + oval(x, 83, 3, 3, BRASS)).join("")),
  fan: decoration("Statues & curios", "Vintage fan", 62, 78, "#3a4a52", c =>
    line("M31 62V90", c, 7) + path("M12 100Q14 87 31 87T50 100Z", c) + [0, 90, 180, 270].map(a => oval(31, 22, 9, 15, BRASS, `transform="rotate(${a} 31 35)"`)).join("") + oval(31, 35, 6, 6, c) +
    [29, 19, 10].map(r => `<circle cx="31" cy="35" r="${r}" fill="none" stroke="${c}" stroke-width="${r > 20 ? 3.500 : 1}"/>`).join("") + line("M31 6V64M2 35H60M11 15L51 55M11 55L51 15", c, 0.900) + oval(31, 35, 2.500, 2.500, BRASS)),
  camera: decoration("Statues & curios", "Old camera", 74, 56, "#2c2a2b", c =>
    box(6, 30, 62, 70, c, 6) + box(6, 44, 62, 40, "#000").replace("/>", ' opacity=".25"/>') + box(6, 30, 62, 16, "#b9bcc4", 6) + box(24, 18, 24, 14, "#b9bcc4", 3) + box(54, 22, 10, 9, "#8d9099", 2) + box(12, 23, 8, 8, "#c0392b", 2) +
    `<circle cx="37" cy="66" r="23" fill="#b9bcc4"/><circle cx="37" cy="66" r="17" fill="#17161a"/><circle cx="37" cy="66" r="9" fill="#2f4f73"/>` + oval(32, 60, 3.500, 3.500, "#fff", 'opacity=".6"') + box(56, 36, 8, 6, "#17161a")),
  crystals: decoration("Statues & curios", "Crystal cluster", 66, 62, "#8e6fc4", c =>
    [["M14 84L8 46L16 34L25 48L24 84Z", 0], ["M24 86L22 26L33 6L43 28L40 86Z", 1], ["M40 86L45 42L55 30L60 46L52 86Z", 0], ["M5 88L2 68L8 60L17 70L18 88Z", 1], ["M48 88L56 62L64 58L65 70L60 88Z", 1]].map(([d, i]) => path(d, c) + (i ? path(d, "#fff", 'opacity=".18"') : shade(d, 0.12))).join("") +
    line("M33 8V84M16 36L18 82M55 32L48 82", "#fff", 1.300, 'opacity=".5"') + path("M2 100Q4 82 20 82Q34 78 46 83Q62 80 64 100Z", "#5b534f")),
  urn: decoration("Pottery & objects", "Ceramic jar", 56, 96, "#ece5d5", c =>
    box(19, 12, 18, 12, c) + oval(28, 12, 13, 4, c) + oval(28, 6, 5, 4, c) + path("M19 22Q4 30 4 48Q4 72 16 96Q17 100 21 100H35Q39 100 40 96Q52 72 52 48Q52 30 37 22Z", c) + shade("M37 22Q52 30 52 48Q52 72 40 96Q39 100 35 100Q46 74 45 50Q45 32 37 22Z", 0.14) + shine("M13 38Q8 52 14 72") + line("M12 33Q28 40 44 33M9 40Q28 48 47 40", BRASS_DARK, 1.200, 'opacity=".6"')),
  "ginger-jar": decoration("Pottery & objects", "Blue and white jar", 52, 76, "#2b559a", c =>
    path("M16 20Q3 28 4 50Q6 76 16 98Q17 100 20 100H32Q35 100 36 98Q46 76 48 50Q49 28 36 20Z", "#f2f0ea") + path("M17 10Q26 2 35 10L38 20H14Z", "#f2f0ea") + box(13, 17, 26, 5, c, 2) + oval(26, 5, 4, 3, c) +
    [[17, 48, 6], [34, 66, 7], [20, 80, 4.500], [37, 38, 4]].map(([x, y, r]) => flower(x, y, r).replace(/<circle/g, `<circle fill="${c}"`)).join("") + line("M10 62Q24 52 30 38M14 90Q30 84 40 76M25 62Q18 66 14 74", c, 1.300) + line("M9 30Q26 37 43 30M13 93H39", c, 2.400) + shine("M10 40Q8 58 13 74")),
  bowl: decoration("Pottery & objects", "Brass bowl", 80, 56, "#c29a45", c =>
    box(28, 88, 24, 12, c, 2) + shade("M28 92H52V100H28Z") + path("M3 34H77Q74 92 40 92T3 34Z", c) + oval(40, 34, 37, 8, c) + oval(40, 34, 32, 5.500, "#000", 'opacity=".38"') + shine("M13 48Q19 72 32 80") + line("M10 60Q40 72 70 60", "#000", 1.600, 'opacity=".22"')),
  plate: decoration("Pottery & objects", "Plate on a stand", 72, 74, "#c8662f", c =>
    line("M18 98L30 70M54 98L42 70", "#3a261a", 4) + `<circle cx="36" cy="46" r="34" fill="${c}"/><circle cx="36" cy="46" r="29" fill="none" stroke="#2c1a10" stroke-width="3"/><circle cx="36" cy="46" r="18" fill="#e9b765"/>` + flower(36, 46, 8.500).replace(/<circle/g, '<circle fill="#2c1a10"') +
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => oval(36, 22.500, 2, 3.200, "#e9b765", `transform="rotate(${a} 36 46)"`)).join("") + shine("M10 36Q16 18 32 15") + line("M12 90Q36 74 60 90", "#3a261a", 4) + box(10, 94, 52, 6, "#3a261a", 2)),
  jug: decoration("Pottery & objects", "Clay jug", 54, 70, "#b4623a", c =>
    line("M38 30Q56 32 50 52Q47 62 38 66", c, 6) + path("M12 8L22 12H36L34 28Q48 42 47 64Q46 88 36 100H18Q8 88 7 64Q6 42 20 28L19 18Z", c) + line("M11 56Q27 64 44 56M10 66Q27 74 44 66", "#f2dcb4", 2) + line("M12 61l4 3 4-2 4 4 4-2 4 2 4-3 4 0", "#4a2414", 1.400) + shine("M16 40Q11 56 15 76") + shade("M34 28Q48 42 47 64Q46 88 36 100H30Q42 80 41 60Q41 42 34 28Z", 0.2)),
  "book-stack": decoration("Pottery & objects", "Stack of books", 84, 62, "#a8323a", c =>
    [[8, 77, 70, 23, c], [3, 56, 72, 21, "#2f4a63"], [12, 38, 66, 18, "#d8c9a6"], [18, 18, 54, 20, "#4d6b4a"]].map(([x, y, w, h, f]) => box(x, y, w, h, f, 2) + box(x + 7, y + 4, w - 7, h - 8, "#f3ead3", 1) + box(x, y, 9, h, f, 2) + line(`M${x + 2.500} ${y + 5}V${y + h - 5}`, "#e6c264", 2)).join("") + oval(45, 12, 9, 6, BRASS) + shine("M39 11q4-4 10-2")),
  "snake-plant": decoration("Plants", "Snake plant", 58, 128, "#d8d2c6", c =>
    [["M25 74Q12 40 17 14Q31 36 32 74Z", 0], ["M28 74Q24 32 33 2Q43 34 37 74Z", 1], ["M33 74Q36 40 49 22Q51 48 40 74Z", 0], ["M24 74Q8 56 7 36Q23 50 30 74Z", 1]].map(([d, i]) => path(d, i ? "#3f7d4c" : "#2f6140") + line(d.slice(0, d.length - 1), "#d9d36a", 1.100)).join("") + line("M25 40l9 2M27 54l9 2M37 40l7 3M31 24l6 2", "#9fc98a", 1.400, 'opacity=".7"') + pot(c, 13, 76, 32))
};

const MORE_BOOKENDS = {
  "bookend-dragon": bookend("Dragon bookend", "Dragon", 84, 100, "#34333b", c =>
    box(2, 4, 8, 96, "#4a4440", 1) + `<g transform="translate(83.500 10) scale(-.84 .84)">${sittingDragon(c)}</g>` + box(2, 93, 82, 7, "#4a4440", 1)),
  "bookend-dragon-tail": bookend("Dragon tail bookend", "Dragon tail", 54, 96, "#35694b", c =>
    box(2, 4, 9, 96, "#4a4440", 1) + box(2, 93, 50, 7, "#4a4440", 1) +
    line("M12 85C28 94 48 85 45 71", c, 14) + line("M45 73C42 56 20 62 19 47", c, 11) + line("M19 49C18 36 38 38 37 24", c, 7.500) + line("M37 26Q37 18 31 15", c, 4.500) +
    path("M36 19L22 20L25 4Q38 6 36 19Z", c) + shade("M36 19L25 4Q38 6 36 19Z", 0.28) +
    path("M44 62l9-1-5 8zM30 57l1-10 6 8zM17 40l-7-5 10-2zM37 34l8-2-5 8z", BRASS) +
    line("M16 88C30 94 42 88 43 78M40 65C34 59 24 60 21 52M23 43C27 37 35 36 35 29", "#f0dfae", 2.400, 'opacity=".65"')),
  "bookend-dragon-head": bookend("Dragon head bookend", "Dragon head", 56, 94, "#6d2f3c", c =>
    box(2, 4, 9, 96, "#4a4440", 1) + box(2, 93, 52, 7, "#4a4440", 1) +
    path("M26 26C20 14 22 8 28 2C28 12 34 17 36 23ZM38 24C40 14 46 10 52 9C47 15 47 22 45 28Z", BRASS) +
    path("M10 93V44C14 30 24 23 36 22C46 23 54 31 55 39L47 41L36 44L50 51C48 58 38 61 30 56C28 70 32 82 46 93Z", c) +
    path("M44 41l2 5 2-5.500zM37 43l2 5 2-5.500zM43 50l2-5 2 6z", "#fff") + eye(35, 32, 3.400) + line("M29 28Q35 24 42 28", "#000", 2, 'opacity=".45"') + oval(50, 35, 1.300, 1, "#000") +
    path("M11 46l-8 4 8 6zM11 60l-8 4 8 6zM11 74l-8 4 8 6z", BRASS) + line("M18 54q4 4 8 0M17 65q4 4 8 0M20 76q4 4 8 0M27 85q4 4 8 0M28 66q3 3 5 1", "#000", 1.300, 'opacity=".35"') + shine("M17 40Q22 31 30 28")),
  "bookend-crystal": bookend("Geode bookend", "Geode", 50, 88, "#8e6fc4", c =>
    path("M2 6Q30 12 42 44Q52 72 46 100H2Z", "#5b534f") + path("M2 14Q26 20 35 46Q44 72 39 94H2Z", "#e9e2da") + path("M2 20Q22 26 30 47Q38 72 34 90H2Z", c) +
    path("M2 36L16 42L2 50ZM2 54L24 62L2 70ZM2 74L18 80L2 87ZM2 22L14 30L2 34Z", "#fff", 'opacity=".38"') + shade("M2 50L24 62L2 56ZM2 70L18 80L2 77Z", 0.2)),
  "bookend-moon": bookend("Moon bookend", "Moon", 52, 92, "#d6ac4c", c =>
    box(2, 8, 8, 92, "#2c2a3a", 1) + box(2, 92, 48, 8, "#2c2a3a", 1) + path("M10 26C34 18 52 38 50 58C48 80 30 94 10 92C28 82 34 70 32 56C30 40 22 32 10 26Z", c) + shine("M30 31Q44 41 45 56") +
    oval(38, 64, 2.500, 2.500, "#000", 'opacity=".15"') + oval(32, 80, 3.500, 3.500, "#000", 'opacity=".15"') + star(19, 56, 8).replace("<path", `<path fill="${c}"`) + star(18, 14, 4).replace("<path", `<path fill="${c}"`))
};

/* decorations for horror, romantasy, villain and thriller shelves */
const NEW_DECOR = {
  "dragon-skull": decoration("Dragons", "Dragon skull", 150, 62, "#d8d0bc", c =>
    box(14, 93, 118, 7, "#3a2f2a", 1) + rim(path("M110 34C118 16 134 8 148 2C142 14 134 26 128 38Z", c) + path("M4 78C4 66 14 62 26 60L60 48C70 30 92 24 112 30C128 36 140 52 142 72L136 82L116 80L110 92L96 92L92 82L70 84L56 92L40 90L36 80L18 88L8 86Z", c)) +
    shade("M92 82L70 84L56 92L40 90L36 80L18 88L8 86L4 78L40 70Z", 0.16) + oval(96, 54, 11, 10, "#150d10") + oval(96, 54, 4, 8, "#c0392b", 'opacity=".7"') + oval(14, 76, 3, 2.500, "#150d10") +
    path("M20 84l3 9 3-9zM30 85l3 10 3-10zM42 86l3 9 3-9zM58 88l3 9 3-9z", "#f3ecd8") + line("M70 50Q76 58 70 68M122 48L112 60L120 70M60 62L74 58", "#150d10", 1.300, 'opacity=".55"') + shine("M64 52Q88 30 112 34")),
  "dragon-hoard": decoration("Dragons", "Dragon hoard", 130, 56, "#c9a14a", c =>
    path("M2 100C8 80 24 72 40 60C54 46 76 46 90 60C106 72 122 80 128 100Z", c) + shade("M90 60C106 72 122 80 128 100H70Z", 0.2) +
    [[28, 80], [52, 66], [70, 54], [88, 70], [104, 88], [16, 94], [58, 90], [80, 92]].map(([x, y]) => oval(x, y, 9, 3.600, "#e6c264", 'stroke="#8a6a35" stroke-width="1"')).join("") +
    path("M60 52l7-10 7 10-7 10z", "#c0392b") + path("M94 78l5-7 5 7-5 7z", "#2f6f8f") + path("M30 70l4-6 4 6-4 6z", "#3f9a5a") + shine("M30 76Q40 66 52 62")),
  dagger: decoration("Statues & curios", "Dagger on a stand", 40, 82, "#c9ccd4", c =>
    path("M20 2L27 56H13Z", c) + shade("M20 2L27 56H20Z", 0.2) + line("M20 10V52", "#000", 1.200, 'opacity=".25"') + box(4, 56, 32, 6, BRASS, 2) + box(17, 62, 6, 22, "#4a2f24", 1) +
    line("M17 66L23 69M17 72L23 75M17 78L23 81", "#000", 1, 'opacity=".4"') + oval(20, 87, 5, 4.500, BRASS) + box(6, 92, 28, 8, "#2c2a3a", 2)),
  skull: decoration("Statues & curios", "Skull", 60, 88, "#e6e1d6", c =>
    path("M30 4C13 4 5 16 5 30C5 40 10 46 14 50V66H46V50C50 46 55 40 55 30C55 16 47 4 30 4Z", c) + shade("M55 30C55 40 50 46 46 50V66H34Q50 50 52 30Z", 0.14) + box(15, 66, 30, 10, c, 2) +
    oval(20, 34, 7, 8, "#1a1214") + oval(40, 34, 7, 8, "#1a1214") + path("M30 44l-4 9h8z", "#1a1214") + line("M23 66V76M30 66V76M37 66V76", "#1a1214", 1.200) + line("M36 8L33 18L38 24", "#000", 1, 'opacity=".4"') +
    box(8, 86, 44, 14, "#3a2f2a", 2)),
  raven: decoration("Statues & curios", "Raven", 72, 74, "#26242c", c =>
    box(14, 88, 52, 7, "#5a4130", 3) + box(26, 94, 28, 6, "#3a2f2a", 2) + line("M34 70V88M44 70V88", "#111", 2.200) +
    rim(path("M52 54L72 84L60 86L42 68Z", c) + path("M8 38C14 26 32 20 46 26C60 22 72 32 68 46C64 60 52 68 40 70L34 70C22 66 10 54 8 38Z", c)) + path("M10 30L0 34L10 40Z", "#111") +
    line("M22 40Q40 36 56 54M26 48Q40 46 50 58", "#fff", 1.200, 'opacity=".22"') + oval(17, 32, 2.200, 2.200, "#f2c14e") + oval(17, 32, 1, 1, "#000")),
  crown: decoration("Statues & curios", "Crown on a cushion", 86, 60, "#d6ac4c", c =>
    path("M2 82Q43 72 84 82L86 100H0Z", "#6d2f3c") + shade("M2 82Q43 72 84 82L84 88Q43 78 2 88Z", 0.25) + path("M10 76L5 32L26 52L43 14L60 52L81 32L76 76Z", c) + box(10, 66, 66, 12, c, 2) + shade("M43 14L60 52L81 32L76 76H43Z", 0.14) +
    [[5, 32], [43, 14], [81, 32]].map(([x, y]) => oval(x, y, 4.200, 4.200, c)).join("") + oval(43, 72, 4.500, 4.500, "#b3263a") + oval(24, 72, 3.200, 3.200, "#2f6f8f") + oval(62, 72, 3.200, 3.200, "#2f6f8f") + shine("M14 62L10 40")),
  "rose-dome": decoration("Statues & curios", "Rose under glass", 62, 86, "#a8323a", c =>
    box(4, 90, 54, 10, "#3a2f2a", 3) + line("M31 90V56", "#3f7d4c", 2.200) + leaf(25, 78, 2, 5.500, -50, "#3f7d4c") + leaf(37, 70, 2, 5.500, 50, "#3f7d4c") +
    oval(31, 48, 9.500, 9, c) + line("M31 48m-4 0a4 4 0 1 1 8 0a6 6 0 1 1-12 0", "#000", 1, 'opacity=".35"') + oval(19, 89, 3, 1.600, c) +
    path("M10 90V44A21 26 0 0 1 52 44V90Z", "#bfe3f0", 'opacity=".2" stroke="#fff" stroke-opacity=".5" stroke-width="1"') + oval(31, 17, 3.500, 3.500, BRASS) + line("M16 42Q16 30 24 25", "#fff", 2.400, 'opacity=".5"')),
  potion: decoration("Pottery & objects", "Poison bottle", 50, 76, "#3f9a5a", c =>
    box(18, 4, 14, 8, "#8a5a33", 2) + box(20, 10, 10, 18, "#cfe3dc", 2) + path("M20 26C4 40 4 70 8 86Q10 98 25 98Q40 98 42 86C46 70 46 40 30 26Z", "#fff", 'opacity=".2"') +
    path("M7 58Q25 50 43 58C44 68 44 78 42 86Q40 98 25 98Q10 98 8 86C6 78 6 68 7 58Z", c) + box(15, 64, 20, 18, "#e9dcc0", 1) + oval(25, 70, 3.600, 3.600, "#1a1214") + line("M18 78L32 82M32 78L18 82", "#1a1214", 1.400) + shine("M11 46Q8 64 12 82")),
  candelabra: lamp("Candelabra", 84, 78, "#b9904a", (c, lit) =>
    on(lit, glow(10, 12, 20, 24) + glow(42, 4, 20, 24) + glow(74, 12, 20, 24)) + box(28, 94, 28, 6, c, 2) + box(39, 48, 6, 48, c, 1) + line("M42 60Q10 62 10 42M42 60Q74 62 74 42M42 60V32", c, 4) +
    box(5, 38, 10, 4, c, 1) + box(37, 30, 10, 4, c, 1) + box(69, 38, 10, 4, c, 1) + box(7, 18, 6, 20, "#efe3c8", 1) + box(39, 10, 6, 20, "#efe3c8", 1) + box(71, 18, 6, 20, "#efe3c8", 1) +
    [[10, 6], [42, -2], [74, 6]].map(([x, y]) => on(lit, path(`M${x} ${y + 3}Q${x + 5} ${y + 10} ${x} ${y + 15}Q${x - 5} ${y + 10} ${x} ${y + 3}Z`, "#ffcf75"))).join("")),
  magnifier: decoration("Pottery & objects", "Magnifying glass", 58, 80, "#b9904a", c =>
    box(10, 94, 38, 6, "#3a2f2a", 2) + line("M29 56V92", "#4a2f24", 8) + box(25, 52, 8, 6, c, 1) + `<circle cx="29" cy="30" r="24" fill="#bfe3f0" fill-opacity=".2" stroke="${c}" stroke-width="5"/>` + line("M13 24Q15 14 25 10", "#fff", 3, 'opacity=".55"'))
};

const DECOR = {
  succulent: { group: "Plants", name: "Succulent", vw: 60, w: 54, h: 66, c: "#c8714f", draw: c =>
    [-70, -40, 0, 40, 70].map((a, i) => leaf(30 + a * 0.22, 50 + Math.abs(a) * 0.12, 7, 20, a * 0.8, i % 2 ? "#6f9e78" : "#83b38a")).join("") + leaf(30, 55, 6, 13, 0, "#a5cba0") + pot(c, 10, 68, 40) },
  leafy: { group: "Plants", name: "Leafy plant", vw: 72, w: 66, h: 140, c: "#e8e0d2", draw: c =>
    `<path d="M36 76Q34 40 20 24M36 76Q38 44 54 30M36 76Q36 36 38 12" stroke="#4d6b3a" stroke-width="2" fill="none"/>` +
    [[18, 22, -45], [55, 28, 45], [38, 12, 5], [22, 46, -65], [52, 50, 60], [30, 32, -20], [48, 16, 30]].map(([x, y, a], i) => leaf(x, y, 8, 15, a, i % 2 ? "#3f7a4a" : "#559058")).join("") + pot(c, 20, 76, 32) },
  cactus: { group: "Plants", name: "Cactus", vw: 54, w: 48, h: 92, c: "#b35c44", draw: c =>
    `<g fill="#4f8a5b"><rect x="19" y="12" width="16" height="68" rx="8"/><path d="M19 52h-6a7 7 0 0 1-7-7V32a4.5 4.5 0 0 1 9 0v10h4zM35 62h6a7 7 0 0 0 7-7V42a4.5 4.5 0 0 0-9 0v10h-4z"/></g><path d="M27 18v54M23 22v48M31 22v48" stroke="#cfe3c4" stroke-width=".8" stroke-dasharray="2 5"/><circle cx="27" cy="11" r="4" fill="#e8798f"/>` + pot(c, 11, 76, 32) },
  vine: { group: "Plants", name: "Trailing vine", vw: 62, w: 62, h: 104, c: "#7d93a8", draw: c =>
    `<path d="M20 46Q4 60 12 96M42 46Q58 62 50 90M30 46Q26 66 30 78" stroke="#4d6b3a" stroke-width="1.8" fill="none"/>` +
    [[9, 60], [12, 74], [8, 86], [15, 94], [52, 60], [55, 73], [49, 86], [27, 64], [32, 76], [20, 28], [31, 22], [43, 29], [25, 36], [38, 36]].map(([x, y], i) => leaf(x, y, 5.5, 7.5, (i % 3 - 1) * 38, i % 2 ? "#4b8a55" : "#6aa664")).join("") +
    `<path d="M14 40h34q0 24-17 24T14 40z" fill="${c}"/><rect x="13" y="38" width="36" height="5" rx="2" fill="${c}"/>` + shine("M19 46q1 10 9 14") + `<path d="M25 63h12l3 37H22z" fill="${c}" opacity=".85"/>` },
  vase: { group: "Pottery & objects", name: "Vase", vw: 44, w: 44, h: 98, c: "#2f6f8f", draw: c =>
    `<path d="M17 20h10v10q0 6 8 15 9 12 6 30-3 18-9 25H12q-6-7-9-25-3-18 6-30 8-9 8-15z" fill="${c}"/><rect x="14" y="15" width="16" height="7" rx="2" fill="${c}"/>` + shine("M12 52q-6 14 0 33") + `<path d="M5 68q17 8 34 0" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>` },
  candle: { group: "Lamps & light", light: true, name: "Candle", vw: 32, w: 32, h: 70, c: "#efe3c8", draw: (c, lit) =>
    on(lit, `<path d="M16 5q10 14 0 23-10-9 0-23z" fill="#ffb93b"/><path d="M16 14q5 7 0 12-5-5 0-12z" fill="#fff1b0"/>`) + `<path d="M16 27v8" stroke="#3a2a1a" stroke-width="1.5"/><rect x="5" y="33" width="22" height="61" rx="3" fill="${c}"/><ellipse cx="16" cy="34" rx="11" ry="3" fill="#fff" opacity=".4"/><rect x="2" y="92" width="28" height="8" rx="3" fill="#8a6a35"/>` },
  cat: { group: "Statues & curios", name: "Cat statue", vw: 58, w: 52, h: 90, c: "#2d2a2c", draw: c =>
    `<path d="M10 100q-5-30 10-45-6-8-5-22l-1-23 11 11q4-1 8 0l11-11-1 23q1 14-6 22 16 13 11 45z" fill="${c}"/><path d="M38 98q16 0 11-22" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#e9c35a"><ellipse cx="23" cy="33" rx="3" ry="4"/><ellipse cx="35" cy="33" rx="3" ry="4"/></g><path d="M27 42h4l-2 3z" fill="#d98c8c"/><path d="M18 62q10 8 22 0" stroke="#d9ad5f" stroke-width="3" fill="none"/>` },
  bust: { group: "Statues & curios", name: "Bust", vw: 56, w: 54, h: 94, c: "#e6e1d6", draw: c =>
    `<path d="M20 12q16-12 26 4 4 10-2 18l4 8-6 2q1 10-10 10l-1 8q16 3 19 20H6q3-17 19-20v-9q-12-8-11-22 0-13 6-19z" fill="${c}"/><path d="M17 26q4-18 22-17-12 6-11 20-6 2-5 12-6-4-6-15z" fill="#000" opacity=".13"/><rect x="10" y="81" width="36" height="7" fill="${c}"/><rect x="14" y="88" width="28" height="12" fill="${c}"/><rect x="14" y="88" width="28" height="12" fill="#000" opacity=".18"/>` },
  globe: { group: "Pottery & objects", name: "Globe", vw: 68, w: 68, h: 90, c: "#3d7ea6", draw: c =>
    `<circle cx="34" cy="38" r="27" fill="${c}"/><path d="M18 22q12-8 20 0t-4 12q-10 2-6 12t-10 6q-10-12 0-30zM44 36q12-2 14 6-4 14-14 16-6-10 0-22z" fill="#8fbf74"/>` + shine("M17 26q-6 12 1 25") + `<path d="M55 10a34 34 0 0 1-42 52" stroke="#b9904a" stroke-width="3.5" fill="none"/><path d="M31 71h6v18h-6z" fill="#8a6a35"/><ellipse cx="34" cy="94" rx="20" ry="6" fill="#b9904a"/>` },
  hourglass: { group: "Pottery & objects", name: "Hourglass", vw: 42, w: 42, h: 80, c: "#8a5a2d", draw: c =>
    `<path d="M10 10h22q0 26-9 40 9 14 9 40H10q0-26 9-40-9-14-9-40z" fill="#dff0f5" opacity=".75"/><path d="M14 26h14q-3 14-7 20-4-6-7-20zM12 89q2-17 9-22 7 5 9 22z" fill="#d9b25f"/><path d="M21 46v28" stroke="#d9b25f" stroke-width="1"/><g fill="${c}"><rect x="3" y="2" width="36" height="9" rx="2"/><rect x="3" y="90" width="36" height="10" rx="2"/><rect x="4" y="10" width="3" height="80"/><rect x="35" y="10" width="3" height="80"/></g>` },
  clock: { group: "Pottery & objects", name: "Mantel clock", vw: 70, w: 70, h: 80, c: "#6b3f22", draw: c =>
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
  ...MORE_DECOR,
  ...MORE_BOOKENDS,
  ...NEW_DECOR,
  "frame-wood": { group: "Photo frames", name: "Wood frame", frame: true, c: "#8a5a33" },
  "frame-gold": { group: "Photo frames", name: "Gold frame", frame: true, c: "#c9a14a" },
  "frame-oval": { group: "Photo frames", name: "Oval frame", frame: true, oval: true, c: "#b08a45" }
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
  span.innerHTML = `<svg viewBox="${x} 0 ${t.vw - x} 100" width="100%" height="100%" preserveAspectRatio="${align} meet" aria-hidden="true">${t.draw(decorColor(d), !d.off)}</svg>`;
  if (d.flip) span.style.transform = "scaleX(-1)";
  return span;
}
