# 2026-12-14 · 基线与架构取舍

GitHub main、v1.0.0、本地 main 同为 dfd62e97fa7df8579e7e1f4a603a5f985e677234。起始状态干净。独立分支 dev/matter-2，保留 baseline/v1.0.0、所有原作和本地源归档。

核查 README 中英文、授权、主指令、编辑和构建指南、提示词、agents、安装锁、排版脚本、两个示例脚本、HTML 预览与 PDF、PPTX 图文对象、Office 复核工具和四项测试。用 npm test、node scripts/example.cjs dist/baseline/paper、node scripts/transit.cjs dist/baseline/transit 重跑。两套八张 PDF 逐页栅格与已发布文件像素相同。见 [记录](v1.txt)。

![v1](baseline.jpg)

值得保留的是 Page 顺序图层、代码插图、可读字阶、独立文本和离线交付。问题在于 1920×1080 分散在元素边界、CSS、播放缩放和 PPT 比例。导出前直接写 HTML，失败会留下混版。文本靠手动换行，重叠只有一种判断，图表进办公室软件后只是图片。采用兼容入口，保留字阶和原示例，在一个页面模型上拆出坐标、布局、浏览器输出、Office 和审稿。每次构建只用一种尺寸，同题不同媒介重新编排。

第一轮实查七个项目。Guizang 设计令牌与社交检查、blisse 颜色分工、siril9 按任务分流、EpicInfographics 先找证据和隐喻再检查成图、Design Buddy 细分工具、Master Slide 的预检契约都值得借鉴。采用共享数据、显式例外、分阶段审查，不引入第三方模板。详见 research。
