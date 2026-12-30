import { setupDevice } from './device.js'
import { mountForm } from './form.js'
import { showDemo } from './demos.js'

const root=document.documentElement
const prefix=root.dataset.base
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
  const viewer=get('#viewer'), body=get('#case-content'), heading=get('#contact-heading')
  const nav=get('#nav'), menu=get('.menu-btn'), theme=get('[data-theme-toggle]')
  const templates=new Map([...document.querySelectorAll('template[data-id]')].map(t=>[t.dataset.id,t]))
  let active,returnTo,unmountDemo,switching=false
  const form=mountForm(lang,signal,initial.draft)
  // 静态文章在入口脚本不可用时提供真实锚点。交互就绪后由弹窗接管。
  get('.fallback')?.remove()
  for(const link of document.querySelectorAll('[data-open]')) link.setAttribute('aria-haspopup','dialog')
  root.classList.add('ready')
  const device=setupDevice(signal,initial.device)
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
  on(window,'resize',()=>{if(innerWidth>780)setMenu(false)})
  on(document,'focusin',e=>{
    if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false)
  })
  function openCase(id,trigger) {
    if(!templates.has(id)||active===id)return
    unmountDemo?.()
    active=id
    returnTo=trigger||(initial.origin?get(initial.origin):null)||get(`.work-row[data-open="${id}"]`)
    initial.origin=null
    device.select(id)
    body.replaceChildren(templates.get(id).content.cloneNode(true))
    body.querySelector('[data-title]').id='project-title'
    unmountDemo=showDemo(body.querySelector('[data-demo]'),lang)
    if(get('#brief').hidden)body.querySelector('.ask').firstChild.textContent=lang==='zh'?'查看网站服务范围 ':'View website services '
    if(!viewer.open)viewer.showModal()
    viewer.scrollTop=0
    device.refresh()
    if(!reduce.matches&&trigger&&!trigger.matches(':focus-visible')) {
      viewer.animate([{opacity:0,transform:'translateY(11px) scale(.988)'},{opacity:1,transform:'none'}],{duration:235,easing:'cubic-bezier(.23,1,.32,1)'})
    }
  }
  function closeCase(focus=true) {
    if(!active)return
    unmountDemo?.()
    active=null
    if(viewer.open)viewer.close()
    body.replaceChildren()
    device.refresh()
    if(focus&&returnTo?.isConnected)returnTo.focus({preventScroll:true})
  }
  function dismiss(){
    if(history.state?.ranchoModal&&history.state.lang===lang) history.back()
    else {
      const direct=!returnTo?.matches('.screen,.view-key')
      history.replaceState({lang},'',location.pathname+location.search+(direct?'#work':''))
      closeCase()
      if(direct)returnTo?.scrollIntoView({block:'center',behavior:'instant'})
    }
  }
  function sync(){
    const id=location.hash.slice('#project-'.length)
    if(location.hash.startsWith('#project-')&&templates.has(id))openCase(id)
    else closeCase(location.hash!=='#contact')
  }
  on(viewer,'cancel',e=>{e.preventDefault();dismiss()})
  on(viewer,'click',e=>{
    if(e.target!==viewer)return
    const b=viewer.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
  })
  async function changeLanguage(path,back=false){
    if(switching)return
    switching=true
    const target=new URL(path,location.origin)
    if(target.origin!==location.origin||![prefix+'/zh',prefix+'/en',prefix].includes(target.pathname)){switching=false;return}
    const address=target.pathname
    try {
      const response=await fetch(address,{signal,headers:{Accept:'text/html'}})
      if(!response.ok)throw Error('page')
      const html=new DOMParser().parseFromString(await response.text(),'text/html')
      const newLang=html.documentElement.dataset.lang
      if(!html.querySelector('#viewer')||!['zh','en'].includes(newLang))throw Error('locale')
      const origin=active&&returnTo?.matches('.screen,.view-key')?(returnTo.matches('.screen')?'.screen':'.view-key'):null
      const snapshot={theme:root.dataset.theme,device:device.state(),draft:form.save(),origin}
      const anchor=['#contact','#about','#more-work','#work'].find(s=>get(s).getBoundingClientRect().top<=innerHeight*.24)
      const relative=anchor?get(anchor).getBoundingClientRect().top:0
      const oldScroll=scrollY
      const oldViewer=viewer.scrollTop
      if(!back){
        history.pushState({lang:newLang},'',address+location.hash)
      }
      teardown()
      root.lang=html.documentElement.lang
      root.dataset.lang=newLang
      document.title=html.title
      for(const node of html.head.querySelectorAll('meta[property], meta[name=description], link[rel=canonical]')){
        const sel=node.localName==='link'?'link[rel=canonical]':node.name?'meta[name=description]':`meta[property="${node.getAttribute('property')}"]`
        get(sel)?.replaceWith(document.importNode(node,true))
      }
      document.body.replaceWith(document.importNode(html.body,true))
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
      if(!signal.aborted)location.assign(address+location.hash)
    }
  }
  on(document,'click',event=>{
    if(!plainClick(event))return
    const el=event.target.closest('a,button')
    if(!menu.contains(event.target))setMenu(false)
    if(!el)return
    if(el.matches('[data-switch]')){
      event.preventDefault()
      changeLanguage(el.href)
    }else if(el.matches('[data-open]')){
      event.preventDefault()
      const id=el.dataset.open
      history.pushState({ranchoModal:true,lang},'','#project-'+id)
      openCase(id,el)
    }else if(el.matches('[data-close]')){
      event.preventDefault()
      dismiss()
    }else if(el.matches('[data-ask]')){
      event.preventDefault()
      const projectId=active
      closeCase(false)
      if(projectId)form.suggest(projectId)
      history.replaceState({lang},'','#contact')
      heading.setAttribute('tabindex','-1')
      heading.focus({preventScroll:true})
      get('#contact').scrollIntoView({behavior:'auto'})
    }
  })
  on(window,'popstate',()=>{
    const target=location.pathname===prefix?'zh':location.pathname.slice(prefix.length+1)
    if(target&&target!==lang)changeLanguage(location.href,true)
    else sync()
  })
  on(window,'hashchange',()=>{if(!switching)sync()})
  on(window,'pageshow',()=>{device.refresh()})
  if(!history.state?.lang)history.replaceState({...history.state,lang},'')
  sync()
  teardown=()=>{
    controller.abort()
    unmountDemo?.()
    if(viewer.open)viewer.close()
  }
}
mount()
