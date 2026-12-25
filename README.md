# MyBoard

用网页做榜单倒数，不用剪视频。从最后一名播到第 1 名，名次、升降、播放次数这些信息栏会自动出来。

A web page that plays your music chart as a countdown, with automatic lower thirds. No video editing.

致敬爱看木JJ和他的所有观众

## 能做什么

- 周榜、月榜，Top 10 或 Top 20
- 倒数播放，视频可以用 YouTube、哔哩哔哩、Apple 试听或 MP4 直链
- 信息栏有 4 种款式，也可以自己调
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

点右上角导入。目前需要播放记录，还不能直接贴一份排名。一首歌在一期里至少播过 2 次才会上榜。

支持 Spotify 的播放历史 JSON、Last.fm 的 CSV（要带表头），以及通用 CSV 和 JSON（导入窗口里有模板）。Apple Music 的 CSV 要有 `Artist Name` 这一列，我还没用真实的导出文件试过。

想给某首歌配视频，点开它，贴 YouTube 或哔哩哔哩链接。没配的会用 Apple 试听。

## 隐私

导入的记录和设置只存在你的浏览器里。页面会访问 Google Fonts、YouTube、哔哩哔哩和 Apple。分享链接的网址里带着榜单内容。

## 使用前注意

- [YouTube 的条款](https://developers.google.com/youtube/terms/developer-policies)不允许遮挡或修改播放器。“画面内叠层”“纯净画面”和播放器上的透明层可能不合规，公开部署或录制时请留意。
- [Apple 的试听](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/)只能用于推广对应歌曲，还要求放官方商店徽章。这里只有文字署名。
- 音乐、视频和封面的版权归原权利人。MIT 许可证只管本项目的代码。
- 本项目和爱看木JJ、Billboard 都没有关联。

## License

[MIT](LICENSE)
