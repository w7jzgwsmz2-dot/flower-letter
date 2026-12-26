# 等风来，花有话说

**[推开窗，开始试玩 ↗](https://w7jzgwsmz2-dot.github.io/flower-letter/)**　·　[结尾短片与离线包](https://github.com/w7jzgwsmz2-dot/flower-letter/releases/latest)　·　[大Z 张子健的其他作品](https://github.com/w7jzgwsmz2-dot)

一朵能下雨的云，三盆等着开花的植物。把花捧在手里，轻轻碰它几下。等风把花瓣带走，你会收到一封信。

[![同一扇窗前，晒晒、卷卷和铃铃分别从三朵花中探出头](docs/spirits.jpg)](https://w7jzgwsmz2-dot.github.io/flower-letter/)

## 从窗台到来信

1. 推开窗，点一盆花，或者把云拖到它上方。轻点下一阵雨，长按可以持续浇水。
2. 土湿了就移开云，让花晒到太阳。如果叶子低下去，也别急，给它一点光。
3. 开花后捧起它，轻碰花瓣，再向上轻送或点「送给风」。读完可以重看飞行，也可以回窗台种另一盆。

## 一封信如何记住你的动作

如果你曾把花浇得低下头，又移开云让它恢复，花会在信里记得你拉开云的那一下。前三次触碰花瓣的间隔也会进入飞行音乐的开头。再玩一次，可以试试两短一长，听听它怎样回应。

[制作手记](docs/制作说明.md)记录了三条飞行路线、镜头设计和插画来源。启用系统的「减少动态效果」可以直接看落点和来信。

## 本地运行

下载仓库后直接打开 `index.html`，或运行 `python3 -m http.server 8000` 后访问 [localhost:8000](http://localhost:8000/)。支持触屏和按钮操作，首次操作后才能播放声音，可以随时静音。用键盘时，Tab 移到花盆上，左右方向键换花，回车或空格确认操作。

- [story.js](story.js) 处理手势、花的生长和信件分支。
- [art.js](art.js) 与 [cinema.js](cinema.js) 绘制窗台、精灵和飞行镜头。
- [sound.js](sound.js) 用 Web Audio 合成提示音与三首原创小曲。
- [img/](img/) 保存运行用插画。发行页保留了花瓣旅行版的结尾短片及小红书离线包。

## 创作与许可

[大Z 张子健](https://github.com/w7jzgwsmz2-dot) 的互动绘本，采用 ImageGen 辅助制作场景插画。HTML、CSS 和 JavaScript 采用 [MIT](LICENSE)。已公开的插画、演示图和结尾视频按[素材清单与 CC BY 4.0 署名说明](ASSETS.md)使用。未收录的原始工程、品牌标识与后续作品不随此仓库授权。
