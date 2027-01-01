# 胡启岩 · Rancho Hu

[中文版](https://www.lanche.website/rancho/zh) · [English](https://www.lanche.website/rancho/en) · [公开作品目录](https://github.com/RanchoNICEGUY/rancho-projects) · [素材与许可](NOTICES.md)

我从 16 岁开始独立创业，为个人和小团队做网站。这里有六件作品的操作实录、20 条项目与资料记录，以及九个专为本站设计的交互示例。

## 在本机运行

使用 Node.js 22.13 或以上版本和 npm。在仓库根目录执行下面的命令。

```sh
npm ci --ignore-scripts
npm run dev
```

打开 [本机中文页](http://127.0.0.1:43192/rancho/zh) 或 [本机英文页](http://127.0.0.1:43192/rancho/en)。默认端口是 43192，可用 `PORT` 更改。按 Ctrl+C 关闭。修改站点文件后重新构建。资源路径或路由有增减时，请重启本机预览。

## 怎样浏览

- [字符雕塑](https://www.lanche.website/rancho/zh#ascii)在三叶结、五瓣花和螺旋贝之间自动变形。指针和滚动会改变视角。
- [项目全览](https://www.lanche.website/rancho/zh#catalog)列出 20 项作品与资料。封面和文字分列，每行用 40 × 40 的标记区分项目。悬停或用键盘聚焦项目，能看到有实图的封面从像素块逐步变清晰。手机上轻点预览图，也可以选择「原图」。
- [39 个组件](https://www.lanche.website/rancho/zh#widget-lab)随滚动展开、汇聚成一个点，再引出下一节的字符标题。每个组件都能打开原件。可用键盘跳过该段。
- 首屏的暂停键可以关闭身份轮换、字符动画和滚动动效。跟随系统「减少动态效果」时，经历中的图片与文字直接相邻，作品可用前后按钮、方向键和横向手势切换。
- [作品精选](https://www.lanche.website/rancho/zh#work)随浏览器纵向滚动推进，向上滑可回看。点击画面能看原图、对照两种工作状态，或在新标签页打开。触屏可在原尺寸画面内拖动。
- 桌面将指针移入展廊画面或用键盘聚焦，触屏停留片刻，即可看到界面和一遍操作实录。可暂停、继续、重播或放大。暂停后其余作品改为手动播放。系统减动效或浏览器报告节省流量时，仅在点击后加载实录。
- 句间、遮页、日语词汇课件提供独立标注的新版预览。展廊放大后可在原版和新版之间切换，线上按钮仍打开原版。
- [九个演示](https://www.lanche.website/rancho/zh#catalog)展示制卡、练题、函数绘图、时钟、院校比较、图片转换、计时、模板和课件导出。例如[日语词汇课件](https://www.lanche.website/rancho/zh#project-vocabulary)能把词表保存为一词一页的 PPTX。
- [联系我](https://www.lanche.website/rancho/zh#links)列出社交平台，欢迎私信聊网站、视频、出海和软件。预约按钮暂未开放。Anki 的邮箱和企业微信仅用于产品帮助。
- [联系我](https://www.lanche.website/rancho/zh#links)列出我使用的社交平台。通话预约暂未开放。Anki 产品支持邮箱与企业微信仅用于产品帮助。

## 工程结构

| 路径 | 用途 |
| --- | --- |
| `src/page.mjs`、`src/profile.mjs` | 双语入口、人物信息、结构化数据和本地资源 |
| `src/story.mjs`、`src/parts.mjs`、`src/certificates.mjs` | 个人经历、学习、工作方式、证书和联系 |
| `src/exhibition.mjs`、`src/content.mjs` | 六件精选作品、九个演示的资料及真实入口 |
| `static/rancho/story.js` | 沿成长线滚动、组件汇聚、标题字形、镜片折射和动效偏好 |
| `static/rancho/folio.js`、`src/editions.mjs` | 独立封面、真实界面、目录筛选与联系方式 |
| `src/marks.mjs` | 目录中的项目标志及小图形 |
| `static/rancho/stage.js` | 原创曲面投影、WebGL、Canvas 2D 后备绘制、静态图片与大图查看 |
| `static/rancho/playback.js` | 按实际时间戳合成操作实录、调整特写取景、控制播放和查看原图 |
| `static/rancho/demos/` | 按需加载的浏览器演示 |
| `src/manifest.mjs`、`scripts/build.mjs` | 文件清单、固定依赖、版本化构建 |
| `publication/` | 本机构建输出，未纳入 Git |

首屏使用原头像的无损 WebP，构建时将共享样式合并到 `site.css`。接近作品区时，页面会加载一张 33 KiB 的印版合图。快速滑过目录时先取出当前作品的画面，等同一幅高清插画就绪后再原位换上。即使两张图都无法载入，仍可查看原始截图。

`letters.js` 用投影、深度缓冲与字形图集绘制实时字符曲面。首帧由同一算法输出静态文本，画布不可用时仍可见。组件图接近视口时加载，打开原件前不嵌入外站页面。

页面用静态 HTML 提供正文和链接。GSAP 与 ScrollTrigger 读取滚动进度，画面以原生 sticky 定位。离开展厅时停止绘制。无脚本时保留全部作品介绍、产品页面、源代码链接及截图。Blackmagic Design 认证按需从原站打开。

`npm run build` 只接收公开清单中的普通文件。每次构建用输入内容计算版本，样式、主脚本、动态模块、字体和图片携带同一个版本参数。入口按 `/rancho`、`/rancho/zh` 和 `/rancho/en` 提供，资产前缀固定为 `/rancho/assets/`。只将 `publication/` 作为静态目录。原站产品、博客和证书由各自入口提供。

## 验证

```sh
npm run build
npm test
npm run check:ui
npm run check:motion
npm run check:reels
npm run check:studies
```

浏览器检查使用 Playwright Chromium 或本机 Chrome。可通过 `BROWSER_PATH` 指定可执行文件。缺少浏览器时，可执行 `npx playwright install chromium`。设置 `RANCHO_EVIDENCE` 为输出目录可保存检查记录和画面。默认验证在本机临时端口完成。

- 单元测试覆盖双语链接、许可说明、可访问的静态内容、构建与端点、练习题状态、导出文件和分享元数据。
- `check:ui` 实际操作九个演示，验证图片和演示文稿下载、暂停、语言切换、键盘焦点、脚本延迟时的首屏稳定性、无脚本导航，并用 axe-core 检查 WCAG 相关规则。
- `check:reels` 实际播放中英实录，检查首屏请求、减少动态效果、暂停与恢复、图像放大和产品详情。建议另行回放或在浏览器复看每个取景范围。
- `check:motion` 在桌面和触屏模拟视口核对滚动方向、投影、手势、原图载入及系统偏好切换。动效是否自然、文案与作品能否看清，仍需回放实录判断。
- `check:studies` 核对三种字符形态、目录筛选、真实组件链接、组件与标题之间的轨迹，以及暂停和减动效时的静态呈现。
- 更新分享图时先构建，再运行 `node scripts/share.mjs`，检查两张 1200 × 630 的 PNG，最后重新构建。生成器只使用本仓库的真实头像、标题、字体和项目界面。

## 项目边界

网页示例与原生应用分别实现。AP 练习使用自编题，院校和数值为合成示例。RealCalc 的 Mac 发行版需要 Apple Silicon、macOS 15 或更高版本与使用者合法持有的 ROM。文件转换器展示本机版本，当前没有签名发行包。Nice Clock 的原始创意署名、作品截图和依赖许可详见 [NOTICES.md](NOTICES.md)。
