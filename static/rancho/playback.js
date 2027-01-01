import { proofLinks } from './folio.js'
// Each take is an original, silent screen recording. Zoom and framing change
// the view of an actual frame. No interface, pointer or click is reconstructed.
const path={
 opaque:[[0,1],[1.35,1.92,.04,.98],[3.88,1.92,.12,.99],[5.15,1]],
 anki:[[0,1],[1.18,1.018,.7,.42],[3.2,1.018,.68,.48],[4.7,1.026,.71,.82],[5.8,1]],
 cue:[[0,1],[1.55,1.18,.5,.4],[2.86,1.74,.59,.52],[4.12,1.7,.59,.52],[5.03,1],[6.2,1.15,.05,.54]],
 exam:[[0,1],[1.07,1.55,.94,.41],[2.15,1.58,.92,.05],[3.26,1.05,.51,.72],[4,1.25,.43,.55],[5.67,1.56,.09,.48],[6.32,1.53,.09,.48]],
 widgets:[[0,1],[.66,1.18,.2,0],[1.7,1.12,.5,.6],[2.55,1.32,.5,.54],[3.3,1.04,.48,.51],[4.64,1.65,.17,.48]],
 jap:[[0,1],[.93,1.14,.53,.32],[2.2,1.22,.51,.28],[3.27,1.06,.5,.9],[4.33,1.1,.78,.86],[5.5,1.27,.54,.32],[6.27,1.23,.51,.3]]
}
const ease=x=>x*x*(3-2*x)
function framing(key,time){
 const keys=path[key==='ankien'?'anki':key]
 const next=keys.findIndex(k=>k[0]>time)
 const [t,z,x=.5,y=.5]=keys[next<0?keys.length-1:next-1]
 if(next<0)return [z,x,y]
 const [end,Z,X=.5,Y=.5]=keys[next]
 const k=ease((time-t)/(end-t))
 return [z+(Z-z)*k,x+(X-x)*k,y+(Y-y)*k]
}

// A browser paints just the first frame of an animated <img> on canvas.
// Step through our constrained WebP files one bitmap ahead, using the native
// image decoder for VP8 and alpha. Keep the recorded variable frame durations.
function parse(bytes){
 const b=new DataView(bytes)
 const tag=i=>String.fromCharCode(...new Uint8Array(bytes,i,4))
 const u24=i=>b.getUint16(i,true)+65536*b.getUint8(i+2)
 const w=u24(24)+1,h=u24(27)+1,frames=[]
 const require=ok=>{if(!ok)throw Error('Unsupported recording')}
 require(bytes.byteLength<1048576&&tag(0)==='RIFF'&&tag(8)==='WEBP'&&tag(12)==='VP8X')
 require(w<=1080&&h<=720&&w*2===h*3&&tag(30)==='ANIM')
 let duration=0
 for(let at=44;at<bytes.byteLength;){
   const size=b.getUint32(at+4,true),i=at+8
   const x=u24(i)*2,y=u24(i+3)*2,width=u24(i+6)+1,height=u24(i+9)+1,flags=b.getUint8(i+15)
   require(tag(at)==='ANMF'&&size>24&&i+size<=bytes.byteLength&&x+width<=w&&y+height<=h&&flags<=3)
   const alpha=tag(i+16)==='ALPH'
   require(alpha||tag(i+16)==='VP8 ')
   const header=new Uint8Array([82,73,70,70,0,0,0,0,87,69,66,80,86,80,56,88,10,0,0,0,alpha?16:0,0,0,0,0,0,0,0,0,0])
   const view=new DataView(header.buffer)
   view.setUint32(4,size+6,true)
   view.setUint16(24,width-1,true)
   view.setUint16(27,height-1,true)
   const raw=new Uint8Array(bytes,i+16,size-16)
   const decode=()=>createImageBitmap(new Blob([header,raw],{type:'image/webp'}))
   frames.push({x,y,width,height,dispose:flags&1,replace:flags&2,at:duration,decode})
   duration+=u24(i+12)
   at=i+size+(size%2)
 }
 require(frames.length>1&&frames.length<=200&&duration<=7000&&duration>0)
 return {w,h,frames,duration}
}
const quiet=()=>document.documentElement.classList.contains('motion-off')
const buffer=()=>document.createElement('canvas')
// Share the last immutable clip across the gallery and its larger view.
// Canvas surfaces, decoder cursors and abort signals always belong to a single player.
let latest
const words={
 zh:['播放实录','取消加载','暂停实录','继续实录','重播实录','重新加载'],
 en:['Play recording','Cancel loading','Pause','Resume','Replay','Retry recording']
}
export function player({source,button,paint,poster,engage}){
 const {reel,take}=source.dataset
 const lang=document.documentElement.dataset.lang
 const key=reel.split('/').pop().split('.')[0]
 const pending=new AbortController()
 const output=buffer(),back=buffer()
 const label=button.querySelector('.play-label')
 const info=button.parentElement.querySelector('.take')
 output.className='recorded'
 output.setAttribute('role','img')
 output.setAttribute('aria-label',take)
 info.textContent=take
 let job,state,clip,last=0,elapsed=0,cursor=0,next,raf=0,closing=false
 let sourceCtx,ctx
 function set(n){
   state=n
   button.dataset.state=['ready','loading','playing','paused','ended','error'][n]
   label.textContent=words[lang][n]
   button.setAttribute('aria-label',label.textContent+' · '+take)
 }
 function cancel(){
   job?.abort()
   next?.close()
   next=null
   cancelAnimationFrame(raf)
   last=0
 }
 function rewind(){
   cancel()
   cursor=elapsed=0
   paint(null)
   button.style.removeProperty('--progress')
   set(0)
 }
 function fail(){
   rewind()
   set(5)
 }
 function prepare(){
   const frame=clip.frames[cursor]
   if(!frame)return
   const {signal}=job
   frame.decode().then(bitmap=>{
     if(signal.aborted)bitmap.close()
     else next=bitmap
   },()=>{if(!signal.aborted)fail()})
 }
 function composite(frame){
   const prev=clip.frames[cursor-1]
   if(prev?.dispose)sourceCtx.clearRect(prev.x,prev.y,prev.width,prev.height)
   if(frame.replace)sourceCtx.clearRect(frame.x,frame.y,frame.width,frame.height)
   sourceCtx.drawImage(next,frame.x,frame.y)
   next.close()
   next=null
   cursor++
   prepare()
 }
 function project(){
   const {w,h,duration}=clip
   const [z,x,y]=quiet()?[1,.5,.5]:framing(key,elapsed/1000)
   const sw=w/z,sh=h/z
   ctx.drawImage(back,(w-sw)*x,(h-sh)*y,sw,sh,0,0,w,h)
   if(poster?.complete&&poster.naturalWidth&&!quiet()){
     const cover=1-ease(Math.min(1,elapsed/280,(duration-elapsed)/370))
     if(cover>0){
       ctx.globalAlpha=cover
       ctx.drawImage(poster,0,0,w,h)
       ctx.globalAlpha=1
     }
   }
   button.style.setProperty('--progress',String(elapsed/duration))
   paint(output)
 }
 function draw(time){
   raf=0
   if(state!==2)return
   const frame=clip.frames[cursor]
   const delta=last?Math.min(83,time-last):0
   last=time
   const to=Math.min(elapsed+delta,clip.frames[cursor+1]?.at??clip.duration)
   // Never skip a delta. A slow decoder holds the previous complete frame.
   if(frame&&to>=frame.at&&!next){raf=requestAnimationFrame(draw);return}
   elapsed=to
   if(frame&&elapsed>=frame.at)composite(frame)
   project()
   if(elapsed>=clip.duration&&cursor===clip.frames.length){
     set(4)
     if(poster)paint(null)
   }else raf=requestAnimationFrame(draw)
 }
 function play(){
   last=0
   set(2)
   raf=requestAnimationFrame(draw)
 }
 function pause(){
   if(state===1)rewind()
   else if(state===2){
     cancelAnimationFrame(raf)
     set(3)
   }
 }
 async function begin(){
   if(closing||document.hidden||state===1||state===2)return
   if(state===3)return play()
   cancel()
   button.style.setProperty('--progress','0')
   job=new AbortController()
   const {signal}=job
   set(1)
   try{
     if(latest?.url===reel)clip=latest.data
     if(!clip){
       const res=await fetch(reel,{signal,mode:'same-origin',credentials:'omit',redirect:'error'})
       if(!res.ok)throw Error('Recording unavailable')
       const bytes=await res.arrayBuffer()
       if(signal.aborted)return
       clip=parse(bytes)
       latest={url:reel,data:clip}
     }
     if(signal.aborted)return
     for(const c of [back,output]){c.width=clip.w;c.height=clip.h}
     sourceCtx=back.getContext('2d')
     ctx=output.getContext('2d',{alpha:false})
     if(!sourceCtx||!ctx)throw Error('No canvas')
     cursor=elapsed=0
     prepare()
     play()
   }catch{
     if(!signal.aborted)fail()
   }
 }
 const {signal}=pending
 button.addEventListener('click',()=>{
   engage?.(state)
   if(state===2||state===1)pause()
   else begin()
 },{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},{signal})
 window.addEventListener('pagehide',pause,{signal})
 window.addEventListener('portfolio-motion',rewind,{signal})
 set(0)
 return {begin,pause,rewind,dispose(){
   closing=true
   pending.abort()
   rewind()
   clip=null
   output.remove()
   back.width=output.width=1
 }}
}

// The project index also works with no module support: each capture remains
// an ordinary link to the full original, in its source order.
export function details(source,lang){
 const controller=new AbortController()
 const {signal}=controller
 const taps=document.createElement('div')
 taps.className='view-steps'
 const pictures=[...source.children]
 proofLinks(signal,source)
 const bar=source.parentElement.querySelector('.case-take')
 const zoom=document.createElement('button')
 let take,index=0,watching=false,mode=false
 const titles=pictures.map((entry,i)=>{
   const button=document.createElement('button')
   button.type='button'
   button.textContent=entry.dataset.step
   button.addEventListener('click',()=>{take?.rewind();show(i,true)},{signal})
   return button
 })
 function highlight(){
   titles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index&&!watching)))
   zoom.hidden=watching
 }
 function magnify(expand){
   mode=expand
   if(expand)pictures[index].dispatchEvent(new Event('proof-show'))
   source.classList.toggle('detail',expand)
   zoom.setAttribute('aria-pressed',String(mode))
   zoom.textContent=lang==='zh'?(mode?'查看全图':'查看细节'):(mode?'Fit image':'Zoom in')
 }
 function show(i,animate=false){
   index=i
   pictures.forEach((el,k)=>{el.hidden=k!==i})
   const item=pictures[index]
   item.querySelector('img').loading='eager'
   magnify(false)
   highlight()
   if(animate&&!quiet())item.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
     {duration:430,easing:'cubic-bezier(.36,.01,.21,1)'})
 }
 function display(node){
   if(node?.parentElement===source)return
   watching=Boolean(node)
   if(node){pictures[index].hidden=true;source.append(node)}
   else{source.querySelector(':scope > canvas')?.remove();pictures[index].hidden=false}
   highlight()
 }
 zoom.type='button'
 zoom.className='magnify'
 zoom.addEventListener('click',()=>magnify(!mode),{signal})
 taps.append(...titles,zoom)
 source.classList.add('sequence')
 source.after(taps)
 source.addEventListener('pointermove',event=>{
   if(!mode||event.pointerType!=='mouse'||quiet())return
   const box=pictures[index].getBoundingClientRect()
   const x=(event.clientX-box.left)/box.width,y=(event.clientY-box.top)/box.height
   pictures[index].style.setProperty('--focus-x',x*100+'%')
   pictures[index].style.setProperty('--focus-y',y*100+'%')
 },{signal})
 show(0)
 if(bar&&source.dataset.reel){
   bar.hidden=false
   take=player({source,button:bar.querySelector('button'),paint:display,engage:()=>magnify(false)})
   const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)take.pause()})
   observer.observe(source)
   signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 }
 return ()=>{controller.abort();take?.dispose()}
}
