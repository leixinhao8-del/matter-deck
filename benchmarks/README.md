# 五题同稿 · 输出对照

2026-12-14 · [设计工具调查](../research/COMPETITIVE_ANALYSIS.md) · [取样版本与许可](../research/SOURCES.md) · [v1 基线](../docs/audit/BASELINE.md)

**固定文字和排版，五条输出路径能得到多接近的画面？** 五题逐题比较，Matter v1 与 v2 的 HTML 截图、Epic 与 Infocard 的截图解码后 RGB 完全相同。归藏截图每题最大单通道差值为 2/255。Infocard 有一条命令写出了正确的图，进程却返回失败。批量交付时应分别核对文件和退出状态。

这个实验隔离了排版之后的渲染环节。没有让模型独立读题、设计、修稿或打分，也没有受众盲测。不能用像素接近度推断设计能力或给整套 Skill 排名。

## 原稿与原图

[五题文字及来源](briefs.json) · [三个外部入口的缩略总览](probe/check.png) · [逐次记录](probe/runs.json) · [五路 RGB 哈希与所有两两差值](probe/crosscheck.json)

| 原稿 HTML | v1 | v2 | Epic | 归藏 | Infocard |
|---|---|---|---|---|---|
| [科普 · 月相](probe/inputs/science.html) | [图](probe/v1/science.png) | [图](probe/v2/science.png) | [图](probe/epic/science.png) | [图](probe/guizang/science.png) | [图](probe/infocard/science.png) |
| [商业 · 虚构账本](probe/inputs/business.html) | [图](probe/v1/business.png) | [图](probe/v2/business.png) | [图](probe/epic/business.png) | [图](probe/guizang/business.png) | [图](probe/infocard/business.png) |
| [提案 · 散场](probe/inputs/cinema.html) | [图](probe/v1/cinema.png) | [图](probe/v2/cinema.png) | [图](probe/epic/cinema.png) | [图](probe/guizang/cinema.png) | [图](probe/infocard/cinema.png) |
| [文化 · 唱片](probe/inputs/culture.html) | [图](probe/v1/culture.png) | [图](probe/v2/culture.png) | [图](probe/epic/culture.png) | [图](probe/guizang/culture.png) | [图](probe/infocard/culture.png) |
| [产品 · 概念票根](probe/inputs/product.html) | [图](probe/v1/product.png) | [图](probe/v2/product.png) | [图](probe/epic/product.png) | [图](probe/guizang/product.png) | [图，退出 2](probe/infocard/product.png) |

每题是一张中文横版短稿。内容、换行、位置、字体、色值均已指定。画布 1920×1080，正文苹方 54px，标题 106px，仅电影题标题用宋体。三个外部入口接收逐字节相同的 HTML。Matter 两版读取相同的 [Page 调用](matter/run.cjs)，由各自引擎生成 HTML，在 Playwright 中等待字体，再截取页面区域，排除底部控制栏。五条路径均保留原尺寸 PNG。RGB 比较不计透明度及 PNG 压缩差异。

## 两组计时

**外部截图。** 每格为一次进程的墙钟秒数，按题轮换启动顺序，每次最多 25 秒。中位数仅计退出 0 的运行，包含浏览器启动和脚本自带的等待。前两项调用 Playwright Chromium，第三项调用 macOS 上的 Google Chrome。浏览器和默认等待不同，结果只描述这些命令在当时的表现。

| 入口及固定源文件 | 科普 | 商业 | 提案 | 文化 | 产品 | 退出 0 | 中位秒数 |
|---|---:|---:|---:|---:|---:|---:|---:|
| [EpicInfographics](https://github.com/OrRon/EpicInfographics/blob/bf97e589df21302aacb24d9c7631393e81b9a015/skills/epic-infographics/scripts/render.mjs) · wide ×1 | 2.590 | 1.364 | 1.411 | 1.105 | 1.730 | 5/5 | 1.411 |
| [guizang-social-card-skill](https://github.com/op7418/guizang-social-card-skill/blob/64d02d435fb092d3b403455a875e842fc8f29b8b/scripts/render.mjs) · .poster，禁用嵌字 | 2.576 | 1.743 | 1.798 | 1.728 | 2.641 | 5/5 | 1.798 |
| [infocard-skills](https://github.com/shaom/infocard-skills/blob/e1121078dc305e62316221c4bc8a445a9ea14cc5/skills/editorial-card-screenshot/scripts/capture_card.sh) · 16∶9 | 4.516 | 4.145 | 5.624 | 2.392 | 14.119¹ | 4/5 | 4.331 |

¹ 保留了非零退出样本和错误首行片段。仅据此无法判断根因。该图参与像素核对，未计入成功耗时。

**Matter 整套导出。** 一次进程生成五页、三种格式，时间不含随后为比较另做的浏览器截图。每版各一次，未控制冷热缓存，不能据此承诺提速，也不能与单图时间横比。

| 版本 | 墙钟 / user / sys 秒 | 导出 | 结构检查 |
|---|---|---|---|
| v1.0.0 · dfd62e9 | [3.82 / 1.11 / 1.10](matter/v1.txt) | [HTML](matter/v1.html) · [PDF](matter/v1.pdf) · [PPTX](matter/v1.pptx) | [可访问性脚本](probe/accessibility/v1.json) |
| v2 开发样本 | [2.11 / 1.02 / 0.82](matter/v2.txt) | [HTML](matter/v2.html) · [PDF](matter/v2.pdf) · [PPTX](matter/v2.pptx) | [可访问性脚本](probe/accessibility/v2.json) · [预检记录](matter/v2-critique.json) |

两份 PPTX 共十页。逐页解包检查，每页有两个原生文本形状、零图片，标题和正文与原稿一致。[siril9 的检查器](https://github.com/siril9/presentation-skill/blob/efd899c5ddf866af2ce0001c4c9340af775d4d55/scripts/accessibility_qa.py) 在非严格模式下均报告零发现。它未验证屏幕阅读器体验、PowerPoint 实际回读或 PDF 视觉一致性。上表的截图来自 HTML。

## 怎样解释结果

| 维度 | 已知事实和证据边界 |
|---|---|
| 1 准确性 · 2 理解 | 文字保真可查。账本的 100−60＝40、120−90＝30 成立，但标题“卖得更多”容易让人误以为销量增加，原始资料只能证明销售额增加。保留原稿供复核。输入没有测试自主识别这一歧义的能力。 |
| 3 原创性 · 4 契合度 · 5 专业性 | 构图由实验作者指定，无法归功于任何渲染器。没有主观评分。 |
| 6 连贯性 · 8 多样性 | 五道独立题，沿用同一布局。无法评判跨页叙事和风格探索。 |
| 7 可读性 | 按原稿前景和背景 sRGB 相对亮度计算，对比度为 10.60∶1 至 15.40∶1。横图等比缩至 360px 宽时正文约 10px，手机阅读宜另排。没有人群阅读测试。 |
| 9 跨媒介 · 10 输出质量 | 五路 PNG 尺寸、颜色差已测。两版 Matter 均交付三格式，这项任务只改变文件格式，未测试跨媒介改写。 |
| 11 可编辑 | 两版 Matter 都保留原生文字。其他三项只测截图命令，不能将未测的 Office 功能记作零分。 |
| 12 时间 · 13 资源 | 有单次命令时间及部分 CPU 计时。未记录全流程人工耗时、峰值内存、功耗、完整硬件和浏览器版本。未调用模型生成样稿，无可比的模型用量记录。 |
| 14 门槛 · 15 稳定性 | 复测依赖见下。没有安装耗时或新手试用数据。单题单次，不能用一次失败估计故障率。 |

**相对 v1**，这组材料验证了旧接口排版兼容和新增的逐次预检记录。该稿没有触发返工，纠错能力需看[专项测试](../tests/)。**相对外部截图入口**，Matter 可以从相同的内容对象同时保留演讲页面与原生文字稿。这个差异只针对所测入口。归藏的社交版式专项检查和 siril9 的多稿试选流程值得继续对照。更多可核实的能力差异见[调查](../research/COMPETITIVE_ANALYSIS.md)。

下一轮应另设开放设计任务。固定五份原始资料、受众、目标和交付尺寸，用相同模型、工具权限、时限与修改轮数分别执行各自完整流程。保存首稿、返工和失败件，记录模型用量与工时。让评审随机顺序匿名看稿，再改一条原始数据，观察关联页面和论断能否同步修正。上述试验尚未开展。

## 核对与复现

在仓库根目录用 Python 3 和 Pillow 执行以下命令即可离线校验归档，无须第三方 Skill、浏览器或网络。

```sh
python3 benchmarks/verify.py
```

[校验脚本](verify.py)重算 25 张 PNG 的尺寸、RGB 哈希和差值，核对 15 条输入记录、样本大小、两份 PPTX 的 CRC 与文字对象。它检查数据是否自洽，不重演计时。若本地已有项目依赖、Playwright Chromium、中文字体以及完整 Git 历史，可另存一套 Matter 输出。下列命令用当前工作区作为 v2，后续版本可能与归档有差异。

```sh
mkdir -p dist
trial=$(mktemp -d dist/benchmark.XXXXXX)
git show dfd62e97fa7df8579e7e1f4a603a5f985e677234:scripts/deck.cjs > "$trial/old.cjs"
node benchmarks/matter/run.cjs "$trial/old.cjs" "$trial/v1"
node benchmarks/matter/run.cjs scripts/deck.cjs "$trial/v2"
MATTER_RESULT="$trial/png" node benchmarks/browser_probe.cjs "$trial"
```

[外部实验脚本](render_probe.py)仅供自愿独立复现。它不下载工具。先按[来源表](../research/SOURCES.md)审阅指定上游版本及依赖，在独立测试环境中按[清单](reviewed.json)的相对路径放置四份源文件。需要 macOS、系统中文字体、标准路径的 Google Chrome、zsh、Python 3 和 Pillow、Node、可被两个脚本解析的 Playwright 与 Chromium。设 MATTER_REVIEWED_TOOLS 为上述文件树根目录，MATTER_RESULT 指向尚不存在的目录，再运行 `python3 benchmarks/render_probe.py`。新结果按工具与题目分目录存放，不覆盖归档。

脚本核对四个文件的 SHA-256，使用临时 HOME 和精简环境，输入页禁止外部资源。这些措施无法隔离所有文件或网络访问，哈希也不涵盖依赖。仅使用可公开的实验材料。仓库不附外部工具或系统字体，归藏仓库的许可标记差异见[调查](../research/COMPETITIVE_ANALYSIS.md)。案例图按[权利说明](../RIGHTS.md)处理。
