import { origin as base } from './profile.mjs'
const github = 'https://github.com/RanchoNICEGUY'
export { base, github }

export function makeContent(lang) {
  const t = (en, zh) => lang === 'zh' ? zh : en
  const repo = path => [t('View source','查看源码'), github+'/'+path]
  const release = (path,version) => [t('Release '+version,version+' 发布页'),github+'/'+path+'/releases/tag/'+version]
  const projects = [
    {
      id: 'anki',
      title: t('Anki Workshop','Anki 小工坊'),
      line: t('Turn notes into a study deck','把笔记做成记忆卡片'),
      summary: t('I wanted to spend less time turning notes into flashcards. Paste text or import a Word document, review the AI-generated cards, then export a deck for Anki.','我想把整理笔记的时间留给复习。粘贴文字或导入 Word 文档，检查 AI 生成的问答，就能导出 Anki 卡包。'),
      stack: 'Python · FastAPI · JavaScript',
      kind: t('Web app','网页应用'),
      demo: t('Flip a sample card','翻看示例卡片'),
      note: t('These cards are prewritten. No notes are sent to a model.','以下是预先写好的例卡，不会调用模型。'),
      links: [[t('Make cards','开始制卡'),base+'/AI-Anki'],[t('44-second walkthrough','44 秒演示'),base+'/intro'],[t('Card editor','制卡工作台'),base+'/app'],repo('ankicraft')]
    },
    {
      id:'exam',
      title: t('AP Exam Room','AP 模考室'),
      line: t('Practice with your own questions','用自己的题库练习'),
      summary: t('I mark tricky questions and come back to them at the end of a test. Try that workflow here with nine questions across calculus, statistics and computer science. Release v1.1.0 has three separate demo sets.','我习惯先标记没把握的题，交卷前再集中核对。用这里的微积分、统计学和计算机科学共九道题试试这个流程。v1.1.0 还附有三套独立演示。'),
      stack: 'JavaScript · Python',
      kind: t('Open source','开源项目'),
      demo: t('Try a short practice set','试做一组练习'),
      note: t('These exercises were written for this page. They are unofficial and independent of College Board.','练习题均为本站自编，不含官方试题。本项目与 College Board 无隶属关系。'),
      links: [release('ap-exam-room','v1.1.0'),repo('ap-exam-room'),[t('Sample files','示例文件'),github+'/ap-exam-room/tree/v1.1.0/Source/Data/exams']]
    },
    {
      id: 'calc',
      title: 'RealCalc',
      line: t('Graphing calculators on macOS','在 Mac 上用图形计算器'),
      summary: t('I built a native Mac interface for two graphing calculator emulators. Release v1.0.0 requires Apple Silicon, macOS 15 or later, and your own legally obtained ROM.','我把两套图形计算器模拟核心接入 Mac 原生界面。v1.0.0 仅支持搭载 Apple Silicon 的 Mac，系统需为 macOS 15 或更高版本，并需自备合法 ROM。'),
      stack: 'Swift · AppKit · C · C++',
      kind: t('Open source','开源项目'),
      demo: t('Plot a function','画一条函数曲线'),
      note: t('This web demo runs without a ROM. The Mac emulator requires your own legally obtained ROM.','网页示例可直接试用。Mac 模拟器需自备合法 ROM。'),
      links: [release('RealCalc','v1.0.0'),repo('RealCalc')]
    },
    {
      id:'clock',
      title:'Nice Clock',
      line:t('144 clock faces tell the time','用 144 个小表盘拼出时间'),
      summary:t('I built a frameless desktop clock for macOS. On 144 tiny dials, rotating hands form the hours, minutes and seconds. The original Desmos design is by elN4ch0 and Arglin.','我用 Swift 做了一款无边框的 Mac 桌面时钟。144 个小表盘上的指针连续转动，拼出时、分、秒。原作来自 elN4ch0 和 Arglin 在 Desmos 上的设计。'),
      stack:'Swift · SwiftUI · AppKit',
      kind:t('Source available · macOS','公开源码 · macOS'),
      demo:t('Compare local time and UTC','切换本地时间和 UTC'),
      note:t('This web demo uses its own drawing code. The Mac project has source code and no packaged release.','这里用独立绘制的网页版本演示。Mac 项目已公开源码，暂未提供发布包。'),
      links:[repo('Nice-clock')]
    },
    {
      id: 'atlas',
      title: 'UniData Atlas',
      line: t('Compare universities on a map','在地图上对比院校'),
      summary: t('My local research dataset covers 308 institutions in 46 countries and regions. I built a map with filters and a comparison view to explore it. The example below uses fictional campuses.','我的本地研究集收录了 46 个国家和地区的 308 所院校。我把地图、筛选和院校对比放到一起，方便探索这些数据。下方用虚构院校演示。'),
      stack: 'TypeScript · React · MapLibre · DuckDB',
      kind: t('Local project','本地项目'),
      demo: t('Compare sample campuses','比较示例院校'),
      note: t('All names and figures here are fictional.','这里的院校名称与数据均为虚构示例。'),
      links: []
    },
    {
      id: 'converter',
      title: t('File Converter','文件转换器'),
      line: t('Convert files locally on a Mac','在 Mac 本地转换文件'),
      summary: t('I designed a Mac utility for queuing files, choosing a format and converting them on the device. Image and video jobs use different processing paths.','我做了一款 Mac 工具，可以把文件放进队列，指定输出格式，在本机完成转换。图片和视频分别使用不同的处理流程。'),
      stack: 'SwiftUI · ImageIO · VideoToolbox',
      kind: t('Local build · not a signed release','Mac 本机候选 · 未签名发布'),
      demo: t('Convert a screenshot','转换截图格式'),
      note: t('This example uses your browser’s image encoder and an image of my converter. Nothing is uploaded.','这个示例用浏览器对转换器的真实截图重新编码，全程无需上传。'),
      links: []
    },
    {
      id:'widgets',
      title: t('Widget Studio','组件室'),
      line: t('Embed small tools in a study page','把小工具嵌进 Notion'),
      summary: t('I brought study widgets together in one place so you can preview them, resize them and copy a link for Notion.','我把适合嵌入 Notion 的学习工具整理到一起。挑一个时钟或计时器，预览效果、调整尺寸，再复制链接放进笔记。'),
      stack: 'HTML · CSS · JavaScript',
      kind: t('Web collection','组件库'),
      demo: t('Set a focus timer','设置专注计时'),
      note: t('This timer runs in this tab. Closing the demo or switching languages resets it.','计时器在当前页面运行。关闭演示或切换语言会重置计时。'),
      links: [[t('Library in Chinese','浏览组件室'),'https://widgets.lanche.website/']]
    },
    {
      id:'templates',
      title: t('Anki Card Templates','Anki 卡片模板'),
      line: t('Preview layouts before importing','导入前先试试卡片排版'),
      summary: t('The same note can read very differently as a question or a cloze card. I put together a gallery where you can compare layouts and try the interactions before importing.','同一个知识点，问答卡和填空卡读起来很不一样。我把不同版式整理成展厅，在导入之前就能试用。'),
      stack: 'HTML · CSS · JavaScript',
      kind: t('Template gallery','模板展厅'),
      demo: t('Switch the card layout','切换卡片版式'),
      note: t('These two examples are original. Templates in the full gallery have individual licenses.','这里使用两个自制例子。完整展厅中各模板的授权分别标注。'),
      links: [[t('Browse templates','浏览模板'),base+'/templates'],[t('Selected templates on GitHub','模板源码选集'),github+'/anki-card-templates'],[t('Deck files','牌组文件'),github+'/anki-card-templates/tree/main/decks']]
    },
    {
      id:'vocabulary',
      title:t('Japanese Vocabulary Slides','日语词汇幻灯片'),
      line:t('Turn a word list into slides','把一列单词做成课件'),
      summary:t('When I study Japanese, I want to see one word at a time. Paste a list, adjust the type size, then save a PowerPoint deck with a separate slide for each word.','复习日语时，我想一页只看一个词。把词表贴进来，调好课次和字号，就能下载一词一页的 PowerPoint 课件。'),
      stack:'HTML · JavaScript · Office Open XML',
      kind:t('Browser tool','浏览器工具'),
      demo:t('Make a vocabulary deck','制作日语课件'),
      note:t('This separate example creates a PPTX in your browser. For the editor shown above, open JAP_to_ppt.','这个独立示例在浏览器里生成 PPTX，词表不会上传。要使用上图中的编辑器，请打开 JAP_to_ppt 原站。'),
      links:[[t('Open JAP_to_ppt (Chinese)','打开 JAP_to_ppt 原站'),'https://ranchoniceguy.github.io/JAP_to_ppt/'],repo('JAP_to_ppt')]
    }
  ]
  return { lang, t, projects }
}
