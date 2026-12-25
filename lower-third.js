/* MyBoard lower third: the info bar as a stand-alone module.
 *
 * Data and design are separate. A design is a plain JSON template (see docs/TEMPLATES.md);
 * a bar renders whatever data it is given in whatever template it is given.
 *
 *   const bar = LowerThird.create({ template: LowerThird.get("editorial") });
 *   bar.mount(document.querySelector("#slot"), { place: "below" });
 *   bar.setData({ rank: 3, title: "晴天", artist: "周杰伦", move: "up", delta: 2, peak: 1 });
 *   bar.enter();   // later: bar.exit();
 *
 * Templates can come from strangers, so they are never trusted: readTemplate() copies only
 * known fields, each checked against SCHEMA. Nothing from a template reaches the page as
 * HTML, a URL or free-form CSS.
 */
(function(root, factory){
  const api = factory();
  if(typeof module === "object" && module.exports) module.exports = api;
  else root.LowerThird = api;
})(typeof self !== "undefined" ? self : this, function(){
"use strict";

const FORMAT = "myboard-lower-third", VERSION = 1, MAX_CHARS = 32768;
const FIELDS = ["move", "plays", "peak", "weeks"];

/* ---------- Template schema ---------- */
const color = d => ({ type: "color", d });
const num = (d, min, max) => ({ type: "number", d, min, max });
const one = (...values) => ({ type: "enum", d: values[0], values });
const bool = d => ({ type: "boolean", d });

const SCHEMA = {
  layout: one("bar", "rule", "block"),
  density: one("standard", "compact", "tall"),
  motion: one("rise", "wipe", "fade"),
  shadow: num(40, 0, 100),
  background: { color: color("#101012"), opacity: num(84, 0, 100), fade: num(0, 0, 100), blur: num(0, 0, 24) },
  border: { color: color("#ffffff"), opacity: num(14, 0, 100) },
  accent: { color: color("#d8291c"), width: num(0, 0, 12), side: one("left", "top") },
  rank: {
    background: color("#d8291c"), backgroundOpacity: num(100, 0, 100), color: color("#ffffff"),
    size: one("medium", "small", "large"), prefix: one("none", "hash"), prefixColor: color("#d8291c")
  },
  title: {
    color: color("#faf8f5"), background: color("#ffffff"), backgroundOpacity: num(0, 0, 100),
    font: one("serif", "sans", "condensed"), italic: bool(true), uppercase: bool(false), shadow: bool(false)
  },
  artist: { color: color("#b4b0a8") },
  stats: {
    fields: { type: "fields", d: FIELDS },
    color: color("#faf8f5"), labelColor: color("#9e9a92"),
    dividerColor: color("#ffffff"), dividerOpacity: num(14, 0, 100)
  },
  move: { up: color("#34d399"), down: color("#f87171"), new: color("#fb923c"), re: color("#fbbf24") }
};

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const cleanText = (v, max) => typeof v === "string"
  ? Array.from(v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim()).slice(0, max).join("") : "";

function readValue(rule, v){
  switch(rule.type){
    case "color": return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined;
    case "number": return typeof v === "number" && isFinite(v) ? Math.min(rule.max, Math.max(rule.min, v)) : undefined;
    case "enum": return rule.values.includes(v) ? v : undefined;
    case "boolean": return typeof v === "boolean" ? v : undefined;
    case "fields": return Array.isArray(v) ? FIELDS.filter(f => v.includes(f)) : undefined;
  }
}
function readGroup(schema, src, path, warnings){
  const out = {};
  for(const key of Object.keys(schema)){
    const rule = schema[key], where = path ? `${path}.${key}` : key;
    const given = isObj(src) && has(src, key);
    if(!rule.type){
      if(given && !isObj(src[key])) warnings.push(where);
      out[key] = readGroup(rule, given ? src[key] : null, where, warnings);
      continue;
    }
    const v = given ? readValue(rule, src[key]) : undefined;
    if(given && v === undefined) warnings.push(where);
    out[key] = v === undefined ? (Array.isArray(rule.d) ? [...rule.d] : rule.d) : v;
  }
  if(isObj(src)) for(const key of Object.keys(src)) if(!has(schema, key)) warnings.push(path ? `${path}.${key}` : key);
  return out;
}
function readName(v){
  if(typeof v === "string"){ const s = cleanText(v, 40); return { zh: s, en: s }; }
  if(!isObj(v)) return { zh: "", en: "" };
  const zh = has(v, "zh") ? cleanText(v.zh, 40) : "", en = has(v, "en") ? cleanText(v.en, 40) : "";
  return { zh: zh || en, en: en || zh };
}

/* Templates exported before the module existed were one flat object. */
function fromLegacy(o){
  const n = (k, d) => typeof o[k] === "number" ? o[k] : d;
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(o.bgColor || "");
  const light = m ? (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) > 165 : false;
  const line = light ? "#141311" : "#ffffff";
  return {
    format: FORMAT, version: 1, name: typeof o.name === "string" ? o.name : "",
    layout: "bar", density: o.density, shadow: 42,
    background: { color: o.bgColor, opacity: n("bgAlpha", 84), blur: n("blur", 0) },
    border: { color: line, opacity: n("borderAlpha", 14) },
    accent: { color: o.accentColor, width: n("accentW", 0) },
    rank: { background: o.rankBg, color: o.rankText, prefix: o.rankHash ? "hash" : "none", prefixColor: o.accentColor },
    title: { color: o.textColor, font: o.font === "cond" ? "condensed" : o.font },
    artist: { color: o.subColor },
    stats: {
      fields: [o.showMove !== false && "move", o.showPlays !== false && "plays", o.showPeak !== false && "peak", o.showOn !== false && "weeks"].filter(Boolean),
      color: o.textColor, labelColor: o.subColor, dividerColor: line, dividerOpacity: n("borderAlpha", 14)
    },
    move: light ? { up: "#157347", down: "#b42318", new: "#d8291c", re: "#d8291c" } : {}
  };
}

/** Read an untrusted template (JSON text or object).
 *  → { ok: true, template, warnings: ["path", …] }  warnings = fields that were unknown or invalid
 *  → { ok: false, error: "size" | "json" | "format" | "version" } */
function readTemplate(input){
  let o = input;
  if(typeof input === "string"){
    if(input.length > MAX_CHARS) return { ok: false, error: "size" };
    try{ o = JSON.parse(input.replace(/^\uFEFF/, "")); }catch(e){ return { ok: false, error: "json" }; }
  }
  if(!isObj(o)) return { ok: false, error: "format" };
  if(!has(o, "format") && has(o, "bgColor")) o = JSON.parse(JSON.stringify(fromLegacy(o)));
  if(!has(o, "format") || o.format !== FORMAT) return { ok: false, error: "format" };
  if(o.version !== VERSION) return { ok: false, error: "version" };
  const { format, version, id, name, author, ...design } = o;
  const warnings = [];
  const template = {
    format: FORMAT, version: VERSION, name: readName(name), author: cleanText(author, 60),
    ...readGroup(SCHEMA, design, "", warnings)
  };
  return { ok: true, template, warnings };
}

/* ---------- Built-in templates (templates.js calls add) ---------- */
const builtin = new Map();
function add(list){
  for(const entry of list){
    const id = entry && entry.id, r = readTemplate(entry);
    if(!/^[a-z0-9-]{1,40}$/.test(id || "") || builtin.has(id) || !r.ok || r.warnings.length){
      console.warn("Lower-third template skipped:", id, r.error || r.warnings);
      continue;
    }
    builtin.set(id, r.template);
  }
}
const get = id => builtin.get(id) || null;
const ids = () => [...builtin.keys()];

/* ---------- Rendering ---------- */
const UP = '<svg viewBox="0 0 12 9" aria-hidden="true"><path d="M6 0.8L11.6 7.4L9.9 8.8L6 4.2L2.1 8.8L0.4 7.4Z"/></svg>';
const DOWN = '<svg viewBox="0 0 12 9" aria-hidden="true"><path d="M6 8.2L0.4 1.6L2.1 0.2L6 4.8L9.9 0.2L11.6 1.6Z"/></svg>';
const MOVES = ["up", "down", "same", "new", "re"];
const isCJK = t => /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(t);
const int = v => v === null || v === undefined || v === "" || !isFinite(+v) ? null : Math.max(0, Math.trunc(+v));
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function rgb(hex){ return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
const rgba = (hex, pct) => `rgba(${rgb(hex).join(",")},${+(Math.min(100, Math.max(0, pct)) / 100).toFixed(3)})`;

function paint(el, t, place){
  const set = (k, v) => el.style.setProperty("--l3-" + k, v);
  let bg = t.background.color, op = t.background.opacity, fade = t.background.fade / 100;
  if(place === "below" && fade > 0){
    // Below the video there is no picture to fade into, so lift the colour and hold it longer.
    bg = "#" + rgb(bg).map(c => Math.round(c + (255 - c) * .06).toString(16).padStart(2, "0")).join("");
    op = Math.min(100, op * 1.1); fade *= .4;
  }
  set("bg", fade > 0
    ? `linear-gradient(90deg,${rgba(bg, op)} 0%,${rgba(bg, op * (1 - fade * .345))} 68%,${rgba(bg, op * (1 - fade))} 100%)`
    : rgba(bg, op));
  set("blur", t.background.blur > 0 ? `blur(${t.background.blur}px) saturate(1.25)` : "none");
  set("border", rgba(t.border.color, t.border.opacity));
  set("shadow", t.shadow > 0 ? `0 12px 34px rgba(0,0,0,${t.shadow / 100})` : "none");
  set("accent", t.accent.color);
  set("accent-w", `calc(${t.accent.width} * var(--u))`);
  set("rank-bg", rgba(t.rank.background, t.rank.backgroundOpacity));
  set("rank", t.rank.color);
  set("prefix", t.rank.prefixColor);
  set("title", t.title.color);
  set("title-bg", rgba(t.title.background, t.title.backgroundOpacity));
  set("artist", t.artist.color);
  set("stat", t.stats.color);
  set("label", t.stats.labelColor);
  set("divider", rgba(t.stats.dividerColor, t.stats.dividerOpacity));
  for(const m of ["up", "down", "new", "re"]) set("mv-" + m, t.move[m]);
  Object.assign(el.dataset, {
    layout: t.layout, density: t.density, motion: t.motion, accent: t.accent.side,
    rank: t.rank.size, prefix: t.rank.prefix, font: t.title.font, place,
    italic: t.title.italic, upper: t.title.uppercase, textShadow: t.title.shadow && place !== "below",
    rankPlain: t.rank.backgroundOpacity < 50
  });
}

function node(tag, cls, parent){
  const el = document.createElement(tag);
  el.className = cls;
  parent.appendChild(el);
  return el;
}

function moveMarkup(move, delta){
  if(move === "up" || move === "down") return `${move === "up" ? UP : DOWN}${delta}`;
  return move === "same" ? "—" : move.toUpperCase();
}
function rollMove(el, move, delta){
  if(calm()){ el.innerHTML = moveMarkup(move, delta); return; }
  let items;
  if(move === "up" || move === "down"){
    const n = Math.min(Math.max(2, delta), 12);
    items = Array.from({ length: n + 1 }, (_, k) => moveMarkup(move, k === n ? delta : Math.round(delta * k / n)));
    if(move === "down") items.reverse();
  }else items = ["&nbsp;", moveMarkup(move, 0)];
  // Going up rolls upwards and lands on the last item; going down rolls the other way.
  const far = -(items.length - 1) / items.length * 100, from = move === "down" ? far : 0, to = move === "down" ? 0 : far;
  el.innerHTML = `<span class="l3-reel"><span>${items.map(i => `<i>${i}</i>`).join("")}</span></span>`;
  const reel = el.querySelector(".l3-reel > span");
  reel.style.transform = `translateY(${from}%)`;
  void reel.offsetWidth;
  reel.style.transition = "transform 680ms cubic-bezier(.16,1,.3,1)";
  reel.style.transform = `translateY(${to}%)`;
}

function create(opts = {}){
  const el = document.createElement("div");
  el.className = "l3";
  el.dataset.state = "hidden";
  const rank = node("div", "l3-rank", el);
  const prefix = node("small", "", rank);
  prefix.textContent = "#";
  const rankNo = node("span", "", rank);
  const name = node("div", "l3-name", el);
  const title = node("b", "l3-title", name), artist = node("span", "l3-artist", name);
  const stats = node("div", "l3-stats", el);
  const cell = {};
  for(const f of FIELDS){
    const box = node("div", "l3-stat", stats);
    box.dataset.field = f;
    cell[f] = { box, value: node("b", "", box), label: node("span", "", box) };
  }

  let tpl = null, data = {}, place = "overlay", timer = 0;

  function refresh(){
    if(!tpl) return;
    paint(el, tpl, place);
    let shown = 0;
    for(const f of FIELDS){
      const on = tpl.stats.fields.includes(f) && data[f] !== null && data[f] !== undefined;
      cell[f].box.hidden = !on;
      if(on) cell[f].box.style.setProperty("--i", shown++);
    }
    stats.hidden = !shown;
  }
  const bar = {
    el,
    /** place: "overlay" (over your own footage) or "below" (under the player) */
    mount(host, o = {}){
      host.classList.add("l3-host");
      if(el.parentNode !== host) host.appendChild(el);
      place = o.place === "below" ? "below" : "overlay";
      refresh();
      return bar;
    },
    /** Takes a template that readTemplate() or get() returned; anything else is read again. */
    setTemplate(t){
      const r = readTemplate(t);
      if(r.ok){ tpl = r.template; refresh(); }
      return bar;
    },
    setLabels(l){
      for(const f of FIELDS) if(typeof l[f] === "string") cell[f].label.textContent = l[f];
      return bar;
    },
    /** Leave out (or null) any statistic you do not have and its column disappears. */
    setData(d){
      clearTimeout(timer);
      data = {
        rank: int(d.rank), title: String(d.title ?? ""), artist: String(d.artist ?? ""),
        move: MOVES.includes(d.move) ? d.move : null, delta: int(d.delta) || 0,
        plays: int(d.plays), peak: int(d.peak), weeks: int(d.weeks)
      };
      rankNo.textContent = data.rank ?? "";
      title.textContent = data.title;
      title.dataset.latin = !isCJK(data.title);
      artist.textContent = data.artist;
      cell.move.box.dataset.move = data.move || "";
      cell.move.value.innerHTML = data.move ? moveMarkup(data.move, data.delta) : "";
      for(const f of ["plays", "peak", "weeks"]) cell[f].value.textContent = data[f] ?? "";
      refresh();
      return bar;
    },
    enter(){
      clearTimeout(timer);
      el.dataset.state = "hidden";
      void el.offsetWidth;
      el.dataset.state = "in";
      if(data.move) timer = setTimeout(() => rollMove(cell.move.value, data.move, data.delta), 240);
      return bar;
    },
    exit(){
      clearTimeout(timer);
      if(el.dataset.state === "hidden") return bar;
      el.dataset.state = "out";
      timer = setTimeout(() => { el.dataset.state = "hidden"; }, 560);
      return bar;
    },
    /** Hide at once, or show at once without the entrance. */
    reset(visible = false){
      clearTimeout(timer);
      el.dataset.state = visible ? "in" : "hidden";
      return bar;
    }
  };
  if(opts.labels) bar.setLabels(opts.labels);
  bar.setTemplate(opts.template || get(ids()[0]));
  return bar;
}

return { FORMAT, VERSION, FIELDS, SCHEMA, readTemplate, add, get, ids, create };
});
