import { github, base } from './content.mjs'
import { avatar, assets, languagePath } from './profile.mjs'
import { briefBuilder } from './brief.mjs'
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  diagonal: 'M5 19 19 5M6 5h13v13',
  down: 'M12 4v16m-7-7 7 7 7-7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  up: 'M12 20V4m-7 7 7-7 7 7',
  back: 'M20 12H4m7-7-7 7 7 7',
  left: 'm15 5-7 7 7 7', right:'m9 5 7 7-7 7',
  pause:'M8 6v12m8-12v12',
  play:'m7 5 11 7-11 7Z',
  close:'M5 5l14 14M19 5 5 19',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0',
  moon:'M20 14.5a9 9 0 0 1-10.5-11A9 9 0 1 0 20 14.5Z',
  mail:'M3 5h18v14H3Zm0 1 9 7 9-7',
  tick:'m5 12 5 5L20 7',
  menu:'M4 8h16M4 16h16'
}
export function icon(name, size=20) {
  return `<svg class="icon icon-${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function link(url,title,cls='') {
  return `<a href="${escapeText(url)}" class="out ${cls}" target="_blank" rel="noopener noreferrer">${title} ${icon('diagonal',15)}</a>`
}
export function ghLink() {
  return link(github,'GitHub','github')
}
export function header({t}){
  return `<a class="skip" href="#main">${t('Skip to content','跳至正文')}</a>
  <header id="top" class="shell site-head">
    <a class="identity" href="#top" aria-label="${t('Rancho Hu, home','胡启岩，回到首页')}"><img src="${avatar}" alt="" width="48" height="48"><span>${t('Rancho','兰彻同学')}</span></a>
    <nav aria-label="${t('Main menu','主导航')}" id="nav">
      <a href="#work">${t('Work','作品')}</a>
      <a href="#about">${t('About','关于我')}</a>
      ${link(base+'/AI-Anki',t('Anki Workshop','Anki 小工坊'))}
    </nav>
    <div class="head-actions">
      <button type="button" class="theme js" data-theme-toggle aria-label="${t('Toggle dark mode','切换深色模式')}" aria-pressed="false">${icon('moon',19)}${icon('sun',20)}</button>
      <a class="locale" href="${languagePath(t('zh','en'))}" lang="${t('zh-CN','en')}" hreflang="${t('zh-CN','en')}" data-switch>${t('中文','English')}</a>
      <a class="contact-link" href="#contact"><span>${t('Plan a site','定制网站')}</span>${icon('diagonal',17)}</a>
      <button class="menu-btn js" type="button" aria-expanded="false" aria-controls="nav" aria-label="${t('Menu','菜单')}">${icon('menu',22)}${icon('close',22)}</button>
    </div>
  </header>`
}
export function device({projects,t}){
  const first=projects[0]
  return `<div class="stage">
   <div class="instrument" role="region" aria-label="${t('Featured projects','作品浏览器')}" aria-roledescription="${t('carousel','轮播')}">
    <div class="stage-shadow"></div>
    <div class="pivot">
     <div class="underside"></div>
     <div class="case-edge"></div>
     <div class="case-face">
      <div class="monitor">
       <a class="screen" href="#project-${first.id}" data-open="${first.id}">
        <img class="cover" src="${assets}/media/${first.id}.webp" fetchpriority="high" alt="" width="1260" height="735">
        <span class="preview-shot" aria-hidden="true"></span>
        <span class="preview-label">${t('Demo preview','示例画面')}</span>
        <span class="caption"><span class="current-name">${first.title}</span><span class="fraction"><span class="step">01</span> / ${String(projects.length).padStart(2,'0')}</span></span>
       </a>
      </div>
      <div class="controls js">
       <div class="rocker">
        <button class="key prev" type="button" data-prev aria-label="${t('Previous project','上一个作品')}">${icon('left',23)}</button>
        <button class="key play-toggle" type="button" data-pause aria-label="${t('Pause slideshow','暂停轮播')}" data-stop="${t('Pause slideshow','暂停轮播')}" data-start="${t('Play slideshow','播放轮播')}">${icon('pause',21)}${icon('play',21)}</button>
        <button class="key next" type="button" data-next aria-label="${t('Next project','下一个作品')}">${icon('right',23)}</button>
       </div>
       <div class="speaker" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
       <a class="key view-key" href="#project-${first.id}" data-open="${first.id}">${t('Open','打开')} ${icon('diagonal',19)}</a>
      </div>
     </div>
    </div>
    <span class="sr-only" role="status" id="spoken-project"></span>
   </div>
  </div>`
}
export function work({t,projects,lang}){
  return `<section aria-labelledby="work-label" id="work">
    <div class="section-head"><h2 id="work-label">${t('Selected work','作品精选')}</h2><span class="count">${t(projects.length+' projects','共 '+projects.length+' 件')}</span></div>
    <ol class="index">
     ${projects.map((p,i)=>`<li><a href="#project-${p.id}" data-open="${p.id}" data-row="${i}" data-shot="${assets}/previews/${p.id}-${lang}.png" class="work-row">
       <img src="${assets}/media/${p.id}-small.webp" data-full="${assets}/media/${p.id}.webp" width="84" height="66" loading="lazy" alt="">
       <span><strong>${p.title}</strong><span class="summary">${p.line}</span></span>
       <span class="enter">${icon('diagonal',20)}</span></a></li>`).join('')}
    </ol>
  </section>`
}
export function sourceProjects({t}){
  function catalog(id,title,description,download){
    const repo=github+'/'+id
    return `<li id="${id}">
      <h3>${link(repo,title+'<span class="sr-only">'+t(' on GitHub',' 的 GitHub 源码')+'</span>')}</h3>
      <p>${description}</p>
      <a class="archive" href="${repo}/archive/refs/heads/main.zip" target="_blank" rel="noopener noreferrer">${icon('download',17)}${download}</a>
     </li>`
  }
  return `<section class="shell more-work" id="more-work" aria-labelledby="more-heading">
    <h2 id="more-heading">${t('Also on GitHub','更多 GitHub 项目')}</h2>
    <p class="unpack">${t('To use either catalog offline, unzip it and open <code>index.html</code>.','解压后打开 <code>index.html</code>，即可离线浏览。')}</p>
    <ul>
     ${catalog('rancho-projects',t('Rancho Projects','Rancho 作品目录'),
       t('Filter 8 public projects by purpose, status or tech stack. The bilingual index lists system requirements and links to tools, releases and source code.',
         '按用途、状态或技术栈筛选 8 个公开作品。中英文目录里列出了运行环境，也能直接找到工具、发布页和源码。'),
       t('Download project index (ZIP)','下载作品目录（ZIP）'))}
     ${catalog('awesome-vibe-coding','Awesome Vibe Coding',
       t('Browse 185 repositories by task and export a Markdown shortlist. I tested specific features in 10 projects and checked the docs for 171. The other 4 are for reference pending license review.',
         '按任务查找 185 个仓库，把收藏导出为 Markdown。10 项局部实测，171 项核对了上游说明，4 项许可待核，仅供查阅。'),
       t('Download resource guide (ZIP)','下载资源目录（ZIP）'))}
     <li>
      <h3>${link(github+'/rancho-portfolio',t('How I built this site','这个网站是怎么做的'))}</h3>
      <p>${t('The project viewer is built with CSS and JavaScript. The source includes the drawings, nine working demos and the tests I use before publishing.','我用 CSS 和 JavaScript 做了这台作品浏览器。仓库里有封面插画的绘制程序、九个交互示例和上线前的测试。')}</p>
     </li>
     <li id="baidu-upload-watch">
      <h3>${link(github+'/baidu-upload-watch',t('Baidu Netdisk upload monitor','百度网盘上传值守'))}</h3>
      <p>${t('The current script only watches the upload queue by default and never shuts down your Mac. Enable <code>--retry</code> to allow up to 3 retry attempts per run. Resume paused uploads manually.','这段 Mac 脚本默认只观察上传队列，不会关机。只有启用 <code>--retry</code> 才会重试，每次运行最多尝试 3 次。暂停的上传需手动继续。')}</p>
     </li>
    </ul>
   </section>`
}
export function about({t}){
  const tools = [['html5','HTML5'],['css','CSS'],['git','Git™']]
  return `<section id="about" aria-labelledby="about-label" class="about">
    <div class="shell about-grid">
      <div class="about-title"><img src="${avatar}" width="84" height="84" alt="" loading="lazy"><h2 id="about-label">${t('About me','关于我')}</h2></div>
      <div class="about-body">
        <p>${t('I’m Rancho. Learning languages gave me the idea for a flashcard tool. Later, I built UniData Atlas to compare universities on a single map.','我是胡启岩，也叫兰彻。学外语时，我想省下整理笔记的时间，于是做了制卡工具。后来查大学资料，总要在一堆网页间切换，我就把院校放到一张地图上比较。')}</p>
        <p>${t('I also edit and color video. Cutting a scene taught me to notice timing, right down to how long a screen transition takes.','我也剪片子、做调色。剪辑让我对节奏特别敏感，连切换页面时的那一小段停顿也会反复调整。')}</p>
        <ul class="tool-list" aria-label="${t('Tools and languages I use','我常用的开发工具与语言')}">
        ${tools.map(([id,title])=>`<li><span class="logo"><img loading="lazy" src="${assets}/logos/${id}.svg" width="44" height="44" alt=""></span>${title}</li>`).join('')}
        </ul>
      </div>
    </div>
  </section>`
}
export function inquiry(content){
  const {t}=content
  return `<section class="shell inquiry" id="contact" aria-labelledby="contact-heading">
    <div class="service">
     <h2 id="contact-heading">${t('Need a website?','想做个网站？')}</h2>
     <p>${t('I design and build personal sites, portfolios and small product pages. What should someone do after they land on yours?','我接个人网站、作品集和小型产品页的设计与开发。访客来到你的网站后，你最希望他们做什么？')}</p>
     <details class="scope">
      <summary>${t('What’s included','交付内容')}</summary>
      <p>${t('A responsive page, one main action, a tested inquiry form and a handoff guide. We can add project pages or a second language if you need them.','基础范围包括一张适配电脑和手机的页面、一个主要操作、经收件测试的询盘表单和交接说明。项目详情页和第二语言可按需增加。')}</p>
      <p>${t('We’ll agree on the content, timeline and cost before work begins. Hosting, translation and ongoing maintenance are separate.','开工前一起确认内容、时间和费用。托管、翻译和长期维护另行商定。')}</p>
     </details>
    </div>
    ${briefBuilder(content,escapeText)}
  </section>`
}
export function footer({t}){
  const git=link('https://git-scm.com/community/logos',t('Git logo','Git 标志'))
  const html=link('https://www.w3.org/html/logo/',t('HTML5 logo','HTML5 标志'))
  const cc=link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')
  const css=link('https://github.com/CSS-Next/logo.css','CSS Next')
  return `<footer class="shell footer" id="links">
    <div class="foot-row"><span>© Rancho Hu</span>${ghLink()}
    <a class="top" href="#top">${t('Back to top','回到顶部')} ${icon('up',18)}</a></div>
    <div class="foot-extra">
     <details><summary>${t('Learning resources','学习工具与资源')}</summary>
      <nav class="resources" aria-label="${t('Learning resources','学习工具与资源')}">
       ${[['/intro',t('Anki Workshop','Anki 小工坊')],['/AI-Anki',t('Make cards','开始制卡')],['/templates',t('Card templates','卡片模板')],['/tools',t('Tools','工具箱')],['/learn',t('Guides in Chinese','教程')],['/collections',t('Decks in Chinese','专题卡包')],['/faq',t('FAQ in Chinese','常见问题')]].map(([path,title])=>link(base+path,title)).join('')}
      </nav>
     </details>
     <details><summary>${t('Credits','标志与许可')}</summary>
      <p>${t(`${git} by Jason Long and ${html} by W3C are used unchanged under ${cc}. Git and its logo are marks of Software Freedom Conservancy, Inc. CSS logo by ${css}. All other marks belong to their respective owners. No affiliation or endorsement is implied.`,`${git}由 Jason Long 设计，${html}由 W3C 提供，均按 ${cc} 原样使用。Git 名称与标志归 Software Freedom Conservancy, Inc. 所有。CSS 标志来自 ${css}。其他标志归各权利人所有，仅用于辨识技术及链接个人主页，不代表赞助或背书。`)}
      <a href="${assets}/fonts/OFL.txt">Manrope · SIL OFL 1.1</a></p>
     </details>
    </div>
  </footer>`
}
