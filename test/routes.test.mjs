import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile, readdir } from 'node:fs/promises'
import { page } from '../src/page.mjs'
import { makeContent } from '../src/content.mjs'
import { origin, prefix, languagePath } from '../src/profile.mjs'
import { routes, expected, packages } from '../src/manifest.mjs'
import { previewServer,security } from '../server.mjs'

const output=new URL('../publication/',import.meta.url)
function removeDigest(content){
  return content.replaceAll(/\?v=[a-f0-9]{16}/g,'').replace(/data-build="[a-f0-9]{16}"/,'data-build="__SITE_BUILD__"')
}
test('两种语言共享九件作品、原项目入口和交互的顺序',async()=>{
  const en=makeContent('en').projects,zh=makeContent('zh').projects
  assert.deepEqual(en.map(p=>p.id),zh.map(p=>p.id))
  assert.deepEqual(en.map(p=>p.links.map(l=>l[1])),zh.map(p=>p.links.map(l=>l[1])))
  assert.equal(new Set(en.map(p=>p.id)).size,9)
  assert.deepEqual(en.slice(0,4).map(p=>p.id),['anki','exam','calc','clock'])
  assert.match(en[0].links[0][1],/\/AI-Anki$/)
  assert.match(en[1].links[0][1],/ap-exam-room\/releases\/tag\/v1\.1\.0$/)
  assert.match(en[2].links[0][1],/RealCalc\/releases\/tag\/v1\.0\.0$/)
  assert.match(en[3].links[0][1],/Nice-clock$/)
  assert.deepEqual(en.at(-1).links.map(([,url])=>url),[
    'https://ranchoniceguy.github.io/JAP_to_ppt/',
    'https://github.com/RanchoNICEGUY/JAP_to_ppt'
  ])
  for(const items of [en,zh]){
    for(const term of ['macOS 15','Apple Silicon','ROM'])assert.ok(items[2].summary.includes(term))
    for(const term of ['144','elN4ch0','Arglin','Desmos'])assert.ok(items[3].summary.includes(term))
    for(const p of items)for(const [,url] of p.links){
      const {host,protocol}=new URL(url)
      assert.equal(protocol,'https:')
      assert.ok(['github.com','www.lanche.website','widgets.lanche.website','ranchoniceguy.github.io'].includes(host))
    }
  }
})
test('语言、分享图和脚本关闭后的正文可独立访问',async()=>{
  for(const locale of ['en','zh']){
    const html=page(locale)
    const shipped=await readFile(new URL(locale+'/index.html',output),'utf8')
    assert.equal(removeDigest(shipped),html)
    const revision=shipped.match(/data-build="([a-f0-9]{16})"/)[1]
    for(const [,url] of shipped.matchAll(/(?:href|src|content)="(?:https:\/\/www.lanche.website)?(\/rancho\/assets\/[^"]+)"/g)){
      if(!url.endsWith('.txt'))assert.ok(url.endsWith('?v='+revision),url)
    }
    assert.ok(html.includes('rel="canonical" href="'+origin+languagePath(locale)+'"'))
    assert.ok(html.includes('content="'+origin+prefix+'/assets/share/rancho-'+locale+'.png"'))
    assert.doesNotMatch(html,/noindex|simulation|<script[^>]+src="https:|\/Users\/|<form\b|\/api\//)
    assert.doesNotMatch(html,/data-mailbox|data-ask|#contact|id="brief"|copy-brief|Plan a site|定制网站|网站需求|Website brief/)
    assert.equal(expected.has('rancho/form.js'),false)
    for(const [,id] of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes('id="'+id+'"'),id)
    for(const id of ['rancho-projects','awesome-vibe-coding']){
      const source='https://github.com/RanchoNICEGUY/'+id
      assert.ok(html.includes('href="'+source+'"'))
      assert.ok(html.includes('href="'+source+'/archive/refs/heads/main.zip"'))
    }
    assert.match(html,/<code>--retry<\/code>/)
    for(const p of makeContent(locale).projects){
      assert.ok(html.includes('id="project-'+p.id+'"'))
      assert.ok(html.includes('template data-id="'+p.id+'"'))
      assert.ok(html.includes('data-open="'+p.id+'"'))
    }
    const image=await readFile(new URL('assets/share/rancho-'+locale+'.png',output))
    assert.equal(image.readUInt32BE(16),1200)
    assert.equal(image.readUInt32BE(20),630)
  }
  assert.equal(removeDigest(await readFile(new URL('index.html',output),'utf8')),page('zh'))
})
test('发布目录仅包含清单内文件',async()=>{
  const entries=await readdir(output,{recursive:true,withFileTypes:true})
  assert.ok(entries.every(e=>e.isFile()||e.isDirectory()))
  assert.equal(entries.filter(e=>e.isFile()).length,expected.size+3+packages.size)
  for(const [name,source] of packages){
    assert.deepEqual(await readFile(new URL('assets/'+name,output)),await readFile(new URL('../node_modules/'+source,import.meta.url)))
  }
  for(const name of expected){
    const raw=await readFile(new URL('../static/'+name,import.meta.url))
    const built=await readFile(new URL(name.replace(/^rancho\//,'assets/'),output))
    if(/\.(css|js)$/.test(name)){
      let source=removeDigest(built.toString())
      if(name==='rancho/app.js')source=source.replace(/const revision='[a-f0-9]{16}'/,"const revision='__SITE_BUILD__'")
      if(name==='rancho/site.css'){
        const sections=await Promise.all(['story.css','details.css'].map(n=>readFile(new URL('../static/rancho/'+n,import.meta.url))))
        assert.equal(source, Buffer.concat([raw,...sections]).toString())
      }else assert.equal(source,raw.toString())
    }
    else assert.deepEqual(raw,built)
  }
})
test('本机入口响应、响应头与静态文件逐项相符',async t=>{
  const app=previewServer()
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  t.after(()=>new Promise(resolve=>{app.close(resolve);app.closeAllConnections()}))
  const base='http://127.0.0.1:'+app.address().port
  for(const [url,name] of routes){
    const body=await readFile(new URL(name,output))
    const response=await fetch(base+url+'?source=demo')
    assert.equal(response.status,200,url)
    for(const [k,v] of Object.entries(security))assert.equal(response.headers.get(k),v)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),body)
    const head=await fetch(base+url,{method:'HEAD'})
    assert.equal(Number(head.headers.get('content-length')),body.length)
    assert.equal((await head.text()).length,0)
  }
  for(const path of [prefix,prefix+'/en',prefix+'/zh']){
    const redirect=await fetch(base+path+'/',{redirect:'manual'})
    assert.equal(redirect.status,301)
    assert.equal(redirect.headers.get('location'),path)
    assert.equal((await fetch(base+path,{method:'POST'})).status,405)
  }
  for(const path of ['/','/AI-Anki','/intro','/api/inquiries','/rancho-old','/rancho/enough','/rancho/assets/README.md','/rancho/assets/server.mjs','/rancho/assets/unused.js']) {
    assert.equal((await fetch(base+path)).status,404,path)
  }
})
