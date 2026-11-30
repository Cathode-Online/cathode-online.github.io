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
const bookend = (name, short, vw, h, c, draw) => ({ name, short, bookend: true, vw, h, c, draw });

const MORE_DECOR = {
  dragon: decoration("Dragons", "Dragon statue", 84, 110, "#3f7a55", c =>
    path("M46 52C50 24 64 8 82 4C76 14 77 22 82 29C74 27 69 32 72 42C64 37 58 43 61 53C55 51 51 55 49 61Z", c) + shade("M46 52C50 24 64 8 82 4C76 14 77 22 82 29C74 27 69 32 72 42C64 37 58 43 61 53C55 51 51 55 49 61Z", 0.32) + line("M48 54L80 6M52 52L79 27M55 52L70 40", "#000", 1, 'opacity=".35"') +
    line("M52 93C72 99 84 90 76 80", c, 7) + path("M76 84l-8-14 14 4z", c) +
    path("M28 98C22 86 24 66 34 54C38 48 38 42 33 38L22 40C13 41 5 37 6 31C7 26 14 26 18 24C20 16 28 11 35 13L47 3L43 16L55 10L47 22C52 30 51 40 46 48C60 58 67 74 61 88L58 98Z", c) +
    path("M47 26l7 1-5 5zM49 36l8 3-7 4zM52 53l9 0-5 7zM60 64l9 3-7 5zM63 76l8 5-9 3z", BRASS) +
    line("M34 56C27 68 27 82 31 93", "#f0dfae", 7, 'opacity=".7"') + line("M28 66h9M27 73h9M27 80h9M29 87h9", "#000", 0.9, 'opacity=".3"') +
    eye(28, 23, 3.2) + oval(10, 30, 1.4, 1, "#000") + line("M8 35L24 35", "#000", 1, 'opacity=".5"') + path("M13 35l2 4 2-4z", "#fff") +
    shade("M50 70C60 74 62 86 56 98H46C54 88 55 80 50 70Z", 0.25) + box(22, 95, 18, 5, c, 2) + box(46, 95, 18, 5, c, 2) + line("M25 98v2M30 98v2M35 98v2M50 98v2M55 98v2M60 98v2", "#f0dfae", 1.4)),
  "dragon-sleeping": decoration("Dragons", "Sleeping dragon", 132, 74, "#8e3b46", c =>
    path("M24 97C16 62 46 40 76 44C110 48 128 70 120 97Z", c) + shade("M40 97C50 74 96 70 120 97Z") +
    path("M48 58C62 20 94 14 120 26C108 32 110 40 116 48C103 44 97 52 100 62C87 55 77 62 73 73Z", c) + shade("M48 58C62 20 94 14 120 26C108 32 110 40 116 48C103 44 97 52 100 62C87 55 77 62 73 73Z", 0.3) + line("M52 60L117 28M64 56L113 47M70 60L97 60", "#000", 1.1, 'opacity=".35"') +
    path("M38 55l3-11 6 8zM27 66l1-11 8 7zM112 63l10-7-2 12z", BRASS) +
    line("M118 88C128 104 78 101 54 94", c, 9) + path("M58 87l-18 5 16 8z", c) +
    path("M5 90C3 79 14 72 26 69L28 55L36 68L48 60L43 74C52 82 50 95 40 98H13C8 98 5 95 5 90Z", c) +
    line("M17 81q6 5 12 0", "#f2c14e", 1.8) + oval(10, 88, 1.5, 1.1, "#000") + line("M8 93q14 3 28-1", "#000", 1, 'opacity=".45"')),
  "dragon-egg": decoration("Dragons", "Dragon egg", 56, 70, "#2f6f78", c =>
    path("M28 5C44 7 52 37 52 57C52 77 41 88 28 88S4 77 4 57C4 37 12 7 28 5Z", c) +
    line([18, 28, 38, 48, 58, 68].map((y, i) => { const n = i < 1 ? 1 : i < 2 ? 2 : 3, x = 28 - n * 7; return `M${x} ${y}` + "q7 9 14 0".repeat(n); }).join(""), "#000", 1.6, 'opacity=".38"') +
    shine("M15 28Q7 46 10 62") + shade("M40 18C56 46 52 80 28 88C50 78 50 48 40 18Z", 0.28) +
    path("M6 100L10 80L18 92L22 78L28 90L34 78L38 92L46 80L50 100Z", BRASS) + box(5, 95, 46, 5, BRASS_DARK, 2)),
  "lamp-salt": decoration("Lamps & light", "Salt lamp", 60, 76, "#ee8250", c =>
    glow(30, 52, 30, 48) + path("M13 85L7 61L13 41L21 29L29 14L39 21L45 35L53 49L50 70L45 85Z", c) +
    path("M29 14L25 40L13 41L21 29ZM45 35L36 52L53 49ZM7 61L22 66L13 85Z", "#fff", 'opacity=".2"') + shade("M39 21L45 35L36 52L43 70L45 85L50 70L53 49L45 35Z", 0.18) +
    oval(28, 60, 14, 21, "#ffd08a", 'opacity=".5"') + oval(28, 64, 7, 12, "#fff0c4", 'opacity=".7"') + line("M25 40L31 52L22 66M36 52L31 52", "#fff", 0.8, 'opacity=".45"') +
    box(9, 84, 42, 8, "#7a4a28", 2) + box(13, 92, 34, 8, "#5e3820", 2)),
  "lamp-table": decoration("Lamps & light", "Table lamp", 64, 122, "#b3262e", c =>
    glow(32, 38, 32, 38) + box(29, 42, 6, 14, BRASS) + path("M17 8H47L61 45H3Z", "#f4e8ce") + shade("M38 8H47L61 45H46Z", 0.1) + line("M17 8H47M3 45H61", BRASS_DARK, 2) +
    path("M32 54C47 56 52 70 47 82C44 90 39 93 39 93H25C25 93 20 90 17 82C12 70 17 56 32 54Z", c) + shine("M23 63q-6 9-2 19") + box(21, 92, 22, 8, "#3a261a", 2)),
  "lamp-pleated": decoration("Lamps & light", "Pleated lamp", 58, 108, "#8c9f7a", c =>
    glow(29, 40, 29, 36) + line("M29 36V90", BRASS, 4) + oval(29, 62, 6, 5, BRASS) + oval(29, 76, 4, 6, BRASS) +
    path("M18 11Q29 6 40 11Q51 23 55 40Q49 46 42.5 41Q36 47 29 41Q22 47 15.5 41Q9 46 3 40Q7 23 18 11Z", c) + line("M21 11L9 41M25 10L19 43M29 9V42M33 10L39 43M37 11L49 41", "#fff", 1.1, 'opacity=".4"') + box(24, 6, 10, 5, BRASS, 2) +
    path("M15 100Q15 90 29 89Q43 90 43 100Z", BRASS) + box(13, 96, 32, 4, BRASS_DARK, 1)),
  "lamp-banker": decoration("Lamps & light", "Banker's lamp", 80, 70, "#1f6b48", c =>
    glow(40, 54, 38, 34) + line("M40 36V90", BRASS, 5) + line("M54 36V58", BRASS_DARK, 1) + oval(54, 60, 2, 2.5, BRASS) +
    path("M6 40C8 18 22 12 40 12S72 18 74 40Z", c) + line("M14 30C20 20 30 17 40 17", "#fff", 3, 'opacity=".4"') + box(4, 38, 72, 5, BRASS, 2) + box(34, 7, 12, 7, BRASS, 2) +
    path("M16 100Q18 86 40 86T64 100Z", BRASS) + box(14, 96, 52, 4, BRASS_DARK, 1)),
  "lamp-tiffany": decoration("Lamps & light", "Stained glass lamp", 78, 102, "#d08a2e", c =>
    glow(39, 40, 38, 40) + line("M39 44C33 62 45 74 39 90", "#4c3a24", 6) + path("M18 100Q22 87 39 86Q56 87 60 100Z", "#4c3a24") +
    path("M4 46C6 20 22 8 39 8S72 20 74 46Q65.500 53 56.500 46Q48 54 39 46Q30 54 21.500 46Q12.500 53 4 46Z", c) +
    path("M9 36Q18 28 24 36T39 36T54 36T69 36L72 45Q64 49 56 44Q47 50 39 44Q31 50 22 44Q14 49 6 45Z", "#2f7d74") +
    [[17, 29], [39, 25], [61, 29]].map(([x, y]) => flower(x, y, 4.2).replace(/<circle/g, '<circle fill="#b5313b"')).join("") + dot(17, 29, 1.6).replace("<circle", '<circle fill="#f6d36a"') + dot(39, 25, 1.6).replace("<circle", '<circle fill="#f6d36a"') + dot(61, 29, 1.6).replace("<circle", '<circle fill="#f6d36a"') +
    line("M39 9C28 18 24 28 24 36M39 9C50 18 54 28 54 36M39 9V20M9 36Q18 28 24 36T39 36T54 36T69 36M22 44L24 36M39 44V36M56 44L54 36M4 46C6 20 22 8 39 8S72 20 74 46", "#2a1d12", 1.2) + oval(39, 7, 4, 3, "#4c3a24")),
  "lamp-mushroom": decoration("Lamps & light", "Mushroom lamp (modern)", 68, 78, "#e8643c", c =>
    glow(34, 60, 33, 38) + path("M28 48C28 68 21 86 16 96Q16 100 21 100H47Q52 100 52 96C47 86 40 68 40 48Z", c) + shade("M28 48C28 68 21 86 16 96Q16 100 21 100H47Q52 100 52 96C47 86 40 68 40 48Z", 0.18) +
    oval(34, 49, 27, 5, "#fff1c9") + path("M3 45C3 18 18 6 34 6S65 18 65 45Q65 51 56 50Q34 43 12 50Q3 51 3 45Z", c) + shine("M13 33Q17 17 31 13")),
  "lamp-orb": decoration("Lamps & light", "Orb lamp (modern)", 56, 74, "#2e2b2f", c =>
    glow(28, 38, 28, 38) + oval(28, 40, 25, 25, "#fff0cf") + oval(28, 40, 17, 17, "#fff8e6") + shine("M12 32Q16 21 27 19") + box(16, 63, 24, 7, BRASS, 2) + path("M19 70H37L41 100H15Z", c) + shade("M30 70H37L41 100H31Z", 0.25)),
  "lamp-arc": decoration("Lamps & light", "Arc lamp (modern)", 72, 124, "#26252a", c =>
    path("M8 30L1 62H37L30 30Z", "#ffd98a", 'opacity=".2"') + line("M56 94C58 36 46 6 19 15", c, 3.4) + path("M5 31C5 19 11 13 19 13S33 19 33 31Z", c) + shine("M10 26q2-7 8-9") + oval(19, 31, 11, 2.4, "#ffe9ad") + box(40, 92, 28, 8, c, 3)),
  "lamp-desk": decoration("Lamps & light", "Swing-arm lamp", 70, 94, "#2b2a2e", c =>
    path("M18 32L1 78H46L32 25Z", "#ffd98a", 'opacity=".2"') + line("M50 92L60 58L34 22", c, 4) + line("M54 90L63 61L40 26", c, 1.4) + oval(60, 58, 4, 4, BRASS) + oval(34, 22, 4, 4, BRASS) +
    path("M33 14L38 26L24 38Q12 38 8 30Z", c) + oval(16, 34, 10, 4, "#ffe9ad", 'transform="rotate(28 16 34)"') + box(34, 91, 32, 9, c, 4)),
  "lamp-lava": decoration("Lamps & light", "Lava lamp", 38, 104, "#d6417a", c =>
    glow(19, 50, 19, 42) + path("M13 14H25L31 72H7Z", c, 'opacity=".32"') + oval(19, 66, 9, 7, c) + oval(15, 47, 5, 7, c) + oval(22, 32, 4.500, 5, c) + oval(19, 20, 3, 2.500, c) + shine("M14 20L10 66") +
    path("M15 5H23L26 15H12Z", "#b9bcc4") + path("M7 71H31L25 84L33 100H5L13 84Z", "#b9bcc4") + shade("M19 71H31L25 84L33 100H19Z", 0.2)),
  lantern: decoration("Lamps & light", "Candle lantern", 46, 92, "#2f2c2c", c =>
    glow(23, 56, 23, 34) + line("M17 16Q23 -2 29 16", c, 2.6) + path("M6 32L15 15H31L40 32Z", c) + box(8, 32, 30, 57, "#ffdf9a", 0).replace("/>", ' opacity=".35"/>') +
    box(19, 62, 8, 27, "#f2e6ca") + path("M23 46Q29 55 23 62Q17 55 23 46Z", "#ffb02e") + path("M23 52q3 5 0 8-3-3 0-8z", "#fff0b0") + line("M9 32V89M23 32V40M37 32V89", c, 2.6) + box(5, 30, 36, 5, c) + box(5, 88, 36, 6, c) + box(9, 94, 6, 6, c) + box(31, 94, 6, 6, c)),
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
  "bookend-dragon": bookend("Dragon bookend", "Dragon", 68, 98, "#35694b", c =>
    box(2, 4, 9, 96, "#4a4440", 1) + box(2, 93, 64, 7, "#4a4440", 1) +
    path("M10 56C8 28 20 12 40 4C35 12 37 19 44 23C35 24 32 31 36 39C28 37 24 43 26 53Z", c) + shade("M10 56C8 28 20 12 40 4C35 12 37 19 44 23C35 24 32 31 36 39C28 37 24 43 26 53Z", 0.32) + line("M11 54L38 7M13 52L42 22M16 52L34 37", "#000", 1, 'opacity=".35"') +
    line("M42 89C62 94 70 80 59 73", c, 5.500) + path("M59 78l-7-14 14 5z", c) +
    path("M10 94V57C16 50 25 51 29 44C29 34 33 27 40 25L39 11L47 23L55 15L52 27C60 28 66 32 66 38C64 43 55 43 49 41C46 47 45 52 47 57C56 66 57 82 50 94Z", c) +
    path("M28 44l-8-3 4 9zM20 51l-8-2 3 8zM45 24l1-7 4 8z", BRASS) + line("M43 56C48 66 49 80 45 90", "#f0dfae", 5.500, 'opacity=".7"') + line("M43 64h7M44 71h7M44 78h6M43 85h6", "#000", 0.900, 'opacity=".3"') +
    eye(49, 32, 2.800) + oval(62, 36, 1.200, 1, "#000") + line("M53 40L65 39", "#000", 1, 'opacity=".5"') + box(22, 90, 20, 5, c, 2) + line("M27 94v1M33 94v1M39 94v1", "#f0dfae", 1.400)),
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
  candle: { group: "Lamps & light", name: "Candle", vw: 32, w: 32, h: 70, c: "#efe3c8", draw: c =>
    `<path d="M16 5q10 14 0 23-10-9 0-23z" fill="#ffb93b"/><path d="M16 14q5 7 0 12-5-5 0-12z" fill="#fff1b0"/><path d="M16 27v8" stroke="#3a2a1a" stroke-width="1.5"/><rect x="5" y="33" width="22" height="61" rx="3" fill="${c}"/><ellipse cx="16" cy="34" rx="11" ry="3" fill="#fff" opacity=".4"/><rect x="2" y="92" width="28" height="8" rx="3" fill="#8a6a35"/>` },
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
  span.innerHTML = `<svg viewBox="${x} 0 ${t.vw - x} 100" width="100%" height="100%" preserveAspectRatio="${align} meet" aria-hidden="true">${t.draw(decorColor(d))}</svg>`;
  if (d.flip) span.style.transform = "scaleX(-1)";
  return span;
}
