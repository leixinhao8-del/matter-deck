# Matter Deck 验收记录

基线为 [v1.0.0](https://github.com/leixinhao8-del/matter-deck/tree/v1.0.0)。测试环境为 macOS、Apple Silicon、Node 26、Chrome、LibreOffice 和 FFmpeg。早期构建日志保留当时的内部版本号，产品片与发布组图以本次复测文件为准。

Windows PowerPoint、真实手机和社交应用压缩仍需复查，尤其要看中文换行、原生图表、字幕和图片压缩。

## 交付范围

静态主序列 13 组 51 页。统计包含试稿、独立海报及产品备用封面，不代表 51 张不同设计或 13 个不同选题。四份 PPTX 共 19 页。另有摄影与蓝调的备选封面、摄影印样与跨页、品牌识别、离线网页、蓝调试听、两条有声短片的横竖版和一个静音短样。源工程保留 v1 案例与测试。

| 题目 | 真实输出目录，在本机构建后的 dist 下 | 审核重点 |
|---|---|---|
| 日食课堂与同题三案 | studio/science 5 页、lab 3 页 | NASA 近似值、角度、光路和安全提示 |
| 导演提案 | studio/film 4 页 | 原创分镜的幕缝、人物和空厅连续性 |
| 收入解读 | studio/economy 5 页 | 国家统计局 2024 公报、统计量与分组、原生工作簿 |
| 铁路档案 | studio/photo 6 页 | 9 张公有领域档案中选 8 张、保护区与出处 |
| 十二小节蓝调 | studio/blues 5 页和 listen.html | 30 秒原创和弦练习，史料与练习分开 |
| 实验海报 | studio/phase 1 页 | 频率相差 1 Hz 的图形演绎，不作听觉测量 |
| 日食跨媒介 | studio/eclipse 5 页、poster 1 页、site/index.html、motion/eclipse | 同一素材分别做 PPT、手机、入口海报、交互与动态解释 |
| 产品发布 | studio/launch 5 页、social 9 页、social-b 1 页、print 1 页、identity、motion/product | 产品用自己的案例、图解和真实网页操作说明设计取舍 |

可选的离线案例包生成后可直接打开 index.html。展示文件放在 studio 和 motion，源码放在独立的 matter-deck 目录。源码构建默认写入自己的 dist。安装见 [README](README.md)，自定义项目见[接口](references/build.md)，镜头与音频见[视频工程](motion/README.md)。面向发布的图文和视频文案在[发稿草案](docs/social.md)。

## 状态与验证

| 能力 | 判断 | 证据与边界 |
|---|---|---|
| 原有功能 | 已实现且测试通过 | 两套旧例 8 页 PDF 回归，与基线在相同栅格设置下逐像素相同。[原版](docs/audit/BASELINE.md) |
| Sense、DNA、Narrative | 已实现但尚未充分验证 | 结构化记录、缺来源提示、重复项、引用、目标和页序检查，覆盖不同题材。事实真伪和主次仍需模型或编辑者判断 |
| Lab | 已实现但尚未充分验证 | 同一日食简报实际画出剖面、连续印样、纸片实验各一页。程序检查三个结构字段存在差异，不判断创意水准 |
| Layout、Visual | 已实现且测试通过 | 七类尺寸含自定义、边界拒绝、出血说明、旋转、焦点裁图、图解和排版。文字测宽重排通过，未覆盖复杂竖排和多语种混排 |
| Critic | 部分实现 | 浏览器预检与折行返工，检查文本对撞、字框、图表边界和安全边距。没有通用图片语义检测或自动重写器。[独立首审](docs/audit/independent.md)和[修订记录](docs/audit/critique.json) |
| Transform | 已实现但尚未充分验证 | 日食五种媒介、产品发布案例。程序可指出哪些显式引用受证据修改影响，无法发现所有手写复述。新媒介需要重新写构图 |
| Photo | 部分实现 | 印样、SHA-256、提色、时间顺序、裁切保护、跨页、11 张手机预览与封面对照。人工标注主体，不自动识别人脸、近似重复或美学优劣 |
| Deck、Social、Poster、Render | 已实现且测试通过 | 51 页 PNG/JPG/SVG、PDF 与离线 HTML，定制分辨率与 ZIP。A4 PDF 约 594.96×841.92 pt。无 CMYK 印前保证 |
| Office | 已实现但尚未充分验证 | 按 XML 统计 87 个独立文字框、21 个图片对象、1 张原生表、1 个原生横条图并核验五个数据和内嵌 xlsx。LibreOffice 回读 19 页，Office 图例、条长占区和字距与浏览器版有差异 |
| Motion | 已实现且测试通过 | 本机横竖构图、关键帧、真实交互状态、动态排版、原创 PCM、封装与完整解码。特定产品需单独编排，内置音轨上限 36 秒 |
| 自动生成任意新题材、通用母版导入、复杂统计图全原生、云端服务 | 未实现 | 需要 Codex 或编辑者撰写项目。无账户、计费和自动发布 |
| 其他环境 | 当前环境无法验证 | 原生 PowerPoint、Keynote、Windows/Linux 完整流程、实体投影与打样、社交应用转码和真人偏好 |

## 怎么验收的

本轮更新补充了原版案例入口的回归测试。离线案例页在 390px 和 1440px 两种视口各检查了 123 个本地引用。

1. [全新副本日志](docs/audit/clean-build.txt)记录 当时的 29 项单测、示例、离线浏览器、六种额外尺寸和 2 倍位图导出。通过本机 npm 缓存安装，不代表所有网络情况。测试程序首次找错视频目录，纠正后发现产品海报沿用了修改前的行距，已单独固定并重建。最终同机 51 张编号 PNG 全部字节一致。收入和摄影 11 页也能直接从 layout 数据复现。
2. [静态回读明细](docs/audit/inspection.json)逐页比较浏览器 PNG 与 PDF 栅格，最高单页平均通道绝对误差 2.838/255。该数值受字体抗锯齿影响，不能证明构图好坏。13 组主序列末轮预检没有未处理的错误。Office 预览分别见[科学](docs/audit/final-science.jpg)、[收入](docs/audit/final-economy.jpg)、[电影](docs/audit/final-film.jpg)、[产品](docs/audit/final-launch.jpg)。图解在 PPTX 中为独立位图，内部标签回源文件修改。
3. 作品缩略图、分镜表和各页实物按组复看。独立模型对六组 23 张稿件提出修订。另有摄影、蓝调共 11 张 375px 浏览器截图和 180px 封面对比。日食交互页在 1440、390、360px 断网运行，验证模式切换、页码、放大关闭与 90%、100%、108% 三种圆心对齐。现场投影与真人可读性仍需实际复核。
4. 产品片 36 秒、日食片 12 秒。各自为横 1920×1080、竖 1080×1920，24 fps，H.264、BT.709、AAC 双声道与可切换中文字幕。四版共解码 2304 帧，核对输入哈希、音量和字幕。响度约 −16.13、−16.52 LUFS，峰值 −2.69、−3.48 dBTP。另用 Chrome [全长静音播放](docs/audit/playback.txt)，本次四版均抵达片尾且记录掉帧为零。视觉审查用完整时间范围内每秒三帧和所有镜头首尾的接触表，另看每镜大图。没有逐帧人工听看，未做多设备听感测试。记录见[产品横](docs/audit/product-landscape.json)、[产品竖](docs/audit/product-portrait.json)、[日食横](docs/audit/eclipse-landscape.json)、[日食竖](docs/audit/eclipse-portrait.json)。

## 与旧版、同类方法的区别

原来的可编辑文字与图解继续保留。同一事实可以在课堂、手机和交互中按不同顺序讲，且能回到证据与图层修改。日食让这种差别最直观。铁路组图的价值在选片和视线，收入报告则最容易检验实际可编辑范围。

[调查](research/COMPETITIVE_ANALYSIS.md)覆盖指定七个仓库与扩展样本，总计 22 个仓库、69 个文件。借鉴归藏的实际边界测量、Blisse 的颜色职责、Siril9 的试样审查、Master Slide 的证据与交付约定、Epic 的定量图解思路、Design Buddy 的分工。独立编写 Page 兼容层、项目数据、证据追踪、裁切约束、案例构图、动效程序与合成声音。浏览器排版和 PDF 借助 Chromium，自动化依赖 Playwright，PPTX 使用 PptxGenJS，压缩用 JSZip，编码用 FFmpeg。[权利说明](RIGHTS.md)

[五题同稿](benchmarks/README.md)留下 25 张图和全部退出记录，比较的是固定内容、排版与尺寸的渲染。三种外部入口中一项产品题写图后退出 2。两版 Matter 单次五页导出 3.82 秒和 2.11 秒，不能视为稳定提速。没有相同代理模型、同预算下完成五套独立设计，未测 token 用量、开放设计偏好或品牌传播。不能据此给完整 Skill 排名。

相对单一截图入口，这套流程可直接同时检查原生数据、移动阅读、真实网页和动态输出。相对成熟演示工具，复杂原生图表、母版、跨平台字体验证和无障碍体验仍弱。图表颜色和标签要在目的软件里再看。小红书图中嵌套的整页示例适合比较构图，细字需打开对应原稿。产品片的三个网页状态为操作后捕捉的画面，不是连续录屏。

## 资源与复测

已安装依赖约 26 MB，不含浏览器。带版式、图像和印样的静态工作稿约 81 MB。产品片本轮编码横版约 20 秒、竖版约 27 秒，限本机本次。未计创作、审稿、安装、全部调用成本或峰值内存。没有调用付费媒体服务。运行者需能使用 Node、浏览器及可选视频环境。

```sh
npm ci --ignore-scripts
npm test
npm run demo
npm run transit
npm run verify
npm run studio
node studio/test-site.cjs
node studio/identity.cjs
npm run photo
python3 scripts/audit.py
python3 benchmarks/verify.py
npm run motion
npm run check:motion
node scripts/playback.cjs
python3 motion/contact.py dist/motion/product --playback
python3 motion/contact.py dist/motion/eclipse --playback
```

上述命令在仓库根目录执行。Office 预览另按[说明](references/build.md)在全新目录运行。回归需要保留 v1 基线。要重建线下展示目录，先生成主作品，再用 `node motion/render.cjs motion/minute.json --both` 生成静音短例，确保仅含允许展示的案例，执行 `python3 scripts/gallery.py 新目录` 和 `node scripts/check-gallery.cjs 新目录`。不要在含私人任务的工作区直接打包。

下一轮优先在 Windows PowerPoint 和实际手机上试读，再做相同模型与工时的独立设计对测。之后优先改进跨页数据引用、近似图去重和原生图表范围。
