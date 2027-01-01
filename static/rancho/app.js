import { setupStory } from './story.js'
import { setupStage } from './stage.js'
import { showDemo } from './demos.js'

const root=document.documentElement
const prefix=root.dataset.base
const revision='__SITE_BUILD__'
const get=selector=>document.querySelector(selector)
let teardown=()=>{}
const plainClick=e=>e.button===0&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&!e.shiftKey
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const localName='rancho-portfolio-theme'

function mount(initial={}) {
  const controller=new AbortController()
  const {signal}=controller
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal})
  const lang=root.dataset.lang
  const viewer=get('#viewer'), body=get('#case-content')
  const nav=get('#nav'), menu=get('.menu-btn'), theme=get('[data-theme-toggle]')
  const templates=new Map([...document.querySelectorAll('template[data-id]')].map(t=>[t.dataset.id,t]))
  let active,returnTo,unmountDemo,unmountShots,bookmark,switching=false
  const routeLang=()=>location.pathname===prefix+'/en'?'en':'zh'
  // 静态文章在入口脚本不可用时提供真实锚点。交互就绪后由弹窗接管。
  get('.fallback')?.remove()
  for(const link of document.querySelectorAll('[data-open]')) link.setAttribute('aria-haspopup','dialog')
  root.classList.add('ready')
  const story=setupStory(signal,initial.story)
  const stage=setupStage(signal,initial.stage)
  // Keep the original image and its link intact even without the player.
  const shot=get('.editor-still'),control=get('.editor-control')
  const play=control.querySelector('button')
  play.addEventListener('click',async()=>{
    shot.dispatchEvent(new Event('proof-show'))
    play.disabled=true
    try{
      const {player}=await import('./playback.js')
      if(signal.aborted)return
      const clip=player({source:control,button:play,poster:shot.querySelector('img'),paint:frame=>{
        if(!frame)shot.querySelector(':scope > canvas')?.remove()
        else if(!frame.isConnected)shot.append(frame)
      }})
      const visibility=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)clip.pause()})
      visibility.observe(shot)
      signal.addEventListener('abort',()=>{visibility.disconnect();clip.dispose()},{once:true})
      play.disabled=false
      clip.begin()
    }catch{control.hidden=true}
  },{signal,once:true})
  const saveTheme=dark=>{
    root.classList.add('recoloring')
    root.dataset.theme=dark?'dark':'light'
    requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('recoloring')))
    theme.setAttribute('aria-pressed',String(dark))
  }
  let themeName=initial.theme
  try { themeName??=localStorage.getItem(localName) } catch {}
  saveTheme(themeName==='dark')
  on(theme,'click',()=>{
    saveTheme(root.dataset.theme!=='dark')
    try { localStorage.setItem(localName,root.dataset.theme) } catch {}
  })
  const setMenu=open=>{
    nav.classList.toggle('is-open',open)
    menu.setAttribute('aria-expanded',String(open))
  }
  on(menu,'click',()=>{
    const opening=!nav.classList.contains('is-open')
    setMenu(opening)
    if(opening)nav.querySelector('a').focus({preventScroll:true})
  })
  on(document,'keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('is-open')){setMenu(false);menu.focus()}
  })
  on(nav,'keydown',event=>{
    if(!nav.classList.contains('is-open')||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
    const links=[...nav.querySelectorAll('a')]
    const pos=links.indexOf(document.activeElement)
    const delta=event.key==='ArrowDown'?1:-1
    const next=event.key==='Home'?0:event.key==='End'?links.length-1:(pos+delta+links.length)%links.length
    event.preventDefault()
    links[next].focus()
  })
  on(window,'resize',()=>{if(innerWidth>1070)setMenu(false)})
  on(document,'focusin',e=>{
    if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false)
  })
  // history.state 只保存受限来源类别，项目 ID 始终取自已核验的本站模板。
  const sourceOf=el=>el?.matches('.try')?el.closest('section[id], #work')?.id||'try':'row'
  function findOrigin(id,source){
    if(['work','learning','process','habits'].includes(source)) return get(`#${source} .try[data-open="${id}"]`)
    if(source==='try')return get(`.try[data-open="${id}"]`)
    return null
  }
  function openCase(id,trigger) {
    if(!templates.has(id)||active===id)return
    unmountDemo?.()
    unmountShots?.()
    active=id
    returnTo=trigger||findOrigin(id,initial.origin||history.state?.source)||get(`.work-row[data-open="${id}"]`)
    initial.origin=null
    bookmark=history.state?.ranchoModal?{node:returnTo,top:trigger?scrollY:history.state.scrollTop,anchor:history.state.fromHash}:null
    body.replaceChildren(templates.get(id).content.cloneNode(true))
    body.querySelector('[data-title]').id='project-title'
    unmountDemo=showDemo(body.querySelector('[data-demo]'),lang)
    if(!viewer.open)viewer.showModal()
    const photos=body.querySelector('.capture-list')
    if(photos)import('./playback.js').then(({details})=>{
      if(!signal.aborted&&viewer.open&&photos.isConnected)unmountShots=details(photos,lang)
    }).catch(()=>{})
    viewer.scrollTop=0
    stage.refresh()
    if(!reduce.matches&&!root.classList.contains('motion-off')&&trigger&&!trigger.matches(':focus-visible')) {
      viewer.animate([{opacity:0,transform:'translateY(11px) scale(.988)'},{opacity:1,transform:'none'}],{duration:235,easing:'cubic-bezier(.23,1,.32,1)'})
    }
  }
  function closeCase(focus=true) {
    if(!active)return
    unmountDemo?.()
    unmountShots?.()
    unmountShots=null
    active=null
    if(viewer.open)viewer.close()
    body.replaceChildren()
    stage.refresh()
    if(focus&&returnTo?.isConnected)returnTo.focus({preventScroll:true})
    // 原生历史导航可能在 popstate 后再次对齐上一个锚点。保留用户实际打开作品的位置。
    const saved=bookmark
    bookmark=null
    if(focus&&saved)requestAnimationFrame(()=>{
      if(signal.aborted||viewer.open||!saved.node.isConnected||location.hash!==saved.anchor)return
      // #work 等原生锚点会在 popstate 之后取得焦点并重置页面位置。
      // 此时恢复打开项，但保留用户已主动移向其他控件的焦点。
      const focused=document.activeElement
      if(focused!==document.body&&focused!==saved.node&&focused!==document.querySelector(':target'))return
      if(Number.isFinite(saved.top))scrollTo({top:saved.top,behavior:'instant'})
      if(saved.node.closest('#work'))stage.restore()
      const box=saved.node.getBoundingClientRect()
      if(box.top<0||box.bottom>innerHeight)saved.node.scrollIntoView({block:'center',behavior:'instant'})
      saved.node.focus({preventScroll:true})
    })
  }
  function dismiss(){
    if(switching&&routeLang()===lang)invalidateLanguageRequest()
    if(history.state?.ranchoModal&&history.state.lang===routeLang()) history.back()
    else {
      const section=returnTo?.closest('section[id], #work')?.id
      const target=section?'#'+section:'#catalog'
      history.replaceState({lang},'',location.pathname+location.search+target)
      closeCase()
      if(returnTo){
        const rect=returnTo.getBoundingClientRect()
        if(rect.top<0||rect.bottom>innerHeight)returnTo.scrollIntoView({block:'center',behavior:'instant'})
      }
    }
  }
  function sync(){
    const id=location.hash.slice('#project-'.length)
    if(location.hash.startsWith('#project-')&&templates.has(id))openCase(id)
    else closeCase()
  }
  on(viewer,'cancel',e=>{e.preventDefault();dismiss()})
  on(viewer,'click',e=>{
    if(e.target!==viewer)return
    const b=viewer.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
  })
  // Keep announcements outside the link's busy subtree.
  for(const link of document.querySelectorAll('[data-switch]')){
    const status=document.createElement('span')
    status.className='sr-only'
    status.setAttribute('role','status')
    link.after(status)
  }
  let languageRequest=0,clearLanguage=()=>{}
  function invalidateLanguageRequest(){
    clearLanguage()
    switching=false
    languageRequest++
  }
  async function changeLanguage(path,back=false){
    if(switching)return
    switching=true
    const target=new URL(path,location.origin)
    if(target.origin!==location.origin||![prefix+'/zh',prefix+'/en',prefix].includes(target.pathname)){switching=false;return}
    const address=target.pathname, from=location.pathname, request=++languageRequest
    const current=()=>!signal.aborted&&request===languageRequest&&from===location.pathname
    clearLanguage()
    const link=get(viewer.open?'#viewer [data-switch]':'header [data-switch]')
    const status=link.nextElementSibling
    const note=document.createElement('span')
    note.className='lang-feedback'
    note.setAttribute('aria-hidden','true')
    note.lang=root.lang
    const en=lang==='en'
    link.setAttribute('aria-busy','true')
    const show=(short,message)=>{
      note.textContent=short
      link.append(note)
      status.textContent=message
    }
    let timer=setTimeout(()=>show(en?'…':'切换中',en?'Loading Chinese':'正在切换到英文'),220)
    clearLanguage=()=>{
      clearTimeout(timer)
      note.remove()
      status.textContent=''
      link.removeAttribute('aria-busy')
    }
    let reading=true
    try {
      const response=await fetch(address,{signal,cache:'no-cache',headers:{Accept:'text/html'}})
      if(!response.ok)throw Error('page')
      const content=await response.text()
      reading=false
      // 返回和前进可能先于网络完成，过期的响应不能覆盖更新过的地址。
      if(!current())return
      const html=new DOMParser().parseFromString(content,'text/html')
      const newLang=html.documentElement.dataset.lang
      if(html.documentElement.dataset.build!==root.dataset.build||!html.querySelector('#viewer')||newLang!==(address===prefix+'/en'?'en':'zh'))throw Error('locale')
      const origin=active?sourceOf(returnTo):null
      const snapshot={theme:root.dataset.theme,stage:stage.state(),story:story.state(),origin}
      const anchor=['#links','#learning','#widget-lab',...[...document.querySelectorAll('[data-record]')].reverse().filter(row=>!row.hidden).map(row=>'#'+row.id),'#catalog','#work','#process','#film','.practice','[data-moment="3"]','[data-moment="2"]','[data-moment="1"]','#about'].find(s=>get(s)?.getBoundingClientRect().top<=innerHeight*.24)
      const relative=anchor?get(anchor).getBoundingClientRect().top:0
      const oldScroll=scrollY
      const oldViewer=viewer.scrollTop
      if(!back){
        history.pushState({lang:newLang,source:origin},'',address+location.hash)
      }
      teardown()
      root.lang=html.documentElement.lang
      root.dataset.lang=newLang
      document.title=html.title
      for(const node of html.head.querySelectorAll('meta[property], meta[name=description], meta[name^="twitter:"], link[rel=canonical], #schema')){
        const sel=node.id?'#schema':node.localName==='link'?'link[rel=canonical]':node.name?`meta[name="${node.name}"]`:`meta[property="${node.getAttribute('property')}"]`
        get(sel)?.replaceWith(document.importNode(node,true))
      }
      // Importing a fresh img can revalidate even an identical portrait.
      const portraits=[]
      for(const selector of ['header img.mini-face','.masthead .portrait img','img.closing-portrait']){
        const image=get(selector), next=html.querySelector(selector)
        if(image?.complete&&image.naturalWidth&&image.isEqualNode(next)){
          next.removeAttribute('src')
          portraits.push([selector,image])
        }
      }
      const nextBody=document.importNode(html.body,true)
      for(const [selector,image] of portraits)nextBody.querySelector(selector).replaceWith(image)
      document.body.replaceWith(nextBody)
      mount(snapshot)
      if(!back){
        const top=anchor?scrollY+get(anchor).getBoundingClientRect().top-relative:oldScroll
        scrollTo({top:Math.max(0,top),behavior:'instant'})
      }
      if(get('#viewer').open){
        get('#viewer').scrollTop=oldViewer
        get('#viewer [data-switch]').focus({preventScroll:true})
      }else get('header [data-switch]').focus({preventScroll:true})
    } catch(err){
      if(!current())return
      if(back||!reading)location.assign(address+location.hash)
      else{
        clearLanguage()
        show(en?'Retry':'重试',en?'Language unavailable. Try again.':'语言切换失败，请重试。')
        timer=setTimeout(clearLanguage,4000)
      }
    }finally{
      if(request===languageRequest){
        switching=false
        if(link.hasAttribute('aria-busy'))clearLanguage()
      }
    }
  }
  on(document,'click',event=>{
    if(!plainClick(event))return
    const el=event.target.closest('a,button')
    if(!menu.contains(event.target))setMenu(false)
    if(!el)return
    if(!el.matches('[data-switch]')&&switching&&routeLang()===lang)invalidateLanguageRequest()
    if(el.matches('[data-switch]')){
      event.preventDefault()
      changeLanguage(el.href)
    }else if(el.matches('[data-open]')){
      event.preventDefault()
      const id=el.dataset.open
      history.pushState({ranchoModal:true,lang:routeLang(),fromHash:location.hash,source:sourceOf(el),scrollTop:scrollY},'','#project-'+id)
      openCase(id,el)
    }else if(el.matches('[data-go-demo]')&&viewer.open){
      const title=body.querySelector('[data-example-title]')
      title.focus({preventScroll:true})
      title.scrollIntoView({block:'start',behavior:root.classList.contains('motion-off')||reduce.matches?'instant':'smooth'})
    }else if(el.matches('[data-close]')){
      event.preventDefault()
      dismiss()
    }
  })
  on(window,'popstate',()=>{
    invalidateLanguageRequest()
    const target=routeLang()
    if(target&&target!==lang)changeLanguage(location.href,true)
    else sync()
  })
  on(window,'hashchange',()=>{if(!switching)sync()})
  on(window,'pageshow',event=>{
    if(event.persisted)checkVersion()
    stage.refresh()
    story.refresh()
  })
  async function checkVersion(){
    // 返回旧标签页时只查询当前已发布的首页。版本变化才重载，不在会话中保存任何表单内容。
    try{
      const res=await fetch(prefix+'/'+lang,{signal,cache:'no-store',headers:{Accept:'text/html'}})
      if(!res.ok)return
      const published=(await res.text()).match(/data-build="([a-f0-9]{16})"/)?.[1]
      if(published&&published!==revision&&!signal.aborted)requestCurrent(published)
    }catch{}
  }
  if(!history.state?.lang)history.replaceState({...history.state,lang},'')
  sync()
  if(!initial.story&&!active&&location.hash){
    const target=document.getElementById(location.hash.slice(1))
    if(target&&performance.getEntriesByType('navigation')[0]?.type==='navigate')target.scrollIntoView({behavior:'instant'})
  }
  teardown=()=>{
    clearLanguage()
    controller.abort()
    unmountShots?.()
    unmountDemo?.()
    if(viewer.open)viewer.close()
  }
}

// A pre-versioning HTML document can still request the old unqualified module.
// Navigate once to the matching static page before attaching any event listeners.
function requestCurrent(id){
  const url=new URL(location.href)
  if(!['/rancho','/rancho/en','/rancho/zh'].includes(url.pathname))return
  const en=url.pathname.endsWith('/en')
  const fallback=document.createElement('a')
  fallback.href=en?'/rancho/en':'/rancho/zh'
  fallback.textContent=en?'Reload the portfolio':'重新打开个人站'
  document.body.replaceChildren(fallback)
  if(url.searchParams.get('rev')===id)return
  url.searchParams.set('rev',id)
  if(!/^#(?:project-[a-z]+|about|catalog|work|links|learning|certs|film|process|top|widget-lab|ascii|more-work|index-[a-z]+|cue-between|opaque-frame|quota-calculator|flashcards|anki-addon|jap-ppt-image|tai-reports|rancho-projects|awesome-vibe-coding|rancho-portfolio|baidu-upload-watch)$/.test(url.hash))url.hash=''
  location.replace(url)
}
if(root.dataset.build===revision)mount()
else requestCurrent(revision)
