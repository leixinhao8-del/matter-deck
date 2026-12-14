![Matter Deck · 给每个题目，画自己的图](docs/images/banner.png)

# Matter Deck

**一个给 Codex 用的中文 PPT Skill。** 先找到值得讲的细节，再写标题、画图、排版。适合课堂汇报、研究答辩、作品集和创意提案。支持可编辑文字的 PowerPoint、PDF 和离线翻页 HTML。

[English](README.en.md) · [直接看 PDF](examples/transit.pdf) · [下载可编辑 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [安装 Skill](#安装) · [看三条完整提示词](docs/prompts.md)

## 六分钟一班，平均等三分钟吗？

如果把「等待时间的影响因素」放在第一页，我大概会直接翻过去。这次先给两张时刻表，让听众押一次答案。

![等车的人。两条线路的发车间隔分别是 6、6 分钟和 2、10 分钟。](docs/images/transit.png)

这是个虚拟例子。乘客均匀随机到站、班次准点且都能上车时，乙线的平均等车时间是 **4 分 20 秒**。长间隔占了整个周期的十分钟，所以更容易遇到它。示例里连答案也是按间隔算出来的。

[读四页 PDF](examples/transit.pdf) · [下载 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/transit.pptx) · [离线 HTML](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/transit.html) · [看计算与绘图源码](scripts/transit.cjs)

## 换成折纸，图就得跟着翻过来

做一本八页小书，第一步要看懂为什么上排的字得倒着写。第二步要知道哪里剪、哪里折。把这两件事画清楚，比多写一页步骤有用。

![一张纸，八页。四页手工书图解。](docs/images/paper.png)

[读四页 PDF](examples/paper.pdf) · [下载 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [离线 HTML](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.html) · [看插画源码](scripts/example.cjs)

**到底能不能改字？** 手工书样例有 29 个独立文本框、6 个图片对象。标题、正文和图外标签能在演示软件里修改，插画能移动、替换。画进插图的数字和线条需要改源文件。当前没有把图解转换为 PowerPoint 原生图表。

## 安装

**让 Codex 帮忙**　把这段话发给有联网和本地文件权限的 Codex。

> 请检查并安装 https://github.com/leixinhao8-del/matter-deck 这个仓库根目录的 Skill，保留我已有的同名版本。读取 README，检查 Node 和 Chromium，安装所需依赖并运行 npm run demo 验证。

**自己安装**　需要 Git 和 Node.js 20 或更新版本。下面是 macOS / Linux 的命令。已有同名目录时先检查原版本，避免覆盖。

```bash
mkdir -p "$HOME/.agents/skills"
git clone https://github.com/leixinhao8-del/matter-deck.git "$HOME/.agents/skills/matter-deck" &&
cd "$HOME/.agents/skills/matter-deck" &&
npm ci --ignore-scripts &&
npx playwright install chromium &&
npm run demo
```

在 Codex 中打开新会话，输入 `$matter-deck`。如果没有显示，重启 Codex 后再试。已有可用 Chrome 时可以设置 `CHROME_PATH` 指向浏览器可执行文件，跳过 Chromium 下载。

> 用 $matter-deck 把我这份调研做成 6 页答辩 PPT。开头放最出乎意料的一条访谈原话，接着用一张图说明它有多普遍。标明样本量，缺数据就留作问题。我要能改字的 PPTX 和阅读版 PDF。

**只想跑示例**　也可以在任意目录克隆仓库。依赖就绪后执行 `npm run demo` 和 `npm run transit`，成品在 `dist/`。这些命令复现固定示例。制作新题目需要向 Codex 提供材料，或自行改写脚本。示例渲染不调用图片生成服务。

## 这套方法从哪里来？

最早是一份叫《补潮》的导演提案。瓷印右边缺了一瓣。翻到最后，连瓷器没碰过的金属也升起来，补齐了那块缺口。我们把这种做法写进了 [编辑指南](references/editing.md) —— 让同一个细节在不同页上回答不同的问题。

<details>
<summary>展开看《补潮》的六张原作选页（早于 Skill，作为风格参考）</summary>

![补潮原作选页](references/matter.jpg)

</details>

## 能力和边界

| 你要做的事 | 从这里开始 |
| --- | --- |
| 选题、改稿、设计跨页叙事 | [Skill 入口](SKILL.md) · [提示词](docs/prompts.md) |
| 改画布、字体、插图和导出格式 | [本地构建说明](references/build.md) · [排版脚本](scripts/deck.cjs) |
| 检查文字框、边界和示例计算 | `npm test`，随后打开实际成品复核 |
| 反馈问题 | [新建 Issue](https://github.com/leixinhao8-del/matter-deck/issues/new)，请带系统、字体、页码和脱敏截图 |

两个样例已在 macOS 上用 Chrome 导出，PPTX 经 LibreOffice 渲染逐页检查。Microsoft PowerPoint、Windows 和 Linux 尚未实机验证。系统缺少中文字体时可能替换字形，请在演示设备上复看。公开版默认在 Mac 使用宋体、苹方与 Baskerville，Linux 建议安装 Noto CJK 字体。

## 授权

代码、Skill 指令及文档文字采用 [MIT](LICENSE)。案例图和宣传图保留权利，详见 [使用范围](RIGHTS.md)。欢迎分享项目链接。

如果这套方法帮你做出了一页想留下的 PPT，欢迎点个 **Star**。也欢迎在 Issues 里说说你最难讲清楚的那一页。
