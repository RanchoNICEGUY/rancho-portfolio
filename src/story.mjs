import { plateURL } from './marks.mjs'
import { indexSize } from './library.mjs'
import { specimen } from '../static/rancho/letters.js'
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
function engravingPlate(t){
 return `<figure id="ascii" aria-label="${t('ASCII sculpture · Trefoil, bloom and shell','ASCII 字符雕塑 · 三叶结、五瓣花和螺旋贝')}">
   <div class="etch" aria-hidden="true">
     <pre>${specimen()}</pre>
     <canvas></canvas>
   </div>
 </figure>`
}

export function introduction(content){
 const {t}=content
 const roles=t(['Web developer','Student','Teaching assistant','AI product builder','UI/UX designer','Video editor'],['前端开发者','学生','助教','AI 产品开发者','UI/UX 设计师','视频剪辑师'])
 return `<section class="intro" aria-labelledby="name">
  <div class="masthead shell">
   <div class="byline">
    <h1 id="name" aria-label="${t('Rancho Hu','胡启岩 · Rancho Hu')}">
      <span class="name-main">${t('Rancho','胡启岩')}</span>
      ${orbit()}
      <em lang="en">${t('Hu','Rancho Hu')}</em>
    </h1>
    <div class="identity-line">
      <span class="age">${t('Founder at <b>16</b>','<b>16</b> 岁独立创业')}</span>
      <span class="identity-divider" aria-hidden="true"></span>
      <span class="identity-change">
        <span class="role" aria-hidden="true">${roles.map(r=>`<span>${r}</span>`).join('')}</span>
        <span class="all-roles">${roles.join(t(' · ','、'))}</span>
      </span>
      <button type="button" class="pause js" aria-label="${t('Pause motion','暂停动效')}" data-pause aria-pressed="false">${icon('pause',17)}${icon('play',17)}</button>
    </div>
    <p class="opening">${t('I build websites and study tools. I also make art with code.','我设计网站和<span>学习工具</span>，也用代码做艺术。')}</p>
    <div class="lead-links">
      <a class="to-work" href="#work">${t('Selected work','精选作品')} ${icon('down',20)}</a>
      <a class="to-index" href="#catalog">${t('Index','作品目录')}<sup>${indexSize(content)}</sup> ${icon('diagonal',18)}</a>
    </div>
   </div>
   ${engravingPlate(t)}
  </div>
  <svg class="thread" aria-hidden="true" fill="none"><path pathLength="1"/></svg>
  <div class="intro-edge shell">
   <a class="story-jump" href="#about"><span>${icon('down',22)}</span>${t('My story','我的经历')}</a>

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
 const frame=(k,alt,cls)=>{
  const cover=k==='anki-overview'?'anki':k==='templates-qa'?'templates':k==='ap-local-answer'?'exam':'calc'
  return `<a class="study-image ${cls}" href="${assets}/work/${k}.webp" data-cover="${plateURL(cover)}" target="_blank" rel="noopener noreferrer">${photo(k,alt)}</a>`
 }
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
   [t('Learning','学习'),t('What sticks?','明天还记得吗？'),
    t('I was 13 when I started exploring AI. I wanted to remember the words I’d studied the day before.','13 岁接触 AI 时，我最想解决的是学过的外语单词总记不住。')],
   [t('AI tools','AI 工具'),t('From notes to questions.','让笔记提问。'),
    t('I built Anki Workshop to turn my notes into flashcards I can edit and review.','我做了 Anki 小工坊，把笔记变成能编辑、能复习的问答卡。')],
   [t('Product design','设计与工程'),t('Back to the hard parts.','回到那道难题。'),
    t('In AP Exam Room, flag a question and jump back to it before handing in your answers.','在 AP 模考室里，给难题留个标记。交卷前，一键跳回。')],
   [t('Independent work','独立经营'),t('Going independent at 16.','16 岁，独立创业。'),
    t('I design and build websites for individuals and small teams. I’m also exploring international e-commerce and cross-border payments.','我为个人和小团队设计、开发网站，也在研究国际电商与跨境收款接入。')]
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
  <div class="milestone-picture"></div>
 </section>`
}

export function background({t}){
 const results=[
  ['1560<small>/1600</small>',t('SAT · June 2025','SAT · 2025 年 6 月官考')],
  ['7.5',t('IELTS','雅思')],
  ['5<small>'+t(' months',' 个月')+'</small>',t('From zero to taking the Japanese N1 test','从零到参加日语 N1 测试')]
 ]
 return `<section class="shell practice" id="habits" aria-labelledby="methods">
   <div class="method-copy"><h2 id="methods">${t('How I study','我的学习方法')}</h2>
    <dl class="principles">
      ${[
       [t('One idea','最小信息量'),t('Split a long explanation into small cards.','每张卡只问一件事。')],
       [t('Active recall','主动回忆'),t('Close the book and explain it aloud.','合上材料，用自己的话复述。')],
       [t('Check each step','可检查的流程'),t('Pull out the facts, find the connecting words and trace the mistake.','提取关键信息，定位逻辑词，给错题归因。')],
       [t('Use it daily','自己先用'),t('I still use the tool every day to study.','每天用小工坊整理复习内容。')]
      ].map(([title,detail])=>`<div><dt>${title}</dt><dd>${detail}</dd></div>`).join('')}
    </dl>
    ${demoLink('anki',t('Try a flashcard','试一张问答卡'))}
    <details class="early"><summary>${t('My first experiments','最早的尝试')}</summary>
     <p>${t('I started with GPT and a game of Minesweeper, then tried DingTalk automation and automated check-ins. With Cursor I began building complete study tools.','用 GPT 重建扫雷，尝试钉钉自动化和自动打卡，后来用 Cursor 写学习软件。')}</p>
    </details>
   </div>
   <dl class="results">${results.map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
 </section>
 <section class="shell film" id="film" aria-labelledby="film-title">
   <div><h2 id="film-title">${t('Film <em>& motion</em>','剪辑与动效')}</h2>
    <p>${t('I built Cue Between to time the subtitles for my silent short.','用我做的「句间」，给无声短片《过岬》校准字幕。')}</p>
    <a href="${assets}/work/cue-workspace.webp" target="_blank" rel="noopener noreferrer" class="editor-still" data-cover="${plateURL('cue-between')}">${photo('cue-workspace',t('Cue Between, with a shot from my silent short. Open full size.','句间工具里的无声短片《过岬》，打开实图。'))}</a>
    <div class="film-cut">
     <div class="editor-control js"${footage('cue-between',t)}>${reelButton(t)}<span class="take sr-only"></span></div>
     <a class="text-link" href="#cue-between">${t('Cue Between','句间')} ${icon('down',18)}</a>
    </div></div>
   ${evidence(t)}
 </section>`
}
export function collaboration({t}){
 const steps=[
  [t('Scope','定范围'),t('We agree on the pages and what visitors need to do.','和我直接聊，定下页面与访客要完成的事。'),link(github+'/rancho-portfolio',t('See the tests','看本站测试'))],
  [t('Prototype','试原型'),t('Try a working page on your phone before we refine it.','先在手机上试用，再一起改细节。'),demoLink('vocabulary',t('Try an example','试用示例'))],
  [t('Handoff','交付'),t('I walk you through the site and show you how to update it.','我会带你走完流程，演示如何更新。'),link('https://ranchoniceguy.github.io/opaque-frame/docs/walkthrough.mp4',t('Watch a walkthrough','看操作短片'))]
 ]
 return `<section class="shell approach" id="process" aria-labelledby="approach-label">
    <h2 id="approach-label">${t('Working <em>together.</em>','一起做个网站。')}</h2>
    <ol>${steps.map(([name,info,cta],i)=>`<li><span class="step-no">0${i+1}</span><h3>${name}</h3><p>${info}</p>${cta}</li>`).join('')}</ol>
 </section>`
}

export function learning({t}){
 const decks=[
  ["modern_qa", "Modern QA", "现代简约"],
  ["elegant_vocab", "Elegant Vocab", "学术雅致"],
  ["cloze_highlight", "Cloze Highlight", "荧光高亮"],
  ["code_craft", "Code Craft", "极简代码"],
  ["med_foldout", "Med Foldout", "医考折叠"],
  ["cornell_divided", "Cornell Divided", "康奈尔双栏"],
  ["marker_highlight", "Marker Highlight", "纸质荧光"],
  ["interactive_choice", "Multiple Choice", "选择题"],
  ["interactive_typein", "Type-in", "输入题"],
  ["interactive_order", "Ordering", "排序题"],
  ["interactive_match", "Matching", "匹配题"]
 ]
 const tabs=t(['Editor','Multiple choice','Question & answer','Vocabulary'],['工作台','选择题','问答卡','单词卡'])
 const guides=[
  ['/intro',t('Intro & 44-second demo','介绍与 44 秒演示')],['/app',t('Card editor','制卡工作台')],
  ['/tools',t('Free calculators','免登录小工具')],['/learn',t('Tutorials','使用教程')],
  ['/compare',t('Comparisons','工具对比')],['/use',t('Use cases','使用场景')],
  ['/collections',t('Deck collections','卡包专题')],['/faq',t('FAQ','常见问题')],
  ['/guide',t('User guide','操作指南')],['/app?pricing=1',t('Pricing & credits','产品定价与积分')],
  ['/blog',t('Shanzhang · public-interest blog','山长文集 · 公益博客')]
 ]
 return `<section id="learning" class="learning shell" aria-labelledby="learn-title">
  <div class="section-top"><h2 id="learn-title">${t('Study tools','学习工具')}</h2>
    ${link('https://ranchoniceguy.github.io/JAP_to_ppt/',t('Japanese slides · Live version','日语词汇课件 · 线上原版'))}</div>
  <div class="workshop">
   <div class="workshop-copy">
    <h3>${logo('anki',40)}${t('Anki Workshop','Anki 小工坊')}</h3>
    <p>${t('Paste notes or import a Word file. Edit the AI questions, then export an Anki deck.','导入笔记或 Word 文档，校对 AI 生成的问答，导出 Anki 牌组。')}</p>
    <div class="actions">${link(base+'/AI-Anki',t('Make cards','在线制卡'))}${link(github+'/ankicraft',t('Source','源码'))}</div>
    <nav class="guide-row" aria-label="${t('Guides and reading','指南与阅读')}">${guides.map(([path,label])=>link(base+path,label)).join('')}</nav>
   </div>
   <div class="workshop-images">
    <div class="study-tabs js">${tabs.map((tab,i)=>`<button type="button" data-tab="${i}" aria-pressed="${!i}">${tab}</button>`).join('')}</div>
    <div class="study-views">${archive.map((k,i)=>`<a data-cover="${plateURL(['anki','exam','flashcards','vocabulary'][i])}" href="${assets}/archive/shot-${k}-800.webp" target="_blank" rel="noopener noreferrer">
     <img alt="${tabs[i]}" src="${assets}/archive/shot-${k}-800.webp" width="800" loading="lazy" decoding="async"></a>`).join('')}</div>
    <small>${t('Tap or hover to see the screen','移入或轻触查看原图')}</small>
   </div>
  </div>
  <div class="deck-library">
    <div class="actions">${link(base+'/templates',t('15 card layouts','15 套卡片模板'))}${link(github+'/anki-card-templates',t('Source files','源码选集'))}${link(github+'/anki-card-templates/tree/main/decks',t('Decks','牌组目录'))}</div>
    <details class="deck-set"><summary>${t('11 original templates','11 套原创模板')} · LC Learning · CC BY 4.0</summary>
      <div>${decks.map(([id,en,zh])=>link(github+'/anki-card-templates/blob/main/decks/'+id+'.apkg',t(en,zh))).join('')}</div>
    </details>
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
    <img class="closing-portrait" src="${assets}/person/rancho.webp" width="643" height="592" alt="" loading="lazy" decoding="async">
    <h2 id="contact-title">${t('Contact <em>me.</em>','联系我。')}</h2>
    <p class="contact-prompt"><span class="sr-only">${t('Message me about a website, a video, an international launch or an app.','网站、视频、出海或软件，欢迎私信我。')}</span>
     <span aria-hidden="true"><span class="question">${t('Want to ','想一起')}<span class="medium">${t(['build a website','make a video','go global','build an app'],['做网站','做视频','做出海','做软件']).map((word,i)=>`<span class="${i?'':'present'}">${word}</span>`).join('')}</span>${t(' together?','？')}</span><span class="message">${t('Send me a message below.','欢迎在下面的平台私信我。')}</span></span>
    </p>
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
    ${t('The ASCII sculptures are drawn in real time. The editorial covers are AI illustrations. The screens behind them are actual product captures.','ASCII 字符雕塑实时绘制。经历插画及项目封面由 AI 生成，封面后的产品实图来自实际运行。')}
    <a href="${assets}/fonts/OFL.txt">Manrope · OFL</a> <a href="${assets}/fonts/instrument-OFL.txt">Instrument Serif · OFL</a> ${link('https://gsap.com/community/standard-license/','GSAP')}</p></details>
   <a class="top" href="#top">${t('Back to top','回到顶部')} ${icon('up',18)}</a></div>
 </footer>`
}
