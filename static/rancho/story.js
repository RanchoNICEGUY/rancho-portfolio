import { projectIndex, proofLinks, invitation } from './folio.js'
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
   for(const [i,scene] of media.entries()){scene.inert=false;moments[i].append(scene)}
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
     const disconnect=connector()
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
         // Keep links in the clipped layers out of the tab sequence.
         scene.inert=true
         tween.eventCallback('onUpdate',()=>{
           const progress=tween.progress()
           const inert=progress<.16||progress>.84
           if(scene.inert!==inert)scene.inert=inert
         })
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
     return disconnect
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
function widgetLab(signal,reading=false){
 const area=query('#widget-lab'),sky=query('.widget-sky'),study=query('#learning'),title=query('#learn-title')
 const source=query('.widget-source'),dot=query('.widget-dot'),type=query('.widget-type')
 const cloud=query('.widget-cloud'),items=all('#widget-lab [data-widget]')
 const boxes=[]
 const pen=type.getContext('2d'),forced=matchMedia('(forced-colors: active)')
 const unit=x=>clamp(0,1,x)
 const ease=x=>unit(x)**2*(3-2*unit(x))
 const move=(x,y)=>'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'
 let live=false,near=true,frame,measure='',cells=[]
 for(const item of items){
   const [w,h]=item.dataset.crop.split(' ').map(Number)
   const label=item.querySelector('small')
   boxes.push({item,ratio:h/w,label})
   item.firstElementChild.style.aspectRatio=w+'/'+h
   item.querySelector('img').style.width=64000/w+'%'
 }
 // The heading stays in normal flow. Its actual glyphs supply the ASCII mask.
 function typeset(w,h){
   const css=getComputedStyle(title),size=clamp(6,9,h/11)
   type.width=w;type.height=h
   pen.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
   pen.letterSpacing=css.letterSpacing
   const text=title.textContent,metrics=pen.measureText(text)
   pen.fillText(text,0,(h+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2,w)
   const mask=pen.getImageData(0,0,w,h).data
   cells=[]
   for(let y=size*.4;y<h;y+=size*.84)for(let x=size*.3;x<w;x+=size*.57){
     if(mask[4*(Math.floor(y)*w+Math.floor(x))+3]>60)cells.push([x,y])
   }
   const dpr=Math.min(2,devicePixelRatio||1)
   type.width=(w+32)*dpr;type.height=(h+32)*dpr
   type.style.width=w+32+'px';type.style.height=h+32+'px'
   pen.scale(dpr,dpr)
   pen.textAlign='center';pen.textBaseline='middle';pen.font='bold '+size+'px Menlo,monospace'
 }
 function print(box,top,pass){
   const w=Math.ceil(box.width),h=Math.ceil(box.height)
   const solid=ease((pass-.46)/.54)
   title.style.clipPath=pass>=1?'':'inset(-.08em '+(1-solid)*100+'% -.08em 0)'
   type.style.visibility=pass>0&&pass<1?'visible':'hidden'
   if(!pass||pass===1||!w||!h)return
   if(measure!==w+'x'+h){typeset(w,h);measure=w+'x'+h}
   type.style.transform=move(box.left-16,top-16)
   pen.clearRect(0,0,w+32,h+32)
   pen.fillStyle=getComputedStyle(root).getPropertyValue('--blue').trim()
   const ink='#*%x@#+*',tick=Math.floor(pass*44)
   for(let i=0;i<cells.length;i++){
     const [x,y]=cells[i],seed=unit((pass*1.64-x/w)/.35)
     if(!seed||x<solid*w)continue
     const spread=(1-seed)**2
     pen.fillText(ink[(i*13+tick)%8],16+x+spread*14,16+y+spread*(h/2-y+Math.sin(i*7)*12))
   }
 }
 function draw(){
   frame=0
   if(!live||!near)return
   const {top,width:w,height:h}=sky.getBoundingClientRect()
   const left=(study.getBoundingClientRect().top-top)/h
   const box=title.getBoundingClientRect()
   const grow=unit((4.35-left)/2.47),gather=ease((1.88-left)/.84)
   const fly=ease((1.08-left)/.56),pass=unit((.52-left)/.48)
   const count=5+grow*(items.length-5),scale=(5/count)**.43
   const tile=Math.min(w*.42,h*.35,Math.sqrt(w*h)*.234)
   const cx=w*.5,cy=h*.46
   const rx=w*.48-tile*scale*.48,ry=h*.429-tile*scale*.38
   sky.style.setProperty('--tile',tile+'px')
   cloud.style.setProperty('--label',Math.min(2.10,1/scale))
   cloud.style.setProperty('--caption',1-ease(gather/.24))
   cloud.style.setProperty('--size',1-ease(gather/.75))
   cloud.style.setProperty('--seed',ease((gather-.49)/.21)*(1-ease((gather-.9)/.1)))
   source.style.opacity=1-ease(gather/.42)
   source.style.visibility=gather>.42?'hidden':''
   // Relax neighboring captures before the spiral closes. Geometry depends on
   // distance alone, so the same scroll position always gives the same layout.
   const active=Math.min(items.length,Math.ceil(count))
   for(const [i,b] of boxes.entries()){
     const text=w<720?b.label.dataset.short:b.item.getAttribute('aria-label')
     if(b.label.textContent!==text)b.label.textContent=text
     const r=i?Math.sqrt((i+1)/(count+.5)):0
     const angle=i*2.39996+(w<h?-.16:1.33)+grow*.38
     b.size=scale*(i?1+.09*Math.sin(i*3.7):1.14)
     b.entry=ease((count-i)/1.12)
     b.x=cx+rx*r*Math.cos(angle);b.y=cy+ry*r*Math.sin(angle)
     b.w=tile*b.size;b.h=b.w*b.ratio
     b.item.hidden=i>count+5||gather===1
   }
   for(let pass=0;pass<5&&gather<1;pass++)for(let i=0;i<active;i++){
     const a=boxes[i]
     for(let j=i+1;j<active;j++){
       const b=boxes[j],dx=a.x-b.x,dy=a.y-b.y
       const d=(dx/((a.w+b.w)/2+12))**2+(dy/((a.h+b.h)/2+28))**2
       if(d>1.52||!d)continue
       const push=(1.23/Math.sqrt(d)-1)*.47
       a.x+=dx*push*b.entry;a.y+=dy*push*b.entry
       b.x-=dx*push;b.y-=dy*push
     }
     a.x=clamp(12+a.w/2,w-12-a.w/2,a.x)
     a.y=clamp(h*.03+a.h/2,h*.90-a.h/2,a.y)
   }
   for(const [i,b] of boxes.entries()){
     const {item,entry,size}=b
     if(item.hidden)continue
     const a=gather*(1.5+i*.022),u=b.x-cx,v=b.y-cy
     const x=cx+(u*Math.cos(a)-v*Math.sin(a)*w/h)*(1-gather)
     const y=cy+(v*Math.cos(a)+u*Math.sin(a)*h/w)*(1-gather)
     item.style.transform=move(x,y)+' translate(-50%,-50%) rotate('+(2.6*Math.sin(i*17+grow*4))+'deg) scale('+size*(.68+.32*entry)+')'
     item.style.opacity=entry
     item.style.pointerEvents=entry>.55&&gather<.18?'':'none'
   }
   // The point lands on the actual line, even when fonts or viewport change.
   const line=box.top-top,trail=unit(pass/.82),arc=Math.sin(Math.PI*fly)
   const x=cx+(box.left-12-cx)*fly+arc*.065*w+trail*(box.width+24)
   const y=cy+(line+box.height/2-cy)*fly-arc*.175*h-Math.sin(trail*Math.PI)*9
   const size=ease((gather-.72)/.26)*(1-ease((pass-.78)/.22))
   dot.style.transform=move(x-8,y-8)+' scale('+size+')'
   print(box,line,pass)
 }
 function tick(){if(live&&near&&!frame)frame=requestAnimationFrame(draw)}
 function sync(){
   live=Boolean(pen&&!reading&&!isQuiet()&&!forced.matches&&CSS.supports('height:100svh'))
   area.classList.toggle('is-swarm',live)
   if(live){draw();tick();return}
   title.style.clipPath=''
   source.removeAttribute('style')
   for(const {item,label} of boxes){
     item.hidden=false;item.removeAttribute('style');label.textContent=item.getAttribute('aria-label')
   }
 }
 // The first Tab enters the ordinary list, in source order, with a skip link.
 on(signal,area,'focusin',e=>{
   if(!live||!e.target.matches('a:focus-visible'))return
   reading=true;sync()
   e.target.scrollIntoView({block:'nearest',behavior:'instant'})
 })
 const watch=new IntersectionObserver(([entry])=>{
   near=entry.isIntersecting
   area.classList.toggle('near',near)
   tick()
 },{rootMargin:'25% 0px'})
 watch.observe(area)
 on(signal,window,'portfolio-motion',sync)
 on(signal,forced,'change',sync)
 on(signal,window,'scroll',tick)
 on(signal,window,'resize',tick)
 document.fonts.ready.then(()=>{measure='';if(!signal.aborted)tick()})
 on(signal,signal,'abort',()=>{watch.disconnect();cancelAnimationFrame(frame)})
 return ()=>reading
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
 proofLinks(signal,document.querySelector('main'))
 invitation(signal)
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

// The curved lead-in and the straight rail share one scroll distance and tip.
function connector(){
 const svg=query('.thread'),stroke=svg.querySelector('path'),jump=query('.story-jump span')
 const rail=query('.lifeline'),ink=rail.querySelector('.lifeline-ink'),dot=rail.querySelector('i')
 let start,join,finish,ex,ey,length,run,height
 function fit(){
   const box=jump.getBoundingClientRect(),line=rail.getBoundingClientRect()
   const bounds=svg.getBoundingClientRect()
   const sx=box.left+box.width/2-bounds.left,sy=box.bottom-bounds.top
   ex=line.left+line.width/2-bounds.left
   ey=line.top-bounds.top
   height=line.height
   const bend=(ey-sy)*.45
   svg.setAttribute('viewBox','0 0 '+bounds.width+' '+Math.ceil(ey))
   svg.style.height=Math.ceil(ey)+'px'
   stroke.setAttribute('d',`M${sx} ${sy} C${sx} ${sy+bend} ${ex} ${ey-bend} ${ex} ${ey}`)
   length=stroke.getTotalLength()
   start=Math.max(0,scrollY+box.bottom-innerHeight+12)
   join=Math.max(start+1,scrollY+line.top-innerHeight*.54)
   run=join-start
   finish=join+height
 }
 function draw(travel){
   const t=clamp(0,1,travel/run)
   // Ease the long mobile lead-in to match the speed of the rail at both ends.
   const u=t+clamp(0,1.35,run/length-1)*t*(1-t)*(1-2*t)
   const distance=u*length
   const down=Math.max(0,travel-run)
   const point=t<1?stroke.getPointAtLength(distance):null
   const x=point?point.x-ex:0,y=point?point.y-ey:down
   const size=clamp(0,1,distance/28)*(.48+.52*u)
   // Write normalised SVG units directly. Tweening 1px → 0px rounds to two frames.
   stroke.style.strokeDashoffset=String(1-u)
   ink.style.transform=`scaleY(${down/height})`
   dot.style.transform=`translate(${x}px,${y}px) scale(${size})`
 }
 // Spread each scroll delta over a few frames, including the first wheel gesture
 // during ScrollTrigger startup. Overlapping deltas add without restarting a tween.
 const pending=[]
 const position=()=>clamp(0,finish-start,scrollY-start)
 let frame=0,target
 function follow(now){
   frame=0
   let travel=target
   for(let i=pending.length-1;i>=0;i--){
     const {time,delta}=pending[i],t=clamp(0,1,(now-time)/210)
     if(t===1){pending.splice(0,i+1);break}
     travel-=delta*(1-t*t*(3-2*t))
   }
   draw(clamp(0,finish-start,travel))
   if(pending.length)frame=requestAnimationFrame(follow)
 }
 function track(){
   const next=position()
   if(next===target)return
   pending.push({time:performance.now(),delta:next-target})
   target=next
   if(!frame)frame=requestAnimationFrame(follow)
 }
 function refresh(){
   fit()
   track()
   if(!frame)draw(target)
 }
 fit()
 target=position()
 draw(target)
 window.addEventListener('scroll',track,{passive:true})
 window.ScrollTrigger.addEventListener('refresh',refresh)
 return ()=>{
   cancelAnimationFrame(frame)
   window.removeEventListener('scroll',track)
   window.ScrollTrigger.removeEventListener('refresh',refresh)
   ink.style.removeProperty('transform')
   dot.style.removeProperty('transform')
   stroke.style.removeProperty('stroke-dashoffset')
 }
}

function detailLens(signal){
 // A manual popover escapes the image crop and the dialog's scrolling box.
 // The link underneath always owns the pointer, focus and original image.
 const selector='a.editor-still,.study-views a,#viewer .capture-list a,a[data-cover]'
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let item,source,lens,glass,copy,detail,original,map,frame=0,last=0,cx,cy,x,y
 const observer=new MutationObserver(refresh)
 function remove(){
   cancelAnimationFrame(frame)
   frame=last=0
   lens?.remove()
   if(detail)detail.onload=null
   lens=source=copy=glass=detail=original=null
 }
 function stop(){
   observer.disconnect()
   item=null
   remove()
 }
 function refresh(){
   if(item&&!frame)frame=requestAnimationFrame(draw)
 }
 function track(e){
   const next=e.pointerType==='mouse'&&innerWidth>=760&&e.target.closest?.(selector)
   if(!next){if(item)stop();return}
   if(item!==next){
     stop()
     item=next
     observer.observe(item,{attributes:true,attributeFilter:['class','hidden','data-cover','data-revealing','src','srcset'],childList:true,subtree:true})
     const strip=item.closest('.capture-list')
     if(strip)observer.observe(strip,{attributes:true,attributeFilter:['class'],childList:true})
   }
   x=e.clientX;y=e.clientY
   refresh()
 }
 // Precompute the curved annulus once per size. The native image in the
 // optical axis stays sharp. Only the rim passes through the displacement map.
 function surface(r){
   if(map?.r===r)return map
   const n=2*r,pad=Math.ceil(.36*r),w=n+2*pad
   const buffer=document.createElement('canvas')
   buffer.width=buffer.height=w
   const ctx=buffer.getContext('2d',{willReadFrequently:true})
   if(!ctx)return
   const pixels=ctx.createImageData(n,n)
   const lookup=new Uint32Array(n*n*2)
   let end=0
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const dx=i-r+.5,dy=j-r+.5,d=Math.sqrt(dx*dx+dy*dy)/r
     if(d<.55||d>1.003)continue
     const t=clamp(0,1,(d-.64)/.36)
     const bend=t*t*(.12+.22*t*t*t)
     const u=i+pad+Math.round(dx*bend)
     const v=j+pad+Math.round(dy*bend)
     lookup[end++]=j*n+i
     lookup[end++]=v*w+u
   }
   map={r,n,w,ctx,pixels,end,lookup,out:new Uint32Array(pixels.data.buffer)}
   return map
 }
 function refract(img,radius,left,top,width,height){
   if(!glass)return
   const r=Math.round(radius*clamp(1.25,1.85,devicePixelRatio))
   const scale=r/radius
   try{
     const {n,w,ctx,pixels,end,lookup,out}=surface(r)
     if(glass.canvas.width!==n)glass.canvas.width=glass.canvas.height=n
     ctx.clearRect(0,0,w,w)
     const pad=(w-n)/2
     ctx.drawImage(img,pad+left*scale,pad+top*scale,width*scale,height*scale)
     const input=new Uint32Array(ctx.getImageData(0,0,w,w).data.buffer)
     for(let i=0;i<end;i+=2)out[lookup[i]]=input[lookup[i+1]]
     glass.putImageData(pixels,0,0)
     lens.classList.add('refracted')
   }catch{
     // Browsers that disallow canvas readback retain native image zoom.
     lens.classList.remove('refracted')
     glass.canvas.remove()
     glass=null
     map=null
   }
 }
 // Only these three thumbnails have verified larger equivalents in the
 // local release. Preserve both the user's original link and cache token.
 function sharper(img){
   if(original!==item.href||!item.matches('.study-views a')||img.naturalWidth!==800)return
   const url=new URL(img.currentSrc||img.src)
   if(url.origin!==location.origin)return
   const name=url.pathname.match(/\/assets\/archive\/shot-(app-overview|card-choice|card-vocab)-800\.webp$/)?.[1]
   if(!name)return
   url.pathname=url.pathname.replace(/archive\/[^/]+$/,'work/anki-'+name.split('-')[1]+'.webp')
   const full=new Image()
   full.decoding='async'
   full.fetchPriority='low'
   full.onload=()=>{
     full.onload=null
     if(detail!==full||source!==img||!item?.isConnected||
        full.naturalWidth<=img.naturalWidth||
        Math.abs(full.naturalWidth/img.naturalWidth-full.naturalHeight/img.naturalHeight)>.008)return
     full.dataset.ready='1'
     refresh()
   }
   detail=full
   full.alt=''
   full.src=url.href
 }
 function mount(img){
   source=img
   lens=document.createElement('span')
   lens.className='loupe optical'
   lens.setAttribute('aria-hidden','true')
   const axis=document.createElement('span')
   axis.className='optical-axis'
   copy=new Image()
   copy.alt=''
   copy.src=original=img.currentSrc||img.src
   sharper(img)
   axis.append(copy)
   const rim=document.createElement('canvas')
   glass=rim.getContext('2d')
   lens.append(rim,axis)
   if(lens.showPopover)lens.popover='manual'
   const parent=item.closest('dialog[open]')||document.body
   parent.append(lens)
   if(lens.showPopover){
     try{lens.showPopover()}catch{lens.removeAttribute('popover')}
   }
   if(!isQuiet())lens.animate([{opacity:0},{opacity:1}],{duration:145,easing:'ease-out'})
 }
 function draw(now){
   frame=0
   if(!item||!item.isConnected||item.closest('[hidden]')||document.hidden||
      !item.contains(document.elementFromPoint(x,y))||innerWidth<760||
      (isQuiet()&&!reduce.matches)){stop();return}
   let img=item.querySelector('img')
   if(img&&img.src!==item.href)img=[...item.querySelectorAll('img')].find(i=>i.src===item.href)||img
   if(!img?.naturalWidth||!img.complete||item.closest('.capture-list.detail')||item.matches('[data-cover]:not(.revealed),[data-revealing],.revealing')||item.querySelector('canvas.recorded')){
     remove()
     return
   }
   if(source&&(source!==img||original!==(img.currentSrc||img.src)))remove()
   const b=img.getBoundingClientRect()
   if(!b.width||!b.height){remove();return}
   const fit=getComputedStyle(img).objectFit
   const ratio=Math.min(b.width/img.naturalWidth,b.height/img.naturalHeight)
   const w=fit==='contain'?img.naturalWidth*ratio:b.width
   const h=fit==='contain'?img.naturalHeight*ratio:b.height
   const left=b.left+(b.width-w)/2,top=b.top+(b.height-h)/2
   // If the aspect ratios differ, keep hovering in the matte continuous.
   const sx=clamp(left,left+w,x),sy=clamp(top,top+h,y)
   const view=window.visualViewport
   const vw=view?.width||root.clientWidth,vh=view?.height||root.clientHeight
   const vx=view?.offsetLeft||0,vy=view?.offsetTop||0
   const radius=Math.floor(Math.min(117,w*.215,h*.37,vh*.28,vw*.26))
   if(radius<42){remove();return}
   const edge=radius+12
   const tx=clamp(vx+edge,vx+vw-edge,clamp(left+radius*.46,left+w-radius*.46,x))
   const ty=clamp(vy+edge,vy+vh-edge,clamp(top+radius*.46,top+h-radius*.46,y))
   const lag=!last||isQuiet()?0:Math.exp(-Math.max(4,now-last)/33)
   cx=clamp(vx+edge,vx+vw-edge,tx+clamp(-16,16,((cx??tx)-tx)*lag))
   cy=clamp(vy+edge,vy+vh-edge,ty+clamp(-16,16,((cy??ty)-ty)*lag))
   last=now
   if(!lens)mount(img)
   if(detail&&detail!==copy&&detail.dataset.ready){copy.replaceWith(detail);copy=detail}
   const zoom=!detail&&img.naturalWidth===800?clamp(1.75,2.08,800/w):2.08
   const ax=radius-(sx-left)*zoom+clamp(-radius*.65,radius*.65,x-cx)
   const ay=radius-(sy-top)*zoom+clamp(-radius*.65,radius*.65,y-cy)
   lens.style.width=lens.style.height=2*radius+'px'
   lens.style.transform=`translate3d(${cx-radius}px,${cy-radius}px,0)`
   lens.style.setProperty('--sheen',(clamp(0,1,(x-left)/w)*40-20)+'deg')
   copy.style.width=w*zoom+'px'
   copy.style.height=h*zoom+'px'
   copy.style.transform=`translate3d(${ax}px,${ay}px,0)`
   refract(copy===detail?copy:img,radius,ax,ay,w*zoom,h*zoom)
   if(Math.abs(tx-cx)+Math.abs(ty-cy)>.18||
      img.getAnimations?.().some(a=>a.playState==='running'&&a.transitionProperty?.startsWith('transform')))refresh()
 }
 on(signal,document,'pointerover',track)
 on(signal,document,'pointermove',track)
 on(signal,document,'pointerout',e=>{if(item&&(!(e.relatedTarget instanceof Node)||!item.contains(e.relatedTarget)))stop()})
 on(signal,document,'pointercancel',stop)
 on(signal,document,'visibilitychange',stop)
 on(signal,window,'blur',stop)
 on(signal,window,'resize',refresh)
 on(signal,window,'portfolio-motion',stop)
 // Non-bubbling events from a scrolling dialog need capture listeners.
 document.addEventListener('scroll',refresh,{capture:true,passive:true,signal})
 document.addEventListener('close',stop,{capture:true,signal})
 document.addEventListener('load',e=>{if(item?.contains(e.target))refresh()},{capture:true,signal})
 on(signal,signal,'abort',()=>{stop();map=null})
 for(const row of all('.approach li,.socials a')){
   on(signal,row,'pointermove',e=>{
     if(e.pointerType!=='mouse'||isQuiet())return
     const r=row.getBoundingClientRect()
     row.style.setProperty('--pointer',(e.clientX-r.left)/r.width*100+'%')
   })
 }
}
