import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'

// Runs in scripts/ or as a standalone check of another local checkout.
const project=resolve(fileURLToPath(new URL('../',import.meta.url)))
const root=resolve(process.env.RANCHO_ROOT||(existsSync(join(project,'src/profile.mjs'))?project:process.cwd()))
const source=file=>import(pathToFileURL(join(root,file)))
const {prefix}=await source('src/profile.mjs')
const {previewServer}=await source('server.mjs')
const {openBrowser}=await source('scripts/browser.mjs')
const {makeContent}=await source('src/content.mjs')
const {routes}=await source('src/manifest.mjs')
const usePreview=process.argv.includes('--preview')||Boolean(process.env.RANCHO_PORT)
const evidence=process.env.RANCHO_EVIDENCE?resolve(process.env.RANCHO_EVIDENCE):null
if(evidence)await mkdir(evidence,{recursive:true})
const port=Number(process.env.RANCHO_PORT||43192)
assert.ok(Number.isInteger(port)&&port>0&&port<=65535)
const app=usePreview?null:previewServer()
if(app){app.listen(0,'127.0.0.1');await once(app,'listening')}
const base='http://127.0.0.1:'+(app?.address().port??port)
const browser=await openBrowser()
const axeSource=await readFile(createRequire(join(root,'package.json')).resolve('axe-core/axe.min.js'),'utf8')
const results={start:new Date().toISOString(),browser:browser.version(),target:usePreview?'本机预览':'静态站点',layouts:[],demos:[],axe:[],offsite:[],errors:[]}
const pages=[]
const ids=makeContent('en').projects.map(p=>p.id)
const title=(id,lang)=>makeContent(lang).projects.find(p=>p.id===id).title
const wait=(p,sel)=>p.locator(sel).first().waitFor({state:'visible'})
const click=async (p,sel)=>p.viewportSize().width<600 ? p.locator(sel).first().tap() : p.locator(sel).first().click()
const text=async (p,sel)=>p.locator(sel).first().innerText()
const snapshot=async(p,name)=>{if(evidence)await p.screenshot({path:join(evidence,name+'.png')})}
assert.deepEqual(ids,['anki','exam','calc','clock','atlas','converter','widgets','templates','vocabulary'])

const requiredDemos=['anki','exam','calc','clock','atlas','converter','widgets','templates','vocabulary']
const requiredProjects=[...requiredDemos,'cue-between','opaque-frame','quota-calculator','flashcards','anki-addon','jap-ppt-image','tai-reports','rancho-projects','awesome-vibe-coding','rancho-portfolio','baidu-upload-watch']
const requiredOriginals=[
 ...['app-overview','card-choice','card-qa','card-vocab'].map(key=>'/rancho/assets/archive/shot-'+key+'-800.webp'),
 ...['anki-choice','anki-intro-live','anki-overview','anki-vocab','ap-local-answer','ap-local-review',
 'calc-offscreen-picker','converter-batch','converter-queue','cue-workspace','jap-live','opaque-workspace',
 'templates-choice','templates-qa','templates-vocab','widgets-live','widgets-local'].map(key=>'/rancho/assets/work/'+key+'.webp')
]
const idle=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
async function previewOf(p,id,{focus=false,show=false}={}){
 // Let browser history finish restoring focus and the previous scroll offset.
 await idle(p)
 await p.mouse.move(2,2)
 const owner=p.locator('[data-record="'+id+'"]')
 const target=owner.locator('h3 a,a.work-row').first()
 await owner.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await idle(p)
 await p.waitForTimeout(90)
 if(focus)await target.focus()
 else await target.hover()
 const requested=await owner.getAttribute('data-shot')
 const status=()=>p.evaluate(()=>{const box=document.querySelector('.proof-view');return {current:box?.dataset.current,focus:document.activeElement.closest('[data-record]')?.dataset.record,screen:box?.querySelector('.proof-screen')?.src,art:box?.querySelector('.frontispiece')?.src,pressed:box?.querySelector('button')?.getAttribute('aria-pressed')}})
 await p.waitForFunction(({id,requested,show})=>{
   const box=document.querySelector('.proof-view')
   if(box.dataset.current!==id||!document.querySelector('[data-record="'+id+'"].reading'))return false
   const image=box.querySelector('.proof-screen')
   const plate=box.querySelector('.frontispiece')
   return plate?.naturalWidth>0&&(!requested||image?.naturalWidth>0&&image.getAttribute('src')===requested&&
     (!show||box.querySelector('.proof-frame').getAttribute('aria-pressed')==='true'))
 },{id,requested,show}).catch(async error=>{throw new Error(id+' preview failed '+JSON.stringify(await status()),{cause:error})})
 const detail=await owner.evaluate(el=>{
   const title=el.querySelector('h3').cloneNode(true)
   title.querySelectorAll('svg,.sr-only').forEach(node=>node.remove())
   const box=document.querySelector('.proof-view'),frame=box.querySelector('.proof-frame')
   const full=box.querySelector('.proof-original')
   return {item:el.dataset.record,title:title.textContent.trim(),display:box.querySelector('.proof-name').textContent.trim(),
     plate:el.dataset.cover,print:frame.querySelector('.frontispiece').getAttribute('src'),screen:frame.querySelector('.proof-screen')?.getAttribute('src')||null,
     disabled:frame.disabled,original:full.getAttribute('href'),hidden:full.hidden,revealed:frame.getAttribute('aria-pressed')}
 })
 assert.equal(detail.display,detail.title,id+' preview heading')
 assert.equal(detail.plate,detail.print,id+' artwork')
 assert.equal(detail.screen,requested||null,id+' screenshot')
 assert.equal(detail.original,requested||null,id+' full-size URL')
 assert.equal(detail.hidden,!requested)
 assert.equal(detail.disabled,!requested)
 if(show&&requested)assert.equal(detail.revealed,'true')
 return detail
}
async function checkWidgets(p){
 const links=await p.locator('#widget-lab a[data-widget]').evaluateAll(nodes=>nodes.map(a=>{
   const img=a.querySelector('img')
   return {id:a.dataset.widget,href:a.href,rel:a.rel,target:a.target,shot:img.getAttribute('src'),label:a.getAttribute('aria-label'),crop:a.dataset.crop}
 }))
 assert.equal(links.length,39)
 assert.equal(new Set(links.map(item=>item.id)).size,39)
 for(const {id,href,rel,target,shot,label,crop} of links){
   assert.equal(href,'https://widgets.lanche.website/w/claude/'+id+'.html')
   assert.equal(target,'_blank')
   assert.ok(['noopener','noreferrer'].every(v=>rel.split(' ').includes(v)))
   assert.ok(label?.trim())
   assert.equal(new URL(shot,p.url()).pathname,'/rancho/assets/widgets/'+id+'.webp')
   const [w,h]=crop.split(' ').map(Number)
   assert.ok(w>0&&w<=640&&h>0&&h<=480)
 }
 assert.equal(await p.locator('#widget-lab [data-set],#widget-lab [data-lab-copy],#widget-lab .lab-frame').count(),0)
 const failures=await p.evaluate(async urls=>{
   const bad=[]
   for(let i=0;i<urls.length;i+=6)await Promise.all(urls.slice(i,i+6).map(async src=>{
     const file=new Image();file.src=src
     try{await file.decode();if(file.naturalWidth===640&&file.naturalHeight===480)return}catch{}
     bad.push(src)
   }))
   return bad
 },links.map(item=>item.shot))
 assert.deepEqual(failures,[])
 return links
}
async function scanPortfolio(p){
 const facts=await p.evaluate(()=>{
   const roots=[document,...Array.from(document.querySelectorAll('template'),node=>node.content)]
   const select=s=>roots.flatMap(root=>[...root.querySelectorAll(s)])
   const images=select('.capture-list a > img, .editor-still > img, .study-views a > img, .study-image > img')
   const references=select('a[href]').map(a=>new URL(a.href,location.href))
   return {
     revision:document.documentElement.dataset.build,
     projects:select('#catalog [data-record]').map(i=>i.dataset.record),
     features:select('article[data-feature]').map(i=>i.dataset.feature),
     hasForm:select('form,#contact,#brief,[data-ask],[href="#contact"],[href="#brief"]').length,
     links:[...new Set(references.filter(u=>u.origin===location.origin).map(u=>u.pathname))],
     mismatches:images.filter(img=>!img.alt||img.closest('a').href!==img.src||!img.closest('a').dataset.cover).map(img=>img.src),
     artButtons:select('#ascii button,[data-art-prev],[data-art-next],[data-print]').length,
     covers:[...new Set(select('[data-cover]').map(el=>el.dataset.cover))],
     files:[...new Set([
       ...select('.originals > img,.resolve-mark,.portrait img,[data-preview] img').map(i=>i.getAttribute('src')),
       ...images.map(img=>img.getAttribute('src')),
       ...select('[data-record][data-shot]').map(i=>i.dataset.shot).filter(Boolean)
     ])]
   }
 })
 assert.match(facts.revision,/^[0-9a-f]{16}$/)
 assert.equal(facts.hasForm+facts.artButtons,0)
 assert.deepEqual(facts.mismatches,[])
 assert.deepEqual(facts.features,['opaque-frame','anki','cue-between','exam','widgets','vocabulary'])
 assert.equal(new Set(facts.projects).size,facts.projects.length)
 for(const id of requiredProjects)assert.ok(facts.projects.includes(id),'Missing '+id)
 for(const path of requiredOriginals)assert.ok(facts.links.includes(path),'Missing '+path)
 assert.ok(facts.covers.length>=requiredProjects.length)
 for(const addr of [...facts.covers,...facts.files]){
   const u=new URL(addr,p.url())
   assert.equal(u.origin,new URL(p.url()).origin)
   assert.ok(routes.has(u.pathname),'Unlisted '+u.pathname)
   assert.equal(u.search,'?v='+facts.revision)
 }
 return facts
}

async function inspectAdditionalEditions(p,editions,mobile) {
  // Start again from the gallery so open/close never depends on a modal bookmark.
  await p.goto('about:blank')
  await p.goto(base+prefix+'/'+(mobile?'zh':'en')+'#work')
  await p.locator('html.ready #work[data-selected=opaque-frame]').waitFor()
  const visited=[]
  for(const id of ['anki','cue-between','exam','widgets','vocabulary']){
    await click(p,'[data-turn="1"]')
    await p.locator('#work[data-selected="'+id+'"]').waitFor()
    const edition=editions.find(entry=>entry.id===id)
    if(!edition)continue
    await p.locator('.projection.painted').waitFor()
    if(!mobile)await hoverArtwork(p)
    const button=p.locator('#work [data-enlarge]')
    await click(p,await button.isVisible()?'#work [data-enlarge]':'#work .inspect')
    await p.locator('.closeup[open] .shot-frame img:first-child').waitFor()
    await inspectEdition(p,edition,mobile)
    visited.push({id,previews:edition.previews.map(shot=>shot.src)})
    await p.keyboard.press('Escape')
    await p.locator('.closeup').waitFor({state:'hidden'})
  }
  return visited
}
async function hoverArtwork(p){
 const target=p.locator('#work .inspect')
 await target.hover()
 await p.waitForFunction(()=>{
   const view=document.querySelector('#work .projection')
   return view.dataset.projection==='image'||['screen','recording'].includes(view.dataset.picture)
 })
}
async function currentEditions(p){
 const editions=await p.locator('template.edition[data-preview]').evaluateAll(nodes=>nodes.map(t=>{
   const id=t.dataset.preview
   const row=document.querySelector('[data-record="'+id+'"]')
   const published=Array.from(t.closest('[data-feature]').querySelectorAll('.originals > img'),i=>i.getAttribute('src'))
   const previews=Array.from(t.content.querySelectorAll('img'),i=>({
     src:i.getAttribute('src'),alt:i.alt,label:i.dataset.tabName,width:i.width,height:i.height
   }))
   return {id,published,previews,row:row?.dataset.shot,marked:row?.dataset.preview,caption:row?.dataset.caption}
 }))
 const names={'opaque-frame':['opaque-workspace','opaque-proof'],'cue-between':['cue-workspace','cue-anchors'],vocabulary:['jap-live']}
 assert.deepEqual(editions.map(e=>e.id),Object.keys(names))
 const rev=await p.locator('html').getAttribute('data-build')
 const en=await p.locator('html').getAttribute('data-lang')==='en'
 const preview=en?/Preview build/i:/新版预览/
 for(const edition of editions){
   const {id,published,previews,row,marked,caption}=edition
   assert.deepEqual(published,names[id].map(n=>'/rancho/assets/work/'+n+'.webp?v='+rev))
   assert.deepEqual(previews.map(i=>i.src),names[id].map(n=>'/rancho/assets/previews/'+n+'.webp?v='+rev))
   assert.equal(marked,id)
   assert.match(caption,preview)
   assert.equal(row,previews[0].src)
   for(const i of previews){assert.match(i.alt,preview);assert.match(i.label,preview)}
 }
 const decoded=await p.evaluate(async images=>Promise.all(images.map(async info=>{
   const img=new Image()
   img.src=info.src
   await img.decode()
   return [img.naturalWidth,img.naturalHeight]
 })),editions.flatMap(item=>item.previews))
 assert.deepEqual(decoded,editions.flatMap(e=>e.previews.map(i=>[i.width,i.height])))
 return editions
}
async function inspectEdition(p,edition,mobile){
 const tabs=p.locator('.closeup[open] .shot-tabs button')
 await tabs.first().waitFor({state:'visible'})
 const labels=await tabs.allTextContents()
 assert.equal(labels.length,edition.published.length+edition.previews.length)
 for(const label of labels.slice(0,edition.published.length))assert.match(label,/Live version|线上原版/i)
 for(const [index,pic] of edition.previews.entries()){
   const k=edition.published.length+index
   assert.equal(labels[k],pic.label)
   const button=tabs.nth(k)
   if(mobile)await button.tap();else await button.click()
   await p.waitForFunction(src=>{
     const img=document.querySelector('.closeup[open] .shot-frame img:first-child')
     return img?.getAttribute('src')===src&&img.naturalWidth>0&&!document.querySelector('.shot-frame .still')
   },pic.src)
   assert.equal(await button.getAttribute('aria-pressed'),'true')
   assert.equal(await p.locator('.closeup .original-file').evaluate(a=>a.href),new URL(pic.src,p.url()).href)
   assert.equal(await p.locator('.closeup .actual-size').getAttribute('aria-pressed'),'false')
 }
 if(mobile)await tabs.first().tap();else await tabs.first().click()
 await p.waitForFunction(url=>{
   const first=document.querySelector('.closeup .shot-frame img:first-child')
   return first?.getAttribute('src')===url&&first.naturalWidth>0&&!document.querySelector('.shot-frame .still')
 },edition.published[0])
 assert.equal(await p.locator('.original-file').evaluate(a=>a.href),new URL(edition.published[0],p.url()).href)
}
async function revealScreen(p,mobile){
 const link=p.locator('#viewer .capture-list a:visible').first()
 await link.evaluate(a=>a.scrollIntoView({block:'center',behavior:'instant'}))
 await link.locator('.print-overlay.printed').waitFor({state:'attached'})
 const href=await link.evaluate(a=>a.href)
 assert.equal(await link.locator(':scope > img').evaluate(img=>img.src),href)
 const count=p.context().pages().length
 if(mobile)await link.tap()
 else await link.hover()
 await p.waitForFunction(()=>document.querySelector('#viewer .capture-list a:not([hidden]).revealed > .print-overlay')?.hidden===true)
 assert.equal(p.context().pages().length,count,'First touch reveals the screenshot')
 if(mobile){
   assert.equal(await p.locator('.loupe.optical').count(),0)
   const [tab]=await Promise.all([p.waitForEvent('popup'),link.tap()])
   try{
     await tab.waitForLoadState('load')
     assert.equal(tab.url(),href)
     assert.ok(await tab.locator('img').first().evaluate(i=>i.naturalWidth>0))
   }finally{await tab.close()}
 }else{
   const lens=p.locator('#viewer .loupe.optical')
   await lens.waitFor()
   const b=await lens.boundingBox()
   const viewport=p.viewportSize()
   assert.ok(b.width>80&&b.x>0&&b.y>0&&b.x+b.width<viewport.width&&b.y+b.height<viewport.height)
   assert.equal(await lens.locator('img').first().evaluate(img=>img.src),href)
   await p.mouse.move(2,2)
   await lens.waitFor({state:'detached'})
 }
 return {screen:new URL(href).pathname,method:mobile?'touch':'mouse'}
}
async function newPage(width,height,lang,opts={}) {
  const p=await browser.newPage({viewport:{width,height},locale:lang==='zh'?'zh-CN':'en-US',isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',...opts})
  p.setDefaultTimeout(12000)
  pages.push(p)
  p.on('pageerror',e=>results.errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)results.errors.push(r.status()+' '+new URL(r.url()).pathname)})
  p.on('console',m=>{if(m.type()==='error'&& !m.text().includes('Failed to load resource'))results.errors.push(m.text().slice(0,190))})
  await p.context().route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin===base&&(!routes.has(u.pathname)||r.request().method()!=='GET')){
      results.errors.push('Unexpected request '+u.pathname)
      return r.abort()
    }
    if(u.origin!==base&&u.protocol!=='blob:'&&u.protocol!=='data:'){
      results.offsite.push(u.origin)
      return r.abort()
    }
    return r.continue()
  })
  return p
}
async function audit(p,name){
  await p.evaluate(()=>Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished)))
  if(!await p.evaluate(()=>Boolean(window.axe)))await p.evaluate(axeSource)
  const problems=await p.evaluate(async()=>{
    const data=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return data.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' '))])
  })
  results.axe.push({name,problems})
  if(problems.length)console.log('axe',name,JSON.stringify(problems).slice(0,500))
}
async function home(p,lang,path=prefix+'/'+lang){
  await p.goto(base+path)
  await wait(p,'html.ready')
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForFunction(()=>document.querySelector('#name img').naturalWidth>0)
  assert.equal(await p.locator('html').getAttribute('data-lang'),lang)
  assert.equal(await p.locator('.work-row').count(),ids.length)
  assert.equal(await p.locator('form, #brief, #contact, [data-ask], [href="#contact"]').count(),0)
  assert.equal(await p.locator('.meeting').isDisabled(),true)
  const info=await p.evaluate(()=>{
    const face=document.querySelector('.portrait').getBoundingClientRect()
    const copy=document.querySelector('.identity-line').getBoundingClientRect()
    const avatar=document.querySelector('.portrait img')
    return {lang:document.documentElement.lang,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,
      portrait:avatar.naturalWidth,display:Math.round(face.width),overlap:face.bottom>copy.top}
  })
  assert.equal(info.width,info.scrollWidth,'整页横滚')
  assert.ok(info.display>84&&!info.overlap&&info.portrait===643,JSON.stringify(info))
  results.layouts.push(info)
  const rev=await p.locator('html').getAttribute('data-build')
  results.revision??=rev
  assert.equal(rev,results.revision,'Build changed during checks')
  assert.match(await text(p,'.identity-line .age'),/16/)
  assert.match(await p.locator('#name').getAttribute('aria-label'),/Rancho Hu/)
}
async function verifyDemo(p,id,lang){
  const has=async(sel,value)=>assert.ok((await text(p,sel)).includes(value),id+' '+sel+' 应包含 '+value)
  switch(id){
    case 'anki':
      await click(p,'.study-card')
      await has('.study-card strong',lang==='zh'?'光量':'light')
      await click(p,'[data-flash=next]')
      await has('.study-toolbar span','2 / 3')
      break
    case 'atlas':
      await click(p,'.ua-pin input[value="2"]')
      await has('.ua-value','4,200')
      await p.locator('.ua-choose[data-slot=b]').selectOption('2')
      assert.equal(await p.locator('.ua-choose[data-slot=a]').inputValue(),'1')
      break
    case 'calc':
      await click(p,'.rc-option input[value="square"]')
      await has('.rc-y','1.50')
      await p.locator('.rc-factor').focus()
      await p.keyboard.press('ArrowRight')
      await has('.rc-y','1.60')
      break
    case 'converter': {
      await p.waitForFunction(()=>!!document.querySelector('.cv-input-size')?.textContent)
      for (const format of ['png','jpeg']){
        await click(p,'.cv-option input[value="'+format+'"]')
        await click(p,'.cv-convert')
        await wait(p,'.cv-download')
        const [file]=await Promise.all([p.waitForEvent('download'),click(p,'.cv-download')])
        const data=await readFile(await file.path())
        assert.equal(data.subarray(0,format==='png'?8:3).toString('hex'),format==='png'?'89504e470d0a1a0a':'ffd8ff')
        assert.ok(data.length>1024)
        await has('.cv-output',data.length.toLocaleString('en-US'))
        await file.delete()
      }
      break
    }
    case 'exam':
      await click(p,'.sd-flag')
      assert.equal(await p.locator('.sd-flag').getAttribute('aria-pressed'),'true')
      for(const [course,answer,explanation] of [['demo_calc_bc','B','18 cm'],['demo_stats','D','30%'],['demo_csa','C','arb']]){
        await p.locator('.sd-course').selectOption(course)
        await click(p,'.sd-option input[value="'+answer+'"]')
        await click(p,'.sd-check')
        await has('.sd-feedback',lang==='zh'?'答对了':'Correct')
        await has('.sd-feedback',explanation)
      }
      await p.locator('.sd-course').selectOption('demo_calc_bc')
      assert.equal(await p.locator('.sd-flag').getAttribute('aria-pressed'),'true')
      assert.equal(await p.locator('.sd-option input:checked').inputValue(),'B')
      await click(p,'.sd-check')
      assert.equal(await p.locator('.sd-option :checked').count(),0)
      break
    case 'clock': {
      const button=p.locator('.nc-toggle')
      assert.equal(await p.locator('.nc-dial').count(),144)
      assert.match(await text(p,'.nc-time'),/^\d{2}:\d{2}:\d{2}$/)
      assert.equal(await button.getAttribute('aria-pressed'),null)
      assert.match(await text(p,'.nc-state'),/running|运行中/)
      await click(p,'.nc-toggle')
      assert.match(await text(p,'.nc-state'),/paused|已暂停/)
      const paused=await text(p,'.nc-time')
      await p.waitForTimeout(1090)
      assert.equal(await text(p,'.nc-time'),paused)
      await click(p,'.nc-zone')
      assert.equal(await p.locator('.nc-zone').getAttribute('aria-pressed'),null)
      assert.equal(await text(p,'.nc-name'),'UTC')
      assert.match(await text(p,'.nc-state'),/^UTC.*(paused|已暂停)/)
      const frozenUTC=await text(p,'.nc-time')
      await click(p,'.nc-toggle')
      await p.waitForFunction(time=>document.querySelector('.nc-time').textContent!==time,frozenUTC)
      break
    }
    case 'widgets':
      await click(p,'.sd-preset input[value="60"]')
      await has('.sd-time','01:00')
      await click(p,'.sd-toggle')
      await p.waitForFunction(()=>document.querySelector('.sd-time').innerText.startsWith('00:'))
      await click(p,'.sd-toggle')
      await has('.sd-state',lang==='zh'?'已暂停':'Paused')
      await click(p,'.sd-reset')
      await has('.sd-time','01:00')
      break
    case 'vocabulary': {
      await p.locator('.jp-words').fill('紙\n海')
      assert.match(await p.locator('.jp-slide').textContent(),/海/)
      await click(p,'.jp-next')
      assert.match(await p.locator('.jp-slide').textContent(),/紙/)
      const ready=p.waitForEvent('download')
      await click(p,'.jp-export')
      const file=await ready
      assert.match(file.suggestedFilename(),/\.pptx$/)
      const bytes=await readFile(await file.path())
      assert.equal(bytes.readUInt32LE(0),0x04034b50)
      assert.ok(bytes.includes(Buffer.from('ppt/slides/slide2.xml')))
      break
    }
    case 'templates':
      await click(p,'[data-layout=cloze]')
      await has('.study-card mark','____')
      await click(p,'.study-card')
      await has('.study-card mark',lang==='zh'?'月球':'Moon')
      break
  }
  results.demos.push(lang+'/'+p.viewportSize().width+'/'+id)
}
try{
  for(const [w,h,lang] of [[1440,900,'en'],[390,844,'zh'],[1440,900,'zh'],[390,844,'en']]){
    const p=await newPage(w,h,lang,{reducedMotion:'no-preference'})
    const key=lang+'-'+w
    console.log('浏览器验收',key)
    await home(p,lang)
    const facts=await scanPortfolio(p)
    results.portfolio??={}
    results.portfolio[key]={revision:facts.revision,projects:facts.projects,features:facts.features,files:facts.files.length,covers:facts.covers.length}
    const editions=await currentEditions(p)
    results.portfolio[key].editions=editions
    const widgets=await checkWidgets(p)
    results.portfolio[key].widgets=widgets.map(w=>w.id)
    await p.locator('#ascii.impressed canvas').waitFor()
    await snapshot(p,'home-'+key)
    await audit(p,'home-'+key)
    if(w<600){
      await click(p,'.menu-btn')
      assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#about')
      await p.keyboard.press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.className),'menu-btn js')
    }
    await click(p,'.to-work')
    await p.waitForURL('**#work')
    await p.waitForFunction(()=>Math.abs(document.querySelector('#work').getBoundingClientRect().top)<2)
    await p.locator('.projection.painted').waitFor()
    if(w>=940)await hoverArtwork(p)
    await snapshot(p,'work-'+key)
    await click(p,'.inspect')
    await wait(p,'.closeup[open] .shot-frame img:first-child')
    assert.equal(await p.locator('.actual-size').getAttribute('aria-pressed'),String(w<700))
    if(w<700){
      const before=await p.locator('.shot-frame').evaluate(el=>[el.scrollWidth,el.clientWidth,el.scrollLeft])
      assert.ok(before[0]>before[1]&&before[2]>0)
    }
    await click(p,'.actual-size')
    assert.equal(await p.locator('.actual-size').getAttribute('aria-pressed'),String(w>=700))
    const opaque=await p.locator('[data-feature="opaque-frame"] .originals > img').evaluateAll(nodes=>nodes.map(i=>i.getAttribute('src')))
    const proof=opaque.findIndex(src=>src.includes('/opaque-proof.webp?'))
    assert.ok(proof>=0)
    await p.locator('.shot-tabs button').nth(proof).click()
    await p.waitForFunction(()=>document.querySelector('.shot-frame img').naturalWidth===1440)
    assert.match(await p.locator('.shot-frame img:first-child').getAttribute('src'),/opaque-proof\.webp\?v=/)
    assert.equal(await p.locator('.original-file').getAttribute('href'),base+await p.locator('.shot-frame img:first-child').getAttribute('src'))
    await inspectEdition(p,editions.find(e=>e.id==='opaque-frame'),w<600)
    await audit(p,'zoom-'+key)
    await p.keyboard.press('Escape')
    await p.locator('.closeup').waitFor({state:'hidden'})
    await click(p,'[data-turn="1"]')
    await p.locator('#work[data-selected="anki"]').waitFor()
    await click(p,'#work [data-open="anki"]')
    await wait(p,'#viewer .study-card')
    await p.keyboard.press('Escape')
    await p.locator('#viewer').waitFor({state:'hidden'})
    // The first frame can still show the previous caption while the browser
    // is scrolling to a fragment. Check again once the gallery has settled.
    await p.waitForTimeout(720)
    assert.equal(await p.locator('#work').getAttribute('data-selected'),'anki')
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),'anki')
    await click(p,'.skip-reel')
    await p.waitForURL('**#catalog')
    for(const id of ids){
      const target='.work-row[data-open="'+id+'"]'
      if(w>=940){
        const detail=await previewOf(p,id,{show:['anki','exam'].includes(id)})
        ;(results.portfolio[key].previews??=[]).push(detail)
      }
      await click(p,target)
      await wait(p,'.demo > *')
      assert.equal(await p.locator('dialog [data-ask],dialog [href="#contact"]').count(),0)
      assert.equal(await text(p,'#project-title'), title(id,lang))
      const dim=await p.locator('#viewer').evaluate(d=>[d.scrollWidth,d.clientWidth])
      assert.equal(...dim)
      if((w===1440&&lang==='en')||(w===390&&lang==='zh'))await audit(p,id+'-'+key)
      if (['atlas','calc','clock','exam','vocabulary'].includes(id))await snapshot(p,id+'-'+key)
      const example=p.locator('.case-demo')
      assert.equal(await text(p,'[data-example-title] span'),lang==='zh'?'本站独立交互示例':'Interactive example for this site')
      const views=p.locator('#viewer .real-shots')
      if(['atlas','clock'].includes(id)){
        assert.equal(await views.count(),0)
        assert.equal(await p.locator('#viewer [data-go-demo]').count(),0)
      }else{
        await p.waitForFunction(()=>document.querySelector('#viewer .real-shots img')?.naturalWidth>0)
        const first=views.locator('img').first()
        assert.ok((await first.boundingBox()).y<(await example.boundingBox()).y)
        if(id==='vocabulary'){
          const original=views.locator('a[href*="/work/jap-live.webp"] > img').first()
          assert.match(await original.getAttribute('src'),/\/work\/jap-live\.webp\?v=[a-f0-9]+$/)
          assert.match(await text(p,'#viewer .real-shots p'),/JAP_to_ppt/)
          assert.equal(await p.locator('#viewer .case-links a').first().getAttribute('href'),'https://ranchoniceguy.github.io/JAP_to_ppt/')
          await snapshot(p,'homepage-'+key)
        }
        if(id==='anki')results.portfolio[key].reveal=await revealScreen(p,w<600)
        await click(p,'#viewer [data-go-demo]')
        await p.waitForFunction(()=>document.activeElement.hasAttribute('data-example-title'))
        await p.waitForFunction(()=>document.querySelector('[data-example-title]').getBoundingClientRect().top<innerHeight*.7)
      }
      await verifyDemo(p,id,lang)
      await click(p,'[data-close]')
      await p.locator('#viewer').waitFor({state:'hidden'})
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),id)
    }
    await click(p,'[data-theme-toggle]')
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark')
    await audit(p,'dark-'+key)
    await snapshot(p,'dark-'+key)
    await click(p,'[data-theme-toggle]')
    assert.equal(await p.locator('form, #brief, #contact, [data-ask], [href="#contact"]').count(),0)
    if((w===1440&&lang==='en')||(w===390&&lang==='zh')){
      results.portfolio[key].inspection=await inspectAdditionalEditions(p,editions,w<600)
    }
    await p.close()
  }
  for(const width of [320,375,640,768,781,820,960,1024,1280,1920]){
    const p=await newPage(width,width===640?450:844,width%2?'en':'zh',{reducedMotion:'reduce'})
    await home(p,width%2?'en':'zh')
    assert.ok(await p.locator('[data-pause]').isHidden())
    await click(p,'[data-turn="1"]')
    assert.equal(await p.locator('#work').getAttribute('data-selected'),'anki')
    await p.close()
  }
  const noJS=await newPage(390,844,'zh',{javaScriptEnabled:false})
  await noJS.goto(base+prefix+'/en')
  assert.equal(await noJS.locator('.fallback article').count(),ids.length)
  assert.equal(await noJS.locator('#brief').isVisible(),false)
  await click(noJS,'.plain-menu')
  await wait(noJS,'#nav:target')
  await click(noJS,'#nav a[href="#catalog"]')
  await wait(noJS,'#catalog:target')
  await click(noJS,'.work-row[data-open="clock"]')
  await wait(noJS,'#project-clock:target')
  // 原生锚点按设备像素对齐，保留不到半个 CSS 像素的舍入误差。
  // 脚本关闭时用测试进程逐次读取位置，避免依赖页面里的定时器。
  const target=noJS.locator('#project-clock:target')
  let position=await target.boundingBox()
  for(let n=0;n<85&&(!position||position.y< -0.5||position.y>=844/3);n++){
    await noJS.waitForTimeout(80)
    position=await target.boundingBox()
  }
  assert.ok(position&&position.y>=-0.5&&position.y<844/3,JSON.stringify(position))
  assert.equal(await noJS.locator('#project-clock .case-links a').getAttribute('href'),'https://github.com/RanchoNICEGUY/Nice-clock')
  await click(noJS,'#project-clock .plain-nav [lang="zh-CN"]')
  await wait(noJS,'#project-clock:target')
  assert.equal(await noJS.locator('html').getAttribute('lang'),'zh-CN')
  results.textViews=[]
  for(const lang of ['zh','en']){
    const plain=await newPage(lang==='en'?1440:390,844,lang,{reducedMotion:'reduce'})
    const blocked=lang==='zh'?'stage.js':'app.js'
    await plain.route('**/rancho/assets/'+blocked+'*',route=>route.abort())
    await plain.goto(base+prefix+'/'+lang)
    const links=plain.locator('#more-work a')
    const external=await links.evaluateAll(nodes=>nodes.map(node=>node.href))
    const catalogs=['rancho-projects','awesome-vibe-coding']
    const repos=[...catalogs,'rancho-portfolio','baidu-upload-watch']
    const repo=id=>'https://github.com/RanchoNICEGUY/'+id
    assert.deepEqual(await plain.locator('#more-work h3 a').evaluateAll(nodes=>nodes.map(a=>a.href)),repos.map(repo))
    assert.equal(external.length,6)
    assert.ok(await links.evaluateAll(nodes=>nodes.every(a=>a.target==='_blank'&&a.relList.contains('noopener')&&a.relList.contains('noreferrer')&&a.offsetHeight>=44)))
    for(const id of catalogs){
      await plain.locator('#'+id+' h3 a').focus()
      await plain.keyboard.press('Tab')
      const zip=plain.locator('#'+id+' .archive')
      assert.ok(await zip.evaluate(a=>document.activeElement===a))
      assert.equal(await zip.getAttribute('href'),repo(id)+'/archive/refs/heads/main.zip')
      assert.match(await zip.innerText(),lang==='zh'?/下载.+ZIP/:/Download .+ZIP/)
    }
    assert.match(await text(plain,'#rancho-projects p'),lang==='zh'?/10 个公开作品/:/10 public projects/)
    const resources=await text(plain,'#awesome-vibe-coding p')
    assert.match(resources,lang==='zh'?/185 .+10 项局部实测.+171 项核对.+4 项许可待核/:/185 repositories.+specific features in 10 projects.+docs for 171.+4 .+license review/i)
    const watch=await text(plain,'#baidu-upload-watch p')
    assert.match(watch,lang==='zh'?/默认只观察.+不会关机.+--retry.+每次运行最多.+3 次/:/only watches.+by default.+never shuts down.+--retry.+up to 3 .+per run/i)
    assert.match(watch,lang==='zh'?/只有启用 --retry.+暂停的上传需手动继续/:/Enable --retry.+Resume paused uploads manually/)
    assert.equal(await plain.locator('form, #brief, #contact, [data-ask], [href="#contact"]').count(),0)
    for(const id of ids){
      await click(plain,'.work-row[data-open="'+id+'"]')
      await wait(plain,'#project-'+id+':target')
      const bounds=await plain.locator('#project-'+id).boundingBox()
      assert.ok(bounds.y<844&&bounds.y+bounds.height>0)
    }
    results.textViews.push({lang,blocked,projects:ids.length,external})
    await plain.close()
  }
  await noJS.close()
  const deep=await newPage(390,844,'en',{reducedMotion:'reduce'})
  await deep.goto(base+prefix+'/en#project-templates')
  await wait(deep,'dialog .study-card')
  await click(deep,'dialog [data-switch]')
  await deep.waitForFunction(()=>document.documentElement.lang==='zh-CN'&&document.querySelector('#viewer').open)
  assert.equal(await text(deep,'#project-title'),title('templates','zh'))
  await deep.keyboard.press('Escape')
  await deep.locator('#viewer').waitFor({state:'hidden'})
  await deep.waitForFunction(()=>document.activeElement.getBoundingClientRect().top<innerHeight)
  await deep.close()
  const direct=await newPage(390,844,'en',{reducedMotion:'reduce'})
  await home(direct,'zh',prefix)
  await click(direct,'header [data-switch]')
  await direct.waitForURL('**'+prefix+'/en')
  await direct.goBack()
  await direct.waitForFunction(()=>document.documentElement.lang==='zh-CN')
  await direct.goForward()
  await direct.waitForFunction(()=>document.documentElement.lang==='en')
  await direct.close()
  // Delay enhancement until after the first paint. Normal and script-free
  // navigation must both leave the visitor on a stable first screen.
  results.firstPaint=[]
  for(const width of [390,1440])for(const lang of ['zh','en']){
    const p=await newPage(width,844,lang,{reducedMotion:'no-preference'})
    await p.addInitScript(()=>{
      window.shifts=[]
      if(PerformanceObserver.supportedEntryTypes.includes('layout-shift')){
        new PerformanceObserver(entries=>{
          for(const item of entries.getEntries())if(!item.hadRecentInput)window.shifts.push(item.value)
        }).observe({type:'layout-shift',buffered:true})
      }
    })
    await p.route('**/app.js*',async route=>{
      await new Promise(resolve=>setTimeout(resolve,400))
      await route.fallback()
    })
    await p.goto(base+prefix+'/'+lang)
    await wait(p,'html.ready')
    await p.evaluate(()=>document.fonts.ready)
    await p.waitForTimeout(300)
    const score=await p.evaluate(()=>PerformanceObserver.supportedEntryTypes.includes('layout-shift')
      ?window.shifts.reduce((sum,n)=>sum+n,0):null)
    results.firstPaint.push({lang,width,score})
    assert.ok(score!==null&&score<.1,'Layout shifted on startup '+lang+' '+width+' '+score)
    await p.close()
  }

  assert.deepEqual(results.errors,[])
  assert.deepEqual(results.offsite,[])
  // Four bilingual views, ten responsive checks and the default language entry.
  assert.equal(results.layouts.length,15)
  assert.equal(new Set(results.layouts.map(v=>[v.lang,v.width,v.height].join('/'))).size,14)
  assert.equal(new Set(results.demos).size,36)
  assert.ok(results.axe.length>=30)
  assert.deepEqual(results.axe.filter(group=>group.problems.length),[])
  assert.equal(results.textViews.length,2)
  assert.equal(results.firstPaint.length,4)
  results.ok=true
  console.log('通过',results.layouts.length,'个布局，',results.demos.length,'项交互，',results.axe.length,'组 axe。')
} catch(error){
  results.ok=false
  console.log('验收中断',results.demos.at(-1),results.axe.at(-1))
  const last=pages.at(-1)
  if(last&&!last.isClosed())await snapshot(last,'failed')
  throw error
} finally {
  results.finish=new Date().toISOString()
  if(evidence)await writeFile(join(evidence,'report.json'),JSON.stringify(results,null,2)+'\n')
  await browser.close()
  if(app)await new Promise(resolve=>{app.close(resolve);app.closeAllConnections()})
}
