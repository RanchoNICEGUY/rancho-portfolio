import { base,github } from './content.mjs'
import { assets, archive, socials } from './profile.mjs'
import { icon, link, photo, logo, portrait, demoLink, footage, reelButton } from './parts.mjs'
import { evidence } from './certificates.mjs'

function orbit(){
  return `<span class="face" aria-hidden="true">
    <svg class="sweep sweep-back" viewBox="0 0 340 238" fill="none">
     <path d="M19 180C-10 117 248 6 313 60" pathLength="1"/>
    </svg>
    <span class="portrait">${portrait()}</span>
    <svg class="sweep sweep-front" viewBox="0 0 340 238" fill="none">
     <path d="M313 60C367 110 56 244 19 180" pathLength="1"/>
     <circle cx="0" cy="0" r="7"/>
    </svg>
  </span>`
}
export function introduction({t,lang}){
 const roles=t(['Web developer','Student','Teaching assistant','AI product builder','UI/UX designer','Video editor'],['前端开发者','学生','助教','AI 产品开发者','UI/UX 设计师','视频剪辑师'])
 return `<section class="intro" aria-labelledby="name">
  <div class="masthead">
    <h1 id="name" aria-label="${t('Rancho Hu','胡启岩 · Rancho Hu')}">
      <span class="name-main">${t('Rancho','胡启岩')}</span>
      ${orbit()}
      <em lang="en">${t('Hu','Rancho Hu')}</em>
    </h1>
    <div class="identity-line">
      <span class="age">${t('Starting a business at <b>16</b>','<b>16</b> 岁独立创业')}</span>
      <span class="identity-divider" aria-hidden="true"></span>
      <span class="identity-change">
        <span class="role" aria-hidden="true">${roles.map(r=>`<span>${r}</span>`).join('')}</span>
        <span class="all-roles">${roles.join(t(' · ','、'))}</span>
      </span>
      <button type="button" class="pause js" aria-label="${t('Pause motion','暂停动效')}" data-pause aria-pressed="false">${icon('pause',17)}${icon('play',17)}</button>
    </div>
    <p class="opening"><strong>${t('Making complex ideas useful.','把复杂问题做成可用的产品。')}</strong>
     ${t('I design websites and build AI tools for learning.','我做网站设计，也开发 AI 学习工具。')}</p>
    <a class="to-work" href="#work"><span>${t('See selected work','看作品精选')}</span>${icon('diagonal',20)}</a>
  </div>
  <svg class="thread" aria-hidden="true" fill="none"><path pathLength="1"/></svg>
  <div class="intro-edge shell">
   <a class="story-jump" href="#about"><span>${icon('down',22)}</span>${t('How I got here','我从哪里开始')}</a>
   <p lang="${lang==='zh'?'en':'zh-CN'}">${t('胡启岩 · 兰彻同学','Design & Development')}</p>
  </div>
 </section>`
}

// Illustrations are decorative. Product imagery always points to a captured screen.
function plate(name){
 const url=assets+'/plates/'+name+'.webp'
 const size='width="912" height="608" alt="" loading="lazy" decoding="async" fetchpriority="low"'
 const path=name==='fold'?'M44 564 Q202 122 527 84 T943 26':'M6 611 C172 370 484 420 612 271 S809 253 947 60'
 return `<div class="print print-${name}" aria-hidden="true">
   <img ${size} data-plate="${url}" class="js">
   <noscript><img ${size} src="${url}"></noscript>
   <svg class="draft" viewBox="0 0 960 650" fill="none">
    <path d="M0 25h18m6 -24v18M935 1v18m6 6h18M0 625h18m6 6v18m911 -18v18m6 -24h18" stroke="currentColor" stroke-width="1.4"/>
    <path class="trace" d="${path}" pathLength="1" stroke-width="1.75"/>
    <g class="stylus"><circle r="10"/><circle fill="none" r="18" stroke-width="1.25"/></g>
   </svg>
 </div>`
}
function timelineMedia(t,n){
 const frame=(k,alt,cls)=>photo(k,alt,'study-image '+cls)
 const units=[
  plate('fold'),
  `<div class="study-images notes-planes">${frame('anki-overview',t('An earlier build of Anki Workshop','Anki 小工坊早期工作台'),'distance')}${frame('templates-qa',t('A spaced repetition question and answer','关于间隔重复的问答模板'),'near')}</div>`,
  `<div class="study-images exam-planes">${frame('ap-local-answer',t('Local candidate · original practice question','本机候选版 · 自编练习题'),'distance')}${frame('ap-local-review',t('Local candidate · a separate review example','本机候选版 · 另一组练习的复盘'),'near')}</div>`,
  plate('tide')
 ]
 return `<div class="milestone-scene scene-${n}">${units[n]}</div>`
}

export function journey({t}){
 const milestones=[
   [t('AI & learning','AI 与学习'),t('Learning came first.','学习是起点。'),
    t('I started exploring AI at 13. Learning languages gave me a question to work on. How do I know what I’ll remember tomorrow?','13 岁开始接触 AI。学外语时，我总想知道，今天读懂的东西，明天还能想起来多少？')],
   [t('Data & engineering','数据与工程'),t('From problems to systems.','从问题到系统。'),
    t('I built Anki Workshop around the way I study. It turns notes into questions I can edit, answer and revisit. Now I also work with larger datasets and interactive maps.','我把整理笔记、主动回忆和复习串起来，做成了 Anki 小工坊。后来，我开始研究怎样把不同来源的数据放进一张能探索的地图。')],
   [t('Design & development','设计与开发'),t('From systems to products.','从系统到产品。'),
    t('In AP Exam Room, a flag links a question to its review. I work out details like that across the interface, the code and the tests.','在 AP 模考室里，做题时打下的标记，复盘时也要找得到。我从这样的细节出发，自己做设计、开发和测试。')],
   [t('Independent work','独立经营'),t('Going independent at 16.','16 岁，独立创业。'),
    t('I design and build websites for people and small teams. I’m also exploring AI products, international e-commerce and ways to integrate cross-border payments.','我为个人和小团队设计、开发网站，也在探索 AI 产品、国际电商和跨境收款接入。')]
 ]
 return `<section class="journey shell" id="about" aria-labelledby="story-label">
  <h2 id="story-label" class="sr-only">${t('My story','我的经历')}</h2>
  <div class="milestones">
   <div class="lifeline" aria-hidden="true"><div class="lifeline-ink"></div><i></i></div>
   ${milestones.map(([stage,title,body],i)=>`<article class="moment" data-moment="${i}">
    <div class="moment-copy"><span class="age-label">${stage}</span><h3>${title}</h3><p>${body}</p></div>
    ${timelineMedia(t,i)}
   </article>`).join('')}
  </div>
  <div class="milestone-picture" aria-hidden="true"></div>
 </section>`
}

export function background({t}){
 const results=[
  ['1560<small>/1600</small>',t('SAT · June 2025','SAT · 2025 年 6 月官考')],
  ['7.5',t('IELTS','雅思')],
  ['5<small>'+t(' months',' 个月')+'</small>',t('From zero to taking the Japanese N1 test','从零到参加日语 N1 测试')]
 ]
 return `<section class="shell practice" id="habits" aria-labelledby="methods">
   <div class="method-copy"><h2 id="methods">${t('I use what I make.','我自己先用。')}</h2>
    <p>${t('Four habits shape the tools I use to study.','这四个学习习惯，也成了我设计工具的原则。')}</p>
    <dl class="principles">
      ${[
       [t('One idea','最小信息量'),t('Split a long explanation into small cards.','一张卡只放一个知识点。长答案拆成几张。')],
       [t('Active recall','主动回忆'),t('Close the book and explain it aloud.','合上材料，试着用自己的话复述。')],
       [t('Check each step','可检查的流程'),t('Pull out the facts, find the connecting words and trace the mistake.','提取关键信息，定位逻辑词，再给错题归因。')],
       [t('Use it daily','自己先用'),t('I still use the tool every day to study.','我自己每天都用小工坊整理要背的东西。')]
      ].map(([title,detail])=>`<div><dt>${title}</dt><dd>${detail}</dd></div>`).join('')}
    </dl>
    ${demoLink('anki',t('Try a flashcard','试一张问答卡'))}
    <details class="early"><summary>${t('My first experiments','最早的尝试')}</summary>
     <p>${t('I started with GPT and a game of Minesweeper, then tried DingTalk automation and automated check-ins. With Cursor I began building complete study tools.','从用 GPT 试着重建扫雷，到钉钉自动化、自动打卡，再到用 Cursor 写学习软件，我慢慢学会了把一个想法做完整。')}</p>
    </details>
   </div>
   <dl class="results">${results.map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
 </section>
 <section class="shell film" id="film" aria-labelledby="film-title">
   <div><h2 id="film-title">${t('I also work in film.','我也做影像。')}</h2>
    <p>${t('Half a second changes the feel of a cut. I bring that sense of timing to the way a page moves.','剪辑时，半秒就能改变一个镜头的意味。我把这种节奏感带进了网页交互。')}</p>
    <a href="${assets}/work/cue-workspace.webp" target="_blank" rel="noopener noreferrer" class="editor-still">${photo('cue-workspace',t('Cue Between, with a shot from my silent short. Open full size.','句间工具里的无声短片《过岬》，打开实图。'))}</a>
    <div class="film-cut">
     <div class="editor-control js"${footage('cue-between',t)}>${reelButton(t)}<span class="take sr-only"></span></div>
     <a class="text-link" href="#cue-between">${t('See my subtitle editor','看我的字幕工具')} ${icon('down',18)}</a>
    </div></div>
   ${evidence(t)}
 </section>`
}
export function collaboration({t}){
 const steps=[
  [t('Clear scope','清晰'),t('We agree on what visitors should be able to do and how we’ll test it.','先说清访客要做什么、我来做什么、我们怎么验收。'),link(github+'/rancho-portfolio',t('See how I test my site','看本站源码与测试'))],
  [t('Early previews','迅速'),t('I use AI for repetitive tasks so you can try a working page on your phone early.','我用 AI 加快重复工作，尽早给你一个能在手机上试的页面。'),demoLink('vocabulary',t('Try the slide maker','试试课件生成器'))],
  [t('Direct handoff','可靠'),t('You work directly with me. I walk you through the site and show you how to keep it up to date.','你直接和我沟通。交付时，我会带你走一遍关键流程，讲清以后怎么更新。'),link('https://ranchoniceguy.github.io/opaque-frame/docs/walkthrough.mp4',t('Watch a walkthrough','看一段操作说明'))]
 ]
 return `<section class="shell approach" id="process" aria-labelledby="approach-label">
    <h2 id="approach-label">${t('Working <em>together.</em>','一起做个网站。')}</h2>
    <ol>${steps.map(([name,info,cta],i)=>`<li><span class="step-no">0${i+1}</span><h3>${name}</h3><p>${info}</p>${cta}</li>`).join('')}</ol>
 </section>`
}

export function learning({t}){
 const tabs=t(['Editor','Multiple choice','Question & answer','Vocabulary'],['工作台','选择题','问答卡','单词卡'])
 const guides=[
  ['/intro',t('Intro & 44-second demo','介绍与 44 秒演示')],['/app',t('Card editor','制卡工作台')],
  ['/tools',t('Free calculators','免登录小工具')],['/learn',t('Tutorials','使用教程')],
  ['/compare',t('Comparisons','工具对比')],['/use',t('Use cases','使用场景')],
  ['/collections',t('Deck collections','卡包专题')],['/faq',t('FAQ','常见问题')],
  ['/guide',t('User guide','操作指南')],['/app?pricing=1',t('Pricing & credits','产品定价与购买积分')],
  ['/blog',t('Shanzhang · public-interest blog','山长文集 · 公益博客')]
 ]
 return `<section id="learning" class="learning shell" aria-labelledby="learn-title">
  <div class="section-top"><h2 id="learn-title">${t('Learning tools','学习工具')}</h2>
    ${link('https://ranchoniceguy.github.io/JAP_to_ppt/',t('Make Japanese slides (Chinese)','制作日语词汇课件'))}</div>
  <div class="workshop">
   <div class="workshop-copy">
    <h3>${logo('anki',40)}${t('Anki Workshop','Anki 小工坊')}</h3>
    <p>${t('Paste text or import a Word file. AI turns your notes into cards. Choose a template, review the result and export an Anki deck.','粘贴文字或导入 Word 文件，AI 会把笔记拆成卡片。选好模板，检查效果，就能导出可直接导入 Anki 的牌组。')}</p>
    <div class="actions">${link(base+'/AI-Anki',t('Make flashcards','开始制卡'))}${link(github+'/ankicraft',t('Project code','项目源码'))}</div>
    <nav class="guide-row" aria-label="${t('Study resources in Chinese','学习指南与阅读')}">${guides.map(([path,label])=>link(base+path,label)).join('')}</nav>
   </div>
   <div class="workshop-images">
    <div class="study-tabs js">${tabs.map((tab,i)=>`<button type="button" data-tab="${i}" aria-pressed="${!i}">${tab}</button>`).join('')}</div>
    <div class="study-views">${archive.map((k,i)=>`<a href="${assets}/archive/shot-${k}-800.webp" target="_blank" rel="noopener noreferrer">
     <img alt="${tabs[i]}" src="${assets}/archive/shot-${k}-800.webp" width="800" loading="lazy" decoding="async"></a>`).join('')}</div>
    <small>${t('From the original product site. Open a screen to inspect it.','原产品页实图，可点击查看大图。')}</small>
   </div>
  </div>
  <div class="resource-pair">
   <article><h3>${t('Card templates','卡片模板')}</h3>
    <p>${t('Preview 15 layouts and install them with the add-on. The GitHub collection includes 11 original LC Learning templates under CC BY 4.0.','在线预览 15 套模板，用插件一键安装。GitHub 选集单独收录 LC Learning 的 11 套原创模板，按 CC BY 4.0 授权。')}</p>
    <div class="actions">${link(base+'/templates',t('Browse templates','浏览模板'))}${link(github+'/anki-card-templates',t('Source collection','源码选集'))}${link(github+'/anki-card-templates/tree/main/decks',t('Decks','牌组文件'))}</div></article>
   <article><h3>${t('Widget Studio','组件室')}</h3>
    <p>${t('Choose a clock, calendar or tracker from 233 widgets in 9 categories. Embed it in Notion or your own site. Please check each creator’s license.','从 9 类、233 个组件里挑选时钟、日历或打卡器，复制 iframe 嵌入 Notion 或网站。各组件版权归原作者，使用时请留意各自的许可。')}</p>
    <div class="actions">${link('https://widgets.lanche.website/',t('Open library (Chinese)','浏览组件室'))}${demoLink('widgets',t('Try timer','试用计时器'))}</div></article>
  </div>
 </section>`
}

export function contact({t}){
 const git=link('https://git-scm.com/community/logos',t('Git logo','Git 标志'))
 const html=link('https://www.w3.org/html/logo/',t('HTML5 logo','HTML5 标志'))
 const cc=link('https://creativecommons.org/licenses/by/3.0/','CC BY 3.0')
 const css=link('https://github.com/CSS-Next/logo.css','CSS Next')
 const ks=link('https://www.kuaishou.com/official/material-lib',t('Kuaishou brand resources','快手品牌素材库'))
 return `<footer id="links" class="shell footer" aria-labelledby="contact-title">
  <div class="invitation">
    <h2 id="contact-title">${t('Contact <em>me.</em>','联系我。')}</h2>
    <p>${t('Have a website in mind? Send me a note on social media.','有个网站想法？在下面的社交平台找我，一起做出来。')}</p>
    <button type="button" class="meeting" disabled aria-describedby="booking-note">${t('Book a Call','预约沟通')} ${icon('diagonal',32)}</button>
    <small id="booking-note">${t('Call booking is not open yet.','暂未开放预约')}</small>
  </div>
  <nav class="socials" aria-label="${t('Find me online','找到我')}">${socials.map(([en,zh,img,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer"><img src="${assets}/logos/social-${img}" alt="" loading="lazy" width="28" height="28">${t(en,zh)}${icon('diagonal',20)}</a>`).join('')}</nav>
  <div class="support">
    <img alt="LC Learning" class="wordmark" src="${assets}/logos/anki-wordmark.svg" width="128" height="32" loading="lazy">
    <h3>${t('Anki Workshop support','Anki 小工坊产品支持')}</h3>
    <a href="mailto:support@lanche.website">support@lanche.website</a>
    ${link(base+'/AI-Anki/wecom-qr.jpg',t('WeCom · product help','企业微信 · 产品帮助'))}
    ${link(base+'/guide',t('User guide','使用指南'))}
  </div>
  <div class="foot-row"><span>© Rancho Hu · LC Learning</span>
   <div class="built">${[['html5','HTML5'],['css','CSS'],['git','Git']].map(([img,title])=>`<img loading="lazy" width="19" height="19" src="${assets}/logos/${img}.svg" alt="${title}">`).join('')}</div>
   <details><summary>${t('Credits','标志与许可')}</summary>
   <p>${t(`${git} by Jason Long and ${html} by W3C are used unchanged under ${cc}. Git and its logo are marks of Software Freedom Conservancy, Inc. CSS logo by ${css}. Kuaishou mark from ${ks}. Other marks belong to their respective owners. No endorsement is implied.`,`${git}由 Jason Long 设计，${html}由 W3C 提供，均按 ${cc} 原样使用。Git 名称与标志归 Software Freedom Conservancy, Inc. 所有。CSS 标志来自 ${css}，快手标志来自${ks}。其他标志归各权利人所有，仅用于辨识技术及个人主页。`)}
    ${t('DaVinci Resolve app icon by Blackmagic Design, resized from','DaVinci Resolve 软件图标归 Blackmagic Design 所有，等比缩放自')} ${link('https://commons.wikimedia.org/wiki/File:DaVinci_Resolve_Studio.png','Wikimedia Commons')} · ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}.
    ${t('The two prints in my story are AI-generated illustrations.','个人经历中的两幅装饰插画由 AI 生成。')}
    <a href="${assets}/fonts/OFL.txt">Manrope · OFL</a> <a href="${assets}/fonts/instrument-OFL.txt">Instrument Serif · OFL</a> ${link('https://gsap.com/community/standard-license/','GSAP')}</p></details>
   <a class="top" href="#top">${t('Back to top','回到顶部')} ${icon('up',18)}</a></div>
 </footer>`
}
