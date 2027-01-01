import { github, base } from './content.mjs'
import { portraitImage, assets, languagePath, images, brand, sourceImages } from './profile.mjs'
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
  tick:'m5 12 5 5L20 7',
  menu:'M4 8h16M4 16h16'
}
export function icon(name, size=20) {
  return `<svg class="icon icon-${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export const escapeText = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function link(url,title,cls='') {
  return `<a href="${escapeText(url)}" class="out ${cls}" target="_blank" rel="noopener noreferrer">${title} ${icon('diagonal',15)}</a>`
}
export function ghLink() {
  return link(github,'GitHub','github')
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
       t('Filter 10 public projects by purpose, status or tech stack. The bilingual index lists system requirements and links to tools, releases and source code.',
         '按用途、状态或技术栈筛选 10 个公开作品。中英文目录里列出了运行环境，也能直接找到工具、发布页和源码。'),
       t('Download project index (ZIP)','下载作品目录（ZIP）'))}
     ${catalog('awesome-vibe-coding','Awesome Vibe Coding',
       t('Browse 185 repositories across 13 categories and export a Markdown shortlist. I tested specific features in 10 projects and checked the docs for 171. The other 4 are for reference pending license review.',
         '从 13 个领域查找 185 个仓库，把收藏导出为 Markdown。10 项局部实测，171 项核对了上游说明，4 项许可待核，仅供查阅。'),
       t('Download resource guide (ZIP)','下载资源目录（ZIP）'))}
     <li>
      <h3>${link(github+'/rancho-portfolio',t('How I built this site','这个网站是怎么做的'))}</h3>
      <p>${t('This site runs on static pages, GSAP and a custom curved gallery. Try the demos or follow the tests in the repository.','这个站用静态页面、GSAP 和我写的曲面展厅展示作品。源码里也有九个演示和测试。')}</p>
     </li>
     <li id="baidu-upload-watch">
      <h3>${link(github+'/baidu-upload-watch',t('Baidu Netdisk upload monitor','百度网盘上传值守'))}</h3>
      <p>${t('The current script only watches the upload queue by default and never shuts down your Mac. Enable <code>--retry</code> to allow up to 3 retry attempts per run. Resume paused uploads manually.','这段 Mac 脚本默认只观察上传队列，不会关机。只有启用 <code>--retry</code> 才会重试，每次运行最多尝试 3 次。暂停的上传需手动继续。')}</p>
     </li>
    </ul>
   </section>`
}

export const photo=(key,alt,cls='',loading='lazy')=>{
  const [w,h]=images[key]
  return `<img class="${cls}" src="${assets}/work/${key}.webp" alt="${escapeText(alt)}" width="${w}" height="${h}" loading="${loading}" decoding="async" fetchpriority="low">`
}
export const logo=(id,size=40)=>brand[id]?`<img alt="" class="mark" src="${assets}/logos/${brand[id]}" loading="lazy" width="${size}" height="${size}">`:''
export const portrait=(cls='')=>`<img class="${cls}" src="${portraitImage}" width="643" height="592" alt="" fetchpriority="high">`
export function language(t){
 return `<a class="locale" href="${languagePath(t('zh','en'))}" lang="${t('zh-CN','en')}" hreflang="${t('zh-CN','en')}" data-switch>${t('中文','English')}</a>`
}
export function header({t}){
 const nav=[['about',t('My story','我的经历')],['work',t('Selected work','作品精选')],['catalog',t('All projects','项目索引')],['learning',t('Study tools','学习工具')]]
 return `<a class="skip" href="#main">${t('Skip to content','跳至正文')}</a>
 <header id="top" class="shell site-head">
   <a class="home" href="#top" aria-label="${t('Rancho Hu, home','胡启岩，回到顶部')}">${portrait('mini-face')}<span>${t('Rancho Hu','兰彻同学')}</span></a>
   <nav id="nav" aria-label="${t('Site menu','主导航')}">
   ${nav.map(([id,text])=>`<a href="#${id}">${text}</a>`).join('')}
   ${link(base+'/AI-Anki',t('Anki Workshop','Anki 小工坊'))}
   </nav>
   <div class="head-actions">${language(t)}
     <button type="button" class="theme js" data-theme-toggle aria-label="${t('Dark theme','深色模式')}" aria-pressed="false">${icon('moon',18)}${icon('sun',18)}</button>
     <a href="#links" class="reach">${t('Get in touch','联系我')} ${icon('diagonal',17)}</a>
     <a href="#nav" class="plain-menu" aria-label="${t('Menu','菜单')}">${icon('menu',22)}</a>
     <button type="button" class="menu-btn js" aria-expanded="false" aria-controls="nav" aria-label="${t('Menu','菜单')}">${icon('menu',22)}${icon('close',22)}</button>
   </div>
 </header>`
}
export const demoLink=(id,label,cls='try')=>`<a class="${cls}" href="#project-${id}" data-open="${id}">${label} ${icon('arrow',18)}</a>`

// UI recordings are separate from both the source screenshots and the site’s interactive examples.
export function footage(id,t){
 const match=[t('ankien','anki'),t('Match three pairs in the public template','公开模板中完成三组配对')]
 const clip={
   'opaque-frame':['opaque',t('Mask a field, resize it and change its colour','遮挡票面信息，调整大小与颜色')],
   anki:match,templates:match,
   'cue-between':['cue',t('Retime subtitles with two anchors','用双锚点调整字幕时间')],
   exam:['exam',t('Flag and review · Public CSA sample, run locally','标记与复查 · 公开 CSA 样题，本机运行')],
   widgets:['widgets',t('Browse the library · Loading pauses cut','浏览组件室 · 已略去加载等待')],
   vocabulary:['jap',t('JAP_to_ppt · Toggle meanings in the live preview','JAP_to_ppt · 在原站预览中切换释义')]
 }[id]
 return clip?` data-reel="${assets}/reels/${clip[0]}.webp" data-take="${escapeText(clip[1])}"`:''
}

export function reelButton(t){
 return `<button class="play-control" type="button"><span aria-hidden="true" class="play-state">${icon('play',16)}${icon('pause',16)}</span>
 <span class="play-label">${t('Play recording','播放实录')}</span></button>`
}

export function projectShots(p,t){
 const keys=sourceImages[p.id]
 if(!keys)return ''
 const steps={
  anki:t(['Early editor','Overview','Multiple choice','Vocabulary'],['早期工作台','产品介绍','选择题','词汇卡']),
  exam:t(['Answer a question','Review another sample'],['作答','另一组题的复盘']),
  converter:t(['Choose a format','Task queue'],['选择格式','转换队列']),
  calc:t(['Model picker'],['机型选择']),
  widgets:t(['Public library','Local build'],['公开组件','本机版']),
  vocabulary:t(['JAP_to_ppt'],['JAP_to_ppt']),
  templates:t(['Multiple choice','Q&A','Vocabulary'],['选择题','问答卡','词汇卡'])
 }[p.id]
 const reel=footage(p.id,t)
 const note={
   anki:t('Anki Workshop and sample cards. The current editor may differ from these earlier screens.','Anki 小工坊与示例卡片。部分画面来自早期工作台，以实际工具为准。'),
   exam:t('Local test build with my own practice questions. Independent of College Board.','本机候选版实图，题目为自编示例，与 College Board 无关。'),
   converter:t('Mac test build with sample files. No signed release yet.','Mac 试用版本，画面中均为示例文件，目前没有签名发行包。'),
   calc:t('Mac test build with sample entries in the model picker. The emulator is not running.','Mac 候选版机型选择界面，画面使用合成样例，未运行模拟器。'),
   widgets:t('Public library, followed by a local build with 39 interactive examples. Creators retain their rights.','先是线上目录，随后是含 39 个交互示例的本地版本。各组件版权归原作者。'),
   vocabulary:t('The JAP_to_ppt homepage, captured with its built-in six-word example. The editor is in Chinese.','直接截自 JAP_to_ppt 在线首页，画面使用原站自带的六个示例词。'),
   templates:t('Examples from LC Learning. The 11-template source collection uses CC BY 4.0.','LC Learning 模板示例。11 套源码选集按 CC BY 4.0 授权。')
 }
 return `<section class="real-shots"><h3>${t('Product screenshots','产品实图')}</h3><p>${note[p.id]}</p>
 ${reel?`<div class="case-take" hidden>${reelButton(t)}<span class="take"></span></div>`:''}
 <div class="capture-list"${reel}>${keys.map((k,i)=>`<a data-step="${escapeText(steps[i])}" href="${assets}/work/${k}.webp" target="_blank" rel="noopener noreferrer">${photo(k,p.title+' · '+steps[i])}</a>`).join('')}</div></section>`
}
export function catalog({t,projects}){
 const meta={anki:'Web',exam:'macOS',calc:'macOS',clock:'macOS',atlas:'Web',converter:'macOS',widgets:'Web',templates:'Anki',vocabulary:'Web'}
 return `<section id="catalog" class="shell catalog" aria-labelledby="catalog-title">
  <div class="section-top"><h2 id="catalog-title">${t('Try the work','动手试试')}</h2><p>${t('Explore each project, then try one of nine examples built for this site.','看项目原貌，再动手试试为本站单独制作的九个示例。')}</p></div>
  <div class="index-list">${projects.map((p,i)=>`<a class="work-row" href="#project-${p.id}" data-open="${p.id}">
    <span class="row-no">${String(i+1).padStart(2,'0')}</span>
    <span class="row-logo">${logo(p.id,31)}</span>
    <h3>${p.title}</h3><span class="row-copy">${p.demo}</span><span class="row-platform">${meta[p.id]}</span>
    ${icon('diagonal',23)}
   </a>`).join('')}</div>
  <div class="hover-preview" aria-hidden="true"></div>
 </section>`
}
