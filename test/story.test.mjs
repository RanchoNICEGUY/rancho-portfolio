import test from 'node:test'
import assert from 'node:assert/strict'
import { page } from '../src/page.mjs'
import { origin,avatar,brand,images,socials,sourceImages } from '../src/profile.mjs'
import { github } from '../src/content.mjs'
import { routes } from '../src/manifest.mjs'

const zh=page('zh'),en=page('en')
const documents=[zh,en]
const hrefs=html=>[...html.matchAll(/<a\b[^>]*?\bhref="(https:\/\/[^"]+)"/g)].map(m=>m[1])
test('两种语言均提供正文、学习工具、作品、影像与个人主页',()=>{
  for(const html of documents){
    const main=html.split('<main')[1].split('</main>')[0]
    for(const id of ['work','about','learning','cue-between','opaque-frame','film','more-work','process','catalog','certs']){
      assert.ok(main.includes('id="'+id+'"'),id)
    }
    for(const value of ['1560','1600','7.5','N1','233','Blackmagic Design','DaVinci Resolve 20','185','Cursor','Anki','13','16']){
      assert.ok(main.includes(value),value)
    }
    for(const path of ['/intro','/app','/app?pricing=1','/AI-Anki','/guide','/templates','/tools','/learn','/use','/compare','/faq','/collections','/blog']){
      assert.ok(hrefs(main).includes(origin+path),path)
    }
    assert.ok(hrefs(main).includes('https://widgets.lanche.website/'))
    assert.doesNotMatch(html,/data-ask|mountForm|#contact|#brief|\/api\/|<form\b|<textarea\b|copy-brief|Copy brief|期望上线日期|网站类型/i)
    assert.ok(html.indexOf('id="about"')<html.indexOf('id="work"'))
    assert.ok(html.indexOf('id="process"')<html.indexOf('id="catalog"'))
    assert.match(html,/<footer id="links"[\s\S]*Today Academy[\s\S]*mailto:support@lanche.website/)
    assert.equal((html.match(/mailto:/g)??[]).length,1)
    assert.match(html,/class="meeting" disabled aria-describedby="booking-note"/)
    assert.ok(hrefs(html).includes(origin+'/AI-Anki/wecom-qr.jpg'))
  }
  assert.match(zh,/从零到参加日语 N1 测试/)
  assert.match(en,/taking the Japanese N1 test/)
  assert.match(zh,/10 个公开作品/)
  assert.match(en,/10 public projects/)
})
test('完整工具、发布页、社交地址与限制在两种语言中一致',()=>{
  assert.deepEqual(hrefs(zh),hrefs(en))
  const urls=new Set(hrefs(zh))
  for(const project of ['ap-exam-room','RealCalc','Nice-clock','ankicraft','cue-between','opaque-frame','JAP_to_ppt','anki-card-templates','baidu-upload-watch','rancho-portfolio','rancho-projects','awesome-vibe-coding']){
    assert.ok(urls.has(github+'/'+project),project)
  }
  for(const id of ['JAP_to_ppt','opaque-frame','cue-between']){
    assert.ok(urls.has('https://ranchoniceguy.github.io/'+id+'/'))
  }
  for(const host of ['space.bilibili.com','www.tiktok.com','www.youtube.com','www.kuaishou.com','www.xiaohongshu.com']){
    assert.equal([...urls].filter(s=>new URL(s).host===host&&!s.includes('/official/material-lib')).length,1)
  }
  for(const [,a] of zh.matchAll(/<a\b([^>]*?\bhref="https:\/\/[^"]+"[^>]*)>/g)){
    assert.match(a,/target="_blank"/)
    assert.match(a,/rel="noopener noreferrer"/)
  }
})
test('认证仅有原件直链，加载页面不读取原图或嵌入外站',()=>{
  for(const html of documents){
    for(const id of ['color','edit','fusion']){
      assert.equal(hrefs(html).filter(s=>s===origin+'/images/certs/'+id+'.png').length,1)
    }
    assert.doesNotMatch(html,/<(?:img|script|source)\b[^>]*src="(?:https?:|\/images)|<(?:iframe|object|embed)\b/)
    assert.equal((html.match(/data-proof=/g)??[]).length,3)
  }
  assert.ok([...routes.keys()].every(path=>!path.includes('certs')))
})
test('各画面使用独立的 SVG 引用，内部锚点唯一',()=>{
  for(const html of documents){
    const ids=[...html.matchAll(/(?:\s)id="([^"]+)"/g)].map(m=>m[1])
    assert.equal(ids.length,new Set(ids).size)
    for(const [,key] of html.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(key),key)
    for(const [,key] of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(key),key)
    assert.equal((html.match(/data-feature="/g)??[]).length,6)
    assert.match(html,/class="sweep sweep-front"/)
    assert.doesNotMatch(html,/seascape|handheld|device\.js|\/media\//)
    assert.doesNotMatch(html,/on(?:click|load|error)=|<style\b|\sstyle=/i)
  }
})
test('图层与操作控件配有原生键盘入口及无脚本章节导航',()=>{
  for(const html of documents){
    for(const id of ['work','catalog','learning','about','links'])assert.ok(html.includes('href="#'+id+'"'))
    for(const n of ['-1','1'])assert.ok(html.includes('data-turn="'+n+'" type="button"'))
    for(const [,id,body] of html.matchAll(/data-feature="([^"]+)">([\s\S]+?)<\/article>/g)){
      assert.ok(body.includes('/logos/'+brand[id]),id)
      assert.ok(body.includes('/work/'),id)
      assert.match(body,/href="https:\/\//)
    }
    for(const key of Object.keys(images)){
      const otherLanguage=key===(html===zh?'quota-en':'quota')
      assert.equal(html.includes('/work/'+key+'.webp'),!otherLanguage,key)
    }
    assert.equal((html.match(/<article id="project-/g)??[]).length,9)
  }
})
test('浏览器和动效模块均位于已声明的静态入口',()=>{
  for(const path of ['story.js','story.css','app.js','stage.js','vendor/gsap-3151.js','vendor/scroll-trigger-3151.js','site.css'])assert.equal(routes.get('/rancho/assets/'+path),'assets/'+path)
  assert.equal(routes.has('/rancho/assets/form.js'),false)
})

test('分享图与结构化数据对应本人、原头像和六个公开社交账号',()=>{
  for(const html of documents){
    const graph=JSON.parse(html.match(/<script id="schema" type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
    const person=graph.find(n=>n['@type']==='Person')
    assert.deepEqual(person.sameAs,socials.map(row=>row[3]))
    assert.equal(person.image,origin+avatar)
    assert.equal(person.name,'胡启岩')
    assert.equal(graph.filter(n=>n['@type']==='WebSite').length,2)
    assert.equal(graph.find(n=>n['@type']==='ProfilePage').mainEntity['@id'],person['@id'])
    for(const key of ['description','title','image','image:alt']){
      assert.equal(html.split('name="twitter:'+key+'" content="')[1].split('"')[0],
        html.split('property="og:'+key+'" content="')[1].split('"')[0])
    }
    assert.doesNotMatch(html,/birthDate|"Organization"|AggregateRating|schoolEmail/)
  }
})

test('产品实图和本站演示分开，实图只可引用已列明的应用截图',()=>{
  for(const html of documents){
    const entries=[...html.matchAll(/<template data-id="([^"]+)">([\s\S]*?)<\/template>/g)]
    assert.equal(entries.length,9)
    for(const [,id,content] of entries){
      const [product,example]=content.split('<section class="case-demo js"')
      assert.ok(example.includes('data-example-title'))
      assert.ok(example.includes('data-demo="'+id+'"'))
      assert.doesNotMatch(product,/data-demo=|<canvas|<iframe|<video/)
      const images=[...product.matchAll(/<img[^>]+src="\/rancho\/assets\/work\/([\w-]+)\.webp"/g)].map(m=>m[1])
      assert.deepEqual(images,sourceImages[id]||[])
      assert.equal(product.includes('data-go-demo'),images.length>0)
      assert.equal((product.match(/<img\b/g)||[]).length,images.length)
    }
    const selected=html.split('class="gallery-zone"')[1].split('class="archive-night"')[0]
    const slides=[...selected.matchAll(/data-feature="([^"]+)">([\s\S]*?)<\/article>/g)]
    assert.equal(slides.length,6)
    for(const [,id,section]of slides){
      assert.ok(section.includes('/logos/'+brand[id]))
      const media=[...section.matchAll(/src="\/rancho\/assets\/work\/([\w-]+)\.webp"/g)].map(m=>m[1])
      assert.ok(media.length&&media.every(key=>sourceImages[id].includes(key)),id)
      if(id==='vocabulary')assert.deepEqual(media,['jap-live'])
    }
  }
})

test('只有真实操作片段进入精选展廊，首页不提前下载，产品原图仍独立可用',()=>{
 for(const [i,doc]of documents.entries()){
   const gallery=doc.split('class="gallery-zone"')[1].split('class="archive-night"')[0]
   const reels=[...gallery.matchAll(/data-reel="\/rancho\/assets\/reels\/(\w+)\.webp" data-take="([^"]+)"/g)]
   assert.deepEqual(reels.map(m=>m[1]),['opaque',i?'ankien':'anki','cue','exam','widgets','jap'])
   assert.match(reels[3][2],/CSA/)
   assert.match(reels[4][2],/等待|pauses cut/)
   for(const [,key]of reels)assert.equal(routes.get('/rancho/assets/reels/'+key+'.webp'),'assets/reels/'+key+'.webp')
   assert.equal(doc.match(/(?:src|href)="[^"]+\/reels\//g),null)
   assert.equal(doc.match(/<img[^>]*data-plate=/g).length,2)
   assert.equal(gallery.match(/\/plates\//g),null)
   assert.ok(gallery.includes('class="original-file"'))
 }
})
test('本机研究集、认证图标来源和旧站公开证书相互区分',()=>{
 for(const doc of documents){
   assert.match(doc,/308/)
   assert.match(doc,/46/)
   assert.match(doc,/local research dataset|本地研究集/)
   assert.doesNotMatch(doc,/33,?333|102,?412/)
   assert.match(doc,/class="resolve-mark" alt="" src="\/rancho\/assets\/logos\/resolve\.png"/)
   assert.ok(doc.includes('https://commons.wikimedia.org/wiki/File:DaVinci_Resolve_Studio.png'))
   assert.ok(doc.includes('https://creativecommons.org/licenses/by-sa/4.0/'))
   for(const key of ['color','edit','fusion'])assert.ok(hrefs(doc).includes(origin+'/images/certs/'+key+'.png'))
 }
})

test('项目全览只计一次，历史链接、演示、来源和工具状态分开',()=>{
 for(const doc of documents){
   const area=doc.split('<section id="catalog"')[1].split('<div class="shell fallback">')[0]
   const keys=[...area.matchAll(/data-record="([\w-]+)"/g)].map(m=>m[1])
   const count=Number(area.match(/<sup>(\d+)<\/sup>/)[1])
   assert.equal(count,20)
   assert.equal(keys.length,count)
   assert.equal(new Set(keys).size,count)
   for(const id of ['jap-ppt-image','tai-reports','quota-calculator','anki-addon','flashcards','vocabulary','atlas','converter','rancho-portfolio','baidu-upload-watch']){
     assert.ok(keys.includes(id),id)
   }
   assert.equal((area.match(/class="work-row"/g)||[]).length,9)
   assert.match(area,/Planshit\/Tai/)
   assert.match(area,/tai-clone\/commit\/11fb2a6a41a0caa7021264282fe06f7444949f2d/)
   assert.match(area,/JAP_PPT_Image\/blob\//)
   assert.match(area,/\/tools\/quota-calculator/)
   assert.match(area,/\/tree\/main\/addon/)
   assert.match(area,/\/decks\/spaced-repetition-flashcards\.apkg/)
   assert.match(area,/\/docs\/clock-face\.svg/)
   assert.ok(hrefs(doc).includes('https://github.com/woijfwefw/Tai'))
   assert.equal(new Set(hrefs(doc).filter(s=>s.endsWith('.apkg'))).size,12)
 }
})
test('只有指定署名组的 39 个组件进入实验册，实图与公开入口一一对应',()=>{
 for(const doc of documents){
   const lab=doc.split('<section class="widget-lab')[1].split('</section>')[0]
   const ids=[...lab.matchAll(/data-widget="([\w-]+)"/g)].map(m=>m[1])
   assert.equal(ids.length,39)
   assert.equal(new Set(ids).size,39)
   assert.equal((lab.match(/data-shelf="/g)||[]).length,8)
   assert.equal((lab.match(/data-shot="/g)||[]).length,39)
   assert.match(lab,/Lan Che Studio · MIT/)
   for(const id of ids){
     const pic='/rancho/assets/widgets/'+id+'.webp'
     assert.ok(lab.includes('data-shot="'+pic+'"'))
     assert.ok(routes.has(pic))
     assert.ok(hrefs(lab).includes('https://widgets.lanche.website/w/claude/'+id+'.html'))
   }
 }
})
test('静态铅字、实时画面和纯文本导出共享字符矩阵',async()=>{
 const {engraving,specimen}=await import('../static/rancho/letters.js')
 const initial=specimen()
 assert.match(initial,/^[\s.:\-=+*oX0%#@|/\\]+$/)
 assert.ok(initial.replace(/\s/g,'').length>650)
 for(const doc of documents){
   assert.ok(doc.includes('<pre>'+initial+'</pre>'))
   assert.equal(doc.match(/data-art-next/g).length,1)
   assert.equal(doc.match(/data-print\b/g).length,1)
 }
 const press=engraving()
 press.fit({width:576,height:448},false)
 const draw=(...args)=>{press.draw(...args);return press.print()}
 assert.equal(draw(0,0,0,0,0),initial)
 for(let i=0;i<3;i++){
   const base=draw(i,1,0,0,0)
   assert.notEqual(draw(i,1,0,.6,.4),base)
   assert.notEqual(draw(i,1,.6,0,0),base)
   assert.notEqual(draw(i,2,0,0,0),base)
   assert.equal(draw(i,1,0,0,0),base)
 }
})
