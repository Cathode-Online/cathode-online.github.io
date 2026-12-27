"use strict";
/* Shelf display, shared by the public view-only page and the private editing app. */
const CFG = window.BOOKSHELF;
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
/* App.shelf: "" is the main bookshelf; otherwise the id of one of her decoration-only shelves (App.lib.shelves), which has its
   own look, decorations and book order. Only her own app remembers which was open. */
const App = { lib: { settings: {}, books: [] }, view: store.get("view"), editor: null, shelf: CFG.mode === "edit" ? store.get("shelf") || "" : "" };
const shelfNow = () => App.shelf ? (App.lib.shelves || []).find(s => s.id === App.shelf) || null : null;
/* The To Be Read shelf (App.shelf "tbr"): books not started yet. It has its own look and decorations (App.lib.tbr) and
   otherwise behaves like the main shelf. Friends see it only if she shares it. */
const tbrNow = () => App.shelf === "tbr" && (CFG.mode === "edit" || !!App.lib.tbr);
function tbrShelf() {
  const t = App.lib.tbr || (App.lib.tbr = {});
  const { title, view, sort, ...look } = App.lib.settings; // it starts with the main shelf's look
  return Object.assign(t, { id: "tbr", name: "To Be Read", settings: t.settings || structuredClone(look), decor: t.decor || [], look: t.look || {}, sizes: t.sizes || {}, heights: t.heights || {}, rows: t.rows || [] });
}
/* Her priority order on To Be Read is kept as rows, one list of books per shelf; an empty one is a gap.
   Books not placed yet go at the end of the last one. */
const tbrPlaces = () => {
  const at = new Map();
  tbrShelf().rows.forEach((row, shelf) => row.forEach(id => at.set(id, { shelf, n: at.size })));
  return at;
};
function tbrSort() {
  const at = tbrPlaces(), n = b => at.has(b.id) ? at.get(b.id).n : 1e9, added = b => b.added || "";
  return (a, b) => at.size ? n(a) - n(b) || added(a).localeCompare(added(b)) : added(b).localeCompare(added(a));
}
/* which shelf each book belongs on, or null to let the books flow */
function tbrGroups() {
  const at = tbrPlaces(), last = tbrShelf().rows.length - 1;
  return at.size ? b => at.has(b.id) ? at.get(b.id).shelf : last : null;
}
const ownShelf = () => shelfNow() || (tbrNow() ? tbrShelf() : null); // the open shelf, unless it is the main one
/* Imported (App.shelf "imported", her app only): books added in bulk, waiting for her to check each one. Saving a book
   there moves it to the bookshelf or to To Be Read. It is listed only while it has books. */
const importedNow = () => App.shelf === "imported" && CFG.mode === "edit";
const anyImported = () => (App.lib.books || []).some(b => b.imported);
const settingsNow = () => { const sh = ownShelf(); return sh ? { ...sh.settings, title: sh.name } : App.lib.settings; };

/* ---------- appearance ---------- */
const THEMES = {
  oak: { name: "Classic oak", page: "#2b1a14", wall: "#2a1a12", wood: "#93603a", title: "#d9ad5f" },
  walnut: { name: "Dark walnut", page: "#17100d", wall: "#140d0a", wood: "#4a2d1f", title: "#c89b6a" },
  white: { name: "White", page: "#efece6", wall: "#fbfaf7", wood: "#e2dacb", title: "#5a4632" },
  pastel: { name: "Pastel", page: "#f7e3e8", wall: "#fdf4f6", wood: "#d6b3c4", title: "#7a3f5c" },
  midnight: { name: "Midnight", page: "#0d1220", wall: "#131a2c", wood: "#34466e", title: "#a8c6ff" }
};
const TITLE_FONTS = { classic: "'Cormorant Garamond',Georgia,serif", modern: "Oswald,Impact,sans-serif", bookish: "Lora,Georgia,serif", handwritten: "Caveat,cursive" };
const SIZES = { s: 0.85, m: 1, l: 1.18 };
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const textOn = hex => contrast(hex, "#2d1d14") > contrast(hex, "#fbf3e2") ? "#2d1d14" : "#fbf3e2";
const colorsFor = s => ({ ...(THEMES[s.theme] || THEMES.oak), ...(s.colors || {}) });
const scale = () => SIZES[settingsNow().bookSize] || 1;
function applyLook(s) {
  const c = colorsFor(s), root = document.documentElement.style;
  const vars = { "--bg": c.page, "--wall": c.wall, "--wood": c.wood, "--gold": c.title, "--on-gold": textOn(c.title),
    "--text": textOn(c.page), "--wall-text": textOn(c.wall), "--title-font": TITLE_FONTS[s.titleFont] || TITLE_FONTS.classic };
  for (const [k, v] of Object.entries(vars)) root.setProperty(k, v);
  document.body.dataset.wood = s.woodTexture || "smooth";
  document.body.dataset.wall = s.wallTexture || "smooth";
  document.querySelector("meta[name=theme-color]").content = c.page;
}

/* el("div.cls", {attrs}, child, ...) — text is always inserted as text, never as HTML */
function el(spec, attrs, ...kids) {
  const [tag, ...cls] = spec.split(".");
  const n = document.createElement(tag || "div");
  if (cls.length) n.className = cls.join(" ");
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k === "style") n.style.cssText = v;
    else if (k in n && k !== "list") n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return n;
}
const imageUrl = name => CFG.images + name;
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const PALETTE = ["#7b2d26", "#1f4e5f", "#355e3b", "#5b3a70", "#8a5a1d", "#2f3e66", "#6d2f4b", "#3f4a3c", "#a0442c", "#1d5c57"];
const colorOf = b => b.color || PALETTE[hash(b.title) % PALETTE.length];
const inkOf = b => b.ink || "#f8efdc";
const lastRead = b => (b.reads || []).filter(Boolean).sort().pop() || "";
/* Where a book belongs in "Recently read": its latest date, started or finished, so one being read now is up
   front. A year on its own ("2026") compares as earlier than every full date in that year, 1 January included. */
const lastDated = b => [...(b.reads || []), ...(b.starts || [])].filter(Boolean).sort().pop() || "";
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
/* [start, finish] for each time through the book */
const readings = b => (b.reads || []).map((end, i) => [(b.starts || [])[i] || "", end]).filter(([s, e]) => s || e);
/* unfinished (bookmarked): started but not finished yet; no start date means she is not reading it */
const unfinished = b => readings(b).some(([s, e]) => s && !e);
const bookmark = b => unfinished(b) && !b.tbr && !b.imported ? el("span.bookmark", { "aria-hidden": "true" }, el("i")) : null;
function readingText([start, end]) {
  if (start && end) return prettyDate(start) + " – " + prettyDate(end);
  return end ? "Finished " + prettyDate(end) : "Started " + prettyDate(start) + ", not finished yet";
}
function prettyDate(d) {
  if (!d) return "date not recorded";
  if (d.length === 4) return d;
  return new Date(d + "T12:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const bare = t => t.toLowerCase().replace(/^(the|a|an) /, "");
const surname = b => (b.author || "~").split(",")[0].trim().split(" ").pop().toLowerCase();
/* "The Empyrean", "empyrean" and "Empyrean Series" are one series; "#2" and "Book 2" are number 2 */
const seriesKey = s => (s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^(the|a|an) /, "").replace(/ (series|saga)$/, "");
const seriesNumber = b => { const m = String(b.seriesNo || "").match(/\d+(\.\d+)?/); return m ? Number(m[0]) : 10000; };
/* every series on the shelf, once each, under its shortest spelling, in alphabetical order */
function seriesNames(books) {
  const names = new Map();
  for (const b of books) {
    const key = seriesKey(b.series);
    if (key && (!names.has(key) || b.series.length < names.get(key).length)) names.set(key, b.series);
  }
  return [...names.values()].sort((x, y) => bare(x).localeCompare(bare(y)));
}
const SORT = {
  recent: (a, b) => lastDated(b).localeCompare(lastDated(a)) || (b.added || "").localeCompare(a.added || ""),
  title: (a, b) => bare(a.title).localeCompare(bare(b.title)),
  author: (a, b) => surname(a).localeCompare(surname(b)) || seriesKey(a.series).localeCompare(seriesKey(b.series)) ||
    seriesNumber(a) - seriesNumber(b) || bare(a.title).localeCompare(bare(b.title)),
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || bare(a.title).localeCompare(bare(b.title))
};

/* A drawn spine is as wide as its page count makes it, whatever its title or picture. A photographed spine keeps its photo's shape. */
function spineSize(b) {
  const h = ({ pocket: 156, paperback: 178, hardcover: 196 }[b.format] || 178) + (hash(b.title) % 9) - 4;
  const w = b.spine && b.spineRatio ? Math.max(18, Math.min(90, h * b.spineRatio)) : Math.max(27, Math.min(64, (b.pages || 320) * 0.09));
  const k = scale() * ownSize(b);
  return [Math.round(w * k), Math.round(h * k * ownHeight(b))];
}
/* how books are shown (look, sizes) belongs to the open shelf: a decoration-only one, or the main shelf (App.lib) */
const arrangement = () => ownShelf() || App.lib;
/* a book made bigger or smaller (sizes[id]) */
const ownSize = b => (arrangement().sizes || {})[b.id] || 1;
/* a book made taller or shorter only (heights[id]) */
const ownHeight = b => (arrangement().heights || {})[b.id] || 1;

const ART = 0.2, ART_MAX = 0.45; // share of a drawn spine's height the cover picture takes: usually, and at most
const artShare = b => Math.max(ART, Math.min(ART_MAX, Number(b.artCrop && b.artCrop.h) || ART));
/* the chosen window onto the cover; without one the stylesheet's usual view applies */
function artView(a, height) {
  if (!a) return "";
  let size = 100 / Number(a.z) + "%";
  // r is the cover's width / height: never draw it too small to fill the picture, even if the spine's width changes later
  if (a.r) size = `max(${size},${Math.floor(height * Number(a.r))}px)`;
  return `;background-size:${size} auto;background-position:${Number(a.x)}% ${Number(a.y)}%`;
}

/* [colour, opacity] of a spine's background design. The colour slider runs from -70 to 359: its left end is white on a
   dark spine (the lettering's dark colour on a light one), it blends into red by 0, then goes round the hues, kept
   light on a dark spine and dark on a light one. Intensity 50 (the usual) keeps the design faint behind the title. */
const NO_HUE = -70, USUAL_STRENGTH = 50;
function designPaint(b) {
  const ink = inkOf(b), hue = Number.isInteger(b.patternHue) ? b.patternHue : NO_HUE;
  const strength = (Number.isInteger(b.patternStrength) ? b.patternStrength : USUAL_STRENGTH) / USUAL_STRENGTH;
  const [r, g, bl] = [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16));
  const darkSpine = 0.3 * r + 0.59 * g + 0.11 * bl > 128; // its lettering is light
  const t = Math.max(0, Math.min(1, (hue - NO_HUE) / -NO_HUE)), h = Math.max(0, hue);
  const color = !t ? (darkSpine ? "#ffffff" : ink) : darkSpine ? `hsl(${h},90%,${100 - 32 * t}%)` : `hsl(${h},${75 * t}%,${10 + 22 * t}%)`;
  return [color, Math.min(1, (0.2 + (darkSpine ? 0.14 : 0.1) * t) * strength)];
}

/* a drawn spine's typeface: chosen per book, otherwise one of AUTO_FONTS picked by the title and author */
const SPINE_FONTS = { classic: "Classic", modern: "Modern", bookish: "Bookish", handwritten: "Handwritten" };
const AUTO_FONTS = ["classic", "modern", "bookish", "classic"]; // matches .s0 to .s3 in the stylesheet
const autoStyle = b => hash(b.title + b.author) % 4;

function spineNode(b) {
  const [w, h] = spineSize(b);
  const attrs = { type: "button", title: b.title, "aria-label": b.title + (b.author ? " by " + b.author : "") + (unfinished(b) && !b.tbr ? ", bookmarked" : ""), onclick: () => { if (!App.arranging) openBook(b); }, "data-book": b.id };
  if (b.spine) return el("button.book.photo", { ...attrs, style: `width:${w}px;height:${h}px` }, el("img", { src: imageUrl(b.spine), alt: "", loading: "lazy" }), bookmark(b));
  const style = autoStyle(b), font = Object.hasOwn(SPINE_FONTS, b.font) ? ".f-" + b.font : "";
  const by = (b.author || "").split(",")[0].trim().split(" ").pop();
  const artH = b.cover ? Math.round(h * artShare(b)) : 0;
  // a browser may hold an older decor.js for a few minutes after an update: draw the spine plain until then
  const design = typeof spineDesign === "function" ? spineDesign(b.pattern, ...designPaint(b), scale()) : "";
  return el("button.book.drawn.s" + style + font,{ ...attrs, style: `width:${w}px;height:${h}px;--c:${colorOf(b)};--ink:${inkOf(b)}` },
    artH ? el("span.art", { style: `height:${artH}px;background-image:url("${imageUrl(b.cover)}")${artView(b.artCrop, artH)}`, "data-full": artH, "data-usual": Math.round(h * ART) }) : el("span.band"),
    el("span.low" + (design ? ".patterned" : ""), design ? { style: design } : null,
      el("span.name", null, b.title),
      el("span.by", null, by),
      b.seriesNo ? el("span.num", null, b.seriesNo) : null), bookmark(b));
}

/* On a decoration-only shelf a book can stand as usual, face out (shelf.look[id] = "face") or lie flat ("flat");
   flat books next to each other pile into a stack. */
const FACE = 0.65, STACK = 178; // a facing cover's width / height; the tallest pile on a medium shelf
/* "pile" is a flat book that starts a stack of its own, even beside another stack */
const lookOf = b => (arrangement().look || {})[b.id] || "";
const displayOf = b => lookOf(b) === "pile" ? "flat" : lookOf(b);
const faceDepth = b => Math.round(Math.max(5, Math.min(11, (b.pages || 320) / 55)) * scale() * ownSize(b));
/* the room a book takes up */
function bookBox(b) {
  const [w, h] = spineSize(b), as = displayOf(b);
  if (as === "flat") return { as, w: h, h: w };
  if (as === "face") return { as, w: Math.round(h * FACE) + faceDepth(b), h };
  return { as, w, h };
}
function shelfBook(b) {
  const as = displayOf(b), [w, h] = spineSize(b);
  if (as === "face") return el("button.book.cover.faceout", { type: "button", title: b.title, "aria-label": b.title + (b.author ? " by " + b.author : ""), "data-book": b.id,
    onclick: () => { if (!App.arranging) openBook(b); }, style: `width:${Math.round(h * FACE)}px;height:${h}px;--c:${colorOf(b)};--d:${faceDepth(b)}px` }, coverFace(b), el("span.hinge"), bookmark(b));
  const node = spineNode(b);
  if (as !== "flat") return node;
  Object.assign(node.style, { position: "absolute", left: "0", top: "0", transformOrigin: "0 0", transform: `translateY(${w}px) rotate(-90deg)` });
  return el("span.lie", { style: `width:${h}px;height:${w}px` }, node);
}

/* Spine lettering is sized by measuring it on screen, so whole titles show in every font and shelf size. */
const fitted = new Map();
function fitSpines(root = document) {
  for (const spine of root.querySelectorAll(".book.drawn")) {
    const name = spine.querySelector(".name"), by = spine.querySelector(".by");
    const w = parseFloat(spine.style.width), h = parseFloat(spine.style.height);
    if (!name || !spine.clientHeight) continue; // not on screen
    const art = spine.querySelector(".art"), full = art ? Number(art.dataset.full) : 0;
    const key = [name.textContent, by.textContent, w, h, spine.className, full,!!spine.querySelector(".num")].join("|");
    let fit = fitted.get(key);
    if (!fit) {
      const range = document.createRange();
      range.selectNodeContents(name);
      const fits = (size, wrap) => {
        name.style.fontSize = size + "px";
        name.style.whiteSpace = wrap ? "normal" : "nowrap";
        const text = range.getBoundingClientRect(), lying = !!spine.closest(".lie"); // lying flat, measurements are turned
        // the bookcase may be zoomed: bring the measurement back to layout pixels
        const box = spine.getBoundingClientRect(), z = (lying ? box.width : box.height) / spine.offsetHeight || 1;
        return (lying ? text.width : text.height) / z <= name.clientHeight - 8 && (lying ? text.height : text.width) / z <= w - 3;
      };
      /* the largest size from 6px up that fits, or 0 */
      const largest = wrap => {
        let low = 12, high = Math.floor(Math.max(6, Math.min(18, w * 0.48)) * 2), best = 0; // in half pixels
        while (low <= high) { const mid = (low + high) >> 1; if (fits(mid / 2, wrap)) { best = mid / 2; low = mid + 1; } else high = mid - 1; }
        return best;
      };
      const choose = () => { const one = largest(false); if (one >= 10) return { size: one, wrap: false }; const two = largest(true); return two > one ? { size: two, wrap: true } : { size: one, wrap: false }; };
      spine.classList.remove("noart", "tight");
      let tall = full;
      if (art) art.style.height = tall + "px";
      fit = choose();
      while (fit.size < 8 && art && tall > Number(art.dataset.usual)) { // first take back any extra picture height
        art.style.height = (tall = Math.max(Number(art.dataset.usual), tall - 3)) + "px";
        fit = choose();
      }
      if (fit.size < 8) { spine.classList.add("noart"); fit = { ...choose(), noart: true }; } // give the title the picture's room
      if (!fit.size) fit = { size: 6, wrap: true, noart: true, tight: true };
      fit.art = tall;
      by.style.fontSize = "";
      let size = 8;
      while (by.scrollWidth > by.clientWidth && size > 4.5) by.style.fontSize = (size -= 0.5) + "px";
      fit.by = by.style.fontSize;
      if (document.fonts.status === "loaded") fitted.set(key, fit);
    }
    spine.classList.toggle("noart", !!fit.noart);
    spine.classList.toggle("tight", !!fit.tight);
    if (art) art.style.height = fit.art + "px";
    name.style.fontSize = fit.size + "px";
    name.style.whiteSpace = fit.wrap ? "normal" : "nowrap";
    by.style.fontSize = fit.by;
  }
}
document.fonts.addEventListener("loadingdone", () => { fitted.clear(); fitSpines(); });

function coverFace(b) {
  if (b.cover) return el("img", { src: imageUrl(b.cover), alt: b.title, loading: "lazy" });
  return el("span.nocover", { style: `--c:${colorOf(b)};--ink:${inkOf(b)}` }, el("b", null, b.title), el("i", null, b.author || ""));
}
/* in cover view a book's thickness comes from its page count, as a spine's width does */
const MAX_DEPTH = 11;
function coverNode(b) {
  const depth = Math.round(Math.max(5, Math.min(MAX_DEPTH, (b.pages || 320) / 55))), face = coverFace(b);
  // the picture takes its own shape exactly, so that the pages meet its edges: as tall as usual unless too wide
  if (face.tagName === "IMG") face.addEventListener("load", () => {
    const shelves = $("shelves").style, shape = face.naturalWidth / face.naturalHeight;
    const width = Math.min(parseFloat(shelves.getPropertyValue("--cw")), parseFloat(shelves.getPropertyValue("--ch")) * shape);
    face.style.width = width + "px";
    face.style.height = width / shape + "px";
  });
  return el("button.book.cover", { type: "button", "aria-label": b.title + (unfinished(b) && !b.tbr ? ", bookmarked" : ""), onclick: () => openBook(b),
    style: `--c:${colorOf(b)};--d:calc(${depth}px * var(--k,1))` }, face, el("span.hinge"), bookmark(b));
}

const SHELF = 340, MAX_ZOOM = 1.5; // width of one shelf in layout pixels; largest enlargement on big screens
/* What the shelf shows. With "hide private" ticked in the app's menu (App.guest, never saved), books and photo frames
   that the public page leaves out are left out here too. Arranging always shows everything, so places stay right. */
const keepFrame = d => !d.kind.startsWith("frame-") || (d.public === true && d.image);
/* A decoration-only shelf holds every book that is public and not hidden from that shelf, in the shelf's own order;
   books added since go at the end. Books hidden from the public are never on it, not even for her. */
function shelfBooks(sh, books) {
  const rank = new Map((sh.order || []).map((id, i) => [id, i])), off = new Set(sh.off || []);
  const at = b => rank.has(b.id) ? rank.get(b.id) : 1e9;
  return books.filter(b => !b.hidden && !b.tbr && !b.imported && !off.has(b.id)).sort((a, b) => at(a) - at(b) || (a.added || "").localeCompare(b.added || ""));
}
/* main = true: the main shelf's books whichever shelf is open (for the stats) */
function shown(lib, main = false) {
  const sh = main ? null : shelfNow(), hide = App.guest && !App.arranging;
  if (sh) return { ...lib, settings: settingsNow(), books: shelfBooks(sh, lib.books), decor: (sh.decor || []).filter(d => !hide || keepFrame(d)) };
  if (!main && importedNow()) return { ...lib, settings: { ...lib.settings, title: "Imported" }, books: lib.books.filter(b => b.imported && !(hide && b.hidden)), decor: [] };
  if (!main && tbrNow()) return { ...lib, settings: settingsNow(), books: lib.books.filter(b => b.tbr && !b.imported && !(hide && b.hidden)),
    decor: tbrShelf().decor.filter(d => !hide || keepFrame(d)) };
  const books = lib.books.filter(b => !b.tbr && !b.imported && !(hide && b.hidden)); // those are only on their own shelves
  return hide ? { ...lib, books, decor: (lib.decor || []).filter(keepFrame) } : { ...lib, books };
}

/* the shelves she can switch to are listed in the sort drop-down, after the sorts */
function syncShelfChoices(sh) {
  const sort = $("sort");
  for (const o of [...sort.options]) if (o.dataset.shelf) o.remove();
  if (CFG.mode === "edit" || App.lib.tbr) sort.append(el("option", { value: "shelf:tbr", "data-shelf": "1" }, "To Be Read"));
  if (CFG.mode === "edit" && anyImported()) sort.append(el("option", { value: "shelf:imported", "data-shelf": "1" }, "Imported"));
  for (const s of App.lib.shelves || []) sort.append(el("option", { value: "shelf:" + s.id, "data-shelf": "1" }, s.name));
  if (sh || tbrNow() || importedNow()) sort.value = "shelf:" + App.shelf;
  else if (!SORT[sort.value] || !store.get("sort")) sort.value = SORT[store.get("sort")] ? store.get("sort") : App.lib.settings.sort || "recent";
}

function render() {
  if (App.shelf && !shelfNow() && !tbrNow() && !(importedNow() && anyImported())) { App.shelf = ""; store.set("shelf", ""); } // that shelf is gone
  const sh = shelfNow();
  if (sh) { // a decoration-only shelf cannot be searched or filtered: it always shows as arranged
    for (const id of ["find", "f-year", "f-rating", "f-series", "f-copy"]) $(id).value = "";
    $("filters").hidden = true;
  }
  $("find").hidden = $("filter").hidden = !!sh;
  const lib = shown(App.lib), q = $("find").value.trim().toLowerCase();
  const title = lib.settings.title || "My Bookshelf";
  $("title").textContent = title;
  document.title = title;
  const s = lib.settings, view = sh ? "spines" : App.view || s.view || "spines";
  syncShelfChoices(sh);
  document.querySelector("#tools .toggle").hidden = !!sh; // a decoration-only shelf shows spines only
  applyLook(s);
  $("v-spines").setAttribute("aria-pressed", view === "spines");
  $("v-covers").setAttribute("aria-pressed", view === "covers");
  fillFilter($("f-year"), "Any year", [...new Set(lib.books.flatMap(b => (b.reads || []).filter(Boolean).map(r => r.slice(0, 4))))].sort().reverse());
  fillFilter($("f-series"), "Any series", seriesNames(lib.books));
  const year = $("f-year").value, stars_ = $("f-rating").value, series = $("f-series").value, copy = $("f-copy").value;
  const filtered = !!(year || stars_ || series || copy);
  $("filter").textContent = filtered ? "Filter •" : "Filter";
  App.narrowed = filtered || !!q;
  const books = lib.books.filter(b =>
    (!q || [b.title, b.author, b.series].join(" ").toLowerCase().includes(q)) &&
    (!year || (b.reads || []).some(r => r.startsWith(year))) &&
    (!stars_ || (stars_ === "0" ? !b.rating : (b.rating || 0) >= Number(stars_))) &&
    (!copy || (copy === "digital") === (b.physical === false)) &&
    (!series || seriesKey(b.series) === seriesKey(series))).sort(sh ? () => 0 : importedNow() ? SORT.title : tbrNow() ? tbrSort() : SORT[$("sort").value] || SORT.recent);
  const total = lib.books.length === 1 ? "1 book" : lib.books.length + " books";
  $("count").textContent = App.narrowed ? books.length + " of " + total : total;
  $("tools").hidden = false;
  const main = $("shelves");
  main.className = view;
  main.style.setProperty("--k", scale());
  /* Every screen arranges the same bookcase, then enlarges or shrinks it as a whole, so each book and
     decoration stands in the same place on every phone and computer. */
  const width = CFG.shelf || SHELF; // the link-preview picture uses one wider shelf
  App.zoom = Math.min(MAX_ZOOM, (document.documentElement.clientWidth - 8) / (width + 38));
  main.style.zoom = App.zoom;
  main.style.width = width + 38 + "px";
  main.replaceChildren();
  const spines = view === "spines";
  const per = scale() > 1 ? 2 : 3;
  const cell = (width - (per - 1) * 12) / per;
  main.style.setProperty("--ch", Math.floor(cell * 1.5) + "px"); // a cover's usual height
  main.style.setProperty("--cw", Math.floor(cell - MAX_DEPTH * scale()) + "px"); // its greatest width, leaving room for the pages
  /* decorations appear among the spines only, and not while searching or filtering */
  const decor = spines && !App.narrowed ? (lib.decor || []).filter(d => DECOR[d.kind]) : [];
  if (decor.length && pinToShelves(App.lib.books.filter(b => !b.tbr && !b.imported), decor, s.sort)) App.needsSave = true;
  let rows;
  if (spines) rows = layoutShelves(books, decor, width, tbrNow() && !App.narrowed ? tbrGroups() : null);
  else {
    rows = [];
    for (let i = 0; i < books.length; i += per) rows.push(books.slice(i, i + per).map(b => ({ b })));
  }
  if (!books.length && !decor.length) main.append(el("p.empty", null, lib.books.length ? "No book matches that." : "No books on the shelf yet."));
  /* where private books are left out (the public page, or the app's hide-private mode), a shelf left with no books is
     not shown, whatever decorations stand on it */
  if (spines && (CFG.mode !== "edit" || ((App.guest || sh) && !App.arranging))) rows = rows.filter(row => row.some(item => item.b));
  // somewhere new to drag to; on To Be Read two, so that she can leave a gap
  if (App.arranging && tbrNow()) while (rows.length < 2 || rows[rows.length - 1].length || rows[rows.length - 2].length) rows.push([]);
  else if (App.arranging && rows.length && rows[rows.length - 1].length) rows.push([]);
  while (rows.length < 3) rows.push([]);
  for (const [index, row] of rows.entries()) {
    const things = [];
    let pile = null, stack = null;
    for (const item of row) {
      if (item.d) { things.push(decorNode(item.d, item.fit)); pile = null; continue; }
      const node = (spines ? shelfBook : coverNode)(item.b);
      if (App.arranging && App.selected === item.b.id) (node.dataset.book ? node : node.firstChild).classList.add("selected"); // a book picked in Edit mode
      if (item.pile === null || item.pile === undefined) { things.push(node); pile = null; continue; }
      if (item.pile !== pile) { pile = item.pile; stack = el("div.stack"); things.push(stack); }
      stack.append(node);
    }
    main.append(el("section.shelf", null, el("div.row", { style: spines ? "" : `grid-template-columns:repeat(${per},1fr)` }, things), el("div.plank")));
    if (App.arranging && tbrNow() && !row.length && rows.slice(index + 1).some(r => r.some(item => item.b)))
      main.lastChild.append(el("button.gap-remove", { type: "button", onclick: () => Arrange.closeGap(index) }, "Remove empty shelf"));
  }
  fitSpines(main);
}

/* A decoration belongs to a shelf (d.shelf, counted from 0) and stands after d.at of that shelf's books
   (999 = at the right-hand end). Books flow along the shelves around it. Decorations never change shelf by
   themselves: if space is short they shrink a little to keep books beside them, then books move on, and only
   decorations that cannot fit on one shelf together shrink further. */
const AT_END = 999, SQUEEZE = 0.75; // how far a decoration shrinks before a book is moved to the next shelf
function layoutShelves(books, decor, width, group = null) {
  const k = scale(), rows = [];
  const lastShelf = decor.reduce((n, d) => Math.max(n, d.shelf), -1);
  let next = 0, g = 0; // g: the group of books (her To Be Read shelves) now being placed
  for (let shelf = 0; next < books.length || shelf <= lastShelf; shelf++) {
    const here = decor.filter(d => d.shelf === shelf).sort((a, b) => a.at - b.at);
    const need = here.reduce((n, d) => n + decorSize(d, k)[0], 0), margins = 8 * here.length;
    const reserve = here.length ? Math.min(width, need * SQUEEZE + margins) : 0;
    const mine = [];
    let used = 0, pile = null; // the stack of flat books being built
    while (next < books.length) {
      if (group && group(books[next]) > g) break;
      const box = bookBox(books[next]);
      // a flat book goes on the pile beside it unless that is full or a decoration stands between them
      const join = box.as === "flat" && lookOf(books[next]) !== "pile" && pile && pile.h + box.h <= STACK * k && !here.some(d => d.at === mine.length);
      const add = join ? Math.max(0, box.w - pile.w) : box.w + 2;
      if (used + add > width - reserve && (mine.length || here.length)) break;
      pile = box.as !== "flat" ? null : join ? { n: pile.n, w: Math.max(pile.w, box.w), h: pile.h + box.h } : { n: next, w: box.w, h: box.h };
      mine.push({ b: books[next++], pile: pile ? pile.n : null });
      used += add;
    }
    if (group && !(next < books.length && group(books[next]) <= g)) g++; // a group too long for one shelf carries on below
    const fit = need ? Math.max(0.15, Math.min(1, (width - used - margins - here.length) / need)) : 1;
    const row = [];
    for (let i = 0; i <= mine.length; i++) {
      for (const d of here) if (Math.min(d.at, mine.length) === i) row.push({ d, fit });
      if (i < mine.length) row.push(mine[i]);
    }
    rows.push(row);
  }
  return rows;
}

/* Decorations saved before shelves existed stood after a particular book. Give each the shelf and place it had
   then (using the shelf's normal sort order). Returns true if anything changed. */
function pinToShelves(books, decor, sort) {
  const loose = new Set(decor.filter(d => !Number.isInteger(d.shelf)));
  if (!loose.size) return false;
  const ordered = books.slice().sort(SORT[sort] || SORT.recent), here = new Set(ordered.map(b => b.id)), after = new Map();
  for (const d of loose) {
    const anchor = [d.after, ...(d.fallback || [])].find(id => here.has(id)) || "";
    after.set(anchor, [...(after.get(anchor) || []), d]);
  }
  const items = [...(after.get("") || []), ...ordered.flatMap(b => [b, ...(after.get(b.id) || [])])];
  let shelf = 0, used = 0, count = 0, waiting = [];
  const close = () => { for (const [d, n] of waiting) d.at = n >= count ? AT_END : n; waiting = []; };
  for (const item of items) {
    const isDecor = loose.has(item);
    const w = isDecor ? decorSize(item, scale())[0] + 8 : spineSize(item, scale())[0] + 2;
    if (used && used + w > SHELF) { close(); shelf++; used = 0; count = 0; }
    used += w;
    if (isDecor) { item.shelf = shelf; waiting.push([item, count]); } else count++;
  }
  close();
  return true;
}

function decorNode(d, fit = 1) {
  const node = el("div.decor", { title: DECOR[d.kind].name }, decorArt(d, scale() * fit));
  node.dataset.decor = d.id;
  if (DECOR[d.kind].bookend) node.classList.add(d.flip ? "end-left" : "end-right"); // sits close against the books
  if (App.arranging && App.selected === d.id) node.classList.add("selected");
  return node;
}

function fillFilter(select, any, values) {
  const chosen = select.value;
  select.replaceChildren(el("option", { value: "" }, any), ...values.map(v => el("option", { value: v }, v)));
  select.value = values.includes(chosen) ? chosen : "";
}

function openStats() {
  const books = shown(App.lib, true).books, perYear = {};
  let undated = 0;
  for (const b of books) for (const r of (b.reads || []).filter(Boolean)) perYear[r.slice(0, 4)] = (perYear[r.slice(0, 4)] || 0) + 1;
  for (const b of books) if (!(b.reads || []).some(Boolean)) undated++;
  const pages = books.reduce((n, b) => n + (b.pages || 0), 0), noPages = books.filter(b => !b.pages).length;
  const rated = books.filter(b => b.rating);
  const row = (label, value) => el("tr", null, el("th", { scope: "row" }, label), el("td", null, String(value)));
  const d = $("sheet");
  d.oncancel = null;
  d.className = "";
  d.replaceChildren(
    el("button.close", { type: "button", "aria-label": "Close", onclick: () => d.close() }, "×"),
    el("h2", null, "Stats"),
    el("table.stats", null,
      row("Books", books.length),
      row("Pages in these books", pages.toLocaleString() + (noPages ? ` (${noPages} without a page count)` : "")),
      row("Average rating", rated.length ? (rated.reduce((n, b) => n + b.rating, 0) / rated.length).toFixed(1) + " ★" : "none yet")),
    el("h3", null, "Books read each year"),
    el("table.stats", null, Object.keys(perYear).sort().reverse().map(y => row(y, perYear[y])), undated ? row("No finish date", undated) : null));
  d.showModal();
}

function openBook(b) {
  const d = $("sheet");
  if (b.imported && App.editor) return App.editor(b); // imported: straight to checking its details
  if (b.tbr && App.started) { // to be read: one thing to do with it
    d.oncancel = null;
    d.className = "";
    d.replaceChildren(el("button.close", { type: "button", "aria-label": "Close", onclick: () => d.close() }, "×"), el("h2", null, b.title),
      el("div.actions", null, el("button.primary", { type: "button", onclick: () => { d.close(); App.started(b); } }, "Started reading"),
        el("button", { type: "button", onclick: () => App.editor(b) }, "Edit book")));
    d.showModal();
    return;
  }
  const reads = readings(b).sort((x, y) => (x[1] || x[0]).localeCompare(y[1] || y[0]));
  const parts = [
    el("button.close", { type: "button", "aria-label": "Close", onclick: () => d.close() }, "×"),
    el("div.detail", null,
      el("div.face", null, coverFace(b)),
      el("div", null,
        el("h2", null, b.title),
        b.author ? el("p.author", null, b.author) : null,
        b.series ? el("p", null, b.series + (b.seriesNo ? " · book " + b.seriesNo : "")) : null,
        b.rating ? el("p.stars", { "aria-label": b.rating + " of 5 stars" }, stars(b.rating)) : null,
        el("p.meta", null, [b.year && "Published " + b.year, b.pages && b.pages + " pages", b.physical === false ? "Digital copy" : "Physical copy · " + ({ hardcover: "hardcover", pocket: "small softcover" }[b.format] || "softcover")].filter(Boolean).join(" · ")))),
    reads.length ? el("div", null, el("h3", null, "Reading dates"), el("ul", null, reads.map(r => el("li", null, readingText(r))))) : null,
    b.notes ? el("div", null, el("h3", null, "Notes"), el("p.notes", null, b.notes)) : null,
    b.google ? el("p.meta", null, el("a", { href: "https://books.google.com/books?id=" + encodeURIComponent(b.google), target: "_blank", rel: "noopener" }, "View on Google Books")) : null,
    b.hidden ? el("p.badge", null, "Hidden from the public page") : null,
    App.editor ? el("button.primary", { type: "button", onclick: () => App.editor(b) }, "Edit") : null];
  d.oncancel = null;
  d.className = "";
  d.replaceChildren(...parts.filter(Boolean));
  d.showModal();
}

const PUBLIC_URL = "https://cathode-online.github.io/bookshelf/";
function toast(text) {
  document.querySelector(".toast")?.remove();
  const t = el("div.toast", { role: "status" }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), 2500);
}
$("share").onclick = async () => {
  try { await navigator.clipboard.writeText(PUBLIC_URL); toast("Link copied"); }
  catch { prompt("Copy this link:", PUBLIC_URL); }
};

const IMAGES = CFG.images;
/* Ask GitHub which data is newest and read exactly that. If it will not say (it limits how often one visitor may
   ask), use the ordinary address, which can be a few minutes behind. */
async function newest() {
  if (CFG.latest) {
    try {
      const ref = await fetch(CFG.latest, { cache: "no-cache" });
      if (ref.ok) {
        const base = CFG.raw + (await ref.json()).object.sha + "/";
        const r = await fetch(base + "library.json");
        if (r.ok) return [await r.json(), base + "images/"];
      }
    } catch {}
  }
  const r = await fetch(CFG.data, { cache: "no-cache" });
  if (!r.ok) throw new Error(r.status);
  return [await r.json(), IMAGES];
}

async function loadView() {
  try {
    const [lib, images] = await newest();
    App.lib = lib;
    CFG.images = images;
    render();
  } catch {
    $("shelves").replaceChildren(el("p.empty", null, "The shelf could not be loaded. Please try again in a few minutes."));
  }
}

for (const v of ["spines", "covers"]) $("v-" + v).onclick = () => { App.view = v; store.set("view", v); render(); };
$("sort").value = SORT[store.get("sort")] ? store.get("sort") : "recent";
$("sort").onchange = () => {
  const v = $("sort").value;
  if (v.startsWith("shelf:")) App.shelf = v.slice(6);
  else { App.shelf = ""; store.set("sort", v); }
  if (CFG.mode === "edit") store.set("shelf", App.shelf);
  render();
};
$("find").oninput = render;
$("stats").onclick = openStats;
$("filter").onclick = () => { $("filters").hidden = !$("filters").hidden; $("filter").setAttribute("aria-expanded", String(!$("filters").hidden)); };
for (const id of ["f-year", "f-rating", "f-series", "f-copy"]) $(id).onchange = render;
$("f-clear").onclick = () => { for (const id of ["f-year", "f-rating", "f-series", "f-copy"]) $(id).value = ""; render(); };
let lastWidth = innerWidth, timer;
addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; render(); } }, 150); });

if (CFG.mode === "edit") {
  const load = src => new Promise((ok, no) => document.head.append(el("script", { src, onload: ok, onerror: no })));
  load("crop.js").then(() => load("arrange.js")).then(() => load("offline.js")).then(() => load("edit.js"));
} else {
  loadView();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadView(); });
}
