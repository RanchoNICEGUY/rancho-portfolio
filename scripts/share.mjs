// The cover uses the site masthead, original portrait and actual product views.
// A local-only page lays them out for a 1200×630 link preview.
import { mkdir,writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { openBrowser } from './browser.mjs'
import { previewServer } from '../server.mjs'
import { routes } from '../src/manifest.mjs'
import { assets } from '../src/profile.mjs'
import { makeContent } from '../src/content.mjs'
import { introduction } from '../src/story.mjs'
import { photo } from '../src/parts.mjs'

function layout(lang){
 const content=makeContent(lang),{t}=content
 return `<!doctype html><html lang="${t('en','zh-CN')}"><head><meta charset="utf-8">
 <link rel="stylesheet" href="${assets}/site.css">
 <style>
 body{overflow:hidden;position:relative;width:1200px;height:630px}
 .intro{min-height:0;padding-top:62px}.masthead{padding:0}
 .intro-edge,.identity-line,.opening,.to-work,.thread{display:none}
 #name{font-size:134px}#name:lang(zh-CN){font-size:119px}
 .deck{position:absolute;left:0;right:0;top:338px;height:450px;display:flex;gap:15px;justify-content:center;background:black;
   clip-path:ellipse(75% 96% at 50% 96%);padding-top:54px;perspective:1000px}
 .deck img{width:530px;height:auto;align-self:start}
 .deck img:first-child{transform-origin:right top;transform:translateY(9px) rotateY(-19deg) rotateZ(-2deg)}
 .deck img:last-child{transform-origin:left top;transform:translateY(9px) rotateY(19deg) rotateZ(2deg)}
 p.caption{position:absolute;inset:246px 20px auto;text-align:center;font-size:34px;color:var(--blue);font-weight:620;letter-spacing:-.04em}
 </style></head><body>${introduction(content)}
 <p class="caption">${t('Independent web designer & developer at 16','16 岁独立创业 · 网站设计与开发')}</p>
 <div class="deck">${['cue-workspace','opaque-workspace','anki-overview'].map(k=>photo(k,'','','eager')).join('')}</div>
 </body></html>`
}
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
      viewport:{width:1200,height:630},locale:lang==='zh'?'zh-CN':'en-US',
      serviceWorkers:'block',deviceScaleFactor:1,colorScheme:'light',reducedMotion:'reduce'
    })
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    await page.route('**/*',route=>{
      const url=new URL(route.request().url())
      if(url.href===origin+'/cover')return route.fulfill({status:200,contentType:'text/html',body:layout(lang)})
      if(route.request().method()==='GET'&&url.origin===origin&&routes.has(url.pathname))return route.continue()
      errors.push('Unexpected resource')
      return route.abort()
    })
    await page.goto(origin+'/cover')
    await page.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(img=>img.decode()))
    })
    const image=await page.screenshot({type:'png'})
    assert.equal(image.readUInt32BE(16),1200)
    assert.equal(image.readUInt32BE(20),630)
    assert.deepEqual(errors,[])
    await writeFile(resolve(dir,'rancho-'+lang+'.png'),image)
    console.log(lang,1200,630,image.length)
    await page.close()
  }
}finally{await browser.close();server.close();server.closeAllConnections()}
