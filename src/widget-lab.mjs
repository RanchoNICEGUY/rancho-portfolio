import { widgetList } from './widget-list.mjs'
import { icon,link,escapeText } from './parts.mjs'
import { assets } from './profile.mjs'

const url='https://widgets.lanche.website/'
const groups={
 clock:['Time','时钟'],progress:['Progress','进度'],countdown:['Countdown','倒数'],
 calendar:['Calendar','日历'],productivity:['Focus','专注'],content:['Words','文字'],
 data:['Data','数据'],decor:['Page details','排版']
}
const series=Object.keys(groups)
const initial='clock-analog'
const number=n=>String(n).padStart(2,'0')
export function widgetLab({t}){
 const headings=key=>t(...groups[key])
 const tip=t('Captured with sample data. Use the arrow to open the widget.','实图使用示例数据，点击箭头打开原组件。')
 const setup=t('Setup screen. After you enter a date, some labels show formatting marks.','初始设置页。填写日期后，部分标签会显示格式标记。')
 const labels=t({open:'Open',show:'Preview'},{open:'打开',show:'预览'})
 return `<section class="widget-lab shell" id="widget-lab" aria-labelledby="widget-heading">
   <div class="section-top">
    <div><h2 id="widget-heading">${t('Widget <em>studies</em>','组件实验')}<sup>${widgetList.length}</sup></h2>
    <p>Lan Che Studio · MIT</p></div>
    <div class="widget-direct">${link(url,t('Full library','浏览组件室'))}
     <p>${t('233 widgets by multiple creators across 9 categories.','全库 9 类 233 个组件，版权归各作者。')}</p>
    </div>
   </div>
   <div class="set-nav js" role="group" aria-label="${t('Select widget category','选择组件分类')}">
     ${series.map(key=>`<button type="button" data-set="${key}" aria-pressed="${key==='clock'}">${headings(key)}</button>`).join('')}
   </div>
   <div class="lab-table">
    <div class="lab-print js">
     <div class="lab-frame"></div>
     <div class="lab-control">
       <button type="button" data-lab-prev aria-label="${t('Previous widget','上一个组件')}">${icon('left',19)}</button>
       <span class="lab-id" aria-live="polite"></span>
       <button type="button" data-lab-next aria-label="${t('Next widget','下一个组件')}">${icon('right',19)}</button>
       <button type="button" data-lab-copy data-copied="${t('Copied','已复制')}" data-error="${t('Copy the link below','请手动复制下方链接')}">${t('Copy link','复制链接')}</button>
       <span role="status" class="copy-state"></span>
     </div>
     <small data-setup="${setup}" data-default="${tip}">${tip}</small>
    </div>
    <div class="widget-links">
    ${series.map(key=>`<div data-shelf="${key}"><h3>${headings(key)}</h3>
      <ul>${widgetList.map(([id,group,en,zh],i)=>{
       if(group!==key)return ''
       const name=escapeText(t(en,zh))
       const href=url+'w/claude/'+id+'.html'
       return `<li data-widget="${id}">
         <button class="js" type="button" aria-label="${labels.show} ${name}" aria-pressed="${id===initial}" data-shot="${assets}/widgets/${id}.webp">
           <samp>${number(i+1)}</samp> <span>${name}</span>
         </button>
         <a href="${href}" aria-label="${labels.open} ${name}" target="_blank" rel="noopener noreferrer"><span>${name}</span>${icon('diagonal',19)}</a>
       </li>`
      }).join('')}</ul></div>`).join('')}
    </div>
   </div>
 </section>`
}