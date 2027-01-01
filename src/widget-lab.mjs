import { widgetList } from './widget-list.mjs'
import { link,escapeText } from './parts.mjs'
import { assets } from './profile.mjs'

const url='https://widgets.lanche.website/'
// Visible window in the original 640 × 480 captures, excluding only blank margins.
const crop={
 'clock-serif':[524,192],'clock-minimal':[288,180],'clock-world':[524,372],
 'clock-analog':[524,372],greeting:[524,240],'progress-year':[524,280],
 'progress-quarter':[524,268],'progress-month':[420,458],'progress-week':[524,254],
 'progress-day':[524,286],'progress-life':[524,264],'progress-life-weeks':[524,226],
 'progress-goals':[524,394],'countdown-event':[524,254],'countdown-newyear':[524,254],
 'countdown-days':[524,240],'days-since':[524,268],'countdown-flip':[524,250],
 'calendar-month':[420,422],'calendar-heatmap':[612,240],'calendar-week':[524,270],
 'calendar-moon':[524,376],pomodoro:[524,352],todo:[524,400],habit:[524,254],
 water:[524,324],counter:[524,292],quote:[524,164],'quote-editorial':[524,220],
 poem:[524,254],'word-day':[524,220],focus:[524,324],stats:[612,254],
 'goal-ring':[524,312],streak:[524,404],sparkline:[524,280],links:[524,246],
 'dark-quote':[562,212],divider:[556,112]
}
const opening=['clock-analog','countdown-flip','calendar-heatmap','calendar-moon','progress-month']
const rank=([id])=>opening.includes(id)?opening.indexOf(id):opening.length
export function widgetLab({t}){
 const short=t({
  'clock-serif':'Serif','clock-minimal':'Minimal','clock-world':'World','clock-analog':'Analog',greeting:'Time',
  'progress-year':'Year','progress-quarter':'Quarter','progress-month':'Month','progress-week':'Week',
  'progress-day':'Day','progress-life':'Life','progress-life-weeks':'Weeks','progress-goals':'Goal',
  'countdown-event':'Event','countdown-newyear':'Remaining','countdown-flip':'Flip','calendar-month':'Calendar',
  'calendar-heatmap':'Heatmap','calendar-week':'Week view','calendar-moon':'Moon',pomodoro:'Pomodoro',
  todo:'To-do',habit:'Habit',water:'Water',quote:'Quote','quote-editorial':'Editorial',poem:'Poem',
  'word-day':'Word',focus:'Focus','goal-ring':'Ring','dark-quote':'Dark',divider:'Divider'
 },{
  'progress-goals':'目标','countdown-flip':'翻页','calendar-heatmap':'热力图',
  'quote-editorial':'语录',sparkline:'趋势图','dark-quote':'深色引言',divider:'分隔'
 })
 return `<section class="widget-lab" id="widget-lab" aria-label="${t('Widgets','组件')}">
  <div class="widget-sky">
   <a class="widget-skip" href="#learning">${t('Skip to study tools','跳到学习工具')}</a>
   <div class="widget-cloud">
    ${widgetList.slice().sort((a,b)=>rank(a)-rank(b)).map(([id,,en,zh])=>{
      const [w,h]=crop[id]||[640,480]
      const label=escapeText(t(en,zh))
      return `<a aria-label="${label}" data-widget="${id}" data-crop="${w} ${h}" href="${url}w/claude/${id}.html" target="_blank" rel="noopener noreferrer">
       <span><img width="640" height="480" alt="" loading="lazy" decoding="async" fetchpriority="low" src="${assets}/widgets/${id}.webp"></span>
       <small data-short="${escapeText(short[id]||label)}">${label}</small>
      </a>`
    }).join('')}
   </div>
   <div class="widget-source"><span>Lan Che Studio · MIT</span>${link(url,t('All widgets','全部组件'))}</div>
   <i class="widget-dot" aria-hidden="true"></i><canvas class="widget-type" aria-hidden="true"></canvas>
  </div>
 </section>`
}
