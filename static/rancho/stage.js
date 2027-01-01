import { inkFrame, printSample } from './folio.js'
// One continuous strip of real product screens. Each vertex carries eye distance,
// texture coordinates and surface light. The same projection runs on 2D canvas.
const root=document.documentElement
const quiet=()=>root.classList.contains('motion-off')
const all=s=>[...document.querySelectorAll(s)]
const one=s=>document.querySelector(s)
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
// A partial response can expose dimensions before it can supply a texture.
const loaded=img=>Boolean(img?.complete&&img.naturalWidth>0)
const sliceCount=120
const vertex=`attribute vec3 position;
attribute vec3 surface;
varying vec3 detail;
void main(){
 gl_Position=vec4(position.xy,0.0,position.z);
 detail=surface;
}`
const fragment=`precision mediump float;
uniform sampler2D image;
varying vec3 detail;
void main(){
 vec4 c=texture2D(image,detail.xy);
 float light=detail.z*(1.0-0.14*pow(detail.y,5.0));
 gl_FragColor=vec4(c.rgb*light,1.0);
}`
function createGPU(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:false,stencil:false,powerPreference:'low-power'})
 if(!gl)return
 let movie,liveTexture
 const program=gl.createProgram(),buffer=gl.createBuffer(),textures=new Map()
 function shader(kind,source){
   const stage=gl.createShader(kind)
   gl.shaderSource(stage,source)
   gl.compileShader(stage)
   if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error('shader')
   gl.attachShader(program,stage)
   gl.deleteShader(stage)
 }
 shader(gl.VERTEX_SHADER,vertex)
 shader(gl.FRAGMENT_SHADER,fragment)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('projection')
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
 for(const [name,offset] of [['position',0],['surface',12]]){
   const key=gl.getAttribLocation(program,name)
   gl.enableVertexAttribArray(key)
   gl.vertexAttribPointer(key,3,gl.FLOAT,false,24,offset)
 }
 gl.clearColor(0,0,0,1)
 return {
   start(){
     gl.viewport(0,0,canvas.width,canvas.height)
     gl.clear(gl.COLOR_BUFFER_BIT)
   },
   panel(img,mesh){
     const dynamic=img instanceof HTMLCanvasElement&&!img.dataset.cover
     const pixels=dynamic&&img.dataset.mosaic!==undefined
     const existing=dynamic?liveTexture:textures.get(img)
     if(!existing){
       const tex=gl.createTexture()
       gl.bindTexture(gl.TEXTURE_2D,tex)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       for(const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
       if(dynamic){liveTexture=tex;movie=img}
       else textures.set(img,tex)
     }else{
       gl.bindTexture(gl.TEXTURE_2D,existing)
       if(dynamic){
         if(movie===img&&!pixels)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,img)
         else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
         movie=img
       }
     }
     if(dynamic)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,pixels?gl.NEAREST:gl.LINEAR)
     gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.DYNAMIC_DRAW)
     gl.drawArrays(gl.TRIANGLE_STRIP,0,mesh.length/6)
   },
   stop(){
     for(const texture of textures.values())gl.deleteTexture(texture)
     if(liveTexture)gl.deleteTexture(liveTexture)
     gl.deleteBuffer(buffer)
     gl.deleteProgram(program)
     textures.clear()
   }
 }
}
function create2D(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 if(!ctx)return
 return {
   start(){
     ctx.fillStyle='#000'
     ctx.fillRect(0,0,canvas.width,canvas.height)
     ctx.imageSmoothingEnabled=true
   },
   panel(img,mesh){
     ctx.imageSmoothingEnabled=!img.hasAttribute('data-mosaic')
     const w=canvas.width/2,h=canvas.height/2
     const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height
     for(let n=0;n<mesh.length-12;n+=12){
       const x=w*(1+mesh[n]/mesh[n+2])
       const right=w*(1+mesh[n+12]/mesh[n+14])
       if(x>=canvas.width||right<0)continue
       const top=h*(1-mesh[n+1]/mesh[n+2])
       const bottom=h*(1-mesh[n+7]/mesh[n+8])
       const sx=mesh[n+3]*iw
       const sw=(mesh[n+15]-mesh[n+3])*iw
       const start=Math.round(x),stop=Math.round(right)
       if(stop<=start)continue
       // Integer boundaries prevent double exposure on adjacent translucent slices.
       const srcScale=sw/(right-x)
       ctx.globalAlpha=mesh[n+5]
       ctx.drawImage(img,sx+(start-x)*srcScale,0,(stop-start)*srcScale,ih,
         start,top,stop-start,bottom-top)
     }
     ctx.globalAlpha=1
   },
   stop(){}
 }
}

// Coordinates are in screen-width units. Keeping x monotone avoids folded
// or unreadable type even at the steepest point of the curve.
function strip(mesh,offset,geometry,pose){
 const {width,height,screen,depth,gap,view}=geometry
 const {x,y,travel}=pose
 const phase=Math.sin(travel*Math.PI*2)*.43+x*.32
 const span=screen*2/width,extent=screen/1.5/height
 for(let i=0;i<=sliceCount;i++){
   const u=i/sliceCount
   const s=offset*(1+gap)+u-.5
   const px=span*(s*.934+.037*Math.sin(s*3.5)+x*.019)
   const wave=(1-Math.cos(s*3.6+phase))*.5
   const d=1+depth*(.178*wave+.116*px*px+.032*px*x)
   const cy=y*.046+depth*(.033*Math.sin(s*3.9+phase)+.027*x*px)
   const light=limit(1.025-depth*(.32*px*px+.094*wave+.17*Math.abs(offset)),.29,1)
   for(let j=0;j<2;j++){
     const k=i*12+j*6
     const eye=d+depth*(j-.5)*y*.041
     mesh[k]=px*eye
     mesh[k+1]=(1-2*j)*extent+cy
     mesh[k+2]=eye
     mesh[k+3]=u
     mesh[k+4]=(.5+(j-.5)*view)
     mesh[k+5]=light
   }
 }
}
// One visit plays at most one take per product. An explicit pause also
// disables subsequent automatic starts. The page never captures the wheel.
function booth(signal,on,surface,inspect,captions,draw,original,initial,intent){
 const control=one('.screen-control'),button=control.querySelector('button')
 const seen=new Set(initial.seen)
 let index=-1,player,screen,maker,timer,inView=false,waiting=false,manual=Boolean(initial.manual)
 function paint(node){
   screen=node
   if(node&&original()){
     if(node.parentNode!==inspect)inspect.prepend(node)
   }else inspect.querySelector('canvas')?.remove()
   draw()
 }
 function allowed(){
   return !signal.aborted&&inView&&player&&!seen.has(index)&&!manual&&!quiet()&&intent()&&!document.hidden&&
     !navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType)&&!document.querySelector('dialog[open]')
 }
 // The recording never preempts a pixel reveal, even if the full-sized print
 // arrived later than the first animation deadline. A real painted frame resumes it.
 function begin(){
   if(!allowed())return
   const photo=captions[index].querySelector('.originals img')
   if(!loaded(photo)){photo.addEventListener('load',arm,{once:true,signal});return}
   if(!original()&&surface.dataset.picture!=='screen'){waiting=true;return}
   seen.add(index)
   player.begin()
 }
 function arm(){
   waiting=false
   clearTimeout(timer)
   if(allowed())timer=setTimeout(begin,1580)
 }
 function presented(){
   if(!waiting)return
   waiting=false
   timer=setTimeout(begin,180)
 }
 function bind(){
   player?.dispose()
   player=null
   if(!maker||index<0||signal.aborted)return
   const source=captions[index].querySelector('.originals')
   player=maker({source,button,paint,poster:source.querySelector('img'),engage:state=>{
     waiting=false
     seen.add(index)
     clearTimeout(timer)
     if(state===1||state===2)manual=true
   }})
   button.disabled=false
   arm()
 }
 function pause(){
   waiting=false
   clearTimeout(timer)
   player?.pause()
 }
 function setup(){
   if(maker||button.disabled||signal.aborted)return
   button.disabled=true
   import('./playback.js').then(mod=>{
     if(!signal.aborted){maker=mod.player;bind()}
   }).catch(()=>{control.hidden=true})
 }
 const io=new IntersectionObserver(([entry])=>{
   inView=entry.isIntersecting&&entry.intersectionRatio>=.62
   if(inView){setup();arm()}
   else pause()
 },{threshold:[0,.62]})
 io.observe(surface)
 on(window,'scroll',()=>{if(inView)arm()},{passive:true})
 on(document,'visibilitychange',()=>{if(!document.hidden)arm()})
 on(document,'focusin',()=>{if(document.querySelector('dialog[open]'))pause()})
 on(window,'portfolio-motion',arm)
 on(signal,'abort',()=>{clearTimeout(timer);io.disconnect();player?.dispose()})
 return {
   pause,setup,arm,presented,
   select(i){
     index=i
     control.querySelector('.take').textContent=captions[index].querySelector('.originals').dataset.take
     bind()
   },
   state:()=>({seen:[...seen],manual}),frame:()=>screen
 }
}

function closeups(signal,on,captions,button){
 const panel=one('.closeup'),frame=one('.shot-frame'),bar=one('.shot-tabs')
 const title=one('#shot-title'),actual=one('.actual-size'),file=one('.original-file')
 const control=panel.querySelector('.take-bar')
 let position=0,shots=[],recording,source,opener
 function display(node){
   if(node?.parentElement===frame)return
   panel.classList.toggle('watching',Boolean(node))
   if(!node)frame.querySelector('canvas')?.remove()
   else if(node.parentElement!==frame)frame.append(node)
   if(node)bar.classList.remove('has-rule')
   else underline()
   for(const [i,item] of [...bar.children].entries()){
     if(item.matches('button'))item.setAttribute('aria-pressed',String(!node&&i===position))
   }
 }
 function playOnDemand(){
   const item=source
   control.hidden=false
   control.querySelector('.take').textContent=item.dataset.take
   const trigger=control.querySelector('button')
   trigger.disabled=true
   import('./playback.js').then(({player})=>{
     if(signal.aborted||item!==source||!panel.open)return
     recording=player({source:item,button:trigger,paint:display,engage:()=>size(false)})
     trigger.disabled=false
   }).catch(()=>{control.hidden=true})
 }
 function underline(){
   const current=bar.children[position]
   if(!panel.open||!current||shots.length<2||panel.classList.contains('watching')){bar.classList.remove('has-rule');return}
   bar.style.setProperty('--x',current.offsetLeft+'px')
   bar.style.setProperty('--y',(current.offsetTop+current.offsetHeight-2)+'px')
   bar.style.setProperty('--w',current.offsetWidth+'px')
   bar.classList.add('has-rule')
 }
 on(window,'resize',underline)
 const size=zoom=>{
   frame.querySelector('.still')?.remove()
   actual.setAttribute('aria-pressed',String(zoom))
   frame.classList.toggle('native',zoom)
   if(zoom)frame.tabIndex=0
   else frame.removeAttribute('tabindex')
   if(zoom){
     frame.scrollLeft=Math.max(0,(frame.scrollWidth-frame.clientWidth)*.5)
     frame.scrollTop=Math.max(0,(frame.scrollHeight-frame.clientHeight)*.35)
   }
 }
 const toggle=()=>{
   if(panel.classList.contains('watching'))control.querySelector('button').click()
   else size(!frame.classList.contains('native'))
 }
 on(actual,'click',toggle)
 on(frame,'click',toggle)
 function show(newPosition,animate=true){
   recording?.rewind()
   const old=position
   position=(newPosition+shots.length)%shots.length
   const img=shots[position].cloneNode()
   img.loading='eager'
   img.decoding='sync'
   const zoomed=frame.classList.contains('native')
   const previous=frame.firstElementChild
   frame.replaceChildren(img)
   file.href=img.src
   size(zoomed&&!img.dataset.tabName)
   ;[...bar.children].forEach((item,i)=>{if(item.matches('button'))item.setAttribute('aria-pressed',String(i===position))})
   underline()
   if(!animate||!previous||zoomed||quiet()||old===position)return
   // Move the selection first, then reveal the updated UI over the old view.
   previous.className='still'
   previous.alt=''
   frame.append(previous)
   const swipe=previous.animate([{clipPath:'inset(0% 0%)'},
     {clipPath:position>old?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)'}],
     {duration:500,delay:70,fill:'both',easing:'cubic-bezier(.55,.03,.18,1)'})
   swipe.onfinish=swipe.oncancel=()=>previous.remove()
 }
 on(one('.hide-shot'),'click',()=>panel.close())
 on(panel,'click',e=>{
   if(e.target===panel){
     const r=panel.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
   }
 })
 on(panel,'keydown',e=>{
   if(e.target===frame||!['ArrowLeft','ArrowRight'].includes(e.key)||shots.length<2)return
   e.preventDefault()
   show(position+(e.key==='ArrowLeft'?-1:1))
   bar.children[position].focus()
 })
 on(panel,'close',()=>{
   source=null
   recording?.dispose()
   recording=null
   size(false)
   bar.classList.remove('has-rule')
   bar.replaceChildren()
   frame.replaceChildren()
   if(opener?.isConnected)opener.focus({preventScroll:true})
 })
 signal.addEventListener('abort',()=>{recording?.dispose();if(panel.open)panel.close()},{once:true})
 return (idx,target=button)=>{
   opener=target
   const article=captions[idx]
   const preview=article.querySelector('.edition')?.content
   shots=[...article.querySelectorAll('.originals img'),...preview?.querySelectorAll('img')||[]]
   for(const img of shots)img.loading='eager'
   title.textContent=article.querySelector('h3').textContent
   bar.replaceChildren(...shots.map((img,i)=>{
     const node=document.createElement('button')
     node.textContent=img.dataset.tabName||(preview
       ? (document.documentElement.dataset.lang==='zh'?'线上原版':'Live version')+' · '+(i+1)
       : img.alt)
     if(preview)node.setAttribute('title',img.alt)
     node.type='button'
     node.addEventListener('click',()=>show(i))
     return node
   }))
   show(0,false)
   panel.showModal()
   source=article.querySelector('.originals')
   playOnDemand()
   underline()
   panel.scrollTop=0
   if(innerWidth<700)size(true)
   if(!quiet())frame.animate([{transform:'scale(.93)'},{transform:'none'}],{duration:440,easing:'cubic-bezier(.22,1,.36,1)'})
 }
}

export function setupStage(signal,initial={}){
 const {gsap,ScrollTrigger}=window
 const section=one('#work'),surface=one('.projection'),floor=one('.floor'),inspect=one('.inspect')
 const captions=all('.caption'),sources=captions.map(el=>el.querySelector('.originals img'))
 const prints=captions.map(()=>new Image()),samples=[]
 const cover=i=>loaded(prints[i])?prints[i]:samples[i]
 // A faster UI request must not briefly replace the print. If a cover is very
 // late or unavailable, leave the product on view instead of covering it again.
 const missing=new Set(),deadlines=new Map()
 function fallback(index){
   if(cover(index)||signal.aborted)return
   missing.add(index)
   redraw()
 }
 const mosaic=document.createElement('canvas')
 mosaic.dataset.mosaic=''
 const turns=all('[data-turn]'),label=one('.reel-nav [role=status]'),number=one('.current'),line=one('.film-track i')
 const last=captions.length-1
 const on=(target,event,fn,options={})=>target.addEventListener(event,fn,target===signal?{once:true}:{...options,signal})
 const zoom=closeups(signal,on,captions,inspect)
 let canvas=surface.querySelector('canvas'),renderer,trigger,jump,raf,resizeFrame,lastTime,closeEnough=false
 let current=-1,browse=initial.index||0,target=browse,sticky=false,started=false,blockClick=0
 const aim={x:0,y:0},pose={travel:browse,x:0,y:0}
 const mesh=new Float32Array((sliceCount+1)*12)
 let geometry,unfoldAt=0,coverTimer=0,overPrint=false
 // Desktop prints wait for a pointer or keyboard focus. Touchscreens
 // reveal on a short dwell and keep the full-size image a single tap away.
 const fine=matchMedia('(hover:hover) and (pointer:fine)')
 const intent=()=>!fine.matches||overPrint||inspect.matches(':focus-visible')
 const reveal=()=>{
   if(!intent()||quiet()||!closeEnough||signal.aborted||unfoldAt||current<0||!renderer)return
   if(!loaded(sources[current])||!cover(current))return
   unfoldAt=performance.now()
   redraw()
 }
 function waitForScreen(){
   clearTimeout(coverTimer)
   coverTimer=0
   if(!intent()||!closeEnough||unfoldAt||quiet()||signal.aborted||current<0)return
   const box=surface.getBoundingClientRect()
   if(box.top>innerHeight*.5||box.bottom<innerHeight*.25)return
   if(cover(current)&&loaded(sources[current]))coverTimer=setTimeout(()=>{coverTimer=0;reveal()},overPrint?60:770)
 }
 const simple=()=>quiet()||!renderer
 const cinema=booth(signal,on,surface,inspect,captions,draw,simple,initial,intent)
 function mountCanvas(){
   if(renderer||signal.aborted||quiet())return
   const swap=()=>{
     const node=canvas.cloneNode(false)
     canvas.replaceWith(node)
     canvas=node
   }
   try{renderer=createGPU(canvas)}catch{swap()}
   if(renderer){
     surface.dataset.projection='webgl'
     on(canvas,'webglcontextlost',event=>{
       event.preventDefault()
       swap()
       renderer=create2D(canvas)
       surface.dataset.projection='canvas'
       resize()
       draw()
     })
   }else{
     renderer=create2D(canvas)
     surface.dataset.projection=renderer?'canvas':'image'
   }
 }
 function measure(){
   const width=surface.clientWidth,height=surface.clientHeight
   if(!width||!height)return
   const mobile=width<760
   const screen=Math.min(width*(mobile?.89:.608),height*(mobile?1.35:1.39))
   const ratio=Math.min(devicePixelRatio||1,1.85,2760/width)
   canvas.width=Math.round(width*ratio)
   canvas.height=Math.round(height*ratio)
   geometry={width,height,screen,depth:mobile?.6:1,gap:(mobile?10:17)/screen,view:1}
   surface.style.setProperty('--width',Math.round(screen)+'px')
   surface.style.setProperty('--height',Math.round(screen/1.5)+'px')
 }
 function draw(){
   if(!geometry||!renderer||quiet())return
   renderer.start()
   const range=Math.max(2,Math.ceil(geometry.width/geometry.screen*.65+.5))
   const center=Math.round(pose.travel)
   for(let i=center-range;i<=center+range;i++){
     const id=((i%captions.length)+captions.length)%captions.length
     const offset=i-pose.travel,img=sources[id],print=cover(id)
     if((Math.abs(offset)-.56)*geometry.screen>geometry.width*.55)continue
     const movie=i===current&&cinema.frame()
     const ready=loaded(img)
     let panel=movie||(ready?img:null)
     if(movie)unfoldAt=-1
     if(!movie&&!missing.has(id)&&!print){
       if(ready&&!deadlines.has(id))deadlines.set(id,setTimeout(()=>fallback(id),1800))
       if(i===current)surface.dataset.picture='pending'
       continue
     }
     if(print&&!missing.has(id)&&!movie){
       if(i!==current||!unfoldAt||!ready)panel=print
       else if(unfoldAt>0){
         const t=limit((performance.now()-unfoldAt)/620,0,1)
         if(t<1){
           const size=Math.min(960,geometry.screen*1.17)
           if(inkFrame(mosaic,print,img,size,size/1.5,t))panel=mosaic
           redraw()
         }else unfoldAt=-1
       }
     }
     if(!panel)continue
     if(i===current)surface.dataset.picture=movie?'recording':panel===mosaic?'pixels':panel===print?'cover':'screen'
     strip(mesh,offset,geometry,pose)
     renderer.panel(panel,mesh)
     if(i===current&&panel===img)cinema.presented()
   }
   floor.style.setProperty('--distance',(-pose.travel*125+pose.x*18).toFixed(2)+'px')
   floor.style.setProperty('--pitch',(64+pose.y*3).toFixed(2)+'deg')
   line.style.transform=`scaleX(${(pose.travel+1)/captions.length})`
   const isReady=Boolean(cinema.frame()||cover(current))||(missing.has(current)&&loaded(sources[current]))
   surface.classList.toggle('painted',isReady)
 }
 function show(index,animate=true){
   if(current===index)return
   const prior=current
   current=index
   if(cover(index))missing.delete(index)
   unfoldAt=0
   surface.dataset.picture='pending'
   waitForScreen()
   const active=captions[index]
   for(const node of captions)node.hidden=node!==active
   const name=active.querySelector('h3 span').textContent
   number.textContent=String(index+1).padStart(2,'0')
   inspect.setAttribute('aria-label',inspect.textContent.trim()+' · '+name)
   if(prior!==-1)label.textContent=name
   turns.forEach(btn=>btn.setAttribute('aria-disabled',String(index+Number(btn.dataset.turn)>last||index+Number(btn.dataset.turn)<0)))
   const original=sources[index]
   const fallback=document.createElement('img')
   fallback.loading='lazy'
   fallback.alt=''
   fallback.width=Number(original.getAttribute('width'))
   fallback.height=Number(original.getAttribute('height'))
   inspect.dataset.title=name
   fallback.addEventListener('load',()=>fallback.classList.add('available'),{once:true})
   fallback.src=original.src
   if(loaded(fallback))fallback.classList.add('available')
   inspect.querySelector('img')?.remove()
   inspect.prepend(fallback)
   section.dataset.selected=active.dataset.feature
   // The translated caption and actions may wrap onto another line.
   if(geometry&&geometry.height!==surface.clientHeight)measure()
   cinema.select(index)
   line.style.transform=`scaleX(${(current+1)/captions.length})`
   if(animate&&prior>=0&&!quiet()){
     active.animate([{opacity:.28,transform:'translateY('+(index>prior?15:-15)+'px)'},{opacity:1,transform:'none'}],
       {duration:420,easing:'cubic-bezier(.22,1,.36,1)'})
   }
 }
 function render(time){
   raf=0
   const dt=Math.min(65,Math.max(time-(lastTime||time-16),1))
   lastTime=time
   let again=false
   const follow=(key,value,ms,epsilon)=>{
     pose[key]+=(value-pose[key])*(1-Math.exp(-dt/ms))
     if(Math.abs(pose[key]-value)<epsilon)pose[key]=value
     else again=true
   }
   follow('travel',target,68,.0004)
   follow('x',aim.x,130,.001)
   follow('y',aim.y,130,.001)
   show(Math.round(pose.travel))
   draw()
   if(again)redraw()
 }
 function redraw(){
   if(closeEnough&&!raf&&!signal.aborted&&!quiet()&&!document.hidden)raf=requestAnimationFrame(render)
 }
 function sync(scroll,immediate=false){
   const t=limit(scroll,0,1)*last
   target=t-.75*Math.sin(t*2*Math.PI)/(Math.PI*2)
   if(immediate||!closeEnough||simple()){
     pose.travel=target
     show(Math.round(target),false)
     if(closeEnough)draw()
   }else redraw()
 }
 function halt(){jump?.kill();jump=null}
 function turn(increment){
   const index=limit((jump?browse:current)+increment,0,last)
   if(index===current&&!jump&&Math.abs(target-index)<.005)return
   halt()
   browse=index
   if(!sticky||!trigger){
     target=index
     pose.travel=index
     show(index)
     draw()
     return
   }
   const start=scrollY
   const to=trigger.start+(trigger.end-trigger.start)*index/last
   const travel={y:start}
   // Only explicit Previous/Next and horizontal gestures request a move.
   // Wheel events and vertical touch movement remain fully native.
   jump=gsap.to(travel,{y:to,duration:.49,ease:'power3.inOut',onUpdate:()=>scrollTo({top:travel.y,behavior:'instant'}),
     onComplete:()=>{jump=null;sync(index/last)}})
 }
 function resize(){
   if(!started)return
   measure()
   if(closeEnough)draw()
 }
 function rebuild(event){
   const switching=event?.type==='portfolio-motion'
   const preserved=switching?captions.findIndex(c=>c.dataset.feature===event.detail.work):current
   halt()
   trigger?.kill()
   trigger=null
   const previous=sticky
   const rect=section.getBoundingClientRect()
   const inside=switching?event.detail.pinned:rect.top<=1&&rect.bottom>innerHeight*.45
   sticky=!quiet()&&Boolean(ScrollTrigger)&&innerHeight>=515
   section.classList.toggle('sweeping',sticky)
   section.classList.add('enhanced')
   if(quiet()){
     surface.classList.remove('painted')
     surface.dataset.picture='screen'
     clearTimeout(coverTimer)
     cancelAnimationFrame(raf);raf=0
   }else if(closeEnough)mountCanvas()
   if(sticky){
     trigger=ScrollTrigger.create({trigger:section,start:'top top',end:'bottom bottom',
       onUpdate:self=>sync(self.progress),onRefresh:self=>sync(self.progress,true)})
     if(!previous&&inside&&preserved>=0){
       scrollTo({top:trigger.start+(trigger.end-trigger.start)*preserved/last,behavior:'instant'})
       sync(preserved/last,true)
     }else sync(trigger.progress,true)
   }else{
     if(previous&&inside)scrollTo({top:scrollY+rect.top,behavior:'instant'})
     target=pose.travel=switching&&!inside?0:Math.max(0,preserved===-1?browse:preserved)
     show(target,false)
   }
   resize()
 }
 function prepare(){
   cinema.setup()
   if(!started){
     started=true
     for(const mark of section.querySelectorAll('img.mark'))mark.loading='eager'
     for(const [i,img] of sources.entries()){
       on(img,'load',()=>{
         if(i===current)waitForScreen()
         redraw()
       })
       const print=prints[i]
       const url=captions[i].querySelector('.originals').dataset.cover
       function inkReady(){
         clearTimeout(deadlines.get(i))
         if(missing.delete(i)&&i===current&&surface.dataset.picture==='screen')unfoldAt=-1
         if(i===current&&!coverTimer)waitForScreen()
         redraw()
       }
       printSample(url,signal).then(tile=>{
         if(!tile||signal.aborted||loaded(print))return
         samples[i]=tile
         inkReady()
       })
       on(print,'load',inkReady)
       print.decoding='async'
       print.fetchPriority=i===current?'auto':'low'
       print.src=url
       img.fetchPriority=img===sources[current]?'high':'auto'
       img.loading='eager'
     }
   }
   mountCanvas()
   resize()
   if(trigger)sync(trigger.progress,true)
   waitForScreen()
 }
 const io=new IntersectionObserver(([entry])=>{
   closeEnough=entry.isIntersecting
   if(closeEnough)prepare()
   else{cancelAnimationFrame(raf);raf=0;lastTime=0}
 },{rootMargin:'160% 0px'})
 rebuild()
 io.observe(section)
 const format=new ResizeObserver(()=>{
   if(started&&closeEnough&&!signal.aborted&&
      (geometry?.height!==surface.clientHeight||geometry?.width!==surface.clientWidth))resize()
 })
 format.observe(surface)
 for(const button of turns)on(button,'click',()=>turn(Number(button.dataset.turn)))
 const more=one('[data-enlarge]')
 on(more,'click',()=>{cinema.pause();zoom(current,more)})
 on(inspect,'click',e=>{if(performance.now()>blockClick||!e.detail){cinema.pause();zoom(current)}})
 on(section,'keydown',e=>{
   if(['ArrowRight','ArrowLeft'].includes(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
     e.preventDefault()
     turn(e.key==='ArrowRight'?1:-1)
   }
 })
 on(window,'scroll',waitForScreen,{passive:true})
 on(inspect,'pointerenter',event=>{if(event.pointerType==='mouse'){overPrint=true;reveal();cinema.arm()}})
 on(inspect,'pointermove',event=>{if(event.pointerType==='mouse')reveal()})
 on(inspect,'pointerleave',()=>{overPrint=false;cinema.arm()})
 on(inspect,'focus',()=>{reveal();cinema.arm()})
 on(inspect,'blur',cinema.arm)
 on(window,'wheel',halt,{passive:true})
 on(window,'touchstart',halt,{passive:true})
 on(window,'keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))halt()})
 on(window,'resize',()=>{
   cancelAnimationFrame(resizeFrame)
   resizeFrame=requestAnimationFrame(()=>{
     if(sticky!==(!quiet()&&Boolean(ScrollTrigger)&&innerHeight>=515))rebuild()
     else resize()
   })
 })
 on(window,'portfolio-motion',rebuild)
 on(document,'visibilitychange',()=>{if(closeEnough&&!document.hidden)redraw()})
 let start
 on(surface,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return
   start={x:e.clientX,y:e.clientY,id:e.pointerId}
 })
 on(surface,'pointermove',e=>{
   if(e.pointerType==='mouse'&&!quiet()&&geometry){
     const rect=surface.getBoundingClientRect()
     aim.x=limit((e.clientX/rect.width-.5)*2,-1,1)
     aim.y=limit(((e.clientY-rect.top)/rect.height-.5)*2,-1,1)
     redraw()
   }
   if(start?.id===e.pointerId&&Math.abs(e.clientX-start.x)>15&&Math.abs(e.clientY-start.y)<26)
     surface.setPointerCapture(e.pointerId)
 })
 on(surface,'pointerleave',()=>{aim.x=0;aim.y=0;redraw()})
 on(surface,'pointercancel',()=>{start=null})
 on(surface,'pointerup',e=>{
   if(start?.id!==e.pointerId)return
   const dx=e.clientX-start.x,dy=e.clientY-start.y
   start=null
   if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2){
     blockClick=performance.now()+420
     turn(dx<0?1:-1)
   }
 })
 on(signal,'abort',()=>{
   io.disconnect()
   format.disconnect()
   for(const timer of deadlines.values())clearTimeout(timer)
   clearTimeout(coverTimer)
   cancelAnimationFrame(raf);cancelAnimationFrame(resizeFrame)
   trigger?.kill();halt()
   renderer?.stop()
 })
 // Reconcile a browser fragment jump before the next frame can hide the
 // original project link and drop keyboard focus.
 function restore(){
   if(!trigger||trigger.end<=trigger.start)return
   sync((scrollY-trigger.start)/(trigger.end-trigger.start),true)
 }
 return {refresh:resize,restore,state:()=>({index:current,...cinema.state()})}
}
