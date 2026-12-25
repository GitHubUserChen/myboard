# 信息栏模板

[English below](#lower-third-templates)

一个模板就是一个 JSON 文件，只写设计，不写数据。没写的字段用默认值。可以从 [example-template.json](example-template.json) 改起。

## 做一套模板

1. 打开节目画面，点信息栏旁边的“模板”。
2. 选一套最接近的，改颜色、版式和要显示的数据，保存。
3. 点“导出”得到 JSON 文件。别人点“导入”就能用。

直接手写 JSON 也可以，用“导入”检查。认不出的字段会被忽略，并在窗口里列出来。

## 收进内置模板

1. 把导出的 JSON 贴到 [templates.js](../templates.js) 的列表末尾。
2. 加一个 `"id"`：小写字母、数字和连字符，不能和已有的重复。
3. `name` 写上 `zh` 和 `en` 两个名字。
4. 运行 `node --test`，通过后提交。写错的字段会让测试失败，并指出是哪一个。

提交前请用一个很长的歌名、一首中文歌和一首英文歌各看一遍，再把窗口缩到手机宽度看一遍。

## 字段

颜色只接受 `#rrggbb`。数字超出范围会被收回到范围内。

| 字段 | 取值 | 默认 | 说明 |
| --- | --- | --- | --- |
| `format` | `"myboard-lower-third"` | 必填 | |
| `version` | `1` | 必填 | |
| `name` | 文字，或 `{ "zh", "en" }` | 空 | 最多 40 字 |
| `author` | 文字 | 空 | 最多 60 字 |
| `layout` | `bar` `rule` `block` | `bar` | 横条、一行、上下两层 |
| `density` | `standard` `compact` `tall` | `standard` | 高度 |
| `motion` | `rise` `wipe` `fade` | `rise` | 进出场：上升、横向擦入、淡入 |
| `shadow` | 0–100 | 40 | 投影 |
| `background.color` / `.opacity` | 颜色 / 0–100 | `#101012` / 84 | 底色 |
| `background.fade` | 0–100 | 0 | 向右渐隐的程度 |
| `background.blur` | 0–24 | 0 | 背景模糊 |
| `border.color` / `.opacity` | 颜色 / 0–100 | `#ffffff` / 14 | 描边 |
| `accent.color` / `.width` / `.side` | 颜色 / 0–12 / `left` `top` | `#d8291c` / 0 / `left` | 强调条，宽度 0 为不显示 |
| `rank.background` / `.backgroundOpacity` | 颜色 / 0–100 | `#d8291c` / 100 | 名次底色 |
| `rank.color` | 颜色 | `#ffffff` | 名次数字 |
| `rank.size` | `medium` `small` `large` | `medium` | |
| `rank.prefix` / `.prefixColor` | `none` `hash` / 颜色 | `none` / `#d8291c` | 名次前的 # |
| `title.color` | 颜色 | `#faf8f5` | 歌名 |
| `title.background` / `.backgroundOpacity` | 颜色 / 0–100 | `#ffffff` / 0 | 歌名底色 |
| `title.font` | `serif` `sans` `condensed` | `serif` | |
| `title.italic` | `true` `false` | `true` | 只对非中日韩歌名生效 |
| `title.uppercase` / `.shadow` | `true` `false` | `false` | 大写、文字投影 |
| `artist.color` | 颜色 | `#b4b0a8` | 歌手 |
| `stats.fields` | `move` `plays` `peak` `weeks` 的数组 | 全部 | 要显示的数据。榜单里没有的数据不会显示 |
| `stats.color` / `.labelColor` | 颜色 | `#faf8f5` / `#9e9a92` | 数字、标签 |
| `stats.dividerColor` / `.dividerOpacity` | 颜色 / 0–100 | `#ffffff` / 14 | 分隔线 |
| `move.up` `.down` `.new` `.re` | 颜色 | 绿、红、橙、黄 | 升、降、新上榜、重返 |

模板不能带图片、网址、字体文件、HTML 或 CSS，所以导入陌生人的文件不会执行代码。需要新的版式或动画时，改 `lower-third.css`，再把名字加进 `lower-third.js` 的 `SCHEMA`。

## 在别的网页里单独使用

只需要 `lower-third.js`、`lower-third.css`，以及可选的 `templates.js`。

```html
<link rel="stylesheet" href="lower-third.css">
<div id="slot"></div>
<script src="lower-third.js"></script>
<script src="templates.js"></script>
<script>
  const bar = LowerThird.create({ template: LowerThird.get("editorial") });
  bar.mount(document.getElementById("slot"), { place: "below" });
  bar.setData({ rank: 3, title: "晴天", artist: "周杰伦", move: "up", delta: 2, peak: 1, weeks: 6 });
  bar.enter();
</script>
```

`move` 的取值是 `up` `down` `same` `new` `re`。`place` 是 `overlay` 或 `below`。放 YouTube 播放器时用 `below`，因为它的条款不允许遮挡播放器。

---

# Lower-third templates

A template is a JSON file that holds the design and no data. Any field you leave out keeps its default. Start from [example-template.json](example-template.json).

**Make one.** Open the countdown, choose Template next to the lower-third menu, change a design and save it. Export gives you the file, and anyone can Import it. Fields that are not recognised are ignored and listed in the window.

**Add it to the built-in list.** Paste the exported JSON at the end of the list in [templates.js](../templates.js), add a unique `"id"` (lower-case letters, digits, hyphens), give `name` both `zh` and `en`, and run `node --test`. Check it with a very long title, a Chinese title, an English title and a phone-width window.

**Fields.** See the table above: the names and values are the same in both languages. Colours must be `#rrggbb`, and numbers outside the range are clamped.

**Safety.** Templates cannot carry images, addresses, font files, HTML or CSS, so importing a stranger's file never runs code. For a new layout or motion, edit `lower-third.css` and add its name to `SCHEMA` in `lower-third.js`.

**Use the bar elsewhere.** You need `lower-third.js`, `lower-third.css` and optionally `templates.js`. The code sample above shows how. Use `place: "below"` with a YouTube player, whose terms do not allow anything in front of it.
