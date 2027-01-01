import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {openBrowser} from './browser.mjs'
import {previewServer} from '../server.mjs'
import {languagePath,origin,prefix} from '../src/profile.mjs'
import {routes} from '../src/manifest.mjs'

const live=process.argv.includes('--public')
const app=live?null:previewServer().listen(0,'127.0.0.1')
if(app)await once(app,'listening')
const host=live?origin:'http://127.0.0.1:'+app.address().port
const dir=process.env.RANCHO_EVIDENCE&&resolve(process.env.RANCHO_EVIDENCE)
if(dir)await mkdir(dir,{recursive:true})
const browser=await openBrowser()
const summary={version:browser.version(),host,layouts:[],failed:[],ok:false}
const save=async()=>{if(dir)await writeFile(join(dir,'motion.json'),JSON.stringify(summary,null,2)+'\n')}
const langIds=['opaque-frame','anki','cue-between','exam','widgets','vocabulary']
async function journey(lang,mobile){
  const width=mobile?390:1440,height=mobile?844:900
  const context=await browser.newContext({viewport:{width,height},locale:lang==='en'?'en-US':'zh-CN',isMobile:mobile,hasTouch:mobile,serviceWorkers:'block'})
  const page=await context.newPage()
  const key=lang+'-'+width
  page.setDefaultTimeout(live?45000:8500)
  const row={key,images:[],order:[],errors:[]}
  summary.layouts.push(row)
  const report=e=>row.errors.push(e)
  page.on('pageerror',e=>report(e.message))
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('texImage2D'))report(m.text().slice(0,160))})
  page.on('response',r=>{if(r.status()>=400)report([r.status(),new URL(r.url()).pathname])})
  const snap=async name=>{if(dir)await page.screenshot({path:join(dir,key+'-'+name+'.png')})}
  const wait=ms=>page.waitForTimeout(ms)
  const click=async s=>mobile?page.locator(s).tap():page.locator(s).click()
  const read=async(s,key)=>page.locator(s).getAttribute(key)
  const project=async id=>page.locator('#work[data-selected="'+id+'"]').waitFor()
  const to=async(sel,r=0)=>page.evaluate(([sel,r])=>{
    const area=document.querySelector(sel).getBoundingClientRect()
    scrollBy(0,Math.round(area.top+r*(area.height-innerHeight)))
  },[sel,r])
  const cdp=await context.newCDPSession(page)
  const finger=async(dx,dy)=>{
    const point=t=>({x:Math.round(width*.5+(t-.5)*dx),y:Math.round(height*.4+(t-.5)*dy),id:1})
    const touch=(type,t)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[point(t)]})
    await touch('touchStart',0)
    for(let i=1;i<=14;i++){await touch('touchMove',i/14);await wait(14)}
    await touch('touchEnd',1)
  }
  try{
    const response=await page.goto(host+(live?'/':languagePath(lang)))
    assert.equal(response.status(),200)
    assert.equal(new URL(page.url()).pathname,languagePath(lang))
    await page.locator('html.ready').waitFor()
    const pan=await page.locator('#work .theatre').evaluate(stage=>{
      const left=stage.getBoundingClientRect().left
      // A browser can also request this pan while bringing a focused control into view.
      stage.scrollLeft=480
      return [stage.scrollLeft,stage.getBoundingClientRect().left-left]
    })
    assert.deepEqual(pan,[0,0],'The projected floor must never pan the theatre')
    await page.evaluate(()=>document.fonts.ready)
    row.revision=await read('html','data-build')
    assert.ok(/^[a-f0-9]{16}$/.test(row.revision))
    await wait(450)
    // 首个采样时刻可能落在切换中途，读取完全进入基线的一行。
    const stableRole=async(exclude)=>{
      const value=await page.waitForFunction(prev=>{
        const y=document.querySelector('.role').getBoundingClientRect().top
        const node=[...document.querySelectorAll('.role span')].find(s=>s.textContent!==prev&&Math.abs(s.getBoundingClientRect().top-y)<2)
        return node?.textContent||false
      },exclude)
      return value.jsonValue()
    }
    const first=await stableRole(null)
    const face=()=>page.locator('.portrait').evaluate(n=>getComputedStyle(n).transform)
    if(!mobile){
      await page.mouse.move(width*.22,height*.42)
      await wait(520)
      const left=await face()
      await page.mouse.move(width*.83,height*.42)
      await wait(550)
      assert.notEqual(await face(),left,'头像跟随鼠标')
    }
    row.role=[first,await stableRole(first)]
    assert.ok(row.role.every(Boolean)&&row.role[0]!==row.role[1])
    await snap('identity')
    await click('[data-pause]')
    assert.equal(await read('[data-pause]','aria-pressed'),'true')
    assert.ok(await page.locator('.all-roles').isVisible())
    assert.equal(await page.locator('.role').isVisible(),false)
    await click('[data-pause]')
    assert.equal(await read('[data-pause]','aria-pressed'),'false')
    row.network=[]
    const requireImages=async (label,selector)=>{
      // 记录网络解码与动画结束之间的差值，检查原始宽度和全部图片。
      const before=await page.evaluate(sel=>[...document.querySelectorAll(sel)].map(i=>i.naturalWidth),selector)
      assert.ok(before.length>0)
      const t=Date.now()
      await page.waitForFunction(sel=>[...document.querySelectorAll(sel)].every(i=>i.complete&&i.naturalWidth>0),selector)
      row.network.push({label,before,extraMs:Date.now()-t})
    }
    const progress=[]
    for(const [i,id] of ['.scene-0','.scene-1','.scene-2','.scene-3'].entries()){
      await page.locator('[data-moment="'+i+'"]').evaluate(el=>el.scrollIntoView({block:'center'}))
      await wait(320)
      await requireImages('story-'+i,id+' img')
      const state=await page.evaluate(id=>{
        const elm=document.querySelector(id),line=document.querySelector('.lifeline-ink')
        return {fraction:line.getBoundingClientRect().height/line.parentNode.getBoundingClientRect().height,
          opacity:Number(getComputedStyle(elm).opacity),img:elm.querySelector('img')?.naturalWidth,
          overflow:document.documentElement.scrollWidth-innerWidth}
      },id)
      assert.ok(state.opacity>.92&&state.img&&state.overflow===0,JSON.stringify(state))
      progress.push(state.fraction)
      if(i===2)await snap('story')
    }
    assert.ok(progress.every((v,i)=>!i||v>progress[i-1]))
    row.line=progress
    if(!mobile){
      await page.locator('.editor-still').hover()
      await page.locator('.loupe img').waitFor({state:'attached'})
      await page.mouse.move(3,3)
      await page.locator('.loupe').waitFor({state:'detached'})
    }
    const curtains=[]
    for(const phase of [.32,.58,.85]){
      await page.evaluate(r=>scrollBy(0,document.querySelector('.threshold').getBoundingClientRect().top-innerHeight*(1-r)),phase)
      await wait(310)
      curtains.push(await page.locator('.horizon').evaluate(el=>getComputedStyle(el).clipPath))
      await snap('iris-'+phase)
    }
    assert.equal(new Set(curtains).size,3)
    row.iris=curtains
    await click('.to-work')
    await page.locator('#work:target').waitFor()
    await page.locator('.projection.painted').waitFor()
    row.renderer=await read('.projection','data-projection')
    const points=[0,1,2,3,4,5,4,3,2,1,0]
    for(const index of points){
      await to('#work',index/5)
      await project(langIds[index])
      await wait(420)
      await requireImages('work-'+index,'.inspect img,.caption:not([hidden]) img.mark')
      await page.locator('.projection.painted').waitFor()
      const result=await page.evaluate(()=>{
        const get=s=>document.querySelector(s),caption=get('.caption:not([hidden])')
        return {id:get('#work').dataset.selected,caption:caption.dataset.feature,alt:get('.inspect').getAttribute('aria-label'),
          width:get('.inspect img').naturalWidth,logo:caption.querySelector('img.mark').naturalWidth,
          progress:parseFloat(get('.floor').style.getPropertyValue('--distance')),
          pin:get('.theatre').getBoundingClientRect().top,extra:document.documentElement.scrollWidth-innerWidth}
      })
      assert.ok(result.logo&&result.width>1000&&result.id===result.caption&&result.extra===0&&Math.abs(result.pin)<2,JSON.stringify(result))
      if(row.order.length<6)await snap('exhibit-'+index)
      row.order.push(result)
      if(index===5){
        const top=await page.evaluate(()=>scrollY)
        await click('#work [data-open="vocabulary"]')
        await page.locator('#viewer[open] .real-shots').waitFor()
        await click('#viewer [data-go-demo]')
        await wait(650)
        if(mobile)await click('#viewer [data-close]')
        else await page.keyboard.press('Escape')
        await page.locator('#viewer').waitFor({state:'hidden'})
        // Check after native fragment navigation and gallery easing have both settled.
        await wait(950)
        row.restored=await page.evaluate(()=>({
          id:document.querySelector('#work').dataset.selected,focus:document.activeElement.dataset.open,
          anchor:location.hash,y:scrollY
        }))
        assert.deepEqual(row.restored,{id:'vocabulary',focus:'vocabulary',anchor:'#work',y:top})
      }
    }
    assert.deepEqual(row.order.map(v=>v.id),points.map(i=>langIds[i]))
    assert.ok(Math.abs(row.order[0].progress-row.order.at(-1).progress)<2,'反向位移')
    if(mobile){
      await finger(-190,2)
      await project('anki')
      await wait(410)
      assert.equal(await page.locator('.closeup').isVisible(),false)
      await finger(190,2)
      await project('opaque-frame')
      await wait(410)
    }else{
      await page.mouse.move(240,370)
      await wait(350)
      const before=await read('.floor','style')
      await page.mouse.move(1210,525,{steps:9})
      await wait(350)
      assert.notEqual(await read('.floor','style'),before)
      await page.locator('.inspect').focus()
      await page.keyboard.press('ArrowRight')
      await project('anki')
      await wait(450)
      await page.keyboard.press('ArrowLeft')
      await project('opaque-frame')
      await wait(450)
    }
    await click('.inspect')
    await page.locator('.closeup[open]').waitFor()
    await page.keyboard.press('ArrowRight')
    assert.match(await read('.shot-frame img:first-child','src'),/opaque-proof/)
    await page.keyboard.press('Escape')
    await page.locator('.closeup').waitFor({state:'hidden'})
    for(const n of [1,2,3,0]){
      await click('[data-tab="'+n+'"]')
      await page.waitForFunction(()=>document.querySelector('.study-views a:not([hidden]) img')?.naturalWidth===800)
    }
    for(const id of langIds){
      assert.equal(await page.locator('[data-feature="'+id+'"] .mark').count(),1)
      assert.ok((await page.locator('[data-feature="'+id+'"] .actions a').count())>=2)
    }
    row.images=await page.evaluate(async()=>{
      const urls=new Set()
      // Shots in the index and its lazy templates can be behind an illustration.
      // Check each real URL including those that have not been hovered yet.
      for(const root of [document,...[...document.querySelectorAll('template')].map(el=>el.content)]){
        for(const node of root.querySelectorAll('img,[data-shot],[data-cover]')){
          const image=node.matches('img')&&(node.getAttribute('src')||node.dataset.plate)
          for(const src of [image,node.dataset.shot,node.dataset.cover]){
            if(src)urls.add(new URL(src,location.href).href)
          }
        }
      }
      return Promise.all([...urls].map(async src=>{
        const img=new Image()
        img.src=src
        await img.decode()
        const url=new URL(src)
        return [url.pathname,img.naturalWidth,img.naturalHeight,url.searchParams.get('v')]
      }))
    })
    for(const [url,w,h,revision] of row.images)assert.ok(routes.has(url)&&w>0&&h>0&&revision===row.revision,url)
    assert.equal(row.images.filter(([url])=>url.startsWith(prefix+'/assets/work/')).length,23)
    for(const [folder,count] of Object.entries({widgets:39,prints:20,previews:5,archive:4,logos:19,person:1})){
      assert.equal(row.images.filter(([url])=>url.startsWith(prefix+'/assets/'+folder+'/')).length,count,folder)
    }
    assert.equal(row.images.length,113)
    assert.equal(row.images.filter(([url])=>url.includes('/plates/')).length,2)
    assert.ok(row.images.some(([url,w,h])=>url.endsWith('/logos/resolve.png')&&w===128&&h===128))
    const studyBefore=(await page.locator('#learning').boundingBox()).y
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.locator('html.motion-off').waitFor()
    assert.equal(await page.locator('.milestones .milestone-scene').count(),4)
    assert.equal(await page.locator('.sweeping,.projection.painted').count(),0)
    await wait(220)
    row.studyOffset=Math.round((await page.locator('#learning').boundingBox()).y-studyBefore)
    assert.ok(Math.abs(row.studyOffset)<4,'偏好切换后学习区位移 '+row.studyOffset)
    await to('#work')
    await project('opaque-frame')
    const y=await page.evaluate(()=>scrollY)
    for(const id of langIds.slice(1)){
      await click('[data-turn="1"]')
      await project(id)
      assert.equal(await page.evaluate(()=>scrollY),y)
    }
    await snap('reduced')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await wait(550)
    await project('vocabulary')
    await page.emulateMedia({reducedMotion:'reduce'})
    await wait(450)
    await project('vocabulary')
    await click('.gallery-bar [href="#links"]')
    await page.locator('#links:target').waitFor()
    assert.equal(await page.locator('.socials a').count(),6)
    assert.equal(await page.locator('.meeting').isDisabled(),true)
    assert.equal(await page.locator('form,[data-ask],#contact,#brief').count(),0)
    assert.deepEqual(row.errors,[])
    console.log(key,row.renderer,row.order.length+' 次正反向核对，'+row.images.length+' 份图片已解码')
  }catch(e){await snap('error');throw e}
  finally{await context.close();await save()}
}
try{
 for(const [lang,mobile] of [['zh',false],['en',true],['en',false],['zh',true]]){
   try{await journey(lang,mobile)}catch(e){console.error(lang,mobile,e.message);summary.failed.push([lang,mobile,e.message])}
 }
 summary.ok=!summary.failed.length
 assert.deepEqual(summary.failed,[])
}finally{
 await save();await browser.close()
 if(app){app.close();app.closeAllConnections()}
}
