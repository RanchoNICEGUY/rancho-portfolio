// Artwork is an independent cover. A reveal always samples the actual
// screen at its own aspect ratio, ending on the original <img> and link.
const root=document.documentElement
const quiet=()=>root.classList.contains('motion-off')||matchMedia('(prefers-reduced-motion: reduce)').matches
const watch=(signal,el,name,handler,opts={})=>el.addEventListener(name,handler,{...opts,signal})
const smooth=t=>t*t*(3-2*t)
const clamp=v=>Math.max(0,Math.min(1,v))
const ready=img=>img?.complete&&img.naturalWidth>0
const translation=(en,zh)=>root.dataset.lang==='zh'?zh:en
export function inkFrame(canvas,print,picture,w,h,progress,base='#101114'){
  // Two short ramps make the paper break up into blocks, then focus the UI.
  const mix=smooth(clamp((progress-.18)/.46))
  const radius=1+Math.min(34,w/17)*Math.pow(Math.sin(Math.PI*Math.pow(progress,.76)),1.8)
  const cols=Math.max(1,Math.min(900,Math.ceil(w/radius)))
  const rows=Math.max(1,Math.round(cols*h/w))
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx)return false
  canvas.width=cols
  canvas.height=rows
  function draw(img,fill){
    const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
    const scale=(fill?Math.max:Math.min)(cols/iw,rows/ih)
    const width=iw*scale,height=ih*scale
    ctx.drawImage(img,(cols-width)/2,(rows-height)/2,width,height)
  }
  if(mix<1)draw(print,true)
  if(mix>0){
    ctx.globalAlpha=mix
    ctx.fillStyle=base
    ctx.fillRect(0,0,cols,rows)
    draw(picture,false)
  }
  return true
}

// A single small contact sheet, fetched only on approach. Every crop is the
// actual print, so a fast scroll does not expose an empty slot or the prior item.
let paper
const slots=[...document.querySelectorAll('[data-record]')].map(row=>row.dataset.record).sort()
export async function printSample(url,signal){
  if(!paper){
    const sheet=new Image()
    sheet.decoding='async'
    sheet.fetchPriority='high'
    sheet.src=new URL('./plates/folio.webp',import.meta.url).href
    paper=sheet.decode().then(()=>sheet,()=>null)
  }
  const sheet=await paper
  if(!sheet||signal.aborted||slots.length!==20)return null
  const key=new URL(url,document.baseURI).pathname.split('/').pop().split('.')[0]
  const i=slots.indexOf(key)
  if(i<0)return null
  const tile=document.createElement('canvas')
  tile.width=180
  tile.height=120
  tile.dataset.cover=url
  const ctx=tile.getContext('2d',{alpha:false})
  if(!ctx)return null
  ctx.drawImage(sheet,i%5*180,Math.floor(i/5)*120,180,120,0,0,180,120)
  return tile
}

function jacket(signal,host,picture,url,{eager=false,change=()=>{}}={}){
  const sigil=host.querySelector(':scope > .entry-icon')
  const surface=document.createElement('span')
  surface.className='print-overlay'
  surface.setAttribute('aria-hidden','true')
  const grid=document.createElement('canvas')
  grid.hidden=true
  surface.append(grid)
  host.append(surface)
  if(picture)host.classList.add('binding')
  let open=false,progress=0,raf=0,start=0,observer,print=null,pending=false,expired=false,hold=false
  const canvas=Boolean(grid.getContext('2d',{alpha:false}))
  const done=()=>signal.aborted||!host.isConnected
  function present(){
    if(done())return
    cancelAnimationFrame(raf)
    raf=0
    const clean=(open||hold)&&ready(picture)
    progress=clean?1:0
    grid.hidden=true
    surface.hidden=clean
    host.classList.remove('revealing')
    host.classList.toggle('revealed',clean)
    change(clean)
  }
  function advance(){
    if(done()||!picture)return
    if(open&&!ready(picture)){
      if(!pending){
        pending=true
        picture.loading='eager'
        picture.decode().then(()=>{pending=false;advance()},()=>{pending=false})
      }
      return
    }
    if(!print&&!expired)return
    if(quiet()||!print||!canvas||document.hidden||progress===Number(open)){
      present()
      return
    }
    if(raf)return
    const {width,height}=host.getBoundingClientRect()
    if(width<2||height<2){present();return}
    const color=getComputedStyle(host).backgroundColor
    const base=color==='rgba(0, 0, 0, 0)'?'#101114':color
    start=performance.now()
    host.classList.remove('revealed')
    host.classList.add('revealing')
    surface.hidden=false
    const draw=now=>{
      raf=0
      if(done())return
      const dt=Math.min(72,Math.max(0,now-start))
      start=now
      progress=clamp(progress+dt/(open?610:-405))
      if(quiet()||document.hidden||progress===Number(open)){present();return}
      if(!inkFrame(grid,print,picture,width,height,progress,base)){present();return}
      grid.hidden=false
      raf=requestAnimationFrame(draw)
    }
    raf=requestAnimationFrame(draw)
  }
  function load(){
    observer?.disconnect()
    // Release a ready screenshot if both artwork requests are late. A timed-out
    // request can still supply a cover, especially on a title with no screenshot.
    const expire=()=>{
      if(done()||print||!picture)return
      expired=true
      picture.loading='eager'
      if(!ready(picture))return
      hold=true
      if(sigil)sigil.hidden=true
      host.classList.remove('binding')
      present()
    }
    const timer=setTimeout(expire,1800)
    if(picture)watch(signal,picture,'load',()=>{if(expired)expire()},{once:true})
    function install(next){
      if(done()||!next||print instanceof HTMLImageElement)return
      clearTimeout(timer)
      const first=!print
      next.className='frontispiece'
      if(first)grid.before(next)
      else print.replaceWith(next)
      print=next
      if(sigil)sigil.hidden=true
      surface.classList.add('printed')
      host.classList.remove('binding')
      if(first&&open&&!hold)advance()
    }
    printSample(url,signal).then(install)
    // Don't start a row's full-size request if the scroll already moved on.
    const large=setTimeout(()=>{
      if(done())return
      const full=new Image()
      full.alt=''
      full.decoding='async'
      full.src=url
      full.decode().then(()=>install(full),expire)
    },eager?115:0)
    signal.addEventListener('abort',()=>{clearTimeout(timer);clearTimeout(large)},{once:true})
  }
  watch(signal,window,'portfolio-motion',present)
  if(eager)load()
  else{
    observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)load()},{rootMargin:'320px'})
    observer.observe(host)
  }
  signal.addEventListener('abort',()=>{
    observer?.disconnect()
    cancelAnimationFrame(raf)
    surface.remove()
    host.classList.remove('binding','revealing','revealed')
  },{once:true})
  return show=>{
    if(!picture||done())return
    hold=false
    if(open===show&&progress===Number(show))return
    open=show
    advance()
  }
}

// A first tap reveals the screenshot. A second follows its unchanged full-size link.
// Enter and modified clicks keep the ordinary navigation of an anchor.
export function proofLinks(signal,scope){
 for(const host of scope.querySelectorAll('a[data-cover]')){
   const picture=host.querySelector('img')
   if(!picture)continue
   // The name of the original link remains available while its pixels are covered.
   if(picture.alt&&!host.hasAttribute('aria-label'))host.setAttribute('aria-label',picture.alt)
   const expose=jacket(signal,host,picture,host.dataset.cover)
   const touched=e=>e.pointerType==='touch'||e.pointerType==='pen'
   const zoomed=()=>host.parentElement?.classList.contains('detail')
   let touch=false,tapped=false
   watch(signal,host,'pointerenter',e=>{if(!touched(e))expose(true)})
   watch(signal,host,'pointerleave',e=>{if(!touched(e)&&!zoomed()&&!host.matches(':focus-visible'))expose(false)})
   watch(signal,host,'pointerdown',e=>{touch=touched(e)})
   watch(signal,host,'focus',()=>{if(host.matches(':focus-visible'))expose(true)})
   watch(signal,host,'blur',()=>{if(!zoomed()&&!host.matches(':hover'))expose(false)})
   watch(signal,host,'click',e=>{
     if(!e.detail||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!touch||tapped||host.classList.contains('revealed'))return
     tapped=true
     e.preventDefault()
     expose(true)
   })
   watch(signal,host,'proof-show',()=>expose(true))
   watch(signal,host,'proof-hide',()=>expose(false))
 }
}

export function invitation(signal){
  const section=document.querySelector('.invitation'),box=section.querySelector('.medium')
  const items=[...box.children]
  let index=0,timer=0,visible=false
  const pause=()=>clearTimeout(timer)
  const running=()=>visible&&!quiet()&&!document.hidden&&!signal.aborted&&!document.querySelector('dialog[open]')
  function step(){
    if(!running()){arm();return}
    const prior=items[index]
    index=(index+1)%items.length
    const next=items[index]
    prior.classList.remove('present')
    next.classList.add('present')
    const timing={duration:630,easing:'cubic-bezier(.22,.8,.24,1)'}
    prior.animate([{opacity:1,transform:'translateY(0) rotate(0)'},{opacity:0,transform:'translateY(-95%) rotate(-3deg)'}],timing)
    next.animate([{opacity:0,transform:'translateY(105%) rotate(4deg)'},{opacity:1,transform:'none'}],timing)
    arm()
  }
  function arm(){
    pause()
    if(quiet())items.forEach(node=>node.getAnimations().forEach(effect=>effect.cancel()))
    if(visible&&!document.hidden&&!signal.aborted&&!quiet())timer=setTimeout(step,2650)
  }
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;arm()},{threshold:0})
  io.observe(box)
  watch(signal,document,'visibilitychange',arm)
  watch(signal,window,'portfolio-motion',arm)
  signal.addEventListener('abort',()=>{io.disconnect();pause()},{once:true})
}

export function projectIndex(signal,initial='all'){
 const region=document.getElementById('catalog')
 const groups=[...region.querySelectorAll('[data-filter]')]
 const rows=[...region.querySelectorAll('[data-record]')]
 const tally=region.querySelector('.tally')
 const proof=region.querySelector('.proof-view')
 const frame=proof.querySelector('.proof-frame')
 const image=proof.querySelector('.proof-surface')
 const name=proof.querySelector('.proof-name'),note=proof.querySelector('.proof-note')
 const full=proof.querySelector('.proof-original')
 const heading=region.querySelector('sup')
 const code=region.querySelector('#more-work')
 const desktop=matchMedia('(min-width: 940px) and (min-height: 550px)')
 let filter=initial,current,outer,hover,keep=false,open=null
 const on=(el,event,fn,opts)=>watch(signal,el,event,fn,opts)
 const titles=rows.map(row=>{
   const h=row.querySelector('h3').cloneNode(true)
   h.querySelectorAll('.sr-only,svg').forEach(n=>n.remove())
   return h.textContent.trim()
 })
 const release=()=>{
   clearTimeout(hover)
   if(!keep)open?.(false)
 }
 function reveal(row){
   if(!row||row===current||row.hidden)return
   release()
   const had=current
   outer?.abort()
   current?.classList.remove('reading')
   current=row
   keep=false
   row.classList.add('reading')
   outer=new AbortController()
   const session=outer.signal
   const {shot,cover,caption,record}=row.dataset
   const title=titles[rows.indexOf(row)]
   const alt=row.dataset.preview?translation('Preview build','新版预览'):translation('Show screen','查看实图')
   const label=translation('Cover','封面')
   image.replaceChildren()
   const sigil=row.querySelector('.entry-icon').cloneNode(true)
   image.append(sigil)
   proof.dataset.current=record
   frame.setAttribute('aria-label',shot?alt+' · '+title:label+' · '+title)
   frame.setAttribute('aria-pressed','false')
   frame.disabled=!shot
   name.textContent=title
   note.textContent=shot?alt:label
   full.hidden=!shot
   if(shot)full.href=shot
   else full.removeAttribute('href')
   let picture
   if(shot){
     picture=new Image()
     picture.alt=title+(row.dataset.preview?' · '+alt:'')
     picture.className='proof-screen'
     picture.decoding='async'
     picture.loading='lazy'
     picture.fetchPriority='low'
     picture.src=shot
     picture.addEventListener('load',()=>picture.classList.add('decoded'),{once:true,signal:session})
     image.append(picture)
   }
   open=jacket(session,image,picture,cover,{eager:true,change:clean=>{
     if(session.aborted||current!==row)return
     frame.setAttribute('aria-pressed',String(clean))
     note.textContent=clean?caption||translation('Screenshot','实图'):(shot?alt:label)
   }})
   if(had&&!quiet()){
     frame.getAnimations().forEach(effect=>effect.cancel())
     frame.animate([{clipPath:'inset(0% 0% 8% 0%)',transform:'translateY(9px)'},{clipPath:'inset(0)',transform:'none'}],
       {duration:390,easing:'cubic-bezier(.21,.76,.21,1)'})
     name.animate([{transform:'translateY(12px)',opacity:.25},{transform:'none',opacity:1}],{duration:365,easing:'cubic-bezier(.2,.78,.24,1)'})
   }
 }
 let ticking=0,viewing=false
 function scroll(){
   ticking=0
   if(!viewing||signal.aborted)return
   const mid=desktop.matches?innerHeight*.48:innerHeight*.58
   let best=null,dist=Infinity
   for(const row of rows){
     if(row.hidden)continue
     const rect=row.getBoundingClientRect()
     const distance=Math.abs(rect.top+rect.height/2-mid)
     if(distance<dist){best=row;dist=distance}
   }
   reveal(best)
 }
 const tick=()=>{if(!ticking&&viewing)ticking=requestAnimationFrame(scroll)}
 function select(key,effect=false){
   if(!groups.some(b=>b.dataset.filter===key))key='all'
   filter=key
   let count=0
   for(const row of rows){
     const show=key==='all'||row.dataset.group===key||(key==='demo'&&row.querySelector('.work-row'))
     row.hidden=!show
     if(show)count++
   }
   code.hidden=!['code','all'].includes(key)
   region.querySelector('.index-list').hidden=key==='code'
   groups.forEach(g=>g.setAttribute('aria-pressed',String(g.dataset.filter===key)))
   tally.textContent=count+tally.dataset.suffix
   heading.textContent=count
   current?.classList.remove('reading')
   current=null
   if(viewing){
     reveal(rows.find(r=>!r.hidden))
     window.ScrollTrigger?.refresh()
   }
   if(effect&&!quiet()){
     rows.filter(r=>!r.hidden).slice(0,7).forEach((row,i)=>{
       row.getAnimations().forEach(a=>a.cancel())
       row.animate([{transform:'translateY(20px)',clipPath:'inset(0 0 88% 0)'},{transform:'none',clipPath:'inset(0)'}],
         {duration:480,delay:i*37,easing:'cubic-bezier(.19,.72,.19,1)',fill:'backwards'})
     })
     heading.animate([{transform:'translateY(-7px)'},{transform:'none'}],{duration:320})
   }
 }
 function showAnchor(hash){
   if(!/^#[a-z0-9-]+$/.test(hash))return false
   const id=hash.slice(1)
   const target=document.getElementById(id.startsWith('project-')?'index-'+id.slice(8):id)
   if(target&&region.contains(target)&&target.closest('[hidden]')){
     select('all')
     return true
   }
   return false
 }
 on(document,'click',e=>{
   const a=e.target.closest('a[href^="#"]')
   if(a&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.ctrlKey)showAnchor(a.hash)
 })
 on(window,'hashchange',()=>{
   if(showAnchor(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'})
 })
 for(const g of groups)on(g,'click',()=>select(g.dataset.filter,true))
 for(const row of rows){
   const point=()=>{
     reveal(row)
     clearTimeout(hover)
     hover=setTimeout(()=>{if(current===row)open?.(true)},400)
   }
   on(row,'pointerenter',e=>{if(e.pointerType==='mouse')point()})
   on(row,'pointerleave',release)
   on(row,'focusin',point)
   on(row,'focusout',release)
   on(row,'pointerdown',e=>{if(e.pointerType!=='mouse')reveal(row)})
 }
 on(frame,'pointerenter',e=>{if(e.pointerType==='mouse')open?.(true)})
 on(frame,'pointerleave',release)
 on(frame,'click',()=>{keep=!keep;open?.(keep)})
 const observer=new IntersectionObserver(([entry])=>{
   viewing=entry.isIntersecting
   if(viewing)tick()
   else release()
 },{rootMargin:'180px'})
 observer.observe(region)
 on(window,'scroll',tick,{passive:true})
 on(window,'resize',tick)
 on(window,'portfolio-motion',()=>{
   if(quiet())region.getAnimations({subtree:true}).forEach(effect=>effect.cancel())
 })
 signal.addEventListener('abort',()=>{
   observer.disconnect()
   cancelAnimationFrame(ticking)
   clearTimeout(hover)
   outer?.abort()
 },{once:true})
 select(initial)
 showAnchor(location.hash)
 return ()=>filter
}
