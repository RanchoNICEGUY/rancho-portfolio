import { base, github } from './content.mjs'
import { assets } from './profile.mjs'
import { icon, link, ghLink } from './parts.mjs'
import { horizon } from './viewfinder.mjs'

const open=(id,name)=>`<a class="try" href="#project-${id}" data-open="${id}">${name} ${icon('diagonal',16)}</a>`
const stamp=`<svg class="stamp" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5.4"><path d="M20 0v40M0 20h40M6 6l28 28M6 34 34 6"/></svg>`

export function introduction({t}){
  return `<section class="intro" aria-labelledby="name">
    <p class="folio">${stamp} ${t('Developer & designer','独立开发者与设计师')}</p>
    <h1 id="name">${t('Rancho <em>Hu</em>','胡启岩')}<span class="dot" aria-hidden="true">.</span></h1>
    <p class="role">${t('I build study tools and edit films.','我做学习工具，也剪片子。')}</p>
    <p class="lede">${t('A Japanese word becomes a flashcard. A line of dialogue becomes a subtitle. I make small tools for the work in between.','我是兰彻同学，Rancho Hu。学日语时，我把生词做成卡片。剪片子时，我写了个校准字幕的工具。')}</p>
    <div class="hero-actions"><a class="primary" href="#work">${t('Explore work','浏览作品')} ${icon('down',19)}</a>${ghLink()}</div>
   </section>`
}

function notebook(t){
  return `<div class="notebook">
     <div class="study-stage" data-deck>
       <div class="paper-stack" aria-hidden="true">
        <div class="note-paper note-paper-back"></div>
        <div class="note-paper note-paper-middle"></div>
        <div class="study-leaf">
          <div class="leaf-side leaf-question"><span class="sheet-num">${t('Japanese','日语')} &nbsp; / &nbsp; 01</span><span lang="ja" class="kanji">灯台</span><span class="sheet-caption" lang="ja">船は<mark>灯台</mark>のそばを通った。</span></div>
          <div class="leaf-side leaf-answer"><div class="picture">${horizon('memory')}</div><div class="sheet-footer"><span lang="ja">とうだい</span><span>${t('Lighthouse','灯塔')}</span></div></div>
        </div>
       </div>
       <button class="turn-sheet js" type="button" data-turn data-front="${t('See the word','看题面')}" data-back="${t('Check the answer','看答案')}" aria-describedby="example-word">${icon('back',17)}<span>${t('Check the answer','看答案')}</span></button>
       <span class="sr-only" id="example-word">${t('Japanese word','日语单词')} <span lang="ja">灯台</span></span>
       <span class="sr-only" id="answer-word"><span lang="ja">とうだい</span> ${t('Lighthouse','灯塔')}</span>
       <span class="sr-only" role="status" data-answer></span>
     </div>
   </div>`
}
function productLinks(t){
  const hosts=[
    [t('Anki Workshop','Anki 小工坊'),
     t('Paste text or import Word notes. Check the questions and answers suggested by AI, then export an Anki deck.','粘贴文字或导入 Word 笔记，逐张检查 AI 拆出的问答，再导出能直接导入 Anki 的卡包。'),
     [link(base+'/intro',t('Overview & 44-second demo','介绍与 44 秒演示')),link(base+'/app',t('Card editor','制卡工作台')),link(base+'/AI-Anki',t('Make cards','开始制卡')),link(github+'/ankicraft',t('Project code','项目源码'))]],
    [t('Card templates','卡片模板展厅'),
     t('Preview 15 layouts and find the one-click installer. The GitHub collection contains 11 original templates by LC Learning, licensed under CC BY 4.0.','先预览 15 套模板，再用插件一键安装。GitHub 选集单独收录了 LC Learning 的 11 套原创模板，按 CC BY 4.0 授权。'),
     [link(base+'/templates',t('Template gallery','预览模板')),link(github+'/anki-card-templates',t('Source collection','源码选集')),link(github+'/anki-card-templates/tree/main/decks',t('Deck files','牌组文件'))]],
    [t('Widget Studio','组件室'),
     t('Explore 233 widgets in 9 categories, including clocks, calendars and habit trackers. Copy an iframe into Notion or a website. Each author retains the rights to their work.','从 9 类、233 个组件里挑一个时钟、日历或打卡器，复制 iframe 嵌入 Notion 或网站。各组件版权归原作者，使用时请留意各自的许可。'),
     [link('https://widgets.lanche.website/',t('Browse widgets (Chinese)','浏览组件室')),open('widgets',t('Try the timer','试用计时器'))]]
  ]
  const links=[['/tools',t('Free calculators','免登录小工具')],['/learn',t('Tutorials','使用教程')],['/compare',t('Tool comparisons','工具对比')],['/use',t('Use cases','使用场景')],['/collections',t('Deck collections','卡包专题')],['/faq',t('FAQ','常见问题')],['/blog',t('Shanzhang, a public-interest blog','山长文集 · 公益博客')]]
  return `<section class="shell study-tools" id="learning" aria-labelledby="study-name">
   <div class="chapter-head"><h2 id="study-name">${t('Study tools','学习工具')}</h2><a class="jump" href="https://ranchoniceguy.github.io/JAP_to_ppt/" target="_blank" rel="noopener noreferrer">${t('Make Japanese vocabulary slides (Chinese)','制作日语词汇课件')} ${icon('diagonal',17)}</a></div>
   <div class="shelf">${hosts.map(([title,desc,actions],i)=>`<article><div class="spine" aria-hidden="true"><span>0${i+1}</span><i></i></div><h3>${title}</h3><p>${desc}</p><div class="shelf-links">${actions.join('')}</div></article>`).join('')}</div>
   <div class="guide-row"><h3>${t('Resources in Chinese','工具与阅读')}</h3><nav aria-label="${t('Study guides and resources','学习指南与阅读')}">${links.map(([path,name])=>link(base+path,name)).join('')}</nav></div>
  </section>`
}

export function study({t}){
  const rules=[
   [t('One idea per card','一张卡只放一个点'),t('I’d rather split a page into ten small cards than skip one overloaded card every day.','一页笔记，我宁可拆成十张小卡。塞满一张，复习时我只会跳过。')],
   [t('Recall it with the page closed','合上材料，主动回忆'),t('Take the word on this card. Can I say it in Japanese and picture what it means?','拿这张卡上的「灯台」来说，我得能读出它的日语发音，还能想起它是什么。')],
   [t('Make each step checkable','把目标拆成能检查的步骤'),t('I pull out key details, find the connecting words, then explain each mistake. That gives me something specific to fix.','先提取关键信息，再定位逻辑词，最后给每道错题归因。写下原因，下次才知道该改哪一步。')],
   [t('Use it myself, every day','自己先用起来'),t('I built Anki Workshop to save the time I spent making cards by hand. I still use it every day on my own notes.','手工拆卡太慢，我就做了 Anki 小工坊。现在，我每天还在用它整理自己要背的东西。')]
  ]
  const stats=[
    ['1560<small>/1600</small>',t('SAT · June 2025','SAT · 2025 年 6 月官考')],
    ['7.5',t('IELTS','雅思')],
    ['5<small> '+t('months','个月')+'</small>',t('From zero to taking the Japanese N1 test','从零到日语 N1 测试')]
  ]
  return `<section class="about" id="about" aria-labelledby="about-label">
   <div class="shell">
    <div class="personal">
      <div><h2 id="about-label">${t('About me','关于我')}</h2><p class="byline">${t('Rancho Hu · Lanche','胡启岩 · Rancho Hu')}</p></div>
      <div class="about-body">
       <p>${t('I’m Rancho, an independent developer, designer and longtime Anki user. Learning Japanese drew me to the science of memory. I wanted a way to turn a page of notes into questions I could answer the next morning.','我是胡启岩，也叫兰彻同学。我是独立开发者、设计师，也是 Anki 重度用户。学语言让我开始琢磨学习科学，尤其是今天读过的一页笔记，明早合上书还能说出多少。')}</p>
       <p>${t('I built UniData Atlas when I got tired of jumping between university websites. I also edit, grade and composite video. Working frame by frame has changed how I time the smallest interactions in my apps.','查大学资料时，我总在好几个网页之间来回切换，索性把院校放到一张地图上比较，就有了 UniData Atlas。我也剪视频、调色和做特效合成。剪片子时对几帧的讲究，后来也带到了做界面上。')}</p>
      </div>
    </div>
    <dl class="milestones">${stats.map(([n,s])=>`<div><dt>${s}</dt><dd>${n}</dd></div>`).join('')}</dl>
    <div class="recall">
     ${notebook(t)}
     <div class="method">
      <h3>${t('How I study','我怎样做一张卡')}</h3>
      <ol>${rules.map(([title,note],i)=>`<li><span aria-hidden="true">0${i+1}</span><div><h4>${title}</h4><p>${note}</p></div></li>`).join('')}</ol>
      ${open('anki',t('Try the flashcards','试试翻卡复习'))}
     </div>
    </div>
   </div>
  </section>${productLinks(t)}`
}

const tool=(id,t)=>`<div class="reel-links">${link('https://ranchoniceguy.github.io/'+id+'/',t('Open tool (Chinese)','打开工具'),'live-link')}${link(github+'/'+id,t('Source','源码'))}${link('https://ranchoniceguy.github.io/'+id+'/docs/walkthrough.mp4',t('Walkthrough','操作短片'))}</div>`

function evidence(t) {
  const proofs=[
    ['color',t('Colorist','调色'),'The Colorist’s Guide','M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM7 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
    ['edit',t('Editor','剪辑'),'The Editor’s Guide','M4 4h6v16H4zM14 4h6v16h-6zM2 8h3m3 0h2m4 0h2m3 0h3M2 16h3m3 0h2m4 0h2m3 0h3'],
    ['fusion',t('Visual effects','特效合成'),'The Visual Effects Guide','M2 6h7v5H2zM14 14h8v5h-8zM9 8h7v6M6 11v6h8']
  ]
  return `<div class="proofs">
    <div class="proof-head"><h3>DaVinci Resolve 20</h3><p>${t('Blackmagic Design certification · October 26, 2026','Blackmagic Design 官方认证 · 2026 年 10 月 26 日')}</p></div>
    <ul>${proofs.map(([slug,title,subtitle,path])=>`<li><a data-proof="${slug}" href="${base}/images/certs/${slug}.png" target="_blank" rel="noopener noreferrer">
      <svg class="seal" aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="${path}"/></svg>
      <span><strong>${title}</strong><span lang="en">${subtitle}</span></span>
      <span class="proof-open">${t('Certificate','查看证书')} ${icon('diagonal',14)}</span>
    </a></li>`).join('')}</ul>
    <template id="proof-window">
      <dialog class="proof-modal" aria-labelledby="proof-title">
       <div class="proof-toolbar"><strong id="proof-title" aria-live="polite"></strong>
        <button type="button" data-hide-proof autofocus aria-label="${t('Close certificate','关闭证书')}">${icon('close')}</button>
       </div>
       <div class="proof-body"><span role="status">${t('Loading certificate…','正在加载证书…')}</span></div>
       <div class="proof-toolbar">
         <span data-link-label>${t('Open original','打开原件')} ${icon('diagonal',14)}</span>
         <button type="button" data-previous-proof aria-label="${t('Previous certificate','上一张证书')}">${icon('left')}</button>
         <button type="button" data-next-proof aria-label="${t('Next certificate','下一张证书')}">${icon('right')}</button>
       </div>
      </dialog>
    </template>
  </div>`
}

export function film({t}){
  return `<section class="film" id="film" aria-labelledby="film-label">
   <div class="shell">
    <div class="film-head"><h2 id="film-label">${t('In the edit','剪辑台上')}</h2><p>${t('Two tools for the last pass before I share a video or a screenshot. Try the timing and masking here with illustrated examples.','分享视频和截图前，我常要校准字幕、遮掉不该出现的信息。下面两段小样，用本站插画和虚构票根演示。')}</p></div>
    <article class="feature" id="cue-between">
     <div class="bench cue-bench" data-bench="cue">
       <div class="movie" aria-hidden="true">
         <div class="scene-window">${horizon('cut')}</div>
         <span class="cue-line">${t('The lighthouse comes into view.','灯塔出现在视野里。')}</span>
       </div>
       <div class="track js" aria-hidden="true"><div class="ticks"></div><div class="strip">${'<span></span>'.repeat(8)}</div><div class="cue-region"></div><div class="playhead"></div></div>
       <label class="bench-control js"><span>${t('Scrub preview','拖动预览')}</span><input type="range" min="0" max="8000" value="4400" step="40" data-cue aria-label="${t('Scrub preview in seconds','拖动预览，时间单位为秒')}" aria-describedby="cue-time"><span id="cue-time" class="readout">00:04.40</span></label>
     </div>
     <div class="feature-copy">
       <p class="film-kicker">01 &nbsp; / &nbsp; ${t('Subtitles','字幕校准')}</p>
       <h3>${t('Cue Between','句间')}</h3>
       <p>${t('A subtitle that appears half a second early can give away a shot. I line it up with the cut, then check it in context. Try the silent clip included in the full tool.','字幕早出半秒，观众就先读到了下一镜的内容。我会让它贴着剪切点出现，再连着前后两句一起看。打开工具可以用自带的原创无声短片《过岬》练习。')}</p>
       <p class="spec">${t('Move a single cue, shift the whole track or align two points. Export a new SRT or WebVTT file. The video stays unchanged.','单句调时、整轨平移或两点校准，导出一份新的 SRT 或 WebVTT 字幕，原视频保持不变。')}</p>
       ${tool('cue-between',t)}
     </div>
    </article>
    <article class="feature" id="opaque-frame">
     <div class="bench mask-bench" data-bench="mask">
      <div class="ticket-art" aria-hidden="true">
       <div class="ticket">
        <div class="stargaze">
         <svg viewBox="0 0 170 176" fill="none"><circle cx="87" cy="83" r="58" stroke="#f6c262" stroke-dasharray="1 5"/><path d="m15 86 37-43 36 60 22-28 27-9 13-36" stroke="#f6c262" stroke-width="1.1"/><g fill="#fff8c8">${[[15,86],[52,43],[88,103],[110,75],[137,66],[150,30]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g><path fill="#112031" d="M0 170v-47l22 14 13-17 29 15 43-18 25 13 38-25v71H0z"/></svg>
        </div>
        <div class="ticket-label"><b>${t('Stargazing','星空观测')}</b><small>${t('Fictional ticket','虚构入场券')}</small>
        <span class="sample-field">DEMO – 0127<i class="ink-strip"></i></span></div>
        <div class="stub"><i></i></div>
       </div>
      </div>
      <label class="bench-control js"><span>${t('Cover the code','遮住编号')}</span><input type="range" min="0" max="100" step="1" value="100" data-mask aria-label="${t('Cover the code on the sample ticket','遮住编号，示例票根的遮挡比例')}" aria-describedby="mask-percent"><span id="mask-percent" class="readout">100%</span></label>
     </div>
     <div class="feature-copy">
       <p class="film-kicker">02 &nbsp; / &nbsp; ${t('Image redaction','截图遮挡')}</p>
       <h3>${t('Opaque Frame','遮页')}</h3>
       <p>${t('Before posting a screenshot, I cover the details I want to keep private. In the full tool, try drawing a box over the number on a fictional stargazing ticket.','发截图前，我会给需要保留的画面裁好边，再把敏感信息盖严。在完整工具里，可以先拿虚构的观星票根练手。')}</p>
       <p class="spec">${t('The tool checks the marked pixels in the exported PNG. You still need to check for details you forgot to mark.','导出后会重新读取 PNG，核对已标记区域的像素。漏画的地方仍要自己检查。')}</p>
       ${tool('opaque-frame',t)}
     </div>
    </article>
    ${evidence(t)}
   </div>
  </section>`
}

export function elsewhere({t}){
  const tools=[['html5','HTML5'],['css','CSS'],['git','Git™']]
  const profiles=[
   ['GitHub','https://github.com/RanchoNICEGUY'],
   [t('Bilibili','哔哩哔哩'),'https://space.bilibili.com/3546729284634796'],
   ['YouTube · Today Academy','https://www.youtube.com/@Today-academy-151'],
   ['TikTok','https://www.tiktok.com/@ranchodoge151'],
   [t('Kuaishou','快手'),'https://www.kuaishou.com/profile/3xhbiwef668wzts'],
   [t('Xiaohongshu','小红书'),'https://www.xiaohongshu.com/user/profile/68a80156000000001802e2fd']
  ]
  return `<section id="links" class="shell elsewhere" aria-labelledby="elsewhere-label">
    <div><h2 id="elsewhere-label">${t('Elsewhere','找到我')} ${stamp}</h2>
      <p>${t('Some platforms may ask you to sign in.','部分平台可能需要登录或验证。')}</p>
    </div>
    <ul class="profiles">${profiles.map(([name,url])=>`<li>${link(url,name)}</li>`).join('')}</ul>
    <div class="colophon"><p>${t('Made with HTML, CSS and JavaScript, versioned with Git.','这个站用 HTML、CSS 和 JavaScript 写成，用 Git 管理版本。')}</p>
      <ul class="tool-list" aria-label="${t('Tools and languages I use','我常用的开发工具与语言')}">
      ${tools.map(([id,title])=>`<li><span class="logo"><img loading="lazy" src="${assets}/logos/${id}.svg" width="44" height="44" alt=""></span>${title}</li>`).join('')}
      </ul>
    </div>
  </section>`
}
