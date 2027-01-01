// Browser-level checks for the print, the index and the widget collection.
// Only use the published portfolio or the isolated local origin. No third-party
// pages are loaded. Clipboard writes are tested against an in-memory stand-in.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { openBrowser } from './browser.mjs'
import { previewServer } from '../server.mjs'
import { origin,languagePath } from '../src/profile.mjs'
import { widgetList } from '../src/widget-list.mjs'

const live=process.argv.includes('--public')
const app=live?null:previewServer().listen(0,'127.0.0.1')
if(app)await once(app,'listening')
const host=live?origin:'http://127.0.0.1:'+app.address().port
const expected=(await readFile(new URL('../publication/index.html',import.meta.url),'utf8')).match(/data-build="([a-f0-9]+)"/)[1]
const folder=process.env.RANCHO_EVIDENCE
if(folder)await mkdir(folder,{recursive:true})
const browser=await openBrowser()
const report={version:browser.version(),host,expected,groups:[],ok:false}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
async function verify(lang,width,mute){
 const mobile=width<640,height=mobile?(width===320?710:844):900
 const group={lang,width,height,mute,frames:[],filters:{},widgets:[],errors:[]}
 report.groups.push(group)
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:lang==='zh'?'zh-CN':'en-US',
    reducedMotion:mute?'reduce':'no-preference',serviceWorkers:'block',acceptDownloads:true})
 try{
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
   page.on('request',req=>{
     const u=new URL(req.url())
     if(!['blob:','data:'].includes(u.protocol)&&(u.origin!==host||req.method()!=='GET'))group.errors.push([req.method(),u.origin,u.pathname])
   })
   await page.addInitScript(()=>{
     Object.defineProperty(navigator,'clipboard',{value:{
       writeText:async value=>{if(window.rejectWrite)throw new Error('test fixture');window.copiedURL=value}
     }})
   })
   await page.goto(host+languagePath(lang))
   await ready(lang)
   const before=await frame()
   assert.ok(before[0]>1500)
   await wait(630)
   assert.equal((await frame())[1]===before[1],mute,'默认播放偏好')
   group.frames.push(before,await frame())
   await snap('home')
   const preloads=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name).filter(p=>/\/(widgets|reels|plates)\//.test(p)))
   assert.deepEqual(preloads,[],'首屏不预载实验册、印刷插画或实录')
   if(!mute){
     if(!mobile)await page.mouse.move(width*.84,420,{steps:12})
     await tap('[data-pause]')
     await page.locator('html.motion-off').waitFor()
   }
   await wait(220)
   const pause=await frame()
   await wait(450)
   assert.deepEqual(await frame(),pause,'暂停后图像静止')
   await tap('[data-art-next]')
   const flower=await frame()
   assert.notDeepEqual(flower,pause)
   await tap('[data-art-next]')
   const shell=await frame()
   assert.notDeepEqual(shell,flower)
   await tap('[data-art-prev]')
   assert.deepEqual(await frame(),flower)
   group.frames.push(flower,shell)
   const downloadTask=page.waitForEvent('download')
   await tap('[data-print]')
   const file=await downloadTask
   assert.equal(file.suggestedFilename(),'rancho-bloom.txt')
   const print=await readFile(await file.path(),'utf8')
   assert.match(print,/^[\s.:\-=+*oX0%#@|/\\]+$/)
   assert.ok(print.replace(/\s/g,'').length>300)
   group.export={hash:hash(print),rows:print.trimEnd().split('\n').length}
   if(!mute)await tap('[data-pause]')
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
   const verifyShot=async id=>{
     const item='[data-widget="'+id+'"]'
     const ref=await attr(item+' a','href')
     const shot=await attr(item+' button','data-shot')
     assert.equal(ref,'https://widgets.lanche.website/w/claude/'+id+'.html')
     await page.waitForFunction(([url,expected])=>{
       const a=document.querySelector('.lab-frame a')
       const img=a?.querySelector('img')
       return a?.href===url&&img?.getAttribute('src')===expected&&img.complete&&img.naturalWidth===640&&img.naturalHeight===480
     },[ref,shot])
     assert.equal(await attr(item+' button','aria-pressed'),'true')
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
     group.widgets.push(id)
   }
   for(const key of new Set(widgetList.map(w=>w[1]))){
     await tap('[data-set="'+key+'"]')
     for(const [id] of widgetList.filter(w=>w[1]===key)){
       await tap('[data-widget="'+id+'"] button')
       await verifyShot(id)
       if(id==='calendar-moon'){
         await wait(580)
         if(mobile){
           const rect=await selector('.lab-frame').boundingBox()
           assert.ok(rect.y>=-1&&rect.y+rect.height<=height+1,'点选后完整看到组件实图')
         }
         await snap('moon')
       }
     }
   }
   assert.equal(new Set(group.widgets).size,39)
   await tap('[data-lab-next]')
   await verifyShot(widgetList[0][0])
   await tap('[data-lab-prev]')
   await verifyShot(widgetList.at(-1)[0])
   await tap('[data-lab-copy]')
   assert.equal(await page.evaluate(()=>window.copiedURL),await attr('.lab-frame a','href'))
   await page.evaluate(()=>{window.rejectWrite=true})
   await tap('[data-lab-copy]')
   assert.equal(await selector('.copy-state code').innerText(),await attr('.lab-frame a','href'))
   const other=lang==='en'?'zh':'en'
   await tap('header [data-switch]')
   await ready(other)
   assert.equal(await attr('[data-filter="apps"]','aria-pressed'),'true')
   assert.equal(await selector('#ascii samp').innerText(),'02')
   await goto('#widget-lab .lab-frame')
   await verifyShot(widgetList.at(-1)[0])
   assert.equal(await selector('form,[data-ask],#brief,#contact').count(),0)
   assert.equal(await selector('.meeting').isDisabled(),true)
   assert.deepEqual(group.errors,[])
   group.ok=true
   console.log(lang,width,mute?'减动效':'动效','三幅字符、导出、展场、20 条记录、39 个组件、粘贴板降级与切语言均通过')
 }finally{await context.close()}
}
try{
 for(const args of [['zh',1440,false],['en',390,false],['zh',320,true],['en',1280,true]])await verify(...args)
 report.ok=true
}finally{
 if(folder)await writeFile(join(folder,'studies.json'),JSON.stringify(report,null,2)+'\n')
 await browser.close();app?.close()
}
