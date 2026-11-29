"use strict";
/* Shelf display, shared by the public view-only page and the private editing app. */
const CFG = window.BOOKSHELF;
const $ = id => document.getElementById(id);
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const App = { lib: { settings: {}, books: [] }, view: store.get("view") || "spines", editor: null };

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
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
function prettyDate(d) {
  if (!d) return "date not recorded";
  if (d.length === 4) return d;
  return new Date(d + "T12:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

const bare = t => t.toLowerCase().replace(/^(the|a|an) /, "");
const surname = b => (b.author || "~").split(",")[0].trim().split(" ").pop().toLowerCase();
const SORT = {
  recent: (a, b) => lastRead(b).localeCompare(lastRead(a)) || (b.added || "").localeCompare(a.added || ""),
  title: (a, b) => bare(a.title).localeCompare(bare(b.title)),
  author: (a, b) => surname(a).localeCompare(surname(b)) || (a.series || "").localeCompare(b.series || "") ||
    (parseFloat(a.seriesNo) || 0) - (parseFloat(b.seriesNo) || 0) || bare(a.title).localeCompare(bare(b.title)),
  rating: (a, b) => (b.rating || 0) - (a.rating || 0) || bare(a.title).localeCompare(bare(b.title))
};

function spineSize(b) {
  const h = ({ pocket: 156, paperback: 178, hardcover: 196 }[b.format] || 178) + (hash(b.title) % 9) - 4;
  if (b.spine && b.spineRatio) return [Math.round(Math.max(18, Math.min(90, h * b.spineRatio))), h];
  return [Math.round(Math.max(27, Math.min(64, (b.pages || 320) * 0.09))), h];
}

function spineNode(b) {
  const [w, h] = spineSize(b);
  const attrs = { type: "button", title: b.title, "aria-label": b.title + (b.author ? " by " + b.author : ""), onclick: () => openBook(b) };
  if (b.spine) return el("button.book.photo", { ...attrs, style: `width:${w}px;height:${h}px` }, el("img", { src: imageUrl(b.spine), alt: "", loading: "lazy" }));
  const style = hash(b.title + b.author) % 4;
  const by = (b.author || "").split(",")[0].trim().split(" ").pop();
  const artH = b.cover ? Math.round(h * 0.2) : 0;
  const room = h - artH - 52;
  const lines = w >= 44 && b.title.length > 22 ? 2 : 1;
  const size = Math.max(9, Math.min(17, w / (lines + 1.1), room * lines / (b.title.length * 0.5)));
  return el("button.book.drawn.s" + style, { ...attrs, style: `width:${w}px;height:${h}px;--c:${colorOf(b)};--ink:${inkOf(b)}` },
    artH ? el("span.art", { style: `height:${artH}px;background-image:url("${imageUrl(b.cover)}")` }) : el("span.band"),
    el("span.name" + (lines === 2 ? ".two" : ""), { style: `font-size:${size.toFixed(1)}px` }, b.title),
    el("span.by", { style: by.length * 4.6 > w ? `font-size:${Math.max(6, w / by.length * 1.7).toFixed(1)}px` : "" }, by),
    b.seriesNo ? el("span.num", null, b.seriesNo) : null);
}

function coverFace(b) {
  if (b.cover) return el("img", { src: imageUrl(b.cover), alt: b.title, loading: "lazy" });
  return el("span.nocover", { style: `--c:${colorOf(b)};--ink:${inkOf(b)}` }, el("b", null, b.title), el("i", null, b.author || ""));
}
const coverNode = b => el("button.book.cover", { type: "button", "aria-label": b.title, onclick: () => openBook(b) }, coverFace(b));

function render() {
  const lib = App.lib, q = $("find").value.trim().toLowerCase();
  const title = lib.settings.title || "My Bookshelf";
  $("title").textContent = title;
  document.title = title;
  $("v-spines").setAttribute("aria-pressed", App.view === "spines");
  $("v-covers").setAttribute("aria-pressed", App.view === "covers");
  const books = lib.books.filter(b => !q || [b.title, b.author, b.series].join(" ").toLowerCase().includes(q)).sort(SORT[$("sort").value]);
  $("count").textContent = lib.books.length === 1 ? "1 book" : lib.books.length + " books";
  $("tools").hidden = false;
  const main = $("shelves");
  main.className = App.view;
  main.replaceChildren();
  const width = Math.max(260, main.clientWidth - 28);
  const spines = App.view === "spines";
  const rows = [[]];
  let used = 0;
  const per = Math.max(3, Math.floor((width + 12) / 112));
  for (const b of books) {
    const w = spines ? spineSize(b)[0] + 2 : 0;
    const row = rows[rows.length - 1];
    if (row.length && (spines ? used + w > width : row.length >= per)) { rows.push([]); used = 0; }
    rows[rows.length - 1].push(b);
    used += w;
  }
  if (!books.length) main.append(el("p.empty", null, lib.books.length ? "No book matches that." : "No books on the shelf yet."));
  while (rows.length < 3) rows.push([]);
  for (const row of rows)
    main.append(el("section.shelf", null, el("div.row", { style: spines ? "" : `grid-template-columns:repeat(${per},1fr)` }, row.map(spines ? spineNode : coverNode)), el("div.plank")));
}

function openBook(b) {
  const d = $("sheet");
  const reads = (b.reads || []).slice().sort();
  const parts = [
    el("button.close", { type: "button", "aria-label": "Close", onclick: () => d.close() }, "×"),
    el("div.detail", null,
      el("div.face", null, coverFace(b)),
      el("div", null,
        el("h2", null, b.title),
        b.author ? el("p.author", null, b.author) : null,
        b.series ? el("p", null, b.series + (b.seriesNo ? " · book " + b.seriesNo : "")) : null,
        b.rating ? el("p.stars", { "aria-label": b.rating + " of 5 stars" }, stars(b.rating)) : null,
        el("p.meta", null, [b.year && "Published " + b.year, b.pages && b.pages + " pages"].filter(Boolean).join(" · ")))),
    reads.length ? el("div", null, el("h3", null, reads.length > 1 ? `Read ${reads.length} times` : "Read"), el("ul", null, reads.map(r => el("li", null, prettyDate(r))))) : null,
    b.notes ? el("div", null, el("h3", null, "Notes"), el("p.notes", null, b.notes)) : null,
    b.google ? el("p.meta", null, el("a", { href: "https://books.google.com/books?id=" + encodeURIComponent(b.google), target: "_blank", rel: "noopener" }, "View on Google Books")) : null,
    b.hidden ? el("p.badge", null, "Hidden from the public page") : null,
    App.editor ? el("button.primary", { type: "button", onclick: () => App.editor(b) }, "Edit") : null];
  d.oncancel = null;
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

async function loadView() {
  try {
    const r = await fetch(CFG.data, { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    App.lib = await r.json();
    render();
  } catch {
    $("shelves").replaceChildren(el("p.empty", null, "The shelf could not be loaded. Please try again in a few minutes."));
  }
}

for (const v of ["spines", "covers"]) $("v-" + v).onclick = () => { App.view = v; store.set("view", v); render(); };
$("sort").value = SORT[store.get("sort")] ? store.get("sort") : "recent";
$("sort").onchange = () => { store.set("sort", $("sort").value); render(); };
$("find").oninput = render;
let lastWidth = innerWidth, timer;
addEventListener("resize", () => { clearTimeout(timer); timer = setTimeout(() => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; render(); } }, 150); });

if (CFG.mode === "edit") {
  const load = src => new Promise((ok, no) => document.head.append(el("script", { src, onload: ok, onerror: no })));
  load("crop.js").then(() => load("edit.js"));
} else loadView();
