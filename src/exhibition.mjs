import { assets } from './profile.mjs'
import { github, base } from './content.mjs'
import { photo, icon, logo, link, demoLink } from './parts.mjs'

const pages='https://ranchoniceguy.github.io/'
const open=(id,t)=>link(pages+id+'/',t('Open tool (Chinese)','打开工具'))
const movie=(id,t)=>link(pages+id+'/docs/walkthrough.mp4',t('Watch walkthrough','操作短片'))

export function selection(t) {
 return [
  ['opaque-frame', t('Opaque Frame','遮页'),
   t('A private detail should stay hidden, even after export. I built a way to reopen the flattened PNG and check it.','想把截图发出去，又不想把隐私带出去。我做了一个工具，把遮挡写进像素，再重新打开 PNG 检查。'),
   [['opaque-workspace',t('Redacting a sample ticket','在示例票据上遮挡信息')],['opaque-proof',t('Checking the exported PNG','重新检查导出的 PNG')]],
   open('opaque-frame',t)+link(github+'/opaque-frame',t('Source','源码'))],
  ['anki',t('Anki Workshop','Anki 小工坊'),
   t('From a page of notes to a deck I can review. I put the editor, preview and export in one workspace.','把一页笔记变成明天能复习的卡片。我把编辑、预览和导出放在了同一个工作台。'),
   [['anki-overview',t('An earlier version of the editor','早期工作台')],['anki-choice',t('Multiple-choice card preview','选择题卡片预览')]],
   link(base+'/AI-Anki',t('Make cards','开始制卡'))+demoLink('anki',t('Try demo','试一张卡片'))],
  ['cue-between',t('Cue Between','句间'),
   t('Half a second can spoil a cut. I line subtitles up with the edit using two anchors in my silent short.','字幕早出半秒，就会剧透下一个镜头。我在自己做的无声短片《过岬》里，用两个锚点把台词对齐。'),
   [['cue-workspace',t('Editing subtitles against a silent film','用无声短片校对字幕')],['cue-anchors',t('Lining up the two anchors','双锚点校时')]],
   open('cue-between',t)+link(github+'/cue-between',t('Source','源码'))],
  ['exam','AP Exam Room',
   t('I made the review screen as useful as the test. A local build, shown here with my own practice questions.','我想让复盘和做题一样顺手。标上的题目，交卷后还找得到。这里是本地版本与自编练习题。'),
   [['ap-local-answer',t('Local build · Original practice question','本机候选版 · 回答自编示例题')],['ap-local-review',t('Local build · Review flagged questions','本机候选版 · 检查标记的题目')]],
   link(github+'/ap-exam-room/releases/tag/v1.1.0',t('Release v1.1.0','v1.1.0 发布页'))+demoLink('exam',t('Try demo','试做一题'))],
  ['widgets',t('Widget Studio','组件室'),
   t('An index of clocks, calendars and small tools to embed in a page. Each widget belongs to its creator.','我把时钟、日历和小工具整理到一起，让人能先试用，再嵌到自己的页面里。组件版权归各自作者。'),
   [['widgets-live',t('Public widget library','线上组件目录')],['widgets-local',t('Local build with 39 examples','带 39 个示例的本机版本')]],
   link('https://widgets.lanche.website/',t('Browse library','浏览组件室'))+demoLink('widgets',t('Try timer','试用计时器'))],
  ['vocabulary',t('Japanese Slides','日语词汇课件'),
   t('Typing the same word twice was once too often. Now I enter a word and its reading, preview the slide and export a presentation.','给日语生词排版，每个词都要重复一遍。现在填好词和读音，就可以预览课件，导出幻灯片。'),
   [['jap-live',t('JAP_to_ppt homepage with its sample words','JAP_to_ppt 在线首页 · 自带示例词')]],
   link(pages+'JAP_to_ppt/',t('Open JAP_to_ppt (Chinese)','打开 JAP_to_ppt 原站'))+demoLink('vocabulary',t('Interactive example','本站示例'))]
 ]
}
export function exhibition({t}){
 const list=selection(t)
 return `<section class="gallery-zone" aria-labelledby="gallery-title">
  <div class="threshold" aria-hidden="true"><div class="horizon"></div>
    <div class="threshold-title">${t('Selected <em>work.</em>','作品<em>精选</em>')}</div>
  </div>
  <div id="work" class="gallery" role="region" aria-labelledby="gallery-title" tabindex="-1">
   <div class="theatre">
    <div class="gallery-bar shell"><h2 id="gallery-title">${t('Selected work','作品精选')}</h2>
    <div class="reel-links">
      <a class="skip-reel" href="#catalog">${t('All projects','项目索引')} ${icon('down',17)}</a>
      <a class="skip-reel" href="#links">${t('Contact','联系我')} ${icon('diagonal',17)}</a>
    </div></div>
    <div class="projection js">
      <div class="floor"></div>
      <canvas aria-hidden="true"></canvas>
      <button type="button" class="inspect" aria-haspopup="dialog"><span>${icon('diagonal',18)} ${t('Zoom in','放大查看')}</span></button>
    </div>
    <div class="caption-wrap shell">
     <div class="captions">
     ${list.map(([id,title,desc,slides,actions],i)=>`<article class="caption" data-feature="${id}">
       <h3>${logo(id,48)}<span>${title}</span></h3>
       <div class="originals">${slides.map(([key,alt])=>photo(key,alt)).join('')}</div>
       <p>${desc}</p><div class="actions">${actions}</div>
      </article>`).join('')}
     </div>
     <div class="reel-nav js">
      <output aria-live="off"><span class="current">01</span> / 0${list.length}</output>
      <div class="film-track" aria-hidden="true"><i></i></div>
      <button data-turn="-1" type="button" aria-label="${t('Previous work','上一件作品')}">${icon('left',22)}</button>
      <button data-turn="1" type="button" aria-label="${t('Next work','下一件作品')}">${icon('right',22)}</button>
      <span class="sr-only" role="status"></span>
     </div>
    </div>
   </div>
  </div>
  <dialog class="closeup" aria-labelledby="shot-title">
    <div class="shot-bar"><h3 id="shot-title"></h3>
      <button type="button" class="actual-size" aria-pressed="false">${t('Actual size','原始尺寸')}</button>
      <a class="original-file" href="${assets}/work/opaque-workspace.webp" target="_blank" rel="noopener noreferrer" aria-label="${t('Open original image','打开原图')}">${icon('diagonal',20)}</a>
      <button type="button" class="hide-shot" autofocus aria-label="${t('Close image','关闭图片')}">${icon('close',22)}</button></div>
    <div class="shot-frame"></div>
    <div class="shot-tabs"></div>
  </dialog>
 </section>`
}
export function filmTools({t}){
 const items=[
  ['cue-between',t('Cue Between','句间'),t('Retime SRT or VTT subtitles using one offset or two anchors. Try it with the included silent film.','用整体偏移或双锚点校准 SRT、VTT 字幕，内置原创无声短片《过岬》供练习。')],
  ['opaque-frame',t('Opaque Frame','遮页'),t('Mask a sensitive area locally, export a flattened PNG and inspect the result before sharing.','在本地遮住敏感区域，导出扁平 PNG，再重新检查结果。')]
 ]
 return `<section class="film-tools shell" aria-labelledby="extras-heading">
  <h2 id="extras-heading">${t('Two tools for the edit','剪辑与分享')}</h2>
  ${items.map(([id,title,body])=>`<article id="${id}"><h3>${logo(id,33)}${title}</h3><p>${body}</p>
  <div>${open(id,t)}${movie(id,t)}${link(github+'/'+id,t('Source','源码'))}</div></article>`).join('')}
 </section>`
}
