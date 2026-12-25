/* Turns a pasted or opened list into a ranking. Pure functions, no page access.
 *
 *   Ranking.parse(text) → { name, rows, notes }          one period, from any pasted text
 *   Ranking.readFile(text) → { name, periods } | null    a ranking saved by this app
 *   Ranking.build(ranking) → { songs, charts }           rows with movement, peak and so on
 *
 * A row is { title, artist, link, last, peak, weeks, plays }. Its position is its rank.
 * last is a number, "new", "re" or null (not known).
 */
(function(root, factory){
  const api = factory();
  if(typeof module === "object" && module.exports) module.exports = api;
  else root.Ranking = api;
})(typeof self !== "undefined" ? self : this, function(){
"use strict";

const FORMAT = "myboard-ranking", MAX_ROWS = 100, MAX_PERIODS = 200, MAX_CHARS = 4e6;
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const text = (v, max = 200) => v === null || v === undefined || typeof v === "object" ? ""
  : String(v).replace(/[\u0000-\u001f\u007f\u200b-\u200d\u202a-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const count = v => { const m = /^\D{0,2}(\d{1,9})\D{0,2}$/.exec(text(v)); return m ? +m[1] : null; };

/* "last week" cell: a number, new / re-entry, or nothing */
function readLast(v){
  const s = text(v).toLowerCase();
  if(!s) return null;
  if(/^(new|n|新|新上榜|新歌|首次上榜|[-–—−]+|0|无)$/.test(s)) return "new";
  if(/^(re|re-?entry|return|重返|回榜|重新上榜)$/.test(s)) return "re";
  const n = count(s);
  return n && n <= 999 ? n : null;
}
function readRow(r){
  const peak = count(r.peak), weeks = count(r.weeks);
  return {
    title: text(r.title), artist: text(r.artist), link: text(r.link, 500),
    last: readLast(r.last), peak: peak && peak <= 999 ? peak : null, weeks: weeks || null, plays: count(r.plays)
  };
}

const HEADERS = {
  rank: ["名次", "排名", "本期", "本周", "本月", "序号", "rank", "ranking", "position", "pos", "no", "no.", "#", "this week", "tw"],
  title: ["歌名", "歌曲", "曲名", "歌曲名", "标题", "曲目", "title", "song", "track", "name", "song title", "track name"],
  artist: ["歌手", "艺人", "艺术家", "演唱", "演唱者", "歌手名", "artist", "artists", "singer", "artist name", "performer"],
  link: ["视频链接", "链接", "视频", "地址", "mv", "link", "url", "video", "video link", "video url", "video_url", "youtube", "youtube url", "youtube link", "bilibili"],
  last: ["上期", "上期名次", "上周", "上周名次", "上月", "上月名次", "last", "last week", "last month", "lw", "lm", "prev", "previous", "last_rank"],
  peak: ["最高", "最高名次", "最高位", "巅峰", "peak", "peak position"],
  weeks: ["在榜", "在榜周数", "在榜期数", "在榜月数", "周数", "weeks", "weeks on chart", "woc", "wks", "wks on chart"],
  plays: ["播放", "播放次数", "播放量", "次数", "plays", "play count", "streams", "scrobbles"]
};
const headerOf = cell => {
  const c = text(cell).toLowerCase();
  return Object.keys(HEADERS).find(k => HEADERS[k].includes(c)) || null;
};

function splitTable(src, sep){
  const rows = [];
  let row = [], cell = "", quoted = false;
  for(let i = 0; i < src.length; i++){
    const ch = src[i];
    if(quoted){
      if(ch === '"' && src[i + 1] === '"'){ cell += '"'; i++; }
      else if(ch === '"') quoted = false;
      else cell += ch;
    }else if(ch === '"' && !cell.trim()){ cell = ""; quoted = true; }
    else if(ch === sep){ row.push(cell); cell = ""; }
    else if(ch === "\n"){ row.push(cell); rows.push(row); row = []; cell = ""; }
    else if(ch !== "\r") cell += ch;
  }
  row.push(cell); rows.push(row);
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}

const URL_RE = /(?:https?:\/\/|(?:www\.|m\.)?(?:youtube\.com|youtu\.be|bilibili\.com|b23\.tv)\/)[^\s<>"'，。）】]+/i;
const BV_RE = /(^|[\s(（[])(BV[0-9A-Za-z]{10})(?=$|[\s)）\]])/;
const isLink = s => URL_RE.test(s) || /^BV[0-9A-Za-z]{10}$/.test(s) || /^\.\/\S.*\.(mp4|webm|m4v|mov)$/i.test(s);
/* Ranks written in the list count only if they really number it: all different, starting at 1. */
const numbersList = (nums, total) => nums.length > 1 && nums.length >= total * .8 && new Set(nums).size === nums.length && Math.min(...nums) === 1;

function fromTable(cells){
  let name = "", head = cells.findIndex((r, i) => i < 5 && r.filter(headerOf).length >= 2);
  const col = {};
  if(head >= 0){
    cells[head].forEach((c, i) => { const k = headerOf(c); if(k && !has(col, k)) col[k] = i; });
    if(head > 0) name = cells[head - 1].find(Boolean) || "";
    cells = cells.slice(head + 1);
  }else{
    // No header: a link is recognised by its shape, a rank by numbering the list, the rest goes by order.
    const width = Math.max(...cells.map(r => r.length));
    const column = i => cells.map(r => r[i] || "");
    const free = [];
    for(let i = 0; i < width; i++){
      const vals = column(i), filled = vals.filter(Boolean);
      if(!filled.length) continue;
      if(!has(col, "link") && filled.some(isLink)) col.link = i;
      else if(!has(col, "rank") && !free.length && filled.every(v => /^#?\d{1,3}[.、]?$/.test(v)) && numbersList(filled.map(count), cells.length)) col.rank = i;
      else if(!has(col, "last") && free.length >= 2 && filled.every(v => readLast(v) !== null)) col.last = i;
      else free.push(i);
    }
    if(free.length) col.title = free[0];
    if(free.length > 1) col.artist = free[1];
  }
  const at = (r, k) => has(col, k) ? r[col[k]] || "" : "";
  return {
    name,
    rows: cells.map(r => ({
      rank: count(at(r, "rank")), title: at(r, "title"), artist: at(r, "artist"), link: at(r, "link"),
      last: at(r, "last"), peak: at(r, "peak"), weeks: at(r, "weeks"), plays: at(r, "plays")
    })).filter(r => r.title || r.artist)
  };
}

function splitSong(s){
  let m = /^(.*?)《(.+?)》(.*)$/.exec(s);
  if(m){
    const rest = `${m[1]} ${m[3]}`.replace(/^[\s\-–—－|｜:：]+|[\s\-–—－|｜:：]+$/g, "").trim();
    return [m[2], rest];
  }
  // The last spaced dash separates title and artist, so "Song - Remix - Artist" still works.
  m = /^(.+)\s+(?:[-–—－|｜]|——|\/)\s+(.+)$/.exec(s);
  if(m) return [m[1], m[2]];
  m = /^(.+?)\s*(?:——|[-–—－|｜])\s*(.+)$/.exec(s);
  if(m && (CJK.test(m[1].slice(-1)) || CJK.test(m[2][0]))) return [m[1], m[2]];
  m = /^(.+)\s+by\s+(.+)$/i.exec(s);
  return m ? [m[1], m[2]] : [s, ""];
}

function fromLines(lines){
  const items = lines.map(raw => {
    let s = raw, link = "", last = "", plays = "", shift = 0, m;
    // Lines this app copies out end in "[▲2 · 14播放]"
    if((m = /\s*\[(▲|▼|—|NEW|RE)(\d*)(?:\s*·\s*(\d+)[^\]]*)?\]\s*$/.exec(s))){
      s = s.slice(0, m.index); plays = m[3] || "";
      if(m[1] === "NEW" || m[1] === "RE") last = m[1];
      else shift = { "▲": +m[2], "▼": -m[2], "—": 0 }[m[1]], last = "shift";
    }
    if((m = URL_RE.exec(s))){ link = m[0].replace(/[),.;）]+$/, ""); s = s.replace(m[0], " "); }
    else if((m = BV_RE.exec(s))){ link = m[2]; s = s.replace(m[2], " "); }
    s = s.replace(/[\s,，;；|｜]*[(（\[]\s*[)）\]]/g, " ");
    if((m = /[\s(（\[,，]+(?:上期|上周|上月|last(?:\s*week)?|lw|prev)\s*[:：]?\s*#?(\d{1,3}|new|re|新|重返|-|—)\s*[)）\]]?\s*$/i.exec(s))){ last = m[1]; s = s.slice(0, m.index); }
    s = s.replace(/[\s,，;；|｜]+$/, "").trim();
    const strong = /^(?:#|no\.?\s*|第|top\s*)?\s*(\d{1,3})\s*(?:名|位)?\s*[.、:：)）\]．]\s*(?=\S)/i.exec(s) || /^(?:#|no\.\s*|第)\s*(\d{1,3})\s*(?:名|位)?\s+(?=\S)/i.exec(s);
    const weak = strong || /^(\d{1,3})\s+(?=\S)/.exec(s);
    return { raw, s, link, last, plays, shift, strong, weak };
  }).filter(x => /[^\s\-–—=_*~.·]/.test(x.s) || x.link);
  if(!items.length) return { name: "", rows: [] };

  // The first line is the chart's name if it is the odd one out: no number, or no artist.
  let name = "";
  const rest = items.slice(1), first = items[0];
  const share = (list, test) => list.length ? list.filter(test).length / list.length : 0;
  const artistIn = x => splitSong(x.weak ? x.s.slice(x.weak[0].length) : x.s)[1] !== "";
  if(rest.length && !first.link && (
    (!first.weak && share(rest, x => x.weak) >= .8) ||
    (!artistIn(first) && !first.strong && share(rest, artistIn) >= .8))){
    name = first.s; items.shift();
  }
  const pick = key => { const got = items.filter(x => x[key]), nums = got.map(x => +x[key][1]); return numbersList(nums, items.length) || (key === "strong" && items.length === 1 && nums[0] === 1) ? key : null; };
  const numbered = pick("strong") || pick("weak");
  return {
    name,
    rows: items.map((x, i) => {
      const n = numbered && x[numbered], rank = n ? +n[1] : null;
      const [title, artist] = splitSong(n ? x.s.slice(n[0].length) : x.s);
      const last = x.last === "shift" ? String((rank || i + 1) + x.shift) : x.last;
      return { rank, title, artist, link: x.link, last, peak: "", weeks: "", plays: x.plays };
    })
  };
}

/** Reads one period from pasted text. notes: "gap" ranks were not 1…n and were renumbered, "cut" more than 100 rows. */
function parse(input){
  const src = String(input || "").replace(/^\uFEFF/, "").slice(0, MAX_CHARS).replace(/\r\n?/g, "\n");
  const lines = src.split("\n").map(l => l.trim()).filter(Boolean);
  const none = { name: "", rows: [], notes: [] };
  if(!lines.length) return none;
  if(/^[[{]/.test(lines[0])){
    let data;
    try{ data = JSON.parse(src); }catch(e){ data = null; }
    if(data){
      const list = Array.isArray(data) ? data : data.rows;
      if(!Array.isArray(list)) return none;
      const pickKey = (o, k) => { const key = Object.keys(o).find(x => headerOf(x) === k); return key ? o[key] : ""; };
      return finish({ name: text(data.name), rows: list.filter(o => o && typeof o === "object").map(o =>
        Object.fromEntries(Object.keys(HEADERS).map(k => [k, k === "rank" ? count(pickKey(o, k)) : pickKey(o, k)]))) });
    }
  }
  const tabbed = lines.filter(l => l.includes("\t")).length >= lines.length * .6;
  if(tabbed) return finish(fromTable(splitTable(src, "\t")));
  const csv = splitTable(src, ",");
  const header = csv.slice(0, 5).some(r => r.filter(headerOf).length >= 2);
  const even = csv.length > 1 && csv[0].length > 1 && csv.every(r => r.length === csv[0].length) && !lines.some(l => /\s[-–—－|｜]\s|[《]/.test(l));
  return finish(header || even ? fromTable(csv) : fromLines(lines));
}
function finish({ name, rows }){
  const notes = [];
  const ranks = rows.map(r => r.rank);
  if(rows.length && ranks.every(r => r !== null)){
    rows = rows.map((r, i) => [r, i]).sort((a, b) => a[0].rank - b[0].rank || a[1] - b[1]).map(x => x[0]);
    if(rows.some((r, i) => r.rank !== i + 1)) notes.push("gap");
  }
  rows = rows.map(readRow).filter(r => r.title || r.artist);
  if(rows.length > MAX_ROWS){ rows = rows.slice(0, MAX_ROWS); notes.push("cut"); }
  return { name: text(name, 60), rows, notes };
}

/** Checks a whole saved ranking (file or browser storage). Returns null if it is something else. */
function readRanking(data){
  if(!data || typeof data !== "object" || data.format !== FORMAT || !Array.isArray(data.periods)) return null;
  const periods = data.periods.slice(-MAX_PERIODS).filter(p => p && Array.isArray(p.rows)).map(p => ({
    label: text(p.label, 40),
    rows: p.rows.filter(r => r && typeof r === "object").slice(0, MAX_ROWS).map(readRow).filter(r => r.title)
  }));
  return periods.length ? { name: text(data.name, 60), periods } : null;
}
function readFile(src){
  try{ return readRanking(JSON.parse(String(src).replace(/^\uFEFF/, ""))); }catch(e){ return null; }
}
const toFile = r => ({ format: FORMAT, version: 1, name: r.name, periods: r.periods });

const keyOf = (title, artist) => [title, artist]
  .map(s => String(s ?? "").normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g, "").toLowerCase().replace(/\s+/g, " ").trim()).join(":::");

/** Works out movement, peak and weeks from the periods before; numbers typed by hand win.
 *  fields tells which columns a period can fill, so the rest can be left out. */
function build(ranking){
  const songs = [], byKey = new Map(), hist = new Map();
  const songId = r => {
    const key = keyOf(r.title, r.artist);
    if(!byKey.has(key)){ byKey.set(key, songs.length); songs.push({ id: songs.length, key, title: r.title, artist: r.artist }); }
    return byKey.get(key);
  };
  let prev = null;
  const charts = ranking.periods.map(p => {
    const typed = p.rows.some(r => r.last !== null), known = typed || prev !== null;
    const now = new Map();
    const rows = p.rows.map((r, i) => {
      const song = songId(r), rank = i + 1, h = hist.get(song);
      let last = null, move = null;
      if(typeof r.last === "number") last = r.last;
      else if(r.last === null && prev && prev.has(song)) last = prev.get(song);
      if(last) move = last > rank ? "up" : last < rank ? "down" : "same";
      else if(r.last) move = r.last;
      else if(known) move = h ? "re" : "new";
      const peak = r.peak ? Math.min(r.peak, rank) : Math.min(h ? h.peak : 999, last || 999, rank);
      const e = {
        song, rank, last, move, peak, on: r.weeks || (h ? h.on : 0) + 1, plays: r.plays, sec: 0,
        ones: (h ? h.ones : 0) + (rank === 1 ? 1 : 0), re: (h ? h.re : 0) + (move === "re" ? 1 : 0)
      };
      hist.set(song, e); now.set(song, rank);
      return e;
    });
    const later = prev !== null;
    prev = now;
    return {
      label: p.label, rows,
      fields: {
        move: known, last: rows.some(r => r.last), plays: rows.some(r => r.plays !== null),
        peak: later || p.rows.some(r => r.peak), on: later || p.rows.some(r => r.weeks)
      }
    };
  });
  return { songs, charts };
}

return { FORMAT, MAX_ROWS, parse, readLast, readRanking, readFile, toFile, build, keyOf };
});
