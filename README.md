# Rancho Hu · 胡启岩

[中文作品站](https://www.lanche.website/rancho) · [English](https://www.lanche.website/rancho/en) · [项目与授权](NOTICES.md)

![立体作品浏览器与海边灯塔](static/rancho/share/rancho-zh.png)

我把平时为学习、整理文件和做网站写的小工具收进一台可以翻页的作品浏览器。桌面上，滚动目录就能看到实际示例的截图。手机上，可以左右轻扫封面，点开试用。键盘支持方向键和 Escape，也可以关闭自动轮播。

## 试用作品

| 项目 | 在浏览器里可以做什么 |
| --- | --- |
| [Anki 小工坊](https://www.lanche.website/rancho/zh#project-anki) | 翻看自编记忆卡片，前往原工具制作卡包 |
| [AP 模考室](https://www.lanche.website/rancho/zh#project-exam) | 试做三科共九道原创练习，标记、复查、核对解析 |
| [RealCalc](https://www.lanche.website/rancho/zh#project-calc) | 调参数画函数图。原生版本需 Apple Silicon、macOS 15 或更高版本和自备合法 ROM |
| [Nice Clock](https://www.lanche.website/rancho/zh#project-clock) | 看 144 个小表盘拼出本地时间或 UTC。原始构思来自 elN4ch0 和 Arglin 的 Desmos 作品 |
| [UniData Atlas](https://www.lanche.website/rancho/zh#project-atlas) | 在地图上比较两所虚构院校 |
| [文件转换器](https://www.lanche.website/rancho/zh#project-converter) | 将内置插画重新编码为 PNG 或 JPEG 并保存 |
| [组件室](https://www.lanche.website/rancho/zh#project-widgets) | 调整、启动和暂停专注计时器 |
| [Anki 卡片模板](https://www.lanche.website/rancho/zh#project-templates) | 对比问答卡和填空卡 |
| [日语词汇幻灯片](https://www.lanche.website/rancho/zh#project-vocabulary) | 输入词表、调整字号和课次，导出可编辑的 PPTX |

每件作品的网页示例都能在本地运行。部分链接会打开独立项目或发布说明。百度网盘上传值守脚本仅链接到源仓库。当前版默认只观察，不会关机。只有显式启用 `--retry` 才会尝试重新上传，每次运行最多 3 次。旧版可能自动恢复上传或关机，请先更新再使用。

## 本机运行

需要 Node.js 22.13 或更高版本。生成网页和启动预览只需 Node 内置模块。

```sh
npm run dev
```

打开 [中文](http://127.0.0.1:43172/rancho) 或 [English](http://127.0.0.1:43172/rancho/en)。按 Control + C 停止。预览只监听本机回环地址。

`src/content.mjs` 保存双语项目介绍和入口。`src/scenes.mjs` 定义封面插画。`static/rancho/demos/` 保存按需载入的网页工具。修改后执行 `npm run build` 重新生成页面。

## 构建与测试

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
npm test
npm run check:ui
```

浏览器测试使用 Playwright 和 axe-core。若本机没有可用的 Chromium 或 Chrome，可运行 `npx playwright install chromium`。可将 `BROWSER_PATH` 指向兼容的浏览器，或设置 `RANCHO_EVIDENCE` 输出测试截图和检查结果。

```sh
node scripts/illustrate.mjs --only vocabulary
node scripts/proof-shots.mjs --source vocabulary
```

这两条命令分别重绘指定封面与重新拍摄中英文示例。它们会更新对应图片文件。

## 静态托管

只将 `publication/` 内的内容用于静态托管。以下是已配置的访问路径。站点不需要数据库、服务端渲染或第三方脚本。

| 地址 | 文件 |
| --- | --- |
| `/rancho` | `index.html` |
| `/rancho/zh` | `zh/index.html` |
| `/rancho/en` | `en/index.html` |
| `/rancho/assets/*` | `assets/*` |

页面语言由地址确定，切换时保留正在查看的作品和需求草稿。草稿在当前标签页中生成，只有主动复制或下载才会导出。此版本未配置收件人，网站不会代发邮件。访客的词表和需求内容都不会提交到服务器。

字体、标志和项目来源见 [NOTICES.md](NOTICES.md)。公开展示不代表向第三方授予头像、品牌或其他项目的使用权。

## 相关目录

在[更多 GitHub 项目](https://www.lanche.website/rancho#more-work)中可以查看源码或下载 ZIP。解压后打开 `index.html`。

- [Rancho Projects](https://github.com/RanchoNICEGUY/rancho-projects) 提供 8 个公开作品的中英文目录，可按用途、状态和技术栈筛选。
- [Awesome Vibe Coding](https://github.com/RanchoNICEGUY/awesome-vibe-coding) 将 185 个公开仓库按任务分类，收藏可导出为 Markdown。10 项局部实测，171 项核对了上游说明，4 项许可待核，仅供查阅。各项目的使用条件以原仓库为准。
