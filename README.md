# MyBoard

给音乐榜单爱好者的自动信息栏和倒数节目工具。一个网页，不用剪辑软件：从末位倒数到第 1 名，每首歌自动带出名次、升降、播放次数等信息栏。

An auto lower-third and countdown player for music chart fans. One web page, no video editor.

## 致敬爱看木JJ：过去式和现在时

**过去式。** 以前我们都是守着这些视频博主做的榜单剪辑看。他们做得真好，那些酷炫的信息栏（lower third）效果，我当时自己根本不会弄，可又特别想用自己的歌单来邯郸学步一下。

**现在时。** Billboard 没有以前那么受关注了，但这个念头我一直记着。现在 AI 帮我把它变成了现实：打开一个网页，自己的歌单也能倒数播放，信息栏自己跳出来。

这个名字你随意。给它开一个你自己的命名空间就好，叫 myboard、mybb、mybillboard，或者别的什么都可以。

*这只是我个人的致敬。本项目与爱看木JJ、与 Billboard 都没有任何关联，也没有获得他们的认可。*

## 功能

- 周榜 / 月榜，Top 10 / Top 20
- 倒数播放：YouTube、哔哩哔哩、Apple 试听、自己的 MP4 直链
- 信息栏：4 套内置款式和一个自定义设计器，默认放在视频下方
- 海报 PNG、文本榜单、分享链接
- 中文 / English

## 运行

没有构建步骤。在项目目录起一个本地服务器，再打开 http://localhost:8000 ：

```
python3 -m http.server
```

直接双击打开 `index.html` 时，YouTube 内嵌可能无法播放。也可以部署到 Vercel，`api/apple.js` 会代理 Apple 的搜索接口。

自带的是 3 期示例榜单，播放次数是虚构的。

## 用自己的数据

点页面右上角导入。榜单由播放记录计算得出，一首歌在一期内有效播放至少 2 次才上榜。

| 格式 | 状态 |
| --- | --- |
| Spotify Extended Streaming History (JSON) | 用构造的样例测过 |
| Last.fm CSV（需要带表头 `uts/utc_time/date, artist, track`） | 用构造的样例测过 |
| 通用 CSV、原生 JSON（导入窗口可下载模板） | 用构造的样例测过 |
| Apple Music `Play Activity.csv` | 只支持带 `Artist Name` 列的文件，未用真实导出验证过 |

视频链接：展开某首歌即可粘贴 YouTube 或哔哩哔哩链接。没有链接时用 Apple 试听。

## 数据和隐私

导入的记录和设置只存在你自己的浏览器里。页面会向这些服务发请求：Google Fonts、YouTube、哔哩哔哩、Apple iTunes Search。分享链接会把榜单内容写进网址。

## 第三方条款

部署或录制前请自己确认是否符合各平台条款。

- [YouTube API 服务条款](https://developers.google.com/youtube/terms/developer-policies)：不允许遮挡或修改播放器。本项目的“画面内叠层”和“纯净画面”选项以及播放器上的透明屏蔽层可能不符合，公开部署时请谨慎使用。
- [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/)：试听只可用于推广对应内容，需要署名并放置 Apple 官方商店徽章。本项目目前只有文字署名，还没有官方徽章。
- 音乐、视频和封面的版权归各自权利人。MIT 许可证只覆盖本项目的代码。

## 待办

- 直接粘贴一份排名生成榜单，不需要播放记录
- 信息栏拆成独立模块，支持导入模板 JSON 和贡献新模板
- 全屏纯净录制模式
- 让 YouTube 相关选项符合播放器条款
- Apple 官方商店徽章
- Apple Music 导出的实际字段支持
- 拆分单个 HTML 文件，补测试

## License

[MIT](LICENSE)
