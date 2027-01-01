// Test the shipped pages, including automatic artwork, native scrolling and fallback links.
// Pass --port=NNNN for an existing loopback preview. Only --public selects the public origin.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { openBrowser } from './browser.mjs'
import { previewServer } from '../server.mjs'
import { origin,languagePath,assets,archive } from '../src/profile.mjs'
import { widgetList } from '../src/widget-list.mjs'
import { specimen } from '../static/rancho/letters.js'

const live=process.argv.includes('--public')
const port=process.argv.find(arg=>arg.startsWith('--port='))?.slice(7)
if(port!==undefined)assert.ok(!live&&/^\d+$/.test(port)&&+port>0&&+port<=65535,'需要独立本机端口')

const app=live||port?null:previewServer().listen(0,'127.0.0.1')
if(app)await once(app,'listening')
const host=live?origin:'http://127.0.0.1:'+(port||app.address().port)
const expected=(await readFile(new URL('../publication/index.html',import.meta.url),'utf8')).match(/data-build="([a-f0-9]+)"/)[1]
const folder=process.env.RANCHO_EVIDENCE
if(folder)await mkdir(folder,{recursive:true})
const browser=await openBrowser({args:['--disable-background-networking']})
const report={version:browser.version(),host,expected,groups:[],ok:false}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
async function verify(lang,width,mute){
 const mobile=width<640,height=mobile?(width===320?710:844):900
 const group={lang,width,height,mute,frames:[],filters:{},widgets:[],errors:[]}
 report.groups.push(group)
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:lang==='zh'?'zh-CN':'en-US',
    reducedMotion:mute?'reduce':'no-preference',serviceWorkers:'block',acceptDownloads:false})
 try{
   await context.route('**/*',route=>{
     const req=route.request(),url=new URL(req.url())
     if(url.origin===host&&req.method()==='GET')return route.continue()
     group.errors.push([req.method(),url.origin,url.pathname])
     return route.abort()
   })
   const page=await context.newPage()
   page.setDefaultTimeout(live?32000:9500)
   const wait=ms=>page.waitForTimeout(ms)
   const selector=q=>page.locator(q)
   const attr=(q,key)=>selector(q).getAttribute(key)
   const tap=q=>mobile?selector(q).tap():selector(q).click()
   const goto=q=>selector(q).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   const frame=(q='#ascii canvas')=>selector(q).evaluate(c=>{
     const ctx=c.getContext('2d'),px=ctx.getImageData(0,0,c.width,c.height).data
     // A frame comparison, never sent to the site.
     let ink=0,mark=0
     for(let i=3;i<px.length;i+=16)if(px[i]){ink++;mark=(Math.imul(mark,31)+px[i]+i)>>>0}
     return [ink,mark]
   })
   const ready=async(l)=>{
     await page.waitForFunction(([build,language])=>document.documentElement.dataset.lang===language&&
       document.documentElement.dataset.build===build&&document.querySelector('#ascii.impressed'),[expected,l])
     await page.evaluate(()=>document.fonts.ready)
   }
   const snap=async label=>{
     if(folder)await page.screenshot({path:join(folder,[lang,width,mute?'quiet':'motion',label].join('-')+'.png')})
   }
   page.on('pageerror',e=>group.errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')group.errors.push(m.text().slice(0,110))})
   page.on('response',r=>{if(r.status()>=400)group.errors.push([r.status(),new URL(r.url()).pathname])})
   await page.goto(host+languagePath(lang),{waitUntil:'domcontentloaded'})
   await ready(lang)
   assert.equal(await selector('#ascii :is(button,a,figcaption,[role=toolbar]),[data-art-next],[data-art-prev],[data-print]').count(),0)
   assert.ok(await attr('#ascii','aria-label'))
   assert.equal(await selector('#ascii .etch canvas').isVisible(),true)
   const print=await selector('#ascii pre').textContent()
   assert.equal(print,specimen().replace(/^\n/,''))
   assert.match(print,/^[\s.:\-=+*oX0%#@|/\\]+$/)
   assert.ok(print.replace(/\s/g,'').length>650)
   // Preserve the report schema. The text now comes from the real static
   // specimen, never a fabricated download or an artificial button click.
   group.export={hash:hash(print),rows:print.trimEnd().split('\n').length,source:'pre',download:false}
   await snap('home')
   // Observe two automatic handoffs without interacting with the sculpture.
   for(const delay of (mute?[0,240,260,280]:[0,630,4010,4470])){
     if(delay)await wait(delay)
     const sample=await frame()
     assert.ok(sample[0]>1500,'首屏字符有实质像素')
     group.frames.push(sample)
   }
   assert.equal(new Set(group.frames.map(f=>f[1])).size,mute?1:4,'首屏自动变化与低动态')
   const preloads=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name).filter(p=>/\/(widgets|reels|plates)\//.test(p)))
   assert.deepEqual(preloads,[],'首屏不预载组件图、印刷插画或实录')
   if(!mute){
     if(!mobile)await page.mouse.move(width*.84,420,{steps:12})
     await tap('[data-pause]')
     await selector('html.motion-off').waitFor()
     assert.equal(await attr('[data-pause]','aria-pressed'),'true')
   }
   await wait(220)
   const pause=await frame()
   await wait(450)
   assert.deepEqual(await frame(),pause,'暂停后图像静止')
   assert.equal(await selector('#widget-lab.is-swarm').count(),0)
   assert.equal(await selector('#widget-lab a[data-widget]:visible').count(),39)
   if(!mute){
     await tap('[data-pause]')
     await selector('#widget-lab.is-swarm').waitFor()
     await wait(340)
     assert.notDeepEqual(await frame(),pause,'恢复播放')
   }
   await goto('.threshold')
   await wait(410)
   const tide=()=>frame('.horizon canvas')
   const seam=await tide()
   assert.ok(seam[0]>300)
   await wait(420)
   assert.equal((await tide())[1]===seam[1],mute,'暗场动效遵循系统设置')
   await snap('tide')
   await tap('.skip-reel[href="#catalog"]')
   await page.waitForURL('**#catalog')
   const records=await selector('[data-record]').evaluateAll(rs=>rs.map(r=>r.dataset.record))
   assert.equal(new Set(records).size,20)
   for(const [filter,number] of Object.entries({all:20,learn:8,apps:6,media:2,code:4,demo:9})){
     await tap('[data-filter="'+filter+'"]')
     const keys=await selector('[data-record]:visible').evaluateAll(rs=>rs.map(n=>n.dataset.record))
     group.filters[filter]=keys
     assert.equal(keys.length,number,filter)
     assert.equal(Number.parseInt(await selector('.tally').innerText()),number)
   }
   await snap('index')
   // A deep link into a filtered group must restore the hidden row.
   await tap('#film [href="#cue-between"]')
   await page.waitForURL('**#cue-between')
   await selector('#cue-between').waitFor()
   assert.equal(await attr('[data-filter="all"]','aria-pressed'),'true')
   await tap('[data-filter="apps"]')
   await tap('#catalog a[href="#widget-lab"]')
   await page.waitForURL('**#widget-lab')
   const links=selector('#widget-lab a[data-widget]')
   const title=selector('#learn-title')
   const shots=await links.evaluateAll(nodes=>nodes.map(a=>({
     id:a.dataset.widget,label:a.getAttribute('aria-label'),href:a.href,src:a.querySelector('img').src,
     safe:a.target==='_blank'&&a.relList.contains('noopener')&&a.relList.contains('noreferrer')
   })))
   const library='https://widgets.lanche.website/'
   assert.equal(shots.length,39)
   assert.equal(await selector('#widget-lab :is(h2,h3,button,form,[data-set],[data-shelf])').count(),0)
   assert.equal(await attr('.widget-source a','href'),library)
   assert.equal(await attr('.widget-skip','href'),'#learning')
   for(const [id,,en,zh] of widgetList){
     const row=shots.find(r=>r.id===id)
     assert.equal(row.href,library+'w/claude/'+id+'.html')
     assert.ok(row.safe&&row.label===(lang==='zh'?zh:en))
     assert.equal(row.src,host+assets+'/widgets/'+id+'.webp?v='+expected)
   }
   const loaded=await page.evaluate(()=>document.querySelector('#widget-lab').classList.contains('is-swarm'))
   assert.equal(loaded,!mute)
   const track=group.trajectory={mode:mute?'static':'scroll',stages:{}}
   async function phase(remaining){
     // Target a distance from the next section, not an absolute page offset.
     await page.evaluate(async remaining=>{
       const h=document.querySelector('.widget-sky').getBoundingClientRect().height
       const y=document.querySelector('#learning').getBoundingClientRect().top
       scrollBy({top:y-remaining*h,behavior:'instant'})
       for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
     },remaining)
     return page.evaluate(()=>{
       const one=q=>document.querySelector(q)
       const box=q=>one(q).getBoundingClientRect()
       const dot=box('.widget-dot'),title=box('#learn-title')
       const center=rect=>[rect.x+rect.width/2,rect.y+rect.height/2].map(Math.round)
       const active=[...one('#widget-lab').querySelectorAll('[data-widget]:not([hidden])')].filter(a=>+getComputedStyle(a).opacity>.7)
       const points=active.map(el=>center(el.getBoundingClientRect()))
       const reach=Math.max(0,...points.map(([x,y])=>Math.hypot(x-innerWidth/2,y-innerHeight*.46)))
       return {count:active.length,reach:Math.round(reach),dot:center(dot),diameter:Math.round(dot.width),
         title:[Math.round(title.left),center(title)[1]],clip:getComputedStyle(one('#learn-title')).clipPath,
         type:getComputedStyle(one('.widget-type')).visibility==='visible',overflow:document.documentElement.scrollWidth-innerWidth}
     })
   }
   if(!mute){
     const start=await phase(4.35)
     assert.ok(start.count>0&&start.count<10)
     assert.equal(start.diameter,0)
     await snap('widgets-start')
     if(mobile){
       const finger=await context.newCDPSession(page)
       const y=await page.evaluate(()=>scrollY)
       const touch=(type,d)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:width*.61,y:height*d}]:[]})
       await touch('touchStart',.80)
       for(let i=1;i<=12;i++)await touch('touchMove',.80-i*.03)
       await wait(110)
       await touch('touchEnd')
       await finger.detach()
       await wait(180)
       track.touchDelta=await page.evaluate(()=>scrollY)-y
       assert.ok(track.touchDelta>40,'触摸可自然滚动')
     }
     const more=await phase(3.12),full=await phase(1.89)
     assert.ok(start.count<more.count&&more.count<full.count)
     assert.equal(full.count,39)
     track.stages.expand={start,more,full}
   }else{
     assert.equal(await selector('.widget-dot').isVisible(),false)
     assert.equal(await selector('.widget-type').isVisible(),false)
     assert.equal(await links.locator('img:visible').count(),39)
     // Real viewport visits allow the browser to load each lazy screenshot.
     for(let i=0;i<39;i+=4){
       await links.nth(i).scrollIntoViewIfNeeded()
       await wait(65)
     }
     await links.last().scrollIntoViewIfNeeded()
   }
   await page.waitForFunction(()=>[...document.querySelectorAll('#widget-lab [data-widget] img')]
     .every(img=>img.complete&&img.naturalWidth===640&&img.naturalHeight===480))
   const inspected=await links.evaluateAll((nodes,quiet)=>nodes.map(a=>{
     const r=a.getBoundingClientRect(),text=a.querySelector('small').textContent.trim()
     return {id:a.dataset.widget,visible:r.width>0&&r.height>0,name:text.length>0&&a.getAttribute('aria-label').toLowerCase().includes(text.toLowerCase()),
       hit:quiet||a.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   }),mute)
   for(const item of inspected){
     assert.ok(item.visible&&item.name&&item.hit,'组件实图可识别且可点 '+item.id)
     group.widgets.push(item.id)
   }
   assert.equal(new Set(group.widgets).size,39)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   // Exercise real taps and clicks. Capture the original address before leaving the page.
   async function hit(q,url){
     if(mute)await goto(q)
     const rect=await selector(q).boundingBox()
     assert.ok(rect.y>=-1&&rect.y+rect.height<=height+1)
     await page.evaluate(()=>{
       window.widgetHit=null
       document.addEventListener('click',e=>{
         e.preventDefault()
         if(e.isTrusted)window.widgetHit=e.target.closest('a')?.href
       },{once:true,capture:true})
     })
     const x=rect.x+rect.width/2,y=rect.y+rect.height/2
     if(mobile)await page.touchscreen.tap(x,y)
     else await page.mouse.click(x,y)
     assert.equal(await page.evaluate(()=>window.widgetHit),url)
   }
   await hit('[data-widget="calendar-moon"]',library+'w/claude/calendar-moon.html')
   await snap('moon')
   await hit('.widget-source a',library)
   if(!mute){
     const small=await phase(1.38),point=await phase(1.035)
     track.stages.gather={small,point}
     assert.ok(small.reach>0&&small.reach<track.stages.expand.full.reach*.5)
     assert.ok(point.diameter>8&&point.count===0&&Math.abs(point.dot[0]-width/2)<width*.016)
     await snap('widgets-point')
     const mid=await phase(.80),land=await phase(.52)
     assert.ok(mid.dot[0]<point.dot[0]&&mid.dot[0]>land.dot[0])
     assert.ok(land.diameter>8&&Math.abs(land.dot[0]-land.title[0])<18&&Math.abs(land.dot[1]-land.title[1])<3)
     track.stages.flight={mid,land}
     await snap('widgets-land')
     const early=await phase(.32),a=await frame('.widget-type')
     await snap('widgets-heading')
     const late=await phase(.18),b=await frame('.widget-type')
     const end=await phase(0)
     assert.ok(early.type&&late.type&&a[0]>25&&b[0]>25&&a[1]!==b[1])
     assert.ok(land.dot[0]<early.dot[0]&&early.dot[0]<late.dot[0])
     assert.ok(early.clip!==late.clip&&end.clip==='none'&&!end.type&&end.diameter===0)
     track.stages.heading={early,late,end,ink:[a,b]}
     for(const [p,ref] of [[.32,early],[.80,mid],[1.035,point],[1.89,track.stages.expand.full]]){
       const reverse=await phase(p)
       assert.equal(reverse.count,ref.count)
       assert.ok(reverse.dot.every((n,i)=>Math.abs(n-ref.dot[i])<=2))
       assert.equal(reverse.overflow,0)
     }
     track.reversible=true
     await phase(0)
   }
   assert.equal((await title.innerText()).trim(),lang==='zh'?'学习工具':'Study tools')
   assert.equal(await title.evaluate(el=>getComputedStyle(el).clipPath),'none')
   const tabs=selector('#learning [data-tab]')
   assert.equal(await tabs.count(),4)
   group.study=[]
   for(const [i,name] of archive.entries()){
     const q='#learning [data-tab="'+i+'"]'
     await tap(q)
     await page.waitForFunction(()=>document.querySelector('#learning .study-views a:not([hidden]) > img[width="800"]')?.naturalWidth===800)
     const img=selector('#learning .study-views a:not([hidden]) > img[width="800"]')
     assert.equal(await img.count(),1)
     assert.equal(await attr(q,'aria-pressed'),'true')
     assert.equal(await img.getAttribute('alt'),await selector(q).innerText())
     assert.equal(await attr('.study-views a:not([hidden])','href'),await img.getAttribute('src'))
     assert.equal(await img.getAttribute('src'),assets+'/archive/shot-'+name+'-800.webp?v='+expected)
     group.study.push(name)
   }
   await snap('study')
   const paths=['/intro','/app','/tools','/learn','/use','/compare','/collections','/faq','/guide','/app?pricing=1','/blog']
   const guides=await selector('.guide-row a').evaluateAll(nodes=>nodes.map(a=>a.href))
   assert.deepEqual(guides.sort(),paths.map(path=>origin+path).sort())
   await tap('.deck-set summary')
   assert.equal(await selector('.deck-set[open] a[href$=".apkg"]:visible').count(),11)
   await tap('.deck-set summary')
   assert.equal(await selector('.deck-set[open]').count(),0)
   const other=lang==='en'?'zh':'en'
   await tap('header [data-switch]')
   await ready(other)
   assert.equal(await attr('[data-filter="apps"]','aria-pressed'),'true')
   assert.equal(await attr('[data-tab="3"]','aria-pressed'),'true')
   assert.equal(await selector('#ascii [data-print],#ascii button').count(),0)
   assert.equal(await links.count(),39)
   assert.equal(await attr('[data-widget="calendar-moon"]','href'),library+'w/claude/calendar-moon.html')
   assert.equal(await attr('[data-widget="calendar-moon"]','aria-label'),other==='zh'?'月相':'Moon phase')
   const skip=selector('.widget-skip')
   await skip.focus()
   for(const node of shots){
     await page.keyboard.press('Tab')
     const key=await page.evaluate(()=>{
       const el=document.activeElement
       return el.matches(':focus-visible')&&getComputedStyle(el).outlineStyle!=='none'&&el.dataset.widget
     })
     assert.equal(key,node.id,'组件键盘顺序与焦点')
   }
   await page.keyboard.press('Tab')
   assert.equal(await page.evaluate(()=>document.activeElement.href),library)
   await skip.focus()
   await page.keyboard.press('Enter')
   await page.waitForURL('**#learning')
   assert.equal(await title.evaluate(el=>getComputedStyle(el).clipPath),'none')
   group.keyboard=shots.length
   assert.equal(await selector('form,[data-ask],#brief,#contact').count(),0)
   assert.equal(await selector('.meeting').isDisabled(),true)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   assert.deepEqual(group.errors,[])
   group.ok=true
   console.log(lang,width,mute?'减动效':'动效','自动字符、展场、20 条记录、39 件组件、学习区与换语通过')
 }finally{await context.close()}
}
try{
 for(const args of [['zh',1440,false],['en',390,false],['zh',320,true],['en',1280,true]])await verify(...args)
 report.ok=true
}finally{
 if(folder)await writeFile(join(folder,'studies.json'),JSON.stringify(report,null,2)+'\n')
 await browser.close();app?.close()
}
