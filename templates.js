/* Built-in lower-third designs.
 *
 * To contribute one: design it in the app, press "导出 / Export", paste the JSON at the end of
 * this list and add an "id" (lower-case letters, digits, hyphens). Leave out any field you
 * want at its default. Every field is described in docs/TEMPLATES.md; `node --test`
 * tells you if something is misspelled. */
LowerThird.add([
  {
    id: "editorial", format: "myboard-lower-third", version: 1,
    name: { zh: "现代刊物", en: "Editorial Print" },
    shadow: 38,
    background: { color: "#faf8f5", opacity: 100 },
    border: { color: "#141311", opacity: 8 },
    title: { color: "#141311" },
    artist: { color: "#57534e" },
    stats: { color: "#141311", labelColor: "#706b63", dividerColor: "#e2ddd4", dividerOpacity: 100 },
    move: { up: "#157347", down: "#b42318", new: "#d8291c", re: "#d8291c" }
  },
  {
    id: "glass", format: "myboard-lower-third", version: 1,
    name: { zh: "演播室半透", en: "Broadcast Frosted" },
    shadow: 42,
    background: { color: "#0f0f11", opacity: 80, blur: 20 },
    border: { color: "#ffffff", opacity: 14 },
    artist: { color: "#bab8b6" },
    stats: { dividerOpacity: 12 }
  },
  {
    id: "neon", format: "myboard-lower-third", version: 1,
    name: { zh: "深色演播", en: "Dark Studio" },
    shadow: 48,
    background: { color: "#131315", opacity: 100 },
    border: { color: "#ffffff", opacity: 11 },
    accent: { color: "#d8291c", width: 4 },
    rank: { background: "#ffffff", backgroundOpacity: 3, color: "#faf8f5", prefix: "hash" },
    artist: { color: "#bdbab8" },
    stats: { dividerOpacity: 10 }
  },
  {
    id: "minimal", format: "myboard-lower-third", version: 1,
    name: { zh: "极简影院", en: "Minimal Cinema" },
    shadow: 0,
    background: { color: "#08080a", opacity: 86, fade: 81 },
    border: { opacity: 0 },
    accent: { color: "#ffffff", width: 2 },
    rank: { backgroundOpacity: 0, size: "small" },
    title: { color: "#ffffff", shadow: true },
    artist: { color: "#c9c9ca" },
    stats: { color: "#ffffff", labelColor: "#b5b5b6", dividerOpacity: 16 }
  },
  {
    id: "rule", format: "myboard-lower-third", version: 1,
    name: { zh: "一线", en: "Rule" },
    layout: "rule", motion: "wipe", shadow: 0,
    background: { color: "#ffffff", opacity: 100 },
    border: { opacity: 0 },
    rank: { backgroundOpacity: 0, color: "#d8291c" },
    title: { color: "#111111" },
    artist: { color: "#6e6e6e" },
    stats: { color: "#111111", labelColor: "#767676" },
    move: { up: "#157347", down: "#b42318", new: "#d8291c", re: "#d8291c" }
  },
  {
    id: "block", format: "myboard-lower-third", version: 1,
    name: { zh: "双层字幕", en: "Two-Tier" },
    layout: "block", motion: "wipe", shadow: 40,
    background: { color: "#111111", opacity: 100 },
    border: { opacity: 0 },
    rank: { size: "large" },
    title: { color: "#111111", background: "#ffffff", backgroundOpacity: 100, font: "condensed" },
    artist: { color: "#ffffff" },
    stats: { labelColor: "#a8a5a0" }
  }
]);
