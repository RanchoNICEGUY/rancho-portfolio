# 来源与署名

站点中的文字、界面、程序绘制的九幅封面、交互示例和示例截屏与各原项目分开维护。公开仓库链接仅用于查证和访问。原项目的许可不延伸到整个作品站，第三方商标也不纳入本站代码授权。

## 网站随附文件

| 文件或作品 | 来源与条件 |
| --- | --- |
| `fonts/manrope-latin.woff2` | [Manrope 可变字体](https://fonts.gstatic.com/s/manrope/v23/xn7gYHE41ni1AdIRggexSvfedN4.woff2)，[Google Fonts 源与许可](https://github.com/google/fonts/tree/main/ofl/manrope)，保留随附 [SIL Open Font License 1.1](static/rancho/fonts/OFL.txt) |
| `logos/git.svg` | [Git 标志](https://git-scm.com/community/logos)，Jason Long 设计，原样使用，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。Git 名称和标志归 Software Freedom Conservancy, Inc. 所有 |
| `logos/html5.svg` | [W3C HTML5 标志](https://www.w3.org/html/logo/)，原样使用，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| `logos/css.svg` | [CSS Next 社区组](https://github.com/CSS-Next/logo.css/tree/48f24dccd4e169118d17bab998c3d276e95167df)，黑底单色原图，[CC0 1.0](https://github.com/CSS-Next/logo.css/blob/48f24dccd4e169118d17bab998c3d276e95167df/LICENSE) |

上表路径相对 `static/rancho/`。图形用于辨认技术，不表示认证、赞助或合作关系。

## 演示内容

- [AP Exam Room v1.1.0](https://github.com/RanchoNICEGUY/ap-exam-room/releases/tag/v1.1.0) 的三套公开演示（demo_calc_bc、demo_stats、demo_csa）可从作品链接访问。本站使用另外编写的九道原创练习题，无原项目题库、试卷、第三方引擎或官方试题。本项目与 College Board 无隶属关系。
- [日语词汇幻灯片](https://github.com/RanchoNICEGUY/JAP_to_ppt) 链接到完整网页工具和项目来源。本站的 Office Open XML 打包及导出器独立实现，不含原项目文件、外部脚本或课件。
- [Nice Clock](https://github.com/RanchoNICEGUY/Nice-clock) 的时钟构思源自 elN4ch0 与 Arglin 在 Desmos 创作的 Clock in a Clock。此处用相邻方格边界独立绘制，不包含原生 Swift 项目代码或原公式。示例图固定在 12 时 34 分 56 秒，以便核对表盘，交互版读取访客设备时间。
- [RealCalc v1.0.0](https://github.com/RanchoNICEGUY/RealCalc/releases/tag/v1.0.0) 面向 Apple Silicon 与 macOS 15 或以上版本，需自备合法 ROM。网页仅演示独立函数绘图，不包含模拟器、固件、外观或按键音。

- 句间与遮页仅提供完整工具、说明短片和源码入口。时间轴、日语翻卡及遮挡小样均为本站独立实现。海岬由程序绘制，票根上的编号为虚构示例。未复用这两个仓库中的视频、图片或实现。
- 原站公开的调色、剪辑和特效合成证书按需打开。证书图像及签发方标志未随源码再分发。DaVinci Resolve 是 Blackmagic Design 的产品。
- 组件室中的组件归各作者所有，使用条件请查阅相应条目。LC Learning 的 11 套原创模板选集按 CC BY 4.0 提供，站内模板展厅另列 15 套，适用各自的许可。

## 开发工具

[Playwright](https://github.com/microsoft/playwright) 和 playwright-core 的许可为 Apache-2.0，[axe-core](https://github.com/dequelabs/axe-core) 的许可为 MPL-2.0。版本锁定于 `package-lock.json`。这些工具只用于绘制、截屏和验收，不在访客页面运行。源码审查副本不打包依赖目录或浏览器二进制。
