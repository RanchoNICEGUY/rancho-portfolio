// 浏览器回归。只读本站公开页面，不提交表单，不访问业务路径。
import { once } from 'node:events'
import { createHash } from 'node:crypto'
import { mkdir,readFile,writeFile } from 'node:fs/promises'
import { resolve,join } from 'node:path'
import assert from 'node:assert/strict'
import { previewServer } from '../server.mjs'
import { openBrowser } from './browser.mjs'
import { origin,prefix,languagePath } from '../src/profile.mjs'
import { routes } from '../src/manifest.mjs'

const live=process.argv.includes('--live')
const evidence=process.env.RANCHO_EVIDENCE?resolve(process.env.RANCHO_EVIDENCE):null
const server=live?null:previewServer().listen(0,'127.0.0.1')
if(server)await once(server,'listening')
const base=live?origin:'http://127.0.0.1:'+server.address().port
const browser=await openBrowser()
const report={utc:new Date().toISOString(),target:live?'public':'local',engine:browser.version(),ok:false,views:[],errors:[],pages:{}}
if(evidence)await mkdir(evidence,{recursive:true})
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const save=async()=>{if(evidence)await writeFile(join(evidence,'motion.json'),JSON.stringify(report,null,2))}
const frame=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))))
const distance=(a,b)=>a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)
async function run(lang,width,reduced){
  const mobile=width===390
  const height=mobile?844:900
  const id=[lang,width,reduced?'reduced':'motion'].join('-')
  const locale=lang==='zh'?'zh-CN':'en-US'
  const p=await browser.newPage({viewport:{width,height},locale,serviceWorkers:'block',extraHTTPHeaders:{'Accept-Language':locale},
    hasTouch:mobile,isMobile:mobile,colorScheme:'light',reducedMotion:reduced?'reduce':'no-preference'})
  p.setDefaultTimeout(live?30000:8500)
  const data={id,loaded:[],shots:[],points:[],reduced,ok:false}
  report.views.push(data)
  p.on('pageerror',e=>report.errors.push([id,'page',e.message]))
  p.on('console',m=>{if(m.type()==='error')report.errors.push([id,'console',m.text().slice(0,130)])})
  await p.route('**/*',r=>{
    const req=r.request(),url=new URL(req.url())
    if(req.method()==='GET'&&url.origin===base&&!url.search&&(routes.has(url.pathname)||live&&url.pathname==='/'))return r.continue()
    report.errors.push([id,'request',url.pathname.slice(0,80)])
    return r.abort()
  })
  p.on('response',r=>{
    const name=new URL(r.url()).pathname
    if(r.status()!==200&&!(live&&name==='/'&&r.status()===302))report.errors.push([id,r.status(),name])
    data.loaded.push(name)
  })
  const shot=async name=>{
    if(!evidence)return
    const file=id+'-'+name+'.png'
    const image=await p.screenshot({path:join(evidence,file)})
    data.shots.push({file,sha256:digest(image)})
  }
  const click=sel=>mobile?p.locator(sel).tap():p.locator(sel).click()
  const art=()=>p.evaluate(()=>{
    const css=sel=>getComputedStyle(document.querySelector(sel))
    const layer=sel=>new DOMMatrixReadOnly(css('.live-art .'+sel).transform)
    return {ship:layer('cruise').m41,birds:layer('flight').m41,beam:layer('sweep').m11,
      card:layer('word-leaf').m11,running:document.querySelector('.live-art').getAnimations({subtree:true}).filter(a=>a.playState==='running').length}
  })
  const state=()=>p.evaluate(()=>{
    const get=sel=>document.querySelector(sel)
    const value=(sel,prop)=>parseFloat(getComputedStyle(get(sel)).getPropertyValue(prop))
    const matrix=sel=>new DOMMatrixReadOnly(getComputedStyle(get(sel)).transform)
    const project=get('.screen').dataset.open
    return {y:Math.round(scrollY),travel:value('.instrument','--travel'),
      pose:Array.from(matrix('.pivot').toFloat64Array()).map(a=>Number(a.toFixed(3))),
      print:Array.from(matrix('.far-print').toFloat64Array()).map(a=>Number(a.toFixed(3))),
      project,selected:document.querySelectorAll('.work-row.is-selected').length,
      card:matrix('.study-leaf').m11,word:get('[data-turn]').getAttribute('aria-describedby'),
      cue:Number(get('[data-cue]').value),caption:get('.cue-line').classList.contains('in-cue'),
      image:matrix('.scene-window').m41,mask:Number(get('[data-mask]').value),paint:matrix('.ink-strip').m11,
      shots:document.querySelectorAll('.row-shot img').length,
      overflow:document.documentElement.scrollWidth-innerWidth}
  })
  const point=async name=>{
    await frame(p)
    const s=await state()
    assert.equal(s.overflow,0,id+' '+name+' overflow')
    assert.equal(s.selected,1)
    assert.equal(await p.locator('dialog[open],form,#brief,#contact,[data-ask]').count(),0)
    data.points.push({name,...s})
    return s
  }
  const travel=async(selector,ratio,center=true)=>{
    await p.evaluate(({selector,ratio,center})=>{
      const box=document.querySelector(selector).getBoundingClientRect()
      scrollTo({top:scrollY+box.top+(center?box.height*.5:0)-innerHeight*ratio,behavior:'instant'})
    },{selector,ratio,center})
    await frame(p)
  }
  const seek=async amount=>{
    await p.evaluate(top=>scrollTo({top,behavior:'instant'}),amount)
    await frame(p)
  }
  try{
    const response=await p.goto(base+(live?'/':languagePath(lang)),{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200)
    assert.equal(new URL(p.url()).pathname,languagePath(lang))
    const pageHash=digest(await response.body())
    const local=digest(await readFile(new URL('../publication/'+lang+'/index.html',import.meta.url)))
    assert.equal(pageHash,local)
    report.pages[lang]=pageHash
    await p.locator('html.ready').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    const first=await point('first')
    const a=await art()
    await shot('00-landing')
    await p.waitForTimeout(reduced?375:1820)
    const b=await art()
    data.art=[a,b]
    assert.equal(await p.locator('[data-pause]').isVisible(),!reduced)
    assert.equal(first.project,'anki')
    if(reduced){
      assert.equal(b.running,0)
      assert.deepEqual(a,b)
    }else{
      assert.ok(b.running>=5&&Math.abs(a.birds-b.birds)>20&&Math.abs(a.ship-b.ship)>1,'Expected distinct motion layers')
      await shot('01-word')
      await click('[data-pause]')
      await frame(p)
      const paused=await art()
      await p.waitForTimeout(185)
      assert.equal(paused.running,0)
      assert.deepEqual(paused,await art())
      await click('[data-pause]')
      if(!mobile)await p.mouse.move(12,140)
      await frame(p)
      assert.ok((await art()).running>0)
      data.paused=true
    }
    await seek(mobile?218:286)
    const mid=await point('rolling')
    await shot('02-device')
    await seek(mobile?427:555)
    const docked=await point('docked')
    assert.ok(docked.y>mid.y&&mid.y>first.y,'Native scroll positions')
    if(reduced){
      assert.deepEqual(first.pose,docked.pose)
      assert.deepEqual(first.print,docked.print)
    }else{
      assert.ok(mid.travel>.16&&docked.travel>.82)
      assert.ok(distance(first.pose,mid.pose)>8&&distance(first.print,mid.print)>10)
      await seek(0)
      const reset=await point('reverse')
      assert.ok(distance(first.pose,reset.pose)<.01&&distance(first.print,reset.print)<.01)
    }
    if(!mobile&&!reduced){
      // 暂停键仍持有焦点。先输入真实滚轮，再使用固定位置比较可逆变化。
      await p.mouse.wheel(0,164)
      await p.waitForFunction(()=>scrollY>95)
      await frame(p)
    }
    const chosen=['calc','clock','atlas']
    for(const key of chosen){
      const sel='.work-row[data-open="'+key+'"]'
      if(!mobile&&!reduced){
        const wheel=await p.locator(sel).evaluate(node=>{const b=node.getBoundingClientRect();return Math.round(b.y+b.height/2-innerHeight*.46)})
        await p.mouse.wheel(0,wheel)
        await p.waitForFunction(sel=>{const b=document.querySelector(sel).getBoundingClientRect();return Math.abs(b.y+b.height/2-innerHeight*.46)<3},sel)
        await frame(p)
      }else await travel(sel,.46)
      if(!reduced){
        if(mobile){
          await p.waitForFunction(s=>document.querySelector(s+' .row-shot img')?.naturalWidth>0,sel)
          const shift=await p.locator(sel+' .row-shot').evaluate(el=>new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)
          assert.ok(Math.abs(shift)<1)
        }else{
          await p.waitForFunction(k=>document.querySelector('.screen.has-shot')?.dataset.open===k&&document.querySelector('.preview-shot img')?.src.includes('/'+k+'-'),key)
        }
        await p.waitForTimeout(210)
      }
      await point('work-'+key)
      if(key==='clock')await shot('03-project')
    }
    async function deck(portion){
      if(mobile)await travel('[data-deck]',1-portion)
      else await travel('.recall',1-portion,false)
      return await point('card-'+portion)
    }
    const front=await deck(mobile?.19:.5)
    await shot('04-question')
    const turn=await deck(mobile?.38:.694)
    await shot('05-turn')
    const back=await deck(mobile?.68:.96)
    await shot('06-answer')
    if(reduced){
      assert.equal(front.card,1);assert.equal(back.card,1)
    }else{
      assert.ok(front.card>.96&&Math.abs(turn.card)<.94&&back.card<-.96,'Deck rotation '+[front.card,turn.card,back.card])
      assert.equal(back.word,'answer-word')
      const again=await deck(mobile?.19:.5)
      assert.equal(again.word,'example-word')
      await deck(mobile?.68:.96)
    }
    await click('[data-turn]')
    await p.waitForTimeout(reduced?50:500)
    const manual=await point('card-manual')
    assert.notEqual(manual.word,back.word)
    const seekBench=async(key,portion)=>{
      await travel('[data-bench="'+key+'"]',1-portion)
      return point(key+'-'+portion)
    }
    const cut1=await seekBench('cue',.18)
    const cut2=await seekBench('cue',.49)
    await shot('07-caption')
    const cut3=await seekBench('cue',.77)
    if(reduced)assert.deepEqual([cut1.cue,cut2.cue,cut3.cue],[4400,4400,4400])
    else{
      assert.ok(cut1.cue<800&&cut2.cue>2800&&cut3.cue>6900)
      assert.ok(cut1.image-cut3.image>70)
      assert.deepEqual([cut1.caption,cut2.caption,cut3.caption],[false,true,false])
    }
    await seekBench('cue',.5)
    await p.locator('[data-cue]').focus()
    await p.keyboard.press('Home')
    await p.keyboard.press('ArrowRight')
    await seekBench('cue',.61)
    assert.equal(await p.locator('[data-cue]').inputValue(),'40')
    const m1=await seekBench('mask',.14)
    const m2=await seekBench('mask',.38)
    await shot('08-covering')
    const m3=await seekBench('mask',.68)
    await shot('09-masked')
    if(reduced)assert.deepEqual([m1.mask,m2.mask,m3.mask],[100,100,100])
    else assert.ok(m1.paint<.05&&m2.paint>.25&&m2.paint<.75&&m3.paint>.97)
    await p.locator('[data-mask]').focus()
    await p.keyboard.press('End')
    await p.keyboard.press('ArrowLeft')
    await seekBench('mask',.41)
    assert.equal(await p.locator('[data-mask]').inputValue(),'99')
    await p.keyboard.press('Tab')
    await frame(p)
    assert.equal((await art()).running,0)
    await travel('#links',.09,false)
    await point('links')
    await shot('10-links')
    assert.equal(await p.locator('#links .profiles a').count(),6)
    assert.equal(await p.locator('a[data-proof]').count(),3)
    assert.ok(!data.loaded.some(s=>!s.startsWith(prefix)&&s!=='/'))
    data.ok=true
    console.log(id,'通过',data.points.length,'个位置')
  }finally{await p.close();await save()}
}
try{
 for(const [lang,width] of [['zh',390],['en',1440],['en',390],['zh',1440]]){
   for(const reduce of [false,true])await run(lang,width,reduce)
 }
 assert.deepEqual(report.errors,[])
 assert.equal(report.views.length,8)
 report.ok=true
}finally{await save();await browser.close();server?.close();server?.closeAllConnections()}
