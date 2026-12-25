# MyBoard

用网页做榜单倒数，不用剪视频。从最后一名播到第 1 名，名次、升降、播放次数这些信息栏会自动出来。

A web page that plays your music chart as a countdown, with automatic lower thirds. No video editing.

致敬爱看木JJ和他的所有观众

## 能做什么

- 贴一份排名就能生成榜单，不需要播放记录
- 有播放记录的话，也能自动算出周榜和月榜
- 倒数播放，视频可以用 YouTube、哔哩哔哩、Apple 试听、MP4 直链或本机视频
- 信息栏有 6 种款式，可以自己改，也可以导入别人做的
- 导出海报图片、复制文字榜单、发分享链接
- 中文和英文界面

## 怎么运行

在项目目录里运行下面的命令，然后打开 http://localhost:8000 。也可以部署到 Vercel。

```
python3 -m http.server
```

直接双击打开 `index.html` 的话，YouTube 视频可能放不了。

自带 3 期示例榜单，播放次数是编的。

## 换成自己的歌

点右上角“制作榜单”，把排名贴进去，每行一首：

```
2026 年度十佳
1. 晴天 - 周杰伦 https://youtu.be/…
2. Hello - Adele (上期 5)
3. 《富士山下》 陈奕迅
```

也可以从表格里直接复制几列。再加一期，升降、最高名次和在榜期数就会自动算出来。

有播放记录的话，选“导入听歌记录”。一首歌在一期里至少播过 2 次才会上榜。支持 Spotify 的播放历史 JSON、Last.fm 的 CSV（要带表头），以及通用 CSV 和 JSON（导入窗口里有模板）。Apple Music 的 CSV 要有 `Artist Name` 这一列，我还没用真实的导出文件试过。

想给某首歌配视频，点开它，贴 YouTube 或哔哩哔哩链接，或者选一个本机视频。没配的会用 Apple 试听。

封面先用视频截图，没有的话去 Apple Music 找专辑封面，再找不到就显示文字。Apple 每分钟只让查 20 次左右，歌多的时候封面会慢慢出来。

## 自己做信息栏

在节目画面点“模板”，改好后可以导出成一个 JSON 文件发给别人。文件怎么写、怎么加进项目，看 [docs/TEMPLATES.md](docs/TEMPLATES.md)。信息栏也能单独放到别的网页里用。

改过代码后，在项目目录运行 `node --test` 检查一下。

## 隐私

导入的记录和设置只存在你的浏览器里。页面会访问 Google Fonts、YouTube、哔哩哔哩和 Apple。找封面和试听时会把歌名和歌手发给 Apple。分享链接的网址里带着榜单内容。

## 使用前注意

- [YouTube 的条款](https://developers.google.com/youtube/terms/developer-policies)不允许遮挡或修改播放器。“画面内叠层”“纯净画面”和播放器上的透明层可能不合规，公开部署或录制时请留意。
- [Apple 的试听](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/)和专辑封面只能用于推广对应歌曲，还要求放官方商店徽章。这里只有文字署名。
- 音乐、视频和封面的版权归原权利人。MIT 许可证只管本项目的代码。
- 本项目和爱看木JJ、Billboard 都没有关联。

## License

[MIT](LICENSE)
