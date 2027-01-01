import { editions, previewImage, editionLabel, launchLabel } from './editions.mjs'
import { insignia, plateURL } from './marks.mjs'
import { base,github } from './content.mjs'
import { assets, sourceImages } from './profile.mjs'
import { icon, link, sourceProjects, escapeText } from './parts.mjs'

const collection=github+'/anki-card-templates'
const pages='https://ranchoniceguy.github.io/'

function entries(t,projects){
 const live=t('Online','在线'),source=t('Source','源码')
 const open=t('Open','打开')
 const description={
   anki:['learn',live,t('Early editor','早期工作台')],
   exam:['learn','macOS · v1.1.0',t('Local build · practice data','候选版 · 自编练习题')],
   calc:['apps','macOS 15+ · v1.0.0',t('Local model picker · bring a legal ROM','候选版机型选择 · 需自备合法 ROM')],
   clock:['apps','macOS · '+source,t('144 dials · source only','144 个表盘 · 暂无发布包')],
   atlas:['apps',t('Local research','本地研究'),t('308 institutions · 46 countries and regions','308 所院校 · 46 个国家和地区')],
   converter:['apps',t('macOS · local build','macOS · 本机候选'),t('Local build · sample files','本机候选版 · 示例文件')],
   widgets:['apps',live,t('Widget library','线上组件目录')],
   vocabulary:['learn',editionLabel(t),editionLabel(t)],
   templates:['learn',live,t('LC Learning · original layout','LC Learning · 原创模板')]
 }
 const demos=projects.map(({id,title,line,links})=>{
   const [group,status,label]=description[id]
   const original=links[0]?.[1]
   const caption=id==='vocabulary'?launchLabel(t):id==='clock'?source:['exam','calc'].includes(id)?t('Release','发布页'):open
   return {id,title,line,group,status,label,image:sourceImages[id]?.[0],demo:true,
     action:original?link(original,caption)+(id==='clock'?link(github+'/Nice-clock/blob/main/docs/clock-face.svg',t('Dials','表盘')):''):''}
 })
 const film=[
   ['cue-between','cue-workspace',t('Cue Between','句间'),t('Retime SRT and VTT subtitles','双锚点校准 SRT、VTT 字幕'),t('My silent short in Cue Between','无声短片《过岬》')],
   ['opaque-frame','opaque-workspace',t('Opaque Frame','遮页'),t('Redact a screenshot on device','本地遮挡截图隐私信息'),t('Sample ticket','示例票据')]
 ].map(([id,image,title,line,label])=>({
   id,image,title,line,label:editionLabel(t),group:'media',status:editionLabel(t),href:pages+id+'/',
   action:link(pages+id+'/',launchLabel(t))+link(pages+id+'/docs/walkthrough.mp4',t('Film','短片'))+link(github+'/'+id,source)
 }))
 const tools=[
   {id:'quota-calculator',image:t('quota-en','quota'),title:t('Quota Runway Calculator','额度续航计算器'),
    line:t('Find the daily limit until your quota resets','按重置时间算出每天可用的额度'),label:t('Sample inputs','示例输入'),
    group:'learn',status:live,href:base+'/tools/quota-calculator',action:link(base+'/tools',t('All tools','工具集'))},
   {id:'flashcards',image:'flashcards',title:t('Spaced repetition','间隔重复问答'),
    line:t('12 cards in English','12 张英文问答卡'),label:t('Public deck','公开牌组'),group:'learn',status:live,
    href:base+'/flashcards',action:link(collection+'/blob/main/decks/spaced-repetition-flashcards.apkg',t('Deck','牌组'))},
   {id:'anki-addon',mark:'anki',title:t('Anki Workshop add-on','Anki 小工坊插件'),
    line:t('Make cards and install templates in Anki','在 Anki 里装模板、制卡'),label:t('Card generation needs an account and internet access','生成卡片需联网和账号'),
    group:'learn',status:t('Add-on guide','插件说明'),href:collection+'/tree/main/addon',action:link(collection,source)}
 ]
 const history=[
   {id:'jap-ppt-image',title:t('Japanese slide images','日语课件配图'),line:t('Add pictures to an existing PowerPoint deck and save a separate file','给已有日语课件配图，另存为新 PPT'),
    label:'JAP_PPT_Image',status:t('Historical source','历史源码'),group:'learn',href:github+'/JAP_PPT_Image',
    action:link(github+'/JAP_PPT_Image/blob/585e25ec40c1b7926e7ff772dd91144a489e11f0/%E4%BD%BF%E7%94%A8%E8%AF%B4%E6%98%8E.txt#L27-L36',t('Notes','说明'))},
   {id:'tai-reports',title:t('Tai · time reports','Tai · 用时报告'),line:t('HTML reports and a Windows build workflow for Planshit/Tai','基于 Planshit/Tai，增加 HTML 报告与 Windows 构建流程'),
    label:t('Derived from Planshit/Tai','基于 Planshit/Tai'),status:t('Fork · Windows','二次开发 · Windows'),group:'apps',
    href:github+'/tai-clone/commit/11fb2a6a41a0caa7021264282fe06f7444949f2d',
    action:link('https://github.com/woijfwefw/Tai',t('Upstream','上游'))}
 ]
 return [...demos,...film,...tools,...history]
}

function heading(id,name,demo,href,t){
 if(demo)return `<a class="work-row" data-open="${id}" href="#project-${id}"><h3>${name}</h3>
     <span class="sample-link">${t('Demo','示例')} ${icon('arrow',17)}</span></a>`
 return `<h3 class="entry-link">${link(href,name)}</h3>`
}

// Six films feature projects already in this index. They never add to its count.
export function indexSize(content){
 return entries(content.t,content.projects).length+4
}
export function catalog(content){
 const {t,projects}=content
 const byId=entries(t,projects)
 const total=indexSize(content)
 const labels=[
   ['all',t('Everything','全部')],['learn',t('Learning','学习')],
   ['apps',t('Utilities','工具')],['media',t('Media','影像')],
   ['code',t('Open source & lists','源码与选集')],['demo',t('Try a demo','交互示例')]
 ]
 return `<section id="catalog" class="shell catalog" aria-labelledby="catalog-title">
   <div class="section-top">
    <h2 id="catalog-title">${t('Project <em>index</em>','项目全览')}<sup>${total}</sup></h2>
    <a href="#widget-lab" class="text-link">${t('39 widgets','39 个组件')} ${icon('down',18)}</a>
   </div>
   <div class="refine js" role="group" aria-label="${t('Filter projects','筛选项目')}">
    ${labels.map(([key,name])=>`<button data-filter="${key}" type="button" aria-pressed="${key==='all'}">${name}</button>`).join('')}
    <output class="tally sr-only" aria-live="polite" data-suffix="${t(' entries',' 项')}">${total}${t(' entries',' 项')}</output>
   </div>
   <div class="directory">
    <figure class="proof-view js" aria-label="${t('Project preview','作品预览')}">
      <button type="button" class="proof-frame" aria-label="${t('Project preview','作品预览')}" aria-pressed="false" disabled><span class="proof-surface"></span></button>
      <figcaption><span class="proof-name"></span><span class="proof-note"></span><a class="proof-original" href="${assets}/work/anki-overview.webp" target="_blank" rel="noopener noreferrer" hidden>${t('Full size','原图')} ${icon('diagonal',15)}</a></figcaption>
    </figure>
    <div class="records">
    <ol class="index-list">
    ${byId.map(({id,title,line,group,status,image,label,demo,href,action})=>`<li class="entry" data-record="${id}" data-group="${group}" id="${demo?'index-':''}${id}" data-cover="${plateURL(id)}"${image?` data-shot="${editions[id]?previewImage(image):assets+'/work/'+image+'.webp'}"`:''}${editions[id]?` data-preview="${id}"`:''} data-caption="${escapeText(label)}">
      ${insignia(id)}
      <div class="entry-info">
       ${heading(id,title,demo,href,t)}
       <p>${line}</p>
      </div>
      <div class="entry-go"><span>${status}</span>${action}</div>
    </li>`).join('')}</ol>
    ${sourceProjects(content)}
    </div>
   </div>
 </section>`
}
