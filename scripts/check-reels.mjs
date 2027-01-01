import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {openBrowser} from './browser.mjs'
import {previewServer} from '../server.mjs'
import {languagePath,origin} from '../src/profile.mjs'

const live=process.argv.includes('--public')
const dir=process.env.RANCHO_EVIDENCE&&resolve(process.env.RANCHO_EVIDENCE)
const record=dir&&process.env.RANCHO_RECORD==='1'
if(dir)await mkdir(dir,{recursive:true})
const api=live?null:previewServer().listen(0,'127.0.0.1')
if(api)await once(api,'listening')
const host=live?origin:'http://127.0.0.1:'+api.address().port
const browser=await openBrowser()
const revision=(await readFile(new URL('../publication/index.html',import.meta.url),'utf8')).match(/data-build="([a-f0-9]{16})"/)[1]
const reports={revision,live,ok:false,browser:browser.version(),views:[]}
const save=()=>dir&&writeFile(join(dir,'recordings.json'),JSON.stringify(reports,null,2)+'\n')
const ids=['opaque-frame','anki','cue-between','exam','widgets','vocabulary']
const sha=data=>createHash('sha256').update(data).digest('hex')
async function run(lang,mobile,quiet){
 const key=lang+'-'+(mobile?'mobile':'desktop')+(quiet?'-reduced':'')
 const viewport=mobile?{width:390,height:844}:{width:1440,height:900}
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,
    locale:lang==='zh'?'zh-CN':'en-US',reducedMotion:quiet?'reduce':'no-preference',serviceWorkers:'block',
    recordVideo:record?{dir,size:viewport}:undefined})
 const p=await context.newPage()
 p.setDefaultTimeout(live?46000:9500)
 const row={key,takes:[],requests:[],errors:[]}
 reports.views.push(row)
 p.on('pageerror',err=>row.errors.push(err.message))
 p.on('console',msg=>{if(msg.type()==='error'||/tex(?:Sub)?Image2D/.test(msg.text()))row.errors.push(msg.text())})
 p.on('request',req=>{
   const {pathname,origin:site}=new URL(req.url())
   if(site!==host||req.method()!=='GET')row.errors.push(req.method()+' '+pathname)
   if(pathname.includes('/reels/'))row.requests.push(pathname.split('/').pop())
 })
 const click=async sel=>{
   const target=p.locator(sel).first()
   if(mobile)await target.tap()
   else await target.click()
 }
 const main='.screen-control button'
 const state=(selector,st,timeout=live?51000:17000)=>p.locator(selector+'[data-state="'+st+'"]').waitFor({timeout})
 const wait=ms=>p.waitForTimeout(ms)
 const progress=(sel,target)=>p.waitForFunction(([s,t])=>Number(document.querySelector(s)?.style.getPropertyValue('--progress'))>=t,[sel,target],{timeout:live?45000:14500})
 const capture=async id=>{
   const data=await p.screenshot({type:'jpeg',quality:89,path:dir&&join(dir,key+'-'+id+'.jpg')})
   return sha(data)
 }
 try{
   await p.goto(host+languagePath(lang),{waitUntil:'load'})
   await p.locator('html.ready[data-build="'+revision+'"]').waitFor({state:'attached'})
   await p.waitForFunction(()=>document.querySelector('.portrait img')?.naturalWidth===643)
   const early=await p.evaluate(()=>performance.getEntriesByType('resource').filter(x=>/\/(plates|reels)\/|\/resolve\.png/.test(x.name)).length)
   assert.equal(early,0)
   assert.equal(await p.locator('form, #brief, #contact, [data-ask], [href="#brief"], [href="#contact"]').count(),0)
   assert.equal(await p.locator('.meeting:disabled').count(),1)
   assert.equal(await p.locator('[data-proof]').count(),3)
   await click('.to-work')
   await p.waitForURL('**#work')
   await p.waitForFunction(()=>Math.abs(document.querySelector('#work').getBoundingClientRect().top)<3)
   await p.locator(main+':enabled[data-state]').waitFor()
   const shots=['opaque',lang==='zh'?'anki':'ankien','cue','exam','widgets','jap']
   for(const [i,id] of ids.entries()){
     if(i)await click('[data-turn="1"]')
     await p.locator('#work[data-selected="'+id+'"]').waitFor()
     if(!quiet&&!mobile){
       if(!i){
         await wait(1750)
         assert.equal(row.requests.length,0)
         await p.locator('.projection[data-picture="cover"]').waitFor()
       }
       await p.locator('.inspect').hover()
     }
     if(quiet){
       await wait(i?350:1200)
       assert.equal(await p.locator(main).getAttribute('data-state'),'ready')
       assert.equal(row.requests.length,i)
       await click(main)
     }
     await state(main,'playing')
     await progress(main,.19)
     const first=await capture(id+'-1')
     await progress(main,.63)
     const second=await capture(id+'-2')
     assert.notEqual(first,second)
     const screen=await p.evaluate(()=>{
       const node=document.querySelector('.caption:not([hidden]) .originals')
       return {take:node.dataset.take,file:node.dataset.reel,screen:node.querySelector('img').getAttribute('src'),
         mode:document.querySelector('.projection').dataset.projection||'image',width:document.documentElement.scrollWidth-innerWidth}
     })
     assert.equal(screen.width,0)
     assert.ok(screen.file.endsWith('/reels/'+shots[i]+'.webp?v='+revision))
     assert.ok(screen.screen.includes('/work/')&&screen.screen.endsWith('?v='+revision))
     await state(main,'ended',26000)
     if(!i){
       await wait(410)
       assert.equal(await p.locator(main).getAttribute('data-state'),'ended')
     }
     row.takes.push({id,...screen,first,second})
   }
   assert.deepEqual(row.requests,shots.map(name=>name+'.webp'))
   await click(main)
   await state(main,'playing')
   await progress(main,.23)
   await click(main)
   await state(main,'paused')
   const at=await p.locator(main).evaluate(el=>el.style.getPropertyValue('--progress'))
   await wait(450)
   assert.equal(await p.locator(main).evaluate(el=>el.style.getPropertyValue('--progress')),at)
   await click(main)
   await progress(main,Number(at)+.1)
   await click(mobile?'[data-enlarge]':'.inspect')
   await p.locator('.closeup[open]').waitFor()
   await click('.take-bar button')
   await progress('.take-bar button',.32)
   await click('.take-bar button')
   await state('.take-bar button','paused')
   await p.locator('.shot-frame canvas.recorded').waitFor()
   await capture('closeup')
   await click('.shot-tabs button')
   await p.locator('.shot-frame img').waitFor()
   assert.match(await p.locator('.original-file').getAttribute('href'),/jap-live\.webp\?v=/)
   await click('.hide-shot')
   await click('[data-turn="-1"]')
   await p.locator('#work[data-selected="widgets"]').waitFor()
   await wait(1200)
   assert.equal(await p.locator(main).getAttribute('data-state'),'ready')
   await click('#work [data-open="widgets"]')
   const play='#viewer .case-take button'
   await click(play)
   await progress(play,.36)
   await click(play)
   await state(play,'paused')
   await capture('widget')
   await click('#viewer .view-steps button:nth-child(2)')
   await p.locator('#viewer .capture-list a[href*="widgets-local"] > img').waitFor()
   await click('#viewer .magnify')
   assert.equal(await p.locator('#viewer .magnify').getAttribute('aria-pressed'),'true')
   await click('#viewer [data-close]')
   await p.locator('#viewer').waitFor({state:'hidden'})
   await p.waitForFunction(()=>location.hash==='#work'&&document.activeElement.dataset.open==='widgets')
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   await p.locator('#certs').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   await p.waitForFunction(()=>document.querySelector('.resolve-mark').naturalWidth===128)
   await capture('resolve')
   await p.locator('.editor-still').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   const cut='.editor-control button'
   await click(cut)
   await state(cut,'playing')
   await progress(cut,.5)
   await click(cut)
   await state(cut,'paused')
   await p.locator('.editor-still .recorded').waitFor()
   await capture('timing')
   row.verified=['initial','six','replay','pause','resume','dialog','screens','detail','logo','timecode']
   assert.deepEqual(row.errors,[])
   console.log(key,'六件实录、暂停、放大、原图、项目切换及认证图标通过')
 }catch(err){
   row.failed=err.message
   await capture('failure').catch(()=>{})
   throw err
 }finally{
   await context.close()
   if(record)await p.video().saveAs(join(dir,key+'.webm'))
   await save()
 }
}
try{
 for(const [lang,phone,quiet]of [['zh',false,false],['en',true,false],['zh',true,true],['en',false,true]])await run(lang,phone,quiet)
 reports.ok=true
}finally{await save();await browser.close();api?.close()}
