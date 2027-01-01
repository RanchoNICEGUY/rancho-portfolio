// 作品封面、索引和触控台共用一个选择值。页面未滚动时不持续占用帧循环。
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
const get=s=>document.querySelector(s)

export function setupDevice(signal,initial={}) {
  const instrument=get('.instrument'), screen=get('.screen'), pivot=get('.pivot')
  const toggle=get('[data-pause]'), previous=get('[data-prev]'), next=get('[data-next]')
  const rows=[...document.querySelectorAll('[data-row]')]
  const cut=get('#work')
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const small=matchMedia('(max-width:780px)')
  const pointer=matchMedia('(hover:hover) and (pointer:fine)')
  const dialog=get('#viewer')
  const on=(target,name,listener,opts={})=>target.addEventListener(name,listener,{signal,...opts})
  let index=0, paused=initial.paused??false, halted=initial.halted??false
  let visible=false,hover=false,rowHover=false,inIndex=false, timer, slideAnimation
  let gesture=null, blockClickUntil=0
  let frame=0,scrollDirty=true,progress=0, aimX=0,aimY=0,x=0,y=0,manualAt=initial.id?scrollY:null,firstFrame=true
  let lastScroll=scrollY, userScrollUntil=0
  const cover=screen.querySelector('.cover')
  // 浏览目录时优先复用缩略图，详情截图到达前不重复下载大图。
  function updateCover(full=false){
    const image=rows[index].querySelector('img')
    const target=inIndex&&!full?image.src:image.dataset.full||image.src
    if(cover.src===new URL(target,document.baseURI).href)return
    cover.hidden=false
    cover.src=target
  }
  function backupCover(){
    const thumbnail=rows[index].querySelector('img')
    if(cover.src!==thumbnail.src)cover.src=thumbnail.src
    else cover.hidden=true
  }
  on(cover,'error',backupCover)
  if(cover.complete&&!cover.naturalWidth)backupCover()
  function scrollIntent(){
    if(dialog.open)return
    userScrollUntil=performance.now()+850
  }
  on(window,'wheel',e=>{if(e.deltaY&&!e.ctrlKey)scrollIntent()},{passive:true})
  on(window,'touchmove',scrollIntent,{passive:true})
  on(window,'keydown',e=>{
    if(!e.defaultPrevented&&['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))scrollIntent()
  })
  let previewTimer, lastShot
  const slot=screen.querySelector('.preview-shot')
  function updatePreview(){
    const path=inIndex||index!==0?rows[index].dataset.shot:null
    if(lastShot===path)return
    lastShot=path
    clearTimeout(previewTimer)
    screen.classList.remove('has-shot')
    if(!path)return
    // 只在桌面作品区按需读取真实示例截屏，快速滚过多行不会逐张下载。
    previewTimer=setTimeout(async()=>{
      const image=new Image()
      image.alt=''
      image.src=path
      try {await image.decode()} catch {
        if(lastShot===path&&!signal.aborted)updateCover(true)
        return
      }
      if(lastShot!==path||signal.aborted)return
      slot.replaceChildren(image)
      screen.classList.add('has-shot')
    },110)
  }
  const selected=()=>rows[index].dataset.open
  const state=()=>({id:selected(),paused,halted})
  function schedule(){
    clearTimeout(timer)
    const stopped=halted||paused||media.matches
    instrument.classList.toggle('running',visible&&!stopped&&!gesture&&!document.hidden&&!dialog.open)
    document.documentElement.classList.toggle('motion-off',halted)
    if(halted)pivot.style.removeProperty('transform')
    toggle.classList.toggle('stopped',stopped)
    const label=stopped?toggle.dataset.start:toggle.dataset.stop
    toggle.setAttribute('aria-label',label)
    toggle.title=label
    if(stopped||inIndex||gesture||hover||!visible||document.hidden||dialog.open)return
    timer=setTimeout(()=>{select(index+1,'auto');schedule()},index===0?8400:6200)
  }
  function select(target,reason='direct'){
    const i=typeof target==='string'?rows.findIndex(row=>row.dataset.open===target):(target+rows.length)%rows.length
    if(i<0)return
    const row=rows[i]
    if(reason==='keyboard'||reason==='direct')userScrollUntil=0
    if(reason==='direct'){
      paused=true
      manualAt=scrollY
      schedule()
    }
    const changed=i!==index
    const dir=(i-index+rows.length)%rows.length===rows.length-1?-1:1
    index=i
    updatePreview()
    for(const item of rows)item.classList.toggle('is-selected',item===row)
    const title=row.querySelector('strong').textContent
    const openButton=get('.view-key')
    openButton.setAttribute('aria-label',openButton.textContent.trim()+' '+title)
    if(changed){
      updateCover()
      screen.querySelector('.current-name').textContent=title
      screen.querySelector('.step').textContent=String(i+1).padStart(2,'0')
      for(const link of [screen,get('.view-key')]){
        link.dataset.open=row.dataset.open
        link.href=row.hash
      }
      if(!media.matches&&!halted&&reason!=='init'&&reason!=='keyboard'){
        slideAnimation?.cancel()
        slideAnimation=cover.animate([{opacity:.65,transform:`translateX(${1.6*dir}%) scale(1.04)`},{opacity:1,transform:'none'}],{duration:285,easing:'cubic-bezier(.23,1,.32,1)'})
      }
    }
    if(reason==='direct'||reason==='keyboard')get('#spoken-project').textContent=title
  }
  function updateScroll(){
    scrollDirty=false
    const vh=innerHeight
    const bounds=cut.getBoundingClientRect()
    const h=small.matches?instrument.getBoundingClientRect():null
    const start=small.matches?clamp(scrollY/Math.max(vh*.29,h.top+scrollY-.12*vh)):clamp(scrollY/Math.max(vh*.34,bounds.top+scrollY-.27*vh))
    progress=media.matches||halted?0:start*start*(3-2*start)
    instrument.style.setProperty('--travel',progress.toFixed(3))
    if(manualAt!==null&&Math.abs(scrollY-manualAt)>72)manualAt=null
    const nowInIndex=!small.matches&&bounds.top<vh*.52&&bounds.bottom>vh*.23
    if(inIndex!==nowInIndex){
      inIndex=nowInIndex
      if(!inIndex&&bounds.top>0)updateCover(true)
      updatePreview()
      schedule()
    }
    // 保留焦点导致的浏览器自动对齐，滚轮或翻页操作仍可主动切换作品。
    const followScroll=!instrument.contains(document.activeElement)||performance.now()<userScrollUntil
    if(inIndex&&!gesture&&((!rowHover&&!hover)||performance.now()<userScrollUntil)&&followScroll&&!dialog.open&&manualAt===null&&!media.matches&&!halted&&!firstFrame&&lastScroll!==scrollY){
      const first=rows[0].getBoundingClientRect()
      const last=rows.at(-1).getBoundingClientRect()
      const pos=clamp((vh*.44-first.top)/Math.max(1,last.top-first.top))
      select(Math.round(pos*(rows.length-1)),'scroll')
    }
    firstFrame=false
    lastScroll=scrollY
  }
  function tick(){
    frame=0
    if(scrollDirty)updateScroll()
    if(media.matches||halted||document.hidden||dialog.open||!visible){
      if(media.matches||halted){
        pivot.style.removeProperty('transform')
        pivot.classList.remove('tracking')
      }
      return
    }
    const dx=aimX-x,dy=aimY-y
    x+=dx*.15
    y+=dy*.15
    const rest=1-progress
    const arc=Math.sin(progress*Math.PI)
    const rx=(small.matches?9:13)*rest-arc*12+1-y*3.9
    const ry=(small.matches?-12:-16)*rest+arc*10-1+x*4.8
    const rz=(small.matches?5.4:7)*rest-arc*5.8-.35*progress
    const size=1-arc*(small.matches?.1:.063)+progress*(small.matches?-.062:.015)
    const lift=arc*(small.matches?5.3:2.8)+progress*(small.matches?2:3.4)
    pivot.classList.add('tracking')
    pivot.style.transform=`translate3d(0,${lift.toFixed(2)}%,0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${size.toFixed(3)})`
    if(Math.abs(dx)+Math.abs(dy)>.012)request()
  }
  function request(){
    if(!frame&&!signal.aborted)frame=requestAnimationFrame(tick)
  }
  function onScroll(){scrollDirty=true;request()}
  function action(offset,e){
    paused=true
    manualAt=scrollY
    select(index+offset,e.detail?'direct':'keyboard')
    schedule()
  }
  // 仅在屏幕内识别单指横滑。纵向滚动和两指缩放完全交给浏览器。
  const viewport=window.visualViewport
  const zoomed=()=>viewport?.scale>1.01
  function releaseSwipe(block=true){
    if(!gesture)return
    gesture=null
    if(block)blockClickUntil=performance.now()+500
    screen.classList.remove('swiping')
    screen.style.removeProperty('--swipe-x')
    screen.style.removeProperty('--swipe-scale')
    schedule()
  }
  function syncZoom(){
    screen.classList.toggle('zoomed',!!zoomed())
    if(zoomed())releaseSwipe()
  }
  syncZoom()
  if(viewport)on(viewport,'resize',syncZoom)
  on(window,'pointerdown',e=>{
    blockClickUntil=0
    if(gesture)releaseSwipe()
    if(e.pointerType!=='touch'||!e.isPrimary||zoomed()||dialog.open||!screen.contains(e.target))return
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,width:screen.clientWidth}
    clearTimeout(timer)
  },{capture:true,passive:true})
  on(screen,'pointermove',e=>{
    if(e.pointerId!==gesture?.id)return
    const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y
    if(!gesture.horizontal){
      if(Math.hypot(dx,dy)<9)return
      if(Math.abs(dx)<Math.abs(dy)*1.35)return releaseSwipe()
      gesture.horizontal=true
      slideAnimation?.cancel()
    }
    if(media.matches||halted)return
    const offset=.05*Math.tanh(dx/(.18*gesture.width))
    screen.classList.add('swiping')
    screen.style.setProperty('--swipe-x',(gesture.width*offset).toFixed(2)+'px')
    screen.style.setProperty('--swipe-scale',(1+2.1*Math.abs(offset)).toFixed(4))
  },{passive:true})
  on(window,'pointerup',e=>{
    if(e.pointerId!==gesture?.id)return
    const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y
    const distance=Math.abs(dx), elapsed=e.timeStamp-gesture.time
    const far=distance>=clamp(gesture.width*.165,38,68)
    const flick=distance>=Math.max(32,gesture.width*.095)&&distance>.5*elapsed
    const change=gesture.horizontal&&distance>Math.abs(dy)*1.35&&(far||flick)
    releaseSwipe(gesture.horizontal||Math.hypot(dx,dy)>=9)
    if(change&&!dialog.open)select(index-Math.sign(dx))
  },{passive:true})
  on(window,'pointercancel',e=>{if(e.pointerId===gesture?.id)releaseSwipe()})
  on(window,'blur',()=>releaseSwipe())
  // 某些触屏仍会补发 click。只拦这次手势，下一次轻点和键盘激活不受影响。
  on(screen,'click',e=>{
    if(e.detail&&performance.now()<blockClickUntil){
      e.preventDefault()
      e.stopPropagation()
    }
  },{capture:true})
  on(previous,'click',e=>action(-1,e))
  on(next,'click',e=>action(1,e))
  on(toggle,'click',()=>{
    if(media.matches){
      select(index+1)
      return
    }
    halted=!(paused||halted)
    paused=halted
    hover=false
    schedule()
    onScroll()
    document.dispatchEvent(new Event('rancho:motion'))
  })
  function motion(){
    toggle.hidden=media.matches
    if(media.matches)slideAnimation?.cancel()
    schedule();onScroll()
  }
  on(instrument,'pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}})
  on(instrument,'pointermove',e=>{
    if(e.pointerType!=='mouse'||!pointer.matches||media.matches||small.matches||!visible)return
    const rect=instrument.getBoundingClientRect()
    aimX=clamp((e.clientX-rect.left)/rect.width*2-1,-1,1)
    aimY=clamp((e.clientY-rect.top)/rect.height*2-1,-1,1)
    request()
  })
  on(instrument,'pointerleave',()=>{hover=false;aimX=aimY=0;schedule();request()})
  on(instrument,'focusin',e=>{
    if(e.target.matches(':focus-visible')&&e.target!==toggle){paused=true;schedule()}
  })
  on(instrument,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      action(e.key==='ArrowRight'?1:-1,e)
    }
  })
  for(const row of rows){
    on(row,'pointerenter',e=>{
      if(e.pointerType==='mouse'&&pointer.matches){rowHover=true;select(row.dataset.open,'hover')}
    })
    on(row,'pointerleave',()=>{rowHover=false})
    on(row,'focus',()=>{paused=true;manualAt=scrollY;select(row.dataset.open,'keyboard');schedule()})
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting
    schedule()
    if(visible)onScroll()
  },{rootMargin:'20px'})
  observer.observe(instrument)
  on(window,'scroll',onScroll,{passive:true})
  on(window,'resize',onScroll,{passive:true})
  on(document,'visibilitychange',()=>{if(document.hidden)releaseSwipe();schedule();onScroll()})
  on(media,'change',motion)
  on(signal,'abort',()=>{
    clearTimeout(timer);clearTimeout(previewTimer);cancelAnimationFrame(frame);observer.disconnect();slideAnimation?.cancel()
  })
  select(initial.id||0,'init')
  updatePreview()
  motion()
  return {select,state,refresh:()=>{schedule();onScroll()}}
}
