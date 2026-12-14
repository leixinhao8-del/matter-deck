# 本地排版与检查

## 快速开始

设 `SKILL` 为本技能的实际目录。在项目中复制两个脚本，修改项目里的副本。相对路径以运行命令时所在目录为准。先输出在工作目录，核验后把成品移入用户指定位置。

```bash
mkdir -p work/editorial
cp "$SKILL/scripts/deck.cjs" work/editorial/
cp "$SKILL/scripts/example.cjs" work/editorial/issue.cjs
node work/editorial/issue.cjs work/editorial/issue
```

原样运行会得到四页《一张纸，八页》示例。它展示了折痕从拼版到俯视再到翻页的过程。换主题时重新写文字和插画，删掉示例专属页脚。完整例子见 [example.cjs](../scripts/example.cjs)。通用代码见 [deck.cjs](../scripts/deck.cjs)。

需要 Node、Playwright 和 Chromium。脚本会查当前项目、Node 模块搜索路径和 Codex 随附的 Node 依赖，优先用本机 Mac 的 Chrome，可设置 CHROME_PATH 指向其他可用的 Chromium 可执行文件。PPTX 另需 pptxgenjs 4。脚本不自动安装软件，不需要图像 API 或在线字体。环境缺依赖时使用已有等效工具，说明实际导出的版本。

## 可用接口

- `new Page('目录页名','#RRGGBB')` 生成 1920 × 1080 逻辑页。位置以左上角为原点。图层依次叠加。
- `page.text(x,y,w,'文字',size,'#RRGGBB',{face:'Songti SC',leading:1.5,align:'left'})` 支持 bold、italic、left/center/right。请用显式换行符 `\n` 编排断句，默认不自动折行。高度按行数 × 字号 × leading 分配。大号中文留出字面上下空间。另留少量横向余量给办公软件字体差异。
- `page.art(x,y,w,h,svgString,'图意')` 接受自行编写的完整 SVG 字符串，根节点需有 xmlns 和 viewBox。动态文本先用导出的 esc 转义。图解中的重要标签请另用 text，便于改字。SVG 内的字随插图输出。
- `page.image(x,y,w,h,localPath,'图意','contain')` 以原比例放置本地 JPG、PNG 或 SVG。可选 cover 居中裁切，裁切后复核关键部位。位置和大小属于各自图层。色值用六位十六进制。
- `await build('work/name','文档标题',pages,['html','pdf','pptx'])` 最后一个参数可只选所需格式。省略时导出三种。为每次任务选新文件名。脚本先校验画布边界，再在浏览器检查文本框越界、文字框相交与翻页，发现异常会报错。报错时可能已写出 HTML，旧版 PDF、PPTX 也可能还在，不能直接交付。
- PPTX 宽屏，文字是独立文本框。插图和照片各自输出为两倍分辨率的 PNG 对象。需要图形逐点可编辑、可重算的图表或可改行列的表格时，改用原生对象。浏览器的 SVG 保持矢量，PDF 的矢量保留取决于浏览器。网页支持目录、方向键、Home、End 与滑动，全屏取决于浏览器权限。

## 技术检查之外

没有自动检查能判断图意是否合适。逐页查看合成效果，特别是文本与图层互相遮挡、图内文字和照片裁切。大体量照片先按实际像素准备副本，避免多次嵌入原片拖慢浏览器。PPTX 在另一台电脑可能替换字体。可用以下命令单独渲染办公版，和浏览器版逐页比对。若没有办公软件，区分结构检查和实际渲染结果。

```bash
mkdir -p work/office
soffice --headless --convert-to pdf --outdir work/office work/editorial/issue.pptx
```

两份 PDF 分开放置，避免相互覆盖。用可用的 PDF 工具逐页看图，检查页数与正文。编辑要求高时还要打开 PPTX 包核对文本框、图片或图表对象。对外只交付需要的文件。

## macOS 上办公预览里中文消失时

测试时，macOS 上的无头 LibreOffice 曾把宋体、苹方全换成 Linux Libertine。PDF 能提取中文，实际画面却空白。可用 [office_preview.py](../scripts/office_preview.py) 临时关联已安装的所需字体。需要 Python 3、soffice 和 fc-match。最后的字体参数按实际文件调整，检查输出的匹配名称，避免误用回退字体。脚本只影响本次预览，使用独立临时配置，不分发字体。

```bash
python3 "$SKILL/scripts/office_preview.py" work/editorial/issue.pptx work/office-check 'Songti SC' 'PingFang SC' 'Baskerville'
```

指定新的检查目录。重新看导出的每一页，即使脚本报告成功，也要确认字形实际可见。
