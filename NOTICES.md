# 来源与署名

站内的真实产品画面、原站头像和标志用于展示胡启岩的作品与公开账号。九个网页交互示例独立实现，演示数据与原项目分开维护。各作品的授权范围请查阅相应项目，产品和平台标志归各自权利人所有。

页面中的 `person/rancho.webp` 是原站 `person/rancho.png` 的无损 WebP 编码，保留原尺寸和所有像素。结构化资料继续引用原 PNG。

## 网站随附文件

| 文件或作品 | 来源与条件 |
| --- | --- |
| `fonts/manrope-latin.woff2` | [Manrope 可变字体](https://fonts.gstatic.com/s/manrope/v23/xn7gYHE41ni1AdIRggexSvfedN4.woff2)，[Google Fonts 源与许可](https://github.com/google/fonts/tree/main/ofl/manrope)，保留随附 [SIL Open Font License 1.1](static/rancho/fonts/OFL.txt) |
| `logos/git.svg` | [Git 标志](https://git-scm.com/community/logos)，Jason Long 设计，原样使用，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。Git 名称和标志归 Software Freedom Conservancy, Inc. 所有 |
| `logos/html5.svg` | [W3C HTML5 标志](https://www.w3.org/html/logo/)，原样使用，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `logos/css.svg` | [CSS Next 社区组](https://github.com/CSS-Next/logo.css/tree/48f24dccd4e169118d17bab998c3d276e95167df)，黑底单色原图，[CC0 1.0](https://github.com/CSS-Next/logo.css/blob/48f24dccd4e169118d17bab998c3d276e95167df/LICENSE) |

上表路径相对 `static/rancho/`。图形用于辨认技术，不表示认证、赞助或合作关系。

## 运行依赖与图片

- [GSAP 3.15.1](https://www.npmjs.com/package/gsap/v/3.15.1) 的核心和 ScrollTrigger 用于本站动画。构建时从锁定依赖提取浏览器文件，保留版权声明，适用 [GSAP 标准许可](https://gsap.com/standard-license)。
- [Instrument Serif](https://github.com/google/fonts/tree/main/ofl/instrumentserif) 拉丁字符斜体取自 [@fontsource/instrument-serif 6.0.1](https://www.npmjs.com/package/@fontsource/instrument-serif/v/6.0.1)。构建时将 [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/instrumentserif/OFL.txt) 与字体一起放入 `assets/fonts/`。
- 原站头像及 Anki 小工坊的标志和实图来自[胡启岩的原站](https://www.lanche.website/?legacy=1)。公开头像副本仅移除了 XMP 元数据，压缩像素数据未变。其余作品画面截自各项目的公开界面或使用演示数据的本地候选版本。图中版本与平台见作品说明。两张分享图由本站排版生成。第三方内容和个人素材未授予一揽子再分发许可。
- GitHub、哔哩哔哩和小红书标志取自 [Simple Icons](https://github.com/simple-icons/simple-icons) 的 [CC0 图标集](https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md)。YouTube、TikTok 标志来自 [Iconify 的 Logos 集](https://icon-sets.iconify.design/logos/)（[CC0 1.0](https://github.com/gilbarbara/logos/blob/main/LICENSE.txt)）。快手标志来自[快手官方素材库](https://www.kuaishou.com/official/material-lib)。仅在对应公开账号链接中展示。商标使用仍需遵循各品牌规范。

## 演示内容

- [AP Exam Room v1.1.0](https://github.com/RanchoNICEGUY/ap-exam-room/releases/tag/v1.1.0) 的三套公开演示（demo_calc_bc、demo_stats、demo_csa）可从作品链接访问。本站使用另外编写的九道原创练习题，无原项目题库、试卷、第三方引擎或官方试题。本项目与 College Board 无隶属关系。
- [日语词汇幻灯片](https://github.com/RanchoNICEGUY/JAP_to_ppt) 链接到完整网页工具和项目来源。本站的 Office Open XML 打包及导出器独立实现，不含原项目文件、外部脚本或课件。
- [Nice Clock](https://github.com/RanchoNICEGUY/Nice-clock) 的时钟构思源自 elN4ch0 与 Arglin 在 Desmos 创作的 Clock in a Clock。此处用相邻方格边界独立绘制，不包含原生 Swift 项目代码或原公式。交互版读取访客设备时间。
- [RealCalc v1.0.0](https://github.com/RanchoNICEGUY/RealCalc/releases/tag/v1.0.0) 面向 Apple Silicon 与 macOS 15 或以上版本，需自备合法 ROM。网页互动示例只提供独立函数绘图，不包含模拟器、固件或按键音。
- [句间](https://github.com/RanchoNICEGUY/cue-between)与[遮页](https://github.com/RanchoNICEGUY/opaque-frame)展示真实工具界面，并提供使用、说明短片和源码入口。短片由原项目托管。
- 原站公开的调色、剪辑和特效合成证书按需打开。证书图像及签发方标志未随源码再分发。DaVinci Resolve 是 Blackmagic Design 的产品。
- 组件室中的组件归各作者所有，使用条件请查阅相应条目。LC Learning 的 11 套原创模板选集按 CC BY 4.0 提供，站内模板展厅另列 15 套，适用各自的许可。

## 开发工具

[Playwright](https://github.com/microsoft/playwright) 和 playwright-core 的许可为 Apache-2.0，[axe-core](https://github.com/dequelabs/axe-core) 的许可为 MPL-2.0。版本锁定于 `package-lock.json`。这些工具只用于绘制、截屏和验收，不在访客页面运行。源码审查副本不打包依赖目录或浏览器二进制。
