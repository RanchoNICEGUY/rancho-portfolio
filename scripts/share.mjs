// 取自正式中英文页面的实际首屏，不拼贴或重绘页面。
import { mkdir,writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { openBrowser } from './browser.mjs'
import { previewServer } from '../server.mjs'
import { routes } from '../src/manifest.mjs'
import { languagePath } from '../src/profile.mjs'

const dir=process.env.RANCHO_EVIDENCE?resolve(process.env.RANCHO_EVIDENCE):
  fileURLToPath(new URL('../static/rancho/share/',import.meta.url))
await mkdir(dir,{recursive:true})
const server=previewServer().listen(0,'127.0.0.1')
await once(server,'listening')
const origin='http://127.0.0.1:'+server.address().port
const browser=await openBrowser()
try{
  for(const lang of ['zh','en']){
    const page=await browser.newPage({
      viewport:{width:1200,height:820},locale:lang==='zh'?'zh-CN':'en-US',
      serviceWorkers:'block',deviceScaleFactor:1,colorScheme:'light',reducedMotion:'reduce'
    })
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(route.request().method()==='GET'&&url.origin===origin&&routes.has(url.pathname))return route.continue()
      errors.push('Unexpected resource')
      return route.abort()
    })
    await page.goto(origin+languagePath(lang))
    await page.locator('html.ready').waitFor()
    await page.evaluate(async()=>{
      await document.fonts.ready
      await document.querySelector('.cover').decode()
    })
    const intro=await page.locator('.intro').boundingBox()
    const clip={x:0,y:Math.round(intro.y),width:1200,height:630}
    const image=await page.screenshot({clip,type:'png'})
    assert.equal(image.readUInt32BE(16),1200)
    assert.equal(image.readUInt32BE(20),630)
    assert.deepEqual(errors,[])
    await writeFile(resolve(dir,'rancho-'+lang+'.png'),image)
    console.log(lang,1200,630,image.length)
    await page.close()
  }
}finally{await browser.close();server.close();server.closeAllConnections()}
