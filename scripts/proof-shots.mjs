// 对本站实际运行的示例局部截屏。只允许读取隔离的本机服务。
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { prefix,assets } from '../src/profile.mjs'
import { fileURLToPath } from 'node:url'
import { openBrowser } from './browser.mjs'
import { previewServer } from '../server.mjs'
import { expected } from '../src/manifest.mjs'
import { page } from '../src/page.mjs'

const selectors={
  anki:'.study-card', atlas:'.ua-map', calc:'.rc-plot', converter:'.cv-layout',
  vocabulary:'.jp-slide',clock:'.nc-face',exam:'.sd-question', widgets:'.sd-dial', templates:'.study-card'
}
const target=fileURLToPath(new URL('../static/rancho/previews/',import.meta.url))
const app=previewServer()
app.listen(0,'127.0.0.1')
await once(app,'listening')
const base='http://127.0.0.1:'+app.address().port
const browser=await openBrowser()
try{
  await mkdir(target,{recursive:true})
  for(const lang of ['en','zh']){
    const p=await browser.newPage({viewport:{width:704,height:1152},locale:lang,reducedMotion:'reduce',colorScheme:'light',deviceScaleFactor:1.4,serviceWorkers:'block'})
    p.setDefaultTimeout(8000)
    await p.route('**/*',route=>{
      const req=route.request()
      if(req.method()!=='GET'||!req.url().startsWith(base+'/'))return route.abort()
      // 新增项目首次还没有截图时，直接使用源码和已有静态资源，避免引入占位图。
      if(process.argv.includes('--source')){
        const path=new URL(req.url()).pathname
        const name=path.startsWith(assets+'/')?'rancho/'+path.slice(assets.length+1):null
        if(path===prefix+'/'+lang)return route.fulfill({contentType:'text/html; charset=utf-8',body:page(lang)})
        if(expected.has(name))return route.fulfill({path:fileURLToPath(new URL('../static/'+name,import.meta.url))})
        return route.abort()
      }
      return route.continue()
    })
    for (const [id,sel] of Object.entries(selectors)){
      const selected=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
      if(selected.length&&!selected.includes(id))continue
      if(id==='clock')await p.clock.setFixedTime(new Date(2026,11,30,12,34,56))
      await p.goto(base+prefix+'/'+lang+'#project-'+id)
      const box=p.locator('.demo[data-demo="'+id+'"] '+sel)
      await box.waitFor()
      await p.evaluate(()=>document.fonts.ready)
      if(id==='templates')await p.locator('[data-layout=cloze]').click()
      if(id==='converter'){
        await p.waitForFunction(()=>document.querySelector('.cv-preview').naturalWidth===1260)
        await p.locator('.cv-convert').click()
        await p.locator('.cv-download').waitFor()
      }
      if(id==='calc')await p.locator('.rc-curve[d]').waitFor()
      await box.scrollIntoViewIfNeeded()
      await p.mouse.move(2,2)
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      const file=id+'-'+lang+'.png'
      const bytes=await box.screenshot({path:join(target,file),animations:'disabled',type:'png'})
      console.log(file,bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes.length)
    }
    await p.close()
  }
}finally{
  await browser.close()
  await new Promise(resolve=>{app.close(resolve);app.closeAllConnections()})
}
