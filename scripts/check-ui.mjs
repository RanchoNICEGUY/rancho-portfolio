import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { prefix } from '../src/profile.mjs'
import { previewServer } from '../server.mjs'
import { openBrowser } from './browser.mjs'
import { makeContent } from '../src/content.mjs'

const usePreview=process.argv.includes('--preview')
const evidence=process.env.RANCHO_EVIDENCE?resolve(process.env.RANCHO_EVIDENCE):null
if(evidence)await mkdir(evidence,{recursive:true})
const app=usePreview?null:previewServer()
if(app){app.listen(0,'127.0.0.1');await once(app,'listening')}
const base='http://127.0.0.1:'+(app?.address().port??43172)
const browser=await openBrowser()
const axeSource=await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8')
const results={start:new Date().toISOString(),browser:browser.version(),target:usePreview?'本机预览':'静态站点',layouts:[],demos:[],inquiries:[],axe:[],offsite:[],errors:[]}
const pages=[]
const ids=makeContent('en').projects.map(p=>p.id)
const title=(id,lang)=>makeContent(lang).projects.find(p=>p.id===id).title
const wait=(p,sel)=>p.locator(sel).first().waitFor({state:'visible'})
const click=async (p,sel)=>p.viewportSize().width<600 ? p.locator(sel).first().tap() : p.locator(sel).first().click()
const text=async (p,sel)=>p.locator(sel).first().innerText()
const snapshot=async(p,name)=>{if(evidence)await p.screenshot({path:join(evidence,name+'.png')})}
async function newPage(width,height,lang,opts={}) {
  const p=await browser.newPage({viewport:{width,height},locale:lang==='zh'?'zh-CN':'en-US',isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',...opts})
  p.setDefaultTimeout(12000)
  pages.push(p)
  p.on('pageerror',e=>results.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error'&& !m.text().includes('Failed to load resource'))results.errors.push(m.text().slice(0,190))})
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin===base&&(!u.pathname.startsWith(prefix)||r.request().method()!=='GET')){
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
  assert.deepEqual(problems,[],name)
}
async function home(p,lang,path=prefix+'/'+lang){
  await p.goto(base+path)
  await wait(p,'html.ready')
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForFunction(()=>document.querySelector('.cover').naturalWidth>0)
  assert.equal(await p.locator('html').getAttribute('data-lang'),lang)
  assert.equal(await p.locator('.work-row').count(),ids.length)
  const info=await p.evaluate(()=>{
    const box=document.querySelector('.instrument').getBoundingClientRect()
    const role=document.querySelector('.role').getBoundingClientRect()
    const actions=document.querySelector('.hero-actions').getBoundingClientRect()
    return {lang:document.documentElement.lang,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,viewerWidth:Math.round(box.width),overlap:innerWidth<=780?box.y<actions.bottom:box.x<role.right}
  })
  assert.equal(info.width,info.scrollWidth,'整页横滚')
  assert.ok(info.viewerWidth>220&&!info.overlap,JSON.stringify(info))
  results.layouts.push(info)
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
async function formFlow(p,lang,caseId){
  const other=lang==='zh'?'en':'zh'
  await click(p,'.work-row[data-open="'+caseId+'"]')
  await wait(p,'dialog .ask')
  await click(p,'dialog .ask')
  await p.waitForURL('**#contact')
  await wait(p,'#brief')
  assert.equal(await p.locator('#reference').inputValue(),caseId)
  const goal=lang==='zh'?'示例，有六张画的双语页面。':'A sample page with six paintings.'
  await p.locator('#goal').fill(goal)
  await p.locator('#timing').fill('Spring 2027')
  await p.locator('#kind').selectOption('landing')
  await p.locator('#languages').selectOption('both')
  await click(p,'#draft summary')
  const draft=await p.locator('#draft-text').inputValue()
  for(const value of [goal,title(caseId,lang),'Spring 2027'])assert.ok(draft.includes(value))
  await snapshot(p,'brief-'+lang)
  const [download]=await Promise.all([p.waitForEvent('download'),click(p,'#download-brief')])
  assert.equal(download.suggestedFilename(),'website-brief-'+lang+'.txt')
  assert.equal((await readFile(await download.path(),'utf8')).replace(/^\uFEFF/,''),draft)
  // 模拟浏览器允许和拒绝写入，不接触本机剪贴板。
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.savedText=text}}}))
  await click(p,'#copy-brief')
  assert.equal(await p.evaluate(()=>window.savedText),draft)
  assert.match(await text(p,'#result'),/尚未发送|hasn’t been sent/)
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:null}))
  await click(p,'#copy-brief')
  assert.match(await text(p,'#result'),/手动复制|selected text/)
  assert.ok(await p.locator('#draft-text').evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length))
  await click(p,'header [data-switch]')
  await p.waitForFunction(other=>document.documentElement.dataset.lang===other,other)
  assert.equal(await p.locator('#goal').inputValue(),goal)
  assert.equal(await p.locator('#reference').inputValue(),caseId)
  assert.ok((await p.locator('#draft-text').inputValue()).includes(title(caseId,other)))
  assert.equal(await p.locator('#kind').inputValue(),'landing')
  assert.equal(await p.locator('#languages').inputValue(),'both')
  assert.equal(await p.locator('#timing').inputValue(),'Spring 2027')
  assert.equal(new URL(p.url()).search,'')
  assert.deepEqual(await p.evaluate(()=>Object.keys(sessionStorage)),[])
  await p.reload()
  await wait(p,'#brief')
  assert.equal(await p.locator('#goal').inputValue(),'')
  results.inquiries.push({lang,download:true,copy:true,fallback:true,relocalized:true,inMemoryOnly:true})
}

try{
  for(const [w,h,lang] of [[1440,900,'en'],[390,844,'zh'],[1440,900,'zh'],[390,844,'en']]){
    const p=await newPage(w,h,lang,{reducedMotion:'no-preference'})
    const key=lang+'-'+w
    console.log('浏览器验收',key)
    await home(p,lang)
    await snapshot(p,'home-'+key)
    await audit(p,'home-'+key)
    if(w<600){
      await click(p,'.menu-btn')
      assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('href')),'#work')
      await p.keyboard.press('Escape')
      assert.equal(await p.evaluate(()=>document.activeElement.className),'menu-btn js')
    }
    await click(p,'.next')
    assert.equal(await p.locator('.screen').getAttribute('data-open'),ids[1])
    await click(p,'.prev')
    await click(p,'.view-key')
    await wait(p,'dialog .study-card')
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({state:'hidden'})
    await click(p,'.hero-actions a.primary')
    await p.waitForURL('**#work')
    await p.waitForFunction(()=>Math.abs(document.querySelector('#work').getBoundingClientRect().top)<70)
    await snapshot(p,'work-'+key)
    for(const id of ids){
      const target='.work-row[data-open="'+id+'"]'
      if(w>780){
        await p.locator(target).hover()
        await p.waitForFunction(expected=>{
          const img=document.querySelector('.screen.has-shot .preview-shot img')
          return img?.naturalWidth>0&&img.src.endsWith('/'+expected+'.png')
        },id+'-'+lang)
      }
      await click(p,target)
      await wait(p,'.demo > *')
      assert.equal(await text(p,'#project-title'), title(id,lang))
      const dim=await p.locator('dialog').evaluate(d=>[d.scrollWidth,d.clientWidth])
      assert.equal(...dim)
      if((w===1440&&lang==='en')||(w===390&&lang==='zh'))await audit(p,id+'-'+key)
      if (['atlas','calc','clock','exam','vocabulary'].includes(id))await snapshot(p,id+'-'+key)
      await verifyDemo(p,id,lang)
      await click(p,'[data-close]')
      await p.locator('dialog').waitFor({state:'hidden'})
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),id)
    }
    await click(p,'[data-theme-toggle]')
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark')
    await audit(p,'dark-'+key)
    await snapshot(p,'dark-'+key)
    await click(p,'[data-theme-toggle]')
    if((w===1440&&lang==='en')||(w===390&&lang==='zh'))await formFlow(p,lang,'atlas')
    await p.close()
  }
  for(const width of [320,375,640,768,781,820,960,1024,1280,1920]){
    const p=await newPage(width,width===640?450:844,width%2?'en':'zh',{reducedMotion:'reduce'})
    await home(p,width%2?'en':'zh')
    assert.ok(await p.locator('[data-pause]').isHidden())
    await click(p,'.next')
    assert.equal(await p.locator('.screen').getAttribute('data-open'),ids[1])
    await p.close()
  }
  const noJS=await newPage(390,844,'zh',{javaScriptEnabled:false})
  await noJS.goto(base+prefix+'/en')
  assert.equal(await noJS.locator('.fallback article').count(),ids.length)
  assert.equal(await noJS.locator('#brief').isVisible(),false)
  await click(noJS,'.work-row[data-open="clock"]')
  await wait(noJS,'#project-clock:target')
  // 原生锚点的平滑滚动在 URL 变更之后才到达目标。
  // 脚本关闭时用测试进程逐次读取位置，避免依赖页面里的定时器。
  const target=noJS.locator('#project-clock:target')
  let position=await target.boundingBox()
  for(let n=0;n<85&&(!position||position.y<0||position.y>=844/3);n++){
    await noJS.waitForTimeout(80)
    position=await target.boundingBox()
  }
  assert.ok(position&&position.y>=0&&position.y<844/3,JSON.stringify(position))
  assert.equal(await noJS.locator('#project-clock .case-links a').getAttribute('href'),'https://github.com/RanchoNICEGUY/Nice-clock')
  await click(noJS,'#project-clock .plain-nav [lang="zh-CN"]')
  await wait(noJS,'#project-clock:target')
  assert.equal(await noJS.locator('html').getAttribute('lang'),'zh-CN')
  results.textViews=[]
  for(const lang of ['zh','en']){
    const plain=await newPage(lang==='en'?1440:390,844,lang,{reducedMotion:'reduce'})
    const blocked=lang==='zh'?'form.js':'app.js'
    await plain.route('**/rancho/assets/'+blocked,route=>route.abort())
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
    assert.match(await text(plain,'#rancho-projects p'),lang==='zh'?/8 个公开作品/:/8 public projects/)
    const resources=await text(plain,'#awesome-vibe-coding p')
    assert.match(resources,lang==='zh'?/185 .+10 项局部实测.+171 项核对.+4 项许可待核/:/185 repositories.+specific features in 10 projects.+docs for 171.+4 .+license review/i)
    const watch=await text(plain,'#baidu-upload-watch p')
    assert.match(watch,lang==='zh'?/默认只观察.+不会关机.+--retry.+每次运行最多.+3 次/:/only watches.+by default.+never shuts down.+--retry.+up to 3 .+per run/i)
    assert.match(watch,lang==='zh'?/只有启用 --retry.+暂停的上传需手动继续/:/Enable --retry.+Resume paused uploads manually/)
    assert.ok(await plain.locator('#brief').isHidden())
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
  await deep.waitForFunction(()=>document.documentElement.lang==='zh-CN'&&document.querySelector('dialog').open)
  assert.equal(await text(deep,'#project-title'),title('templates','zh'))
  await deep.keyboard.press('Escape')
  await deep.locator('dialog').waitFor({state:'hidden'})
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
  assert.deepEqual(results.errors,[])
  assert.deepEqual(results.offsite,[])
  results.ok=true
  console.log('通过',results.layouts.length,'个布局，',results.demos.length,'项交互，',results.axe.length,'组 axe，',results.inquiries.length,'组需求草稿。')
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
