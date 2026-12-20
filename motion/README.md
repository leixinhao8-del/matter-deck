# Matter Motion

两个定制作品和一个可改图层的小例子。全部按帧计算 Canvas，Playwright 控制浏览器，FFmpeg 合成 H.264、AAC 与可开关的 mov_text。无需远程媒体服务。时间基准是 24 fps，横版 1920×1080，竖版重排到 1080×1920。先按[安装说明](../README.md)装静态依赖，再检查 ffmpeg 和 ffprobe 在 PATH 中，且包含 libx264 与 AAC 编码。预览表另需 Python 3 和 Pillow。

## 复现

从仓库根目录运行。命令会更新 dist 下对应的导出目录。自定义项目可用 `--out 新目录` 分开保存。

```sh
npm run studio
npm run photo
node motion/capture.cjs
node motion/render.cjs motion/product.json --both
node motion/render.cjs motion/eclipse.json --both
npm run check:motion
python3 motion/contact.py dist/motion/product --playback
python3 motion/contact.py dist/motion/eclipse --playback
```

`motion/capture.cjs` 在 1440×900 与 480×850 的离线浏览器中点击真实的演示、组图和海报按钮，保留六幅截图、操作坐标与文件指纹。成片重放这些状态，未拍摄鼠标连续运动。网站或素材有改动时，先更新图稿和网站，再重新捕捉。`product.json` 是产品片的简报与分镜，逐镜的 frames、action、caption 指定时间、动作、字幕。`product.js` 负责编舞。`eclipse.json` 和 `eclipse.js` 用同一份 [日食证据](../studio/solar.json) 推算角度。`dist/motion/作品名/` 中的两个方向各有 MP4、关键帧文件夹、时间轴和核验结果。字幕可另取 captions.srt。

## 镜头表

| 时间，秒 | 产品片 | 读者要看见的变化 |
|---|---|---|
| 0–2.42 | 输入给 Codex 的要求 | 一份日食资料要做成哪三样东西 |
| 2.42–6 | 成品依次入画 | 5 页 PPTX、5 张手机图文和 1 张海报 |
| 6–9.58 | 光路、印样和纸片 | 同一问题的三种讲法 |
| 9.58–13.21 | 横向纸带，竖屏改纵向 | 先提问，后分析 |
| 13.21–16.79 | 纸张错拍进场 | 手机每屏要能自读 |
| 16.79–19.21 | 从局部光环拉远 | 远看只剩轮廓 |
| 19.21–22.79 | 真网页按钮状态切换 | 同一份材料的三种出口 |
| 22.79–26.42 | 档案原图落到封面 | 照片先于文字 |
| 26.42–30 | 电影、经济、蓝调分拍出现 | 三种主题组织方式 |
| 30–33.17 | 展示产品自己的发布件 | 纸缘排成六条斜线 |
| 33.17–36 | 字标与仓库地址落定 | 把链接交给 Codex 安装 |

日食片 0–2.83 秒用遮挡设问，2.83–7.92 秒比较视角，7.92–12 秒比较全食和环食并提示安全。图示大小、距离和运动时间均非实测。

## 改成自己的作品

复制 [minute.json](minute.json)，保留 id、fps、assets 和 scenes。每个镜头以帧数定长，start 包含、end 排除。用 text、rect、disk、line、image 和 curve 图层，位置按横版像素填写，在 vertical 覆盖竖版位置、字号或路径。keys 按帧递增，支持 linear、smooth、out、in、sine、hold 和 expo。单镜测试可先用 `node motion/render.cjs motion/minute.json --both --preview`，去掉 --preview 导出 6 秒静音样片，--draft 可快速看半分辨率。verify 只验证全尺寸双版。自备图片写相对于分镜文件的位置，路径必须在项目内。定制 paint 函数需要专门编写 JS。没有通用网站自动录制器或配音服务。

[score.cjs](score.cjs) 从正弦振子、包络和固定种子的噪声生成原创 48 kHz 双声道 PCM，无外部采样。`audio` 设为 `matter-score` 时支持最长 36 秒，较长作品需另行配乐。时间线最长 300 秒。源码遵循 MIT，示例成片与配乐见 [权利说明](../RIGHTS.md)。社交平台可能丢失软字幕，另附 SRT。完整解码、音量、源文件哈希、镜头与字幕检查都不能代替观看。
