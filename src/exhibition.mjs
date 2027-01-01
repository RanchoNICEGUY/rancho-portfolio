import { assets } from './profile.mjs'
import { github, base } from './content.mjs'
import { photo, icon, logo, link, demoLink, footage, reelButton } from './parts.mjs'

const pages='https://ranchoniceguy.github.io/'
const open=(id,t)=>link(pages+id+'/',t('Open tool (Chinese)','打开工具'))
const movie=(id,t)=>link(pages+id+'/docs/walkthrough.mp4',t('Watch walkthrough','操作短片'))

export function selection(t) {
 return [
  ['opaque-frame', t('Opaque Frame','遮页'),
   t('Cover private details in a screenshot, then reopen the exported PNG to check it.','在本地遮住截图里的敏感信息，导出 PNG 后再打开核对。'),
   [['opaque-workspace',t('Redacting a sample ticket','在示例票据上遮挡信息')],['opaque-proof',t('Checking the exported PNG','重新检查导出的 PNG')]],
   open('opaque-frame',t)+link(github+'/opaque-frame',t('Source','源码'))],
  ['anki',t('Anki Workshop','Anki 小工坊'),
   t('Turn notes into editable flashcards, preview them and export a deck.','把笔记变成记忆卡片，边编辑边预览，再导出牌组。'),
   [['anki-overview',t('An earlier version of the editor','早期工作台')],['anki-choice',t('Multiple-choice card preview','选择题卡片预览')]],
   link(base+'/AI-Anki',t('Make cards','开始制卡'))+demoLink('anki',t('Try demo','试一张卡片'))],
  ['cue-between',t('Cue Between','句间'),
   t('I line up subtitles with my silent film using two timing anchors.','用两个时间锚点，给我的无声短片《过岬》校准字幕。'),
   [['cue-workspace',t('Editing subtitles against a silent film','用无声短片校对字幕')],['cue-anchors',t('Lining up the two anchors','双锚点校时')]],
   open('cue-between',t)+link(github+'/cue-between',t('Source','源码'))],
  ['exam','AP Exam Room',
   t('Flag questions and revisit them before submitting. Local build with original practice material.','做题时标记，交卷前集中核对。本机候选版，使用自编练习题。'),
   [['ap-local-answer',t('Local build · Original practice question','本机候选版 · 回答自编示例题')],['ap-local-review',t('Local build · Separate review example','本机候选版 · 另一组题的复盘')]],
   link(github+'/ap-exam-room/releases/tag/v1.1.0',t('Release v1.1.0','v1.1.0 发布页'))+demoLink('exam',t('Try demo','试做一题'))],
  ['widgets',t('Widget Studio','组件室'),
   t('Find a widget, try it and embed it in a page. Creators retain their rights.','找一个组件，试用后嵌到自己的页面。版权归各组件作者。'),
   [['widgets-live',t('Public widget library','线上组件目录')],['widgets-local',t('Local build with 39 examples','带 39 个示例的本机版本')]],
   link('https://widgets.lanche.website/',t('Browse library','浏览组件室'))+demoLink('widgets',t('Try timer','试用计时器'))],
  ['vocabulary',t('Japanese Slides','日语词汇课件'),
   t('Enter a word and its reading once. Preview the slide, then export to PowerPoint.','填入日语词汇和读音，逐页预览，导出可编辑的幻灯片。'),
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
    <div class="screen-control js">${reelButton(t)}<span class="take"></span></div>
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
       <div class="originals"${footage(id,t)}>${slides.map(([key,alt])=>photo(key,alt)).join('')}</div>
       <p>${desc}</p><div class="actions">${actions}</div>
      </article>`).join('')}
     </div>
     <div class="reel-nav js">
      <output aria-live="off"><span class="current">01</span> / 0${list.length}</output>
      <div class="film-track" aria-hidden="true"><i></i></div>
      <button data-enlarge type="button" aria-haspopup="dialog">${icon('diagonal',17)}${t('Zoom','放大')}</button>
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
    <div class="take-bar">${reelButton(t)}<span class="take"></span></div>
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
