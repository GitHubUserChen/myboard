import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const LT = globalThis.LowerThird = require("../lower-third.js");
const skipped = [];
const warn = console.warn;
console.warn = (...a) => skipped.push(a);
require("../templates.js");
console.warn = warn;

test("every built-in template is valid and has both names", () => {
  assert.deepEqual(skipped, []);
  assert.ok(LT.ids().length >= 6);
  for(const id of LT.ids()) assert.ok(LT.get(id).name.zh && LT.get(id).name.en, id);
});
test("an exported template reads back unchanged", () => {
  for(const id of LT.ids()){
    const r = LT.readTemplate(JSON.stringify(LT.get(id)));
    assert.deepEqual([r.ok, r.warnings, r.template], [true, [], LT.get(id)]);
  }
});
test("hostile values never survive", () => {
  const r = LT.readTemplate(JSON.stringify({
    format: LT.FORMAT, version: 1, name: "<img src=x onerror=alert(1)>", html: "<script>", css: "body{display:none}",
    layout: "bar;}", background: { color: "red;background:url(https://evil.example/x)", opacity: 1e9, blur: "4px" },
    title: { font: "url(x)", color: "#12345G" }, stats: { fields: ["move", "<b>", "constructor"] }
  }));
  assert.equal(r.ok, true);
  assert.equal(r.template.background.color, LT.SCHEMA.background.color.d);
  assert.equal(r.template.background.opacity, 100);
  assert.deepEqual(r.template.stats.fields, ["move"]);
  assert.equal(r.template.layout, "bar");
  assert.ok(!JSON.stringify({ ...r.template, name: "" }).match(/url|script|evil|body/));
  for(const w of ["html", "css", "layout", "background.color", "background.blur", "title.font", "title.color"]) assert.ok(r.warnings.includes(w), w);
  assert.equal({}.polluted, undefined);
  LT.readTemplate(`{"format":"${LT.FORMAT}","version":1,"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}}}`);
  assert.equal({}.polluted, undefined);
});
test("wrong files are refused", () => {
  assert.equal(LT.readTemplate("nope").error, "json");
  assert.equal(LT.readTemplate("[]").error, "format");
  assert.equal(LT.readTemplate('{"songs":[]}').error, "format");
  assert.equal(LT.readTemplate(`{"format":"${LT.FORMAT}","version":2}`).error, "version");
  assert.equal(LT.readTemplate(" ".repeat(40000)).error, "size");
});
test("templates exported by the first version still open", () => {
  const r = LT.readTemplate({ bgColor: "#faf8f5", bgAlpha: 98, font: "cond", rankHash: true, showPlays: false, accentW: 4 });
  assert.deepEqual([r.ok, r.template.title.font, r.template.rank.prefix, r.template.stats.fields, r.template.move.up],
    [true, "condensed", "hash", ["move", "peak", "weeks"], "#157347"]);
});
test("the example in docs/ is valid and the docs name every field", () => {
  const read = f => fs.readFileSync(new URL("../docs/" + f, import.meta.url), "utf8");
  const r = LT.readTemplate(read("example-template.json"));
  assert.deepEqual([r.ok, r.warnings], [true, []]);
  const docs = read("TEMPLATES.md");
  for(const [key, rule] of Object.entries(LT.SCHEMA)){
    assert.ok(docs.includes("`" + key), key);
    if(!rule.type) for(const k of Object.keys(rule)) assert.match(docs, new RegExp("`(" + key + ")?\\." + k + "`"), key + "." + k);
  }
});
