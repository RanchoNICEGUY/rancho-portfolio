// A tiny type foundry. The same grid is used to print on screen and export as text.
// Project closed space curves, rasterise their tubes into a depth buffer, then
// choose a piece of type from the orientation and the light on each surface.
const {cos,sin,sqrt,abs,max,min,PI}=Math
const TAU=2*PI
const clamp=(v,l=0,h=1)=>max(l,min(h,v))
const letters=" .:-=+*oX0%#@|/\\"
const paint=[
 ['#adbae1','#7994ee','#4266fb','#1742ee','#102fb4','#0a1b7e','#0b124b','#0d1230'],
 ['#2f405f','#425fa1','#598aff','#7fa8ff','#9dbeff','#bed5ff','#dce8ff','#ffffff']
]
const steps=360
const path=Array.from({length:steps},(_,i)=>i*TAU/steps)
function sculpture(id){
 // Each column is x, y, elevation, radius, phase. Positive y points down.
 return path.map(t=>{
   if(id===1){
     const a=1.85+.62*cos(5*t)
     return [a*cos(t),a*sin(t),1.1*sin(5*t),.48+.25*cos(5*t),t]
   }
   if(id===2){
     const s=t/TAU,r=.25+2.56*s
     return [r*cos(3.25*t),r*sin(3.25*t),1.08-1.7*s+.72*cos(2*t),.17+.46*s,t]
   }
   return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(t*3)*1.15,.66+.055*cos(3*t),t]
 })
}
const curves=[0,1,2].map(sculpture)
function typeCase(width,height,dark){
 const sheet=document.createElement('canvas')
 sheet.width=width*letters.length
 sheet.height=height*8
 const brush=sheet.getContext('2d')
 brush.font='bold '+min(height*1.02,width*1.65)+'px Menlo, Consolas, monospace'
 brush.textBaseline='middle'
 brush.textAlign='center'
 for(let color=0;color<8;color++){
   brush.fillStyle=paint[Number(dark)][color]
   for(let i=1;i<letters.length;i++)brush.fillText(letters[i],(i+.5)*width,(color+.54)*height,width)
 }
 return sheet
}

export function engraving(canvas){
 const pen=canvas?.getContext('2d',{alpha:true})
 if(canvas&&!pen)return null
 let width,height,cols,rows,cell,line,dx,dy,grid,stamp
 let idNow=-1,origin=null
 const current=Array.from({length:steps},()=>new Float32Array(5))
 const projected=Array.from({length:steps},()=>new Float32Array(6))
 let depth,nx,ny,nz,phase
 function fit(rect,ink){
   if(!rect.width||!rect.height)return false
   width=rect.width
   height=rect.height
   cols=Math.round(clamp(width/5.24,78,168))
   cell=width/cols
   rows=Math.round(height/(cell*1.51))
   line=height/rows
   const n=cols*rows
   grid=new Uint8Array(n)
   depth=new Float32Array(n)
   nx=new Float32Array(n)
   ny=new Float32Array(n)
   nz=new Float32Array(n)
   phase=new Float32Array(n)
   if(!pen)return true
   const px=2
   dx=Math.ceil(cell*px)
   dy=Math.ceil(line*px)
   canvas.width=dx*cols
   canvas.height=dy*rows
   stamp=typeCase(dx,dy,ink)
   return true
 }
 function draw(id,time,scroll,pointerX,pointerY,blend=1){
   if(!grid)return
   depth.fill(-Infinity)
   grid.fill(0)
   if(id!==idNow){
     origin=idNow<0?null:current.map(point=>point.slice())
     idNow=id
   }
   const pitch=-.38+.48*sin(time*.51+.2)+pointerY*.76+scroll*.85
   const yaw=.22+.5*sin(time*.54)+pointerX*.95+sin(blend*PI)*.36
   const turn=-.44+.16*time+scroll*1.52+.1*pointerX
   const cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw),cr=cos(turn),sr=sin(turn)
   let L=Infinity,R=-Infinity,T=Infinity,B=-Infinity
   const offsets=projected
   for(let i=0;i<steps;i++){
     const point=current[i],target=curves[id][i]
     if(origin&&blend<1){
       for(let j=0;j<5;j++)point[j]=origin[i][j]+(target[j]-origin[i][j])*blend
     }else point.set(target)
     const [px,py,pz,r,t]=point
     const ax=px*cy-pz*sy,az=pz*cy+px*sy
     const ay=py*cp-az*sp,z=az*cp+py*sp
     const k=1/(1-z*.047)
     const x=(ax*cr-ay*sr)*k
     const y=(ax*sr+ay*cr)*k
     const group=offsets[i]
     group[0]=x;group[1]=y;group[2]=z;group[3]=r;group[4]=t;group[5]=r*k
     L=min(L,x-r*k);T=min(T,y-r*k);R=max(R,x+r*k);B=max(B,y+r*k)
   }
   const scale=min(width/(R-L+.12),height/(B-T+.12))*(.97-scroll*.09)
   const tx=width*.5-(R+L)*.5*scale,ty=height*.5-(B+T)*.5*scale
   // Perspective and reflected type contours on the visible surface.
   for(const [u,v,z,r,t,rp] of offsets){
     const x=u*scale+tx,y=v*scale+ty,radius=rp*scale
     const left=max(0,Math.floor((x-radius)/cell)),right=min(cols-1,Math.floor((x+radius)/cell))
     const top=max(0,Math.floor((y-radius)/line)),bottom=min(rows-1,Math.floor((y+radius)/line))
     for(let row=top;row<=bottom;row++){
       const b=((row+.5)*line-y)/radius,q=1-b*b
       for(let col=left;col<=right;col++){
         const a=((col+.5)*cell-x)/radius,h=q-a*a
         if(h<=0)continue
         const p=col+row*cols,c=sqrt(h)
         const d=z+r*c
         if(d<=depth[p])continue
         depth[p]=d
         nx[p]=a;ny[p]=b;nz[p]=c
         phase[p]=t
       }
     }
   }
   pen?.clearRect(0,0,canvas.width,canvas.height)
   for(let i=0;i<grid.length;i++){
     const d=depth[i]
     if(d===-Infinity)continue
     const a=nx[i],b=ny[i],c=nz[i]
     const light=.38*a+.62*b-.48*c
     const rib=.5+.5*cos(phase[i]*24+time*1.54+2.3*c)
     const shade=clamp(.65+light*.64+rib*.145+.052*d-.23*(1-c))
     const color=clamp(Math.floor(shade*7.9+.14*d),0,7)
     let code=clamp(1+Math.floor(shade*12),1,12)
     if(c<.34)code=abs(a)<.42?4:abs(b)<.42?13:a*b>0?14:15
     grid[i]=code
     pen?.drawImage(stamp,code*dx,color*dy,dx,dy,(i%cols)*dx,Math.floor(i/cols)*dy,dx,dy)
   }
 }
 function print(){
   const lines=[]
   for(let i=0;i<grid.length;i+=cols)lines.push(Array.from(grid.subarray(i,i+cols),n=>letters[n]).join('').trimEnd())
   return lines.join('\n').trimEnd()+'\n'
 }
 return {fit,draw,print}
}
// The initial plate also works as ordinary, non-scripted text.
export function specimen(){
 const item=engraving()
 item.fit({width:576,height:448},false)
 item.draw(0,0,0,0,0)
 return item.print()
}

export function typeset(signal,initial={}){
 const root=document.documentElement
 const paper=document.querySelector('#ascii')
 const canvas=paper.querySelector('canvas')
 const plate=engraving(canvas)
 if(!plate||signal.aborted)return
 tidalPrint(signal)
 const intro=paper.closest('.intro')
 const label=paper.querySelector('[data-label]')
 const art=paper.querySelector('.etch')
 const quiet=()=>root.classList.contains('motion-off')
 let scene=initial.scene||0,time=initial.time||0
 let frame=0,shown=false,last=0,blend=1,weight=0,redraw=true
 let px=0,py=0,tx=0,ty=0
 const on=(node,event,fn)=>node.addEventListener(event,fn,{passive:true,signal})
 function heading(){
   label.textContent=label.dataset.label.split('|')[scene]
   paper.querySelector('samp').textContent='0'+(scene+1)
 }
 function fit(){
   redraw=plate.fit(art.getBoundingClientRect(),root.dataset.theme==='dark')
   if(redraw)paint()
 }
 function paint(){
   const ease=blend*blend*(3-2*blend)
   plate.draw(scene,time,weight,px,py,ease)
   redraw=false
 }
 function loop(stamp){
   frame=0
   if(!shown||quiet()||document.hidden||signal.aborted)return
   if(!last||stamp-last>=30){
     const dt=last?min(.067,(stamp-last)/1000):0
     last=stamp
     time+=dt
     blend=min(1,blend+dt*1.59)
     const follow=1-Math.exp(-dt*7.9)
     px+=(tx-px)*follow
     py+=(ty-py)*follow
     weight+=(clamp(scrollY/(intro.offsetHeight*.92))-weight)*follow
     paint()
   }
   frame=requestAnimationFrame(loop)
 }
 function sync(){
   cancelAnimationFrame(frame)
   last=0
   if(quiet()){
     blend=1
     if(redraw)paint()
   }else if(shown&&!document.hidden)frame=requestAnimationFrame(loop)
 }
 function choose(dir){
   scene=(scene+3+dir)%3
   blend=quiet()?1:0
   heading()
   paint()
 }
 on(paper.querySelector('[data-art-next]'),'click',()=>choose(1))
 on(paper.querySelector('[data-art-prev]'),'click',()=>choose(-1))
 on(paper.querySelector('[data-print]'),'click',()=>{
   const text=plate.print()
   const href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   const anchor=document.createElement('a')
   anchor.href=href
   anchor.download='rancho-'+['trefoil','bloom','shell'][scene]+'.txt'
   anchor.click()
   setTimeout(()=>URL.revokeObjectURL(href),10000)
 })
 on(intro,'pointermove',e=>{
   if(!shown||quiet())return
   const rect=art.getBoundingClientRect()
   tx=clamp((e.clientX-rect.left)/rect.width-.5,-.76,.76)
   ty=clamp((e.clientY-rect.top)/rect.height-.5,-.7,.7)
 })
 on(intro,'pointerleave',()=>{tx=0;ty=0})
 on(intro,'pointercancel',()=>{tx=0;ty=0})
 on(document,'visibilitychange',sync)
 on(window,'portfolio-motion',sync)
 const io=new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;sync()})
 const ro=new ResizeObserver(fit)
 const observer=new MutationObserver(fit)
 io.observe(art);ro.observe(art)
 observer.observe(root,{attributeFilter:['data-theme']})
 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(frame)
   io.disconnect()
   ro.disconnect()
   observer.disconnect()
 },{once:true})
 fit()
 heading()
 paper.classList.add('impressed')
 return ()=>({scene,time})
}
// Two backlit sheets of type form the lip of the darkroom. Their central
// opening follows the title, leaving an untouched band for its real text.
function tidalPrint(signal){
 const section=document.querySelector('.threshold')
 const canvas=section.querySelector('canvas')
 const ink=canvas?.getContext('2d')
 if(!ink)return
 const label=section.querySelector('.threshold-title')
 const mute=()=>document.documentElement.classList.contains('motion-off')
 const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal,passive:true})
 let frame=0,last=0,local=0,visible=false,atlas,cols,rows,cw,ch,point=0,aim=0
 const size=()=>{
   if(!visible)return
   const w=section.clientWidth,h=section.clientHeight
   cols=Math.ceil(clamp(w/7.8,66,236))
   rows=Math.ceil(clamp(h/(w/cols*1.48),22,90))
   cw=Math.ceil(w/cols*1.35);ch=Math.ceil(h/rows*1.35)
   canvas.width=cols*cw;canvas.height=rows*ch
   atlas=typeCase(cw,ch,true)
   paint()
 }
 function paint(){
   if(!atlas)return
   const rect=section.getBoundingClientRect()
   const scroll=clamp((innerHeight-rect.top)/(rect.height+innerHeight))
   const word=label.getBoundingClientRect()
   const axis=(word.top+word.height/2-rect.top)/rect.height
   const space=min(word.height*.45/rect.height,.245)
   const flow=local*.67+scroll*6
   ink.clearRect(0,0,canvas.width,canvas.height)
   for(let column=0;column<cols;column++){
     const x=column/cols
     const u=(x-.5)*2
     const d=(u-point)*1.7
     const wave=.052*cos(5.6*u+flow)*cos(2.2*u-flow*.37)
     const lift=.12*sin(3*u-flow*.91)+.065*sin(6*u+flow)+.042*cos(1.6*flow-3.1*u)
     const focus=.055*Math.exp(-d*d)
     const spine=lift*(.9+.35*point)+wave+focus
     const curvature=.94+.42*sin(2.4*u+flow)
     for(let row=0;row<rows;row++){
       const y=(row+.5)/rows-axis
       const rim=abs(y)-space+.087*u*u
       if(rim<=0)continue
       const side=y>0?1:-1
       const a=rim-.185-side*spine
       const b=(.06+.06*curvature)*(1+.12*side)
       const ridge=1/(1+4*a*a/(b*b))
       const echo=.44/(1+950*(a+.11+2*wave)**2)
       const slits=.5+.5*sin(78*a+10*u*curvature-side*flow)
       const energy=clamp((ridge+echo)*(.34+slits*.86)*clamp(rim*16))
       if(energy<.087)continue
       const code=clamp(1+Math.floor(energy*11),1,12)
       const color=clamp(Math.floor(energy*7.2),0,7)
       ink.drawImage(atlas,code*cw,color*ch,cw,ch,column*cw,row*ch,cw,ch)
     }
   }
 }
 function loop(stamp){
   frame=0
   if(!visible||document.hidden||mute()||signal.aborted)return
   if(!last||stamp-last>=32){
     const dt=last?min(.08,(stamp-last)/1000):0
     local+=dt
     point+=(aim-point)*(1-Math.exp(-dt*6))
     last=stamp
     paint()
   }
   frame=requestAnimationFrame(loop)
 }
 function sync(){
   cancelAnimationFrame(frame)
   last=0
   if(!visible||document.hidden)return
   if(!atlas)size()
   if(!mute())frame=requestAnimationFrame(loop)
   else paint()
 }
 listen(document,'visibilitychange',sync)
 listen(window,'portfolio-motion',sync)
 listen(section,'pointermove',e=>{
   if(!mute()&&e.pointerType==='mouse')aim=(e.clientX/innerWidth-.5)*2
 })
 listen(section,'pointerleave',()=>{aim=0})
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 const resize=new ResizeObserver(()=>{atlas=null;size()})
 io.observe(section)
 resize.observe(section)
 signal.addEventListener('abort',()=>{io.disconnect();resize.disconnect();cancelAnimationFrame(frame)},{once:true})
}
