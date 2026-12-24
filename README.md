![Matter Deck · 给每个题目，画自己的图](docs/images/banner.png)

# Matter Deck

**一个给 Codex 用的中文 PPT Skill。** 先找到值得讲的细节，再写标题、画图、排版。适合课堂汇报、研究答辩、作品集和创意提案。支持可编辑文字的 PowerPoint、PDF 和离线翻页 HTML。现在也能用同一份材料做[手机组图和海报](#一堂课三种观看距离)。

[English](README.en.md) · [直接看 PDF](examples/transit.pdf) · [下载可编辑 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [安装 Skill](#安装) · [看提示词](docs/prompts.md)

**还没想好做成什么？** 上传资料后，试试说「用 $matter-deck 帮我设计一下这份咖啡店的介绍」。它会先读材料，再按需给出选择。比如同一套照片，可以做成给商场招商经理看的提案、贴在店门口的海报，或让顾客滑着看的手机组图。

你可以点选、自己补充，或说「你帮我决定」。不支持点选的客户端会显示编号选项。每次设计最多问 4 题，已说过的会跳过。要求明确就直接开始。

## 给《补潮》的第二页改个标题

| | 初稿 | 改稿 |
| --- | --- | --- |
| 标题 | 没有碰过的地方 | 瓷印右边缺了一瓣 |
| 正文 | 我想让观众先相信一次压印，再亲眼看见这枚印记记错了一件事。 | 瓷印拿开后，缺口处的金属慢慢升起，补齐了最后一瓣。 |

这是一段分镜设想。画面里并排放着三枚扇贝，最后一枚多出来的部分标成了红色。标题告诉人往哪儿看，正文只讲图里看不出的动作。

[编辑指南](references/editing.md) 还会提醒你对照作者原话，通读全套标题，看看哪些问题值得留给听众。[语气复核](references/editing.md#语气复核) 会把图注和正文放在一起读。例如等车那页，直接说明乘客在 8:03 到站，刚错过 8:02 的乙线，下一班要等到 8:12。排版程序只标注建议，不改原文。

## 假如汉字有颜色

「青天」「青山」「青丝」，你会给这三个词涂上同一种颜色吗？

[![三句唐诗里的青。青天用蓝，青山用绿，青丝用墨色。点击查看三页课件。](examples/qing/02-poems.png)](examples/qing/)

这堂课先让学生选颜色，再把颜色放回诗句里。到了王维的「客舍青青柳色新」，只在「青青」下面留一道线，听听学生怎么选。

在 PowerPoint 里可以单独选中「青天」两个字改色。每页的课堂提问都写在讲者备注里。

[看完整三页和提示词](examples/qing/) · [下载可编辑 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/qing/qing.pptx) · [读 PDF](examples/qing/qing.pdf)

## 六分钟一班，平均等三分钟吗？

甲线每隔 6 分钟发一班车。乙线有时隔 2 分钟，有时隔 10 分钟。两条线的平均发车间隔相同。

![等车的人。两条线路的发车间隔分别是 6、6 分钟和 2、10 分钟。](docs/images/transit.png)

这是个虚拟例子。乘客均匀随机到站、班次准点且都能上车时，乙线的平均等车时间是 **4 分 20 秒**。长间隔占了整个周期的十分钟，所以更容易遇到它。示例里连答案也是按间隔算出来的。

[读四页 PDF](examples/transit.pdf) · [下载 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/transit.pptx) · [离线 HTML](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/transit.html) · [看计算与绘图源码](scripts/transit.cjs)

## 换成折纸，图就得跟着翻过来

做一本八页小书，第一步要看懂为什么上排的字得倒着写。第二步要知道哪里剪、哪里折。把这两件事画清楚，比多写一页步骤有用。

![一张纸，八页。四页手工书图解。](docs/images/paper.png)

[读四页 PDF](examples/paper.pdf) · [下载 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [离线 HTML](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.html) · [看插画源码](scripts/example.cjs)

**改字和换图**　 手工书样例有 29 个独立文本框、6 个图片对象。标题、正文和图外标签能在演示软件里修改，插画能移动、替换。画进插图的数字和线条需要改源文件。改长标题后请检查换行和边界，这份 PPTX 的插图不会随标题自动移位。现在做数据页时，还能单独创建原生表格和单系列非负横条图。

## 一堂课，三种观看距离

> 用 $matter-deck 读这份日食资料。给初中生做 5 页 PPT，先画出最难解释的地方。再做 5 张可以自己读的手机图文和 1 张展厅海报。

![从交给 Codex 的任务到三种成品，取自宣传片前六秒](docs/images/v2/demo.gif)

**直接看成品**　[下载课堂 PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/eclipse/lesson.pptx) · [翻看 5 张手机原图](examples/eclipse/mobile/) · [查看海报](examples/eclipse/poster.png)

![同一个日食问题分别做成光路演示、纸片实验和金环海报](docs/images/v2/distance.jpg)

在教室里，老师可以沿着光线讲本影。手机上先请人拿一张纸，遮住墙上的画。到了展厅入口，先让人看到一圈细光。三份作品共用日月尺寸和来源，各自有一套阅读顺序。

[三张方向稿](docs/images/v2/lab.jpg) · [课堂讲稿](docs/images/v2/science.jpg) · [手机组图](docs/images/v2/eclipse.jpg) · [交互页截图](docs/images/v2/site.jpg) · [证据与制作程序](studio/solar.json)

## 从资料里找构图

| 放映员最后一次走向银幕 | 2024 年收入，两种统计量 |
|---|---|
| ![原创导演提案](docs/images/v2/film.jpg) | ![研究报告](docs/images/v2/economy.jpg) |
| 用幕布合拢的速度剪掉一个人。 | 把平均数和中位数放到同一把尺上。 |
| ![铁路档案组图](docs/images/v2/photo.jpg) | ![十二小节蓝调](docs/images/v2/blues.jpg) |
| 顺着灯光找人，最后读到他的名字。 | 先找出第九小节，再听和弦变化。 |

[原创绘制程序](studio/commission.cjs) · [照片与音乐来源](photo/README.md) · [实验海报](docs/images/v2/phase.jpg) · [九张设计手记](docs/images/v2/social.jpg)

### 36 秒看完制作结果

![36 秒发布片的 11 个镜头](docs/images/v2/filmstrip.png)

[动态图层与复现步骤](motion/README.md) · [逐镜分镜](motion/product.json) · [品牌规范](docs/brand.md)

## 安装

**让 Codex 帮忙**　把这段话发给有联网和本地文件权限的 Codex。

> 请检查并安装 https://github.com/leixinhao8-del/matter-deck 这个仓库根目录的 Skill，如果已经安装过，先备份同名 Skill 和自己的改动，再原位更新。读取 README，检查 Node 和 Chromium，安装所需依赖并运行 npm run demo 验证。

**自己安装**　需要 Git 和 Node.js 20 或更新版本。下面是 macOS / Linux 的命令。已有同名目录时先检查原版本，避免覆盖。

```bash
mkdir -p "$HOME/.agents/skills"
git clone https://github.com/leixinhao8-del/matter-deck.git "$HOME/.agents/skills/matter-deck" &&
cd "$HOME/.agents/skills/matter-deck" &&
npm ci --ignore-scripts &&
npx playwright install chromium &&
npm run demo
```

**检查新版**　装有检查器后，使用时每天最多检查一次 GitHub 最新稳定 Release。只提示更高版本，明确同意后才备份、下载和替换。本地改动保存在备份里，不自动合并。也可以说「帮我检查 matter-deck 版本」。[适用路径、停用与恢复](references/updates.md)。

**已装过但还没有检查器**　如果原目录是干净的 Git 克隆，确认远程地址是本仓库并且当前分支是 main，进入该目录执行 `git pull --ff-only origin main && npm ci --ignore-scripts && npm test`。如果是手动复制的版本，请先备份整个目录，再更新同一位置。新脚本依赖同级 core 目录，请保留完整仓库。

在 Codex 中打开新会话，输入 `$matter-deck`。如果没有显示，重启 Codex 后再试。已有可用 Chrome 时可以设置 `CHROME_PATH` 指向浏览器可执行文件，跳过 Chromium 下载。

> 用 $matter-deck 把我这份调研做成 6 页答辩 PPT。开头放最出乎意料的一条访谈原话，接着用一张图说明它有多普遍。标明样本量，缺数据就留作问题。我要能改字的 PPTX 和阅读版 PDF。

**只想跑示例**　也可以在任意目录克隆仓库。依赖就绪后执行 `npm run demo` 和 `npm run transit`，成品在 `dist/`。这些命令复现固定示例。制作新题目需要向 Codex 提供材料，或自行改写脚本。示例渲染不调用图片生成服务。

| 命令 | 结果 |
|---|---|
| `npm run studio` | 科学、导演提案、统计、海报、产品演示与组图，打开 dist/studio/site/index.html 体验日食 |
| `npm run photo` | 铁路档案与蓝调图文、备选封面、手机预览，打开 dist/studio/blues/listen.html 试听 |
| `node studio/identity.cjs` | 字标、Banner、模块页 |
| `npm run motion` | 先运行 studio 和 photo。需 FFmpeg 和 ffprobe。输出 36 秒与 12 秒影片，各有横竖两版 |
| `npm run verify`、`npm run check:motion` | 浏览器检查与已生成成片的轨道、解码和来源核验 |

## 哪些地方能改

PPTX 的正文、简单图形、等宽表格和单系列非负横条图是独立原生对象。复杂图解在 Office 中是可移动的图片，内部文字和线条回源文件改。交付还可选离线 HTML、PDF、SVG、PNG、JPG、总览和 ZIP。MP4 从时间线重建。没有把任意现有 PPTX 无损导入的功能。

内容判断、画面构思和复杂改稿需要 Codex 或作者。脚本负责记录来源、画布计算、排版、测量、编码和复现。安装后的示例构建不需付费素材 API。暂未验证原生 PowerPoint、Keynote、其他操作系统和真实平台压缩。

[设计方法](references/direction.md) · [项目结构](docs/architecture.md) · [验收记录](QUALITY_REPORT.md) · [更新记录](CHANGELOG.md)

## 这套方法从哪里来？

最早是一份叫《补潮》的导演提案。瓷印右边缺了一瓣。翻到最后，连瓷器没碰过的金属也升起来，补齐了那块缺口。我们把这种做法写进了 [编辑指南](references/editing.md) —— 让同一个细节在不同页上回答不同的问题。

<details>
<summary>展开看《补潮》的六张原作选页（早于 Skill，作为风格参考）</summary>

![补潮原作选页](references/matter.jpg)

</details>

## 能力和边界

**改稿时怎么查？** 说「更直观」时，先检查读者能否在图中找到关键差异。整套制作前先看有代表性的内页。可参考[艺术指导与反模板审查](references/direction.md)和[中文文案复读](references/editing.md)。用内置 `build` 导出时，`*-critique.json` 的最后一次检查会标出值得复看的措辞及相邻页的重复句式。建议只供编辑判断，不自动改写，不判断作者身份。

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
