# 本地制作与复核

Node.js 20 以上，按仓库根目录 README 准备依赖。所有静态任务只需一个本地 Chrome 或 Playwright Chromium，不调用图片 API。进入项目工作目录，令 SKILL 指向这份仓库的绝对路径，在新文件 `issue.cjs` 中使用下列方式。保留整个源码目录，脚本依赖同级 core 代码。

```js
const path = require('node:path')
const {Page,build} = require(path.join(process.env.SKILL,'scripts/deck.cjs'))
const page = new Page('纸的两面','#FEF4CC',{preset:'social',safe:70})
page.text(80,90,920,'把纸翻过来。',102,'#121D24',{face:'PingFang SC',bold:true,leading:1.5})
page.shape(80,400,920,680,'#121D24')
page.text(120,650,810,'背面也有字。',88,'#FEF4CC',{face:'PingFang SC',leading:1.5})
build('out/v01/book','纸的两面',[page],['html','pdf','pptx','png','jpg','svg','overview','zip'],{scale:1})
  .catch(err=>{ console.error(err); process.exitCode=1 })
```

从工作目录运行 `SKILL=/absolute/path/to/matter-deck node issue.cjs`。复杂任务可在独立项目中引用 `core/project.cjs`，按 [日食材料](../studio/solar.json)、[手绘代码](../studio/solar.cjs) 和 [运行入口](../studio/run.cjs) 编写自己的文稿和图层。无需修改安装目录。

## 常用接口

画布以左上角为原点，逻辑像素为单位。同一 build 内宽高一致。deck 1920×1080、social 1080×1440、ig 1080×1350、square 1080²、story 1080×1920、a4 1240×1754。A4 输出 PDF 目标为 210×297 mm。自定义如 `{width:1800,height:900,safe:72}`，不要混用 a4 与自定义尺寸。scale 放大位图，逻辑页与最终长边上限 16384，实际内存和浏览器上限更低。

- `grid(page,12,24,96)(2,5)` 返回从第 3 栏起跨 5 栏的 x 和 w。普通图层按写入顺序叠放，支持 rotate、bleed 和 overlap。后两者须给出原因，例如整幅图出血或有意叠字。给定理由不会消除真实遮挡，必须看图。
- `text(x,y,w,value,size,color,options)` 默认手动换行。face、bold、italic、align、leading 控制字形与行距。长段可设置 `flow:true,maxLines:4` 先用浏览器测宽，改写折行后再测一次。超行或碰撞应改文案、分栏、分页或重新布局。不要只把字号缩小。跨平台字体替换会影响断行。
- `image(x,y,w,h,file,alt,'cover',{focus:[.8,.5]})` 使用本地 JPG、PNG、SVG，contain 留全图，cover 按比例填框。人物裁切另用 [Photo](../photo/README.md) 的保护区。`art(x,y,w,h,svg,alt)` 接受含 xmlns、viewBox 的静态 SVG。动态文字用 esc 转义。图中必须可编辑的文字请用独立 text。仅处理可信工程，SVG 检查不能代替安全隔离。
- `shape(x,y,w,h,color,{type:'ellipse'})` 画椭圆，默认矩形。`table(x,y,w,h,rows,{size:36,accent:'#EFEFEF'})` 使用等宽列。`chart(x,y,w,h,{labels,values,unit,source},{size:34,accent:'#13593A'})` 支持单系列非负数横条，须有正值与单位来源。讲者备注用 `speaker(text)`。参考[统计报告](../studio/commission.cjs)。
- `build(base,name,pages,formats,options)` 以 base 作文件前缀。编号图统一叫 01-cover、02-content 等，每套稿件必须使用不同目录。已完成的同名成品会被更新，旧目录里多余页不会自动删除。请用新版本目录。失败时检查临时文件及旧成果时间。zip 只打包本次导出，设计记录和源码需另外保存。
- `publish(id,work,session,formats,root)` 为 compose 的结果附上 brief、fact-registry、matter-dna、narrative 和 layout JSON。layout 存放原始图层和内嵌素材，重新导出时会重测显式 flow。图片内可能保留完整原片、EXIF 或私人信息。

## 回读和修改

```sh
node scripts/matter.cjs plan studio/solar.json science
node scripts/matter.cjs impact studio/solar.json work/revised.json
node scripts/matter.cjs render dist/studio/science/layout.json dist/round2 html,pdf,png,pptx,zip 1
python3 scripts/office_preview.py dist/studio/science/book.pptx dist/office-final-science 'Songti SC' 'PingFang SC' 'Baskerville' 'Helvetica Neue' 'Menlo'
python3 scripts/audit.py
```

第二行的 revised.json 是你修改过的材料文件。impact 对照 fact id 和内容，只能定位明确引用变化证据的页。它不会主动改稿，手写标题、插图、网站和视频中的复述要一起复核。render 只接受内嵌图片的可信 layout 数组，输出目录必须全新。更改事实优先回原始材料和绘制程序，改单页文字可以编辑 layout 副本。

预览脚本可选，需 soffice、Python 3 和 fc-match，指定字体时只在临时目录做映射。macOS 无头 Office 曾出现文字能提取却没有中文字形的情况。打开生成的预览，检查每页。audit.py 需 PyMuPDF、Pillow，按默认目录检查已生成的样本，不是通用用户文档审查器。
