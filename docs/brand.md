# Matter Deck 视觉识别

六张错开的纸从页边看过去，构成六条向前倾的线。标题统一写 Matter Deck，保留小写字母的弧线。英文用 Helvetica Neue Bold，中文用苹方，数字与代码可用 Menlo。使用环境缺字时先替换为可合法使用的本地黑体并复核字宽。仓库不附字体。

| 色值 | 用途 |
|---|---|
| #F9FF54 | 放大纸缘，提示版本和关键动作 |
| #151815 | 字、遮挡和暗底 |
| #F5F4ED | 托住作品，保留原图颜色 |

品牌元素用于工具自身。日食的金黄只表示光，蓝调的橙红提示第九小节，电影中的出口灯单独留绿。客户作品不加本产品标识。字标周围至少留出一道斜线的宽度，缩到图标尺寸时只用六条线。模块页用横向演示、竖幅组图、原始画幅、海报和视频的纸叠区分媒介。动效优先沿纸面平移，出现顺序跟随读者的视线。

运行 `node studio/identity.cjs` 获得 mark.svg 和 word、banner、modules 三套 SVG、PNG、JPG。产品封面和独立海报分别在 launch 与 print。插图源在 [brand.cjs](../studio/brand.cjs) 和 [identity.cjs](../studio/identity.cjs)。
