const all=s=>[...document.querySelectorAll(s)],query=s=>document.querySelector(s)
// 站点与旧站原件同源时才在本页展开。本机预览与其他托管环境保留普通原件链接。
// 点击前不会请求证书，不在静态包内另存图片、编号或缩略图。
function enableCertificates(signal){
  const links=all('a[data-proof]')
  if(!links.length||links.some(a=>a.origin!==location.origin))return
  let panel,focusOnClose
  function present(index){
    const link=links[(index+links.length)%links.length]
    const title='DaVinci Resolve 20 · '+link.querySelector('strong').textContent
    const frame=panel.querySelector('.proof-body')
    const pending=panel.querySelector('[role=status]')
    const image=new Image()
    panel.querySelector('#proof-title').textContent=title
    panel.querySelector('[data-original]').href=link.href
    frame.replaceChildren(pending)
    pending.hidden=false
    pending.textContent=document.documentElement.dataset.lang==='zh'?'正在加载证书…':'Loading certificate…'
    image.alt=title
    image.addEventListener('load',()=>{
      if(image.isConnected)pending.hidden=true
    },{once:true})
    image.addEventListener('error',()=>{
      if(!image.isConnected)return
      image.remove()
      pending.textContent=document.documentElement.dataset.lang==='zh'?'暂时无法预览，请打开原件。':'Preview unavailable. Open the original to view it.'
    },{once:true})
    panel.dataset.position=String(links.indexOf(link))
    frame.append(image)
    image.src=link.href
  }
  for(const link of links){
    link.setAttribute('aria-haspopup','dialog')
    link.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return
      event.preventDefault()
      if(panel)return
      focusOnClose=link
      panel=query('#proof-window').content.firstElementChild.cloneNode(true)
      const title=panel.querySelector('[data-link-label]')
      const original=document.createElement('a')
      original.target='_blank'
      original.rel='noopener noreferrer'
      original.dataset.original=''
      original.append(...title.childNodes)
      title.replaceWith(original)
      document.body.append(panel)
      const step=delta=>present(Number(panel.dataset.position)+delta)
      panel.querySelector('[data-hide-proof]').addEventListener('click',()=>panel.close())
      panel.querySelector('[data-next-proof]').addEventListener('click',()=>step(1))
      panel.querySelector('[data-previous-proof]').addEventListener('click',()=>step(-1))
      panel.addEventListener('keydown',key=>{
        if(key.key==='ArrowLeft'||key.key==='ArrowRight'){
          key.preventDefault()
          step(key.key==='ArrowRight'?1:-1)
        }
      })
      panel.addEventListener('click',e=>{
        if(e.target!==panel)return
        const r=panel.getBoundingClientRect()
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
      })
      panel.addEventListener('close',()=>{
        panel?.remove()
        panel=undefined
        if(focusOnClose.isConnected)focusOnClose.focus({preventScroll:true})
      },{once:true})
      present(links.indexOf(link))
      panel.showModal()
    },{signal})
  }
  signal.addEventListener('abort',()=>{panel?.remove()},{once:true})
}

const root=document.documentElement
const isQuiet=()=>root.classList.contains('motion-off')
const on=(signal,el,type,fn)=>el.addEventListener(type,fn,el===signal?{once:true}:{signal})
const clamp=(min,max,x)=>Math.max(min,Math.min(max,x))
const sizes=()=>matchMedia('(min-width: 900px) and (min-height: 540px)').matches

function makeIdentity(signal,initial){
 const {gsap}=window
 const face=query('#name .face'),portrait=face.querySelector('.portrait')
 const back=query('.sweep-back path'),front=query('.sweep-front path'),dot=query('.sweep-front circle')
 const role=query('.role'),names=all('.role>span')
 const parts=[back,front].map(path=>({path,length:path.getTotalLength()}))
 const dx=gsap.quickTo(portrait,'x',{duration:.55,ease:'power3.out'})
 const dy=gsap.quickTo(portrait,'y',{duration:.55,ease:'power3.out'})
 const tilt=gsap.quickTo(portrait,'rotation',{duration:.55,ease:'power3.out'})
 const parallax=gsap.quickTo(face,'rotation',{duration:.65,ease:'power3.out'})
 let current=initial??0,shown=false,timer,travel,started=false
 const orbit={distance:0}
 function pin(){
   const d=orbit.distance
   const path=d<parts[0].length?parts[0]:parts[1]
   const {x,y}=path.path.getPointAtLength(d-(path===parts[0]?0:parts[0].length))
   dot.setAttribute('transform',`translate(${x} ${y})`)
   dot.style.visibility=path===parts[0]&&x>60&&x<277?'hidden':'visible'
 }
 function measure(){
   if(!isQuiet())role.style.width=Math.ceil(names[current].getBoundingClientRect().width+3)+'px'
 }
 function reset(){
   gsap.killTweensOf(names)
   names.forEach((node,i)=>gsap.set(node,{yPercent:i===current?0:110,y:0,rotation:0}))
   measure()
 }
 function advance(){
   if(!shown||isQuiet()||document.hidden)return
   const prev=names[current]
   current=(current+1)%names.length
   measure()
   gsap.to(prev,{yPercent:-114,rotation:-3,duration:.44,transformOrigin:'left center',ease:'power2.inOut'})
   gsap.fromTo(names[current],{yPercent:115,rotation:3},{yPercent:0,rotation:0,transformOrigin:'left center',duration:.52,delay:.09,ease:'power3.out'})
 }
 function activity(){
   clearInterval(timer)
   if(isQuiet()||!shown||document.hidden){travel?.pause();return}
   if(!started){
     started=true
     face.classList.add('hero-moving')
     gsap.fromTo([back,front],{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.65,stagger:.45,ease:'power2.inOut'})
     gsap.fromTo(portrait,{scale:.84,rotation:-9},{scale:1,rotation:0,duration:.95,ease:'back.out(1.3)'})
     gsap.fromTo([query('.name-main'),query('#name>em')],{y:28,xPercent:i=>i?4:-4},{y:0,xPercent:0,stagger:.065,duration:.95,ease:'power3.out'})
     gsap.fromTo(dot,{opacity:0},{opacity:1,delay:.85,duration:.4})
     travel=gsap.to(orbit,{distance:parts[0].length+parts[1].length,duration:4.6,repeat:-1,ease:'none',onUpdate:pin})
   }else travel?.play()
   timer=setInterval(advance,2790)
 }
 function update(){
   reset()
   if(isQuiet()){
     gsap.killTweensOf([front,back,face,portrait,dot,query('.name-main'),query('#name>em')])
     gsap.set([front,back],{strokeDashoffset:0})
     gsap.set([face,portrait,query('.name-main'),query('#name>em')],{clearProps:'transform'})
     gsap.set(dot,{opacity:0})
   }else if(started)gsap.set(dot,{opacity:1})
   activity()
 }
 on(signal,query('.intro'),'pointermove',e=>{
   if(e.pointerType!=='mouse'||isQuiet()||!shown)return
   const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
   dx(x*28);dy(y*19);tilt(x*12);parallax(x*11-y*10)
 })
 on(signal,query('.intro'),'pointerleave',()=>{
   if(isQuiet())return
   dx(0);dy(0);tilt(0);parallax(0)
 })
 const io=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;activity()})
 io.observe(query('.masthead'))
 on(signal,document,'visibilitychange',activity)
 on(signal,window,'resize',measure)
 document.fonts.ready.then(()=>{if(!signal.aborted)measure()})
 on(signal,signal,'abort',()=>{
   io.disconnect();clearInterval(timer);travel?.kill()
   gsap.killTweensOf([portrait,face,dot,...names,front,back])
 })
 return {update,state:()=>current}
}

// Progress is driven by document coordinates. Moving back reverses the same track.
function makeJourney(signal){
 const {gsap}=window
 const stack=query('.milestone-picture'),moments=all('.moment'),media=all('.milestone-scene')
 let scope,large
 function release(){
   scope?.revert()
   for(const tip of all('.stylus'))tip.style.removeProperty('transform')
   stack.classList.remove('in-use')
   query('.journey').classList.remove('has-stack')
   for(const [i,scene] of media.entries())moments[i].append(scene)
 }
 function rebuild(){
   release()
   large=sizes()
   if(isQuiet())return
   if(large){
     stack.classList.add('in-use')
     query('.journey').classList.add('has-stack')
     stack.append(...media)
   }
   scope=gsap.context(()=>{
     connector()
     const path=query('.lifeline')
     const ruler=gsap.timeline({scrollTrigger:{trigger:path,start:'top 54%',end:'bottom 54%',scrub:.15}})
     ruler.fromTo('.lifeline-ink',{scaleY:0},{scaleY:1,ease:'none'},0)
       .fromTo('.lifeline i',{top:'0%'},{top:'100%',ease:'none'},0)
     moments.forEach((moment,i)=>{
       const scene=media[i]
       const copy=moment.querySelector('.moment-copy')
       const trigger={trigger:moment,start:'top 90%',end:'top 54%',scrub:.18}
       gsap.fromTo(copy,{x:large?26:12},{x:0,ease:'power2.out',scrollTrigger:trigger})
       const tween=gsap.timeline({scrollTrigger:{
         trigger:large?moment:scene,start:large?'top 77%':'top 99%',end:large?'bottom 25%':'bottom 12%',scrub:.18
       },defaults:{ease:'power2.inOut'}})
       const speed=large?1:.85
       if(large){
         // Each image occupies the space vacated by the previous one. No scroll interception.
         tween.fromTo(scene,{yPercent:32,rotationX:8,scale:.83,autoAlpha:0,clipPath:'inset(96% -15% -10% -15%)'},
           {yPercent:0,rotationX:0,scale:1,autoAlpha:1,clipPath:'inset(-12% -15% -10% -15%)',duration:.29},.025)
           .to(scene,{yPercent:-29,rotationX:-8,scale:.88,autoAlpha:0,clipPath:'inset(-10% -15% 96% -15%)',duration:.29},.685)
           .set(scene,{autoAlpha:0},1)
       }else{
         tween.fromTo(scene,{yPercent:11,scale:.91},{yPercent:-3,scale:1,duration:1,ease:'power1.out'},0)
       }
       const trace=scene.querySelector('.trace')
       if(trace){
         // The paper remains intact. A separate drawing tool follows the engraved register.
         const needle=scene.querySelector('.stylus'),guide={progress:0},length=trace.getTotalLength()
         function move(){
           const point=trace.getPointAtLength(length*guide.progress)
           needle.style.transform=`translate(${point.x}px,${point.y}px)`
         }
         move()
         tween.fromTo(trace,{strokeDashoffset:1,strokeDasharray:'1 1'},{strokeDashoffset:0,duration:.65,ease:'power1.inOut'},.16)
         tween.to(guide,{progress:1,duration:.65,ease:'power1.inOut',onUpdate:move},.16)
         tween.fromTo(needle.lastElementChild,{attr:{r:11},opacity:1},
           {attr:{r:32},opacity:0,repeat:2,duration:.215,ease:'power1.out'},.16)
       }else{
         tween.fromTo(scene.querySelector('.near'),{xPercent:10,yPercent:16,rotation:3},
           {xPercent:-3,yPercent:-9,rotation:-1,duration:speed,ease:'none'},0)
         tween.fromTo(scene.querySelector('.distance'),{yPercent:-4,xPercent:-3},{yPercent:7,xPercent:4,duration:speed,ease:'none'},0)
       }
     })
     gsap.fromTo('.horizon',{clipPath:'ellipse(35% 55% at 50% 92%)'},{
       clipPath:'ellipse(113% 113% at 50% 92%)',
       scrollTrigger:{trigger:'.threshold',start:'top 100%',end:'top 5%',scrub:.15},ease:'none'
     })
     const shot=query('.editor-still')
     gsap.fromTo(shot,{clipPath:'inset(32% 0%)'},{clipPath:'inset(0% 0%)',ease:'power1.out',
       scrollTrigger:{trigger:shot,start:'top 98%',end:'top 59%',scrub:.12}})
     gsap.fromTo('.editor-still>img',{scale:1.1},{scale:1,ease:'none',
       scrollTrigger:{trigger:shot,start:'top 100%',end:'top 28%',scrub:.16}})
     gsap.fromTo('.results dd',{y:22,rotationX:34},{y:0,rotationX:0,stagger:.18,ease:'power1.out',
       scrollTrigger:{trigger:'.results',start:'top 94%',end:'center 61%',scrub:.14}})
     gsap.fromTo('.threshold-title',{scale:.65,yPercent:48},{
       scale:1.1,yPercent:-18,scrollTrigger:{trigger:'.threshold',start:'top bottom',end:'bottom top',scrub:.17},ease:'none'
     })
     gsap.fromTo('.approach li',{backgroundSize:'0% 1px'},{backgroundSize:'100% 1px',stagger:.12,ease:'power1.out',
       scrollTrigger:{trigger:'.approach ol',start:'top 90%',end:'bottom 68%',scrub:.08}})
     for(const row of all('.work-row')){
       gsap.fromTo(row.querySelector('h3'),{xPercent:large?8:6},{xPercent:0,ease:'power3.out',
         scrollTrigger:{trigger:row,start:'top 103%',end:'top 72%',scrub:.15}})
     }
   })
 }
 const rotate=gsap.quickTo(stack,'rotationY',{duration:.8,ease:'power3.out'})
 const lift=gsap.quickTo(stack,'rotationX',{duration:.8,ease:'power3.out'})
 on(signal,query('.journey'),'pointermove',e=>{
   if(!large||isQuiet()||e.pointerType!=='mouse')return
   rotate((e.clientX/innerWidth-.5)*13);lift((.5-e.clientY/innerHeight)*9)
 })
 on(signal,query('.journey'),'pointerleave',()=>{if(large&&!isQuiet()){rotate(0);lift(0)}})
 on(signal,window,'resize',()=>{if(large!==sizes())rebuild()})
 on(signal,signal,'abort',()=>{release();gsap.killTweensOf(stack)})
 return ()=>{gsap.set(stack,{rotationY:0,rotationX:0});rebuild()}
}

function galleryOfCards(signal,selected=0){
 const tabs=all('.study-tabs button'),views=all('.study-views a')
 function select(index,fromClick=false){
   selected=index
   tabs.forEach((node,i)=>{
     node.setAttribute('aria-pressed',String(i===index))
     views[i].hidden=i!==index
   })
   if(fromClick&&!isQuiet())views[index].animate([
     {clipPath:'inset(0 83% 0 0)',transform:'translateX(-12px)'},
     {clipPath:'inset(0 0% 0 0)',transform:'translateX(0)'}
   ],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'})
 }
 tabs.forEach((tab,i)=>on(signal,tab,'click',()=>select(i,true)))
 select(selected)
 return ()=>selected
}
function widgetLab(signal,initial){
 const area=query('#widget-lab'),frame=query('.lab-frame')
 const sets=all('[data-set]'),shelves=all('[data-shelf]'),items=all('[data-widget]')
 const tip=query('.lab-print small')
 const counter=query('.lab-id'),copy=query('[data-lab-copy]'),feedback=query('.copy-state')
 let current,animation,timer,ready=false
 const pick=el=>el.querySelector('button')
 const shelf=el=>el.closest('[data-shelf]').dataset.shelf
 const original=el=>el.querySelector('a')
 const name=el=>el.querySelector('button span').textContent
 const move=step=>select(items[(items.indexOf(current)+items.length+step)%items.length],step)
 function select(item,dir=1){
   if(!item||item===current)return
   const turn=current&&shelf(current)!==shelf(item)
   current=item
   clearTimeout(timer)
   feedback.textContent=''
   for(const tab of sets)tab.setAttribute('aria-pressed',String(tab.dataset.set===shelf(item)))
   for(const list of shelves)list.hidden=list.dataset.shelf!==shelf(item)
   for(const node of items)pick(node).setAttribute('aria-pressed',String(node===item))
   counter.textContent=item.querySelector('samp').textContent+' / '+items.length+' · '+name(item)
   tip.textContent=item.dataset.widget==='progress-life-weeks'?tip.dataset.setup:tip.dataset.default
   const print=document.createElement('img')
   print.width=640;print.height=480
   print.alt=name(item)
   print.decoding='async'
   print.fetchPriority='low'
   print.loading=ready?'eager':'lazy'
   print.src=pick(item).dataset.shot
   const link=document.createElement('a')
   link.href=original(item).href
   link.target='_blank'
   link.rel='noopener noreferrer'
   link.setAttribute('aria-label',original(item).getAttribute('aria-label'))
   link.append(print)
   const commit=()=>{
     if(signal.aborted||current!==item)return
     animation?.cancel()
     frame.replaceChildren(link)
     if(ready&&!isQuiet())animation=link.animate([
       {transform:`translateX(${dir<0?-12:12}px)`,opacity:.62},
       {transform:'translateX(0)',opacity:1}
     ],{duration:230,easing:'cubic-bezier(.2,.7,.2,1)'})
   }
   if(!ready)commit()
   else{
     // Never pair a new name with a clickable, stale print.
     frame.replaceChildren()
     print.decode().then(commit,()=>{
       if(signal.aborted||current!==item)return
       link.textContent=original(item).getAttribute('aria-label')
       commit()
     })
   }
   if(turn&&ready)window.ScrollTrigger?.refresh()
 }
 for(const tab of sets)on(signal,tab,'click',()=>{
   if(tab.getAttribute('aria-pressed')==='true')return
   select(items.find(item=>shelf(item)===tab.dataset.set))
 })
 for(const item of items)on(signal,pick(item),'click',e=>{
   select(item,items.indexOf(item)-items.indexOf(current))
   // A deliberate tap near the end of a long list can put its picture above
   // the viewport. Bring only the missing part back. Never follow passive scroll.
   if(innerWidth<=720&&e.detail){
     const rect=frame.getBoundingClientRect()
     if(rect.top< -12)frame.scrollIntoView({behavior:isQuiet()?'instant':'smooth',block:'nearest'})
   }
 })
 for(const [control,step]of [['[data-lab-prev]',-1],['[data-lab-next]',1]])on(signal,query(control),'click',()=>move(step))
 on(signal,area,'keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
   if(!e.target.matches('[data-widget] button, .lab-control button, [data-set]'))return
   e.preventDefault()
   const step=e.key==='ArrowLeft'?-1:1
   if(e.target.matches('[data-set]')){
     const index=sets.indexOf(e.target)
     const tab=sets[(index+step+sets.length)%sets.length]
     tab.focus();tab.click()
     return
   }
   move(step)
   if(e.target.closest('[data-widget]'))pick(current).focus()
 })
 on(signal,copy,'click',async()=>{
   const item=current
   const url=original(item).href
   try{
     await navigator.clipboard.writeText(url)
     if(signal.aborted||item!==current)return
     feedback.textContent=copy.dataset.copied
   }catch{
     if(signal.aborted||item!==current)return
     const bare=document.createElement('code')
     bare.textContent=url
     feedback.replaceChildren(copy.dataset.error+' ',bare)
   }
   clearTimeout(timer)
   timer=setTimeout(()=>{feedback.textContent=''},feedback.childElementCount?18000:2400)
 })
 on(signal,window,'portfolio-motion',()=>{if(isQuiet())animation?.cancel()})
 on(signal,signal,'abort',()=>{clearTimeout(timer);animation?.cancel()})
 select(items.find(item=>item.dataset.widget===initial)||items.find(item=>pick(item).getAttribute('aria-pressed')==='true')||items[0])
 ready=true
 return ()=>current.dataset.widget
}

function projectIndex(signal,initial='all'){
 const region=query('#catalog')
 const groups=all('[data-filter]')
 const rows=all('[data-record]')
 const tally=region.querySelector('.tally')
 const proof=region.querySelector('.proof-view')
 const image=proof.firstElementChild
 const label=proof.lastElementChild
 const heading=region.querySelector('sup')
 const code=region.querySelector('#more-work')
 const desktop=matchMedia('(min-width: 940px) and (min-height: 550px)')
 let filter=initial,current,animation
 function reveal(row){
   if(!row||!desktop.matches||row===current)return
   current?.classList.remove('reading')
   current=row
   row.classList.add('reading')
   const art=row.querySelector('.entry-pic')
   const heading=row.querySelector('h3').cloneNode(true)
   heading.querySelectorAll('.sr-only,svg').forEach(node=>node.remove())
   const title=heading.textContent.trim()
   const note=row.dataset.caption||''
   // A late response must never label another project or replace its preview.
   const put=pic=>{
     if(signal.aborted||current!==row)return
     const was=image.firstElementChild
     if(was===pic)return
     image.replaceChildren(pic)
     label.textContent=pic.tagName==='IMG'?title+'  /  '+note:note
     animation?.cancel()
     if(was&&pic.tagName==='IMG'&&!isQuiet())animation=pic.animate([
       {transform:'translateY(12px) scale(.97)',opacity:.62},
       {transform:'translateY(0) scale(1)',opacity:1}
     ],{duration:265,easing:'cubic-bezier(.18,.73,.25,1)'})
   }
   const name=document.createElement('span')
   name.textContent=title
   if(!art){put(name);return}
   const pic=art.cloneNode()
   pic.removeAttribute('class')
   pic.loading='eager'
   if(pic.complete&&pic.naturalWidth){put(pic);return}
   put(name)
   // The title remains the final presentation if the original cannot decode.
   pic.decode().then(()=>put(pic),()=>{})
 }
 let ticking=0,viewing=false
 function scroll(){
   ticking=0
   if(!viewing||!desktop.matches||signal.aborted)return
   const mid=innerHeight*.48
   let best=null,dist=Infinity
   for(const row of rows){
     if(row.hidden)continue
     const rect=row.getBoundingClientRect()
     const distance=Math.abs(rect.top+rect.height/2-mid)
     if(distance<dist){best=row;dist=distance}
   }
   reveal(best)
 }
 const tick=()=>{if(!ticking&&desktop.matches&&viewing)ticking=requestAnimationFrame(scroll)}
 function select(key){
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
   tick()
   if(viewing)window.ScrollTrigger?.refresh()
 }
 function showAnchor(hash){
   if(!/^#[a-z0-9-]+$/.test(hash))return false
   const name=hash.slice(1)
   const target=document.getElementById(name.startsWith('project-')?'index-'+name.slice(8):name)
   if(target&&region.contains(target)&&target.closest('[hidden]')){
     select('all')
     return true
   }
   return false
 }
 on(signal,document,'click',e=>{
   const a=e.target.closest('a[href^="#"]')
   if(a&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.ctrlKey)showAnchor(a.hash)
 })
 on(signal,window,'hashchange',()=>{
   if(showAnchor(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'})
 })
 for(const g of groups)on(signal,g,'click',()=>select(g.dataset.filter))
 for(const row of rows){
   on(signal,row,'pointerenter',e=>{if(e.pointerType==='mouse')reveal(row)})
   on(signal,row,'focusin',()=>reveal(row))
 }
 const observer=new IntersectionObserver(([entry])=>{
   viewing=entry.isIntersecting
   if(viewing)tick()
 },{rootMargin:'160px'})
 observer.observe(region)
 on(signal,window,'scroll',tick)
 on(signal,window,'resize',tick)
 on(signal,window,'portfolio-motion',()=>{if(isQuiet())animation?.cancel()})
 on(signal,signal,'abort',()=>{observer.disconnect();cancelAnimationFrame(ticking);animation?.cancel()})
 select(initial)
 showAnchor(location.hash)
 return ()=>filter
}
// Observe the text column. The desktop plates share one sticky container.
function loadPrints(signal){
 const images=all('[data-plate]')
 function reveal(img){
   if(!img.hasAttribute('src'))img.src=img.dataset.plate
 }
 if(!window.IntersectionObserver){images.forEach(reveal);return}
 const targets=new Map(images.map(img=>[img.closest('.moment'),img]))
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     reveal(targets.get(entry.target))
     observer.unobserve(entry.target)
   }
 },{rootMargin:'42% 0px'})
 const watch=()=>targets.forEach((_,item)=>observer.observe(item))
 if(scrollY>0)watch()
 else window.addEventListener('scroll',watch,{passive:true,signal,once:true})
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
}
export function setupStory(signal,initial={}){
 loadPrints(signal)
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 const pause=query('[data-pause]')
 const {gsap,ScrollTrigger}=window
 let paused=initial.paused??false
 const enabled=Boolean(gsap&&ScrollTrigger)
 enableCertificates(signal)
 const register=projectIndex(signal,initial.filter)
 const widget=widgetLab(signal,initial.widget)
 const study=galleryOfCards(signal,initial.study)
 let artwork=()=>initial.artwork
 import('./letters.js').then(({typeset})=>{
   if(!signal.aborted)artwork=typeset(signal,initial.artwork)||artwork
 }).catch(()=>{ /* Static text remains visible. */ })
 if(enabled){
   gsap.registerPlugin(ScrollTrigger)
   ScrollTrigger.config({ignoreMobileResize:true})
   detailLens(signal)
 }
 const identity=enabled?makeIdentity(signal,initial.role):null
 const journey=enabled?makeJourney(signal):null
 let mounted=false
 function update(){
   const gallery=query('#work')
   const box=gallery.getBoundingClientRect()
   const pinned=mounted&&box.top<innerHeight*.18&&box.bottom>innerHeight*.44
   const region=mounted&&!pinned&&['#links','#learning','#widget-lab',...[...all('[data-record]')].reverse().filter(row=>!row.hidden).map(row=>'#'+row.id),'#catalog',
     '.threshold','#process','#film','#habits','[data-moment="3"]','[data-moment="2"]','[data-moment="1"]','#about']
     .map(query).find(el=>el.getBoundingClientRect().top<=innerHeight*.3)
   const y=region&&region.getBoundingClientRect().top
   const work=gallery.dataset.selected
   root.classList.toggle('motion-off',!enabled||paused||media.matches)
   pause.hidden=!enabled||media.matches
   pause.setAttribute('aria-pressed',String(paused))
   pause.setAttribute('aria-label',root.dataset.lang==='zh'?(paused?'继续动效':'暂停动效'):(paused?'Resume motion':'Pause motion'))
   identity?.update()
   journey?.()
   window.dispatchEvent(new CustomEvent('portfolio-motion',{detail:{pinned,work}}))
   if(region)scrollBy({top:region.getBoundingClientRect().top-y,behavior:'instant'})
   mounted=true
 }
 update()
 on(signal,pause,'click',()=>{paused=!paused;update()})
 on(signal,media,'change',update)
 const refresh=()=>{if(!signal.aborted)ScrollTrigger?.refresh()}
 on(signal,query('.early'),'toggle',refresh)
 on(signal,query('.deck-set'),'toggle',refresh)
 document.fonts.ready.then(refresh)
 return {state:()=>({paused,role:identity?.state(),study:study(),artwork:artwork(),filter:register(),widget:widget()}),refresh}
}

// Continue the orbital line through the empty margin, away from the reading column.
function connector(){
 const intro=query('.intro'),svg=query('.thread'),stroke=svg.querySelector('path')
 function fit(){
   const top=intro.getBoundingClientRect().top
   const jump=query('.story-jump span').getBoundingClientRect()
   const end=query('.lifeline').getBoundingClientRect(),width=innerWidth
   const ex=end.left+1,ey=end.top-top
   const sx=jump.left+jump.width/2,sy=jump.bottom-top
   const route=`M${sx} ${sy} C${sx} ${sy+64} ${ex} ${ey-88} ${ex} ${ey}`
   svg.setAttribute('viewBox','0 0 '+width+' '+Math.ceil(ey))
   svg.style.height=Math.ceil(ey)+'px'
   stroke.setAttribute('d',route)
 }
 fit()
 window.gsap.fromTo(stroke,{strokeDashoffset:1},{strokeDashoffset:0,ease:'none',scrollTrigger:{
   trigger:intro,start:0,end:()=>Math.max(50,scrollY+query('.lifeline').getBoundingClientRect().top-innerHeight*.54),
   onRefreshInit:fit,scrub:.13
 }})
}

function detailLens(signal){
 const {gsap}=window
 const images=all('.editor-still,.study-views a')
 for(const item of images){
   let zoom
   const hide=()=>{
     if(!zoom)return
     const node=zoom
     zoom=null
     gsap.to(node,{opacity:0,duration:.14,overwrite:true,onComplete:()=>node.remove()})
   }
   on(signal,item,'pointermove',e=>{
     if(e.pointerType!=='mouse'||isQuiet()||innerWidth<760)return
     const origin=item.querySelector('img')
     if(!origin.naturalWidth)return
     const box=origin.getBoundingClientRect()
     if(!zoom){
       zoom=document.createElement('span')
       zoom.className='loupe'
       zoom.ariaHidden='true'
       const clone=origin.cloneNode()
       clone.alt=''
       clone.loading='eager'
       zoom.append(clone)
       item.append(zoom)
       gsap.fromTo(zoom,{opacity:0},{opacity:1,duration:.17})
     }
     const anchor=item.getBoundingClientRect()
     zoom.style.left=(box.left-anchor.left)+'px'
     zoom.style.top=(box.top-anchor.top)+'px'
     zoom.style.width=box.width+'px'
     zoom.style.height=box.height+'px'
     const x=clamp(0,box.width,e.clientX-box.left)
     const y=clamp(0,box.height,e.clientY-box.top)
     const at=`${x}px ${y}px`
     zoom.style.clipPath=`circle(${Math.min(115,box.width*.22)}px at ${at})`
     zoom.firstChild.style.transformOrigin=at
   })
   on(signal,item,'pointerleave',hide)
   on(signal,window,'portfolio-motion',hide)
   on(signal,window,'scroll',()=>{if(zoom)hide()})
 }
 for(const row of all('.approach li,.socials a')){
   on(signal,row,'pointermove',e=>{
     if(e.pointerType!=='mouse'||isQuiet())return
     const r=row.getBoundingClientRect()
     row.style.setProperty('--pointer',(e.clientX-r.left)/r.width*100+'%')
   })
 }
}
