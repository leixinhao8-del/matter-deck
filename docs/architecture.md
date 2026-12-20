# 设计判断和工程的分工

沿用 v1 的 Page 入口和顺序图层。v1 的固定尺寸同时出现在对象、播放和 Office 中，故先统一坐标系，再拆输出路径。原例保持不变。任务的含义由 Codex 和编辑者判断，代码将选择与画面放在一起，便于复查。项目可以离线构建，单独执行脚本不会从自然语言生成新设计。

| 阶段 | 负责的文件 | 可检查的结果 |
|---|---|---|
| Sense | core/project.cjs 的 sense | 任务、受众、场合、约束、素材权利、事实台账、重复项与缺证项 |
| DNA / Lab | dna 与 studio/solar.json | 证据、色彩、字体、构图动机、运动线索。深度模式校验三种不同结构与选中项。样稿由绘制函数真正生成 |
| Narrative | narrative | 给每个目标写一套 beats，列出页面任务、前页、过渡、事实引用。未证实事实不可作为页面依据 |
| Layout / Visual | core/layout.cjs、visual.cjs、studio/draw.cjs | 画布、网格、图层、焦点、原生数据对象、SVG 和图解 |
| Critic | core/critic.cjs、render.cjs | 测宽、两次以内预检、must 与 suggest、例外理由。独立视觉审查见 audit |
| Transform | plan → compose → publish，core/revise.cjs | 共享事实，按目标重新分配任务、构图和动作。impact 标出需重新核对的页 |
| Render | browser.cjs、office.cjs、render.cjs | 离线阅读、原生对象、印刷尺寸、单页图片及可选压缩包 |
| Photo | photo/index.cjs | 先做印样、提色、校验、排序和保护区，再由编辑选片排版 |
| Motion | motion/timeline.cjs、canvas.js、render.cjs | 独立逐帧时间线、竖版覆盖、编码与轨道核验 |

## 复做日食案例

用 [事实表](../studio/solar.json) 确认 NASA 提供的太阳、月球半径与距离。把“哪一条视线被挡住”定为课堂的视觉问题。先对照[三张试稿](images/v2/lab.jpg)。选择光路作为课堂主线，时间序列只适合大致的过程展示，纸片实验移到手机。执行 `npm run studio` 后，从 dist/studio 读取 lab、science、eclipse、poster、site。演示从影锥切入，组图让人先遮一张画，展板放大环形边缘。网站可换四种视图、翻页、放大、控制相对视直径。再运行 `node motion/render.cjs motion/eclipse.json --both`，观看一次完整遮挡。最后执行 `node motion/verify.cjs motion/eclipse.json`。

讲解尺寸取近似值。为看见差异，图解和影片扩大日月的角度差，且用二维剖面。不可拿来预测日食。未授予用户实际观测时的眼部防护保证。供教学时保留观日警告。

## 复做发布案例

运行 `npm run studio`、`node studio/identity.cjs`、`npm run photo`、`npm run motion`。试稿、成图、图集、网站和品牌资产分别在 dist/studio 的子目录中，影片在 dist/motion。`studio/brand.cjs` 从这些真实作品取图，`motion/capture.cjs` 在更新后捕获页面状态。按媒介核对是否还在解释同一个问题。替换摄影和数据时，须同步修改署名、文案、分镜、来源和证据引用。固定题材程序并非任意资料的自动模板。

## 版本维护

每个作品用自己的输出目录，每次改版新建目录。工程和发布件分开，保留工作稿及原始来源。对提交的第三方项目仅保留观察记录、固定链接、测试输入与授权可留存的输出。不要把安装包、API 凭据、用户素材目录或浏览器缓存提交到仓库。
