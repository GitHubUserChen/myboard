import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const R = createRequire(import.meta.url)("../ranking.js");
const brief = r => r.rows.map(x => [x.title, x.artist]);

test("numbered lines with links", () => {
  const r = R.parse(`2026 年度十佳
1. 晴天 - 周杰伦 https://youtu.be/DYptgVvkVLQ?t=90
2、Die With A Smile — Lady Gaga, Bruno Mars (上期 3)
3. 7 rings - Ariana Grande BV1dp4y1375P`);
  assert.equal(r.name, "2026 年度十佳");
  assert.deepEqual(brief(r), [["晴天", "周杰伦"], ["Die With A Smile", "Lady Gaga, Bruno Mars"], ["7 rings", "Ariana Grande"]]);
  assert.equal(r.rows[0].link, "https://youtu.be/DYptgVvkVLQ?t=90");
  assert.equal(r.rows[1].last, 3);
  assert.equal(r.rows[2].link, "BV1dp4y1375P");
});
test("titles that start with a number keep it", () => {
  assert.deepEqual(brief(R.parse("7 rings - Ariana Grande\n99 Luftballons - Nena\n晴天 - 周杰伦")),
    [["7 rings", "Ariana Grande"], ["99 Luftballons", "Nena"], ["晴天", "周杰伦"]]);
});
test("a countdown written from last to first is turned round", () => {
  assert.deepEqual(brief(R.parse("3 C - x\n2 B - x\n1 A - x")).map(x => x[0]), ["A", "B", "C"]);
});
test("other ways of writing a song", () => {
  assert.deepEqual(brief(R.parse("周杰伦《晴天》\n《七里香》周杰伦\n稻香-周杰伦\nHello by Adele\nMidnight City - Remix - M83")),
    [["晴天", "周杰伦"], ["七里香", "周杰伦"], ["稻香", "周杰伦"], ["Hello", "Adele"], ["Midnight City - Remix", "M83"]]);
  assert.deepEqual(brief(R.parse("99 Problems Jay-Z")), [["99 Problems Jay-Z", ""]]);
});
test("cells copied from a spreadsheet, with and without a header", () => {
  const a = R.parse("名次\t歌名\t歌手\t上周\t最高\t在榜周数\t链接\n1\t晴天\t周杰伦\t2\t1\t9\thttps://youtu.be/DYptgVvkVLQ\n2\tHello\tAdele\t新\t\t\t");
  assert.deepEqual([a.rows[0].last, a.rows[0].peak, a.rows[0].weeks, a.rows[1].last], [2, 1, 9, "new"]);
  const b = R.parse("1\t晴天\t周杰伦\thttps://youtu.be/DYptgVvkVLQ\t2\n2\tHello\tAdele\t\tnew");
  assert.deepEqual([b.rows[0].title, b.rows[0].link, b.rows[0].last, b.rows[1].last], ["晴天", "https://youtu.be/DYptgVvkVLQ", 2, "new"]);
});
test("csv with quotes", () => {
  const r = R.parse('title,artist\n"Hello, Goodbye",The Beatles\n"Say ""Yes""",X');
  assert.deepEqual(brief(r), [["Hello, Goodbye", "The Beatles"], ['Say "Yes"', "X"]]);
});
test("text copied out of the app reads back", () => {
  const r = R.parse("MyBoard · 周榜 TOP 3 (2026年12月7日 — 12月13日)\n————————————————————————\n01. drop dead — Olivia Rodrigo [▲4 · 13播放]\n02. 旅行的意义 — 陈绮贞 [NEW · 12播放]\n03. 富士山下 — 陈奕迅 [▼2 · 11播放]");
  assert.deepEqual(r.rows.map(x => [x.title, x.last, x.plays]), [["drop dead", 5, 13], ["旅行的意义", "new", 12], ["富士山下", 1, 11]]);
});
test("missing ranks are reported", () => {
  assert.deepEqual(R.parse("1. A - x\n2. B - x\n5. C - x").notes, ["gap"]);
});
test("movement, peak and weeks come from earlier periods", () => {
  const row = (title, more) => ({ title, artist: "x", link: "", last: null, peak: null, weeks: null, plays: null, ...more });
  const { charts } = R.build({ name: "", periods: [
    { label: "1", rows: [row("A"), row("B"), row("C")] },
    { label: "2", rows: [row("B"), row("A")] },
    { label: "3", rows: [row("C"), row("B"), row("D")] }
  ] });
  assert.deepEqual(charts[0].fields, { move: false, last: false, plays: false, peak: false, on: false });
  assert.deepEqual(charts[1].rows.map(r => [r.move, r.last, r.peak, r.on]), [["up", 2, 1, 2], ["down", 1, 1, 2]]);
  assert.deepEqual(charts[2].rows.map(r => r.move), ["re", "down", "new"]);
});
test("a typed last position is enough for movement in a single period", () => {
  const { charts } = R.build({ name: "", periods: [{ label: "", rows: R.parse("歌名\t歌手\t上期\nA\tx\t4\nB\tx\t").rows }] });
  assert.deepEqual(charts[0].rows.map(r => [r.move, r.last]), [["up", 4], ["new", null]]);
});
test("saved files are checked", () => {
  assert.equal(R.readFile('{"songs":[]}'), null);
  const r = R.readFile(JSON.stringify({ format: R.FORMAT, version: 1, name: { a: 1 }, periods: [{ label: "x", rows: [{ title: "A", last: "<img>", plays: "9e9", peak: -4 }, null, {}] }] }));
  assert.deepEqual(r, { name: "", periods: [{ label: "x", rows: [{ title: "A", artist: "", link: "", last: null, peak: 4, weeks: null, plays: null }] }] });
});
test("a single line numbered 1. loses its number", () => {
  const r = R.parse("1. Hello - Adele");
  assert.deepEqual([r.rows[0].title, r.rows[0].artist], ["Hello", "Adele"]);
});
