// 只读原生滚动位置。视口外的章节不更新，拖过的滑块只听用户操作。
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
const smooth=p=>p*p*(3-2*p)
const ease=(n,start=0,end=1)=>smooth(clamp((n-start)/(end-start)))
const round=n=>Math.round(n*1000)/1000
const part=(el,name,value)=>el.style.setProperty('--'+name,String(round(value)))
const query=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]

export function setupStory(signal,initial={}){
  const on=(obj,type,fn,opts={})=>obj.addEventListener(type,fn,{signal,...opts})
  const halt=matchMedia('(prefers-reduced-motion: reduce)')
  const viewer=query('#viewer')
  const rows=all('.work-row')
  const stages=all('[data-bench]')
  const narrative=query('.recall')
  const deck=query('[data-deck]'),turn=query('[data-turn]')
  const label=turn.querySelector('span'),answer=query('[data-answer]')
  const cover=query('.study-leaf')
  const cue=query('[data-cue]'),mask=query('[data-mask]')
  const play=query('.cue-line')
  const meter=query('.track')
  const off=()=>halt.matches||document.documentElement.classList.contains('motion-off')
  let state={...initial},frame=0,showingAnswer=false
  let lastDegree=-1,turnAnimation
  const seen=new WeakSet()
  const narrow=matchMedia('(max-width:780px)')
  function revealShot(node){
    if(!narrow.matches||seen.has(node))return
    seen.add(node)
    const picture=new Image()
    picture.alt=''
    picture.decoding='async'
    picture.src=node.dataset.shot
    picture.decode().then(()=>{
      if(signal.aborted)return
      node.querySelector('.row-shot').replaceChildren(picture)
      node.classList.add('has-preview')
    }).catch(()=>seen.delete(node))
  }
  const observed=new Set()
  const inRange=new IntersectionObserver(items=>{
    for(const item of items){
      if(item.isIntersecting)observed.add(item.target)
      else observed.delete(item.target)
    }
    request()
  },{rootMargin:'160px 0px'})
  const nodes=[...stages,deck,...rows,...all('.shelf article'),query('.profiles'),query('.milestones')]
  for(const node of nodes)inRange.observe(node)

  function setFace(degree,announce=false){
    const back=degree>=90
    if(announce&&!off()){
      const start=getComputedStyle(cover).transform
      turnAnimation?.cancel()
      cover.style.transform=`rotateY(${degree}deg)`
      turnAnimation=cover.animate([{transform:start},{transform:cover.style.transform}],{duration:440,easing:'cubic-bezier(.27,.04,.18,1)'})
    }else if(lastDegree!==degree){
      cover.style.transform=`rotateY(${degree}deg)`
    }
    lastDegree=degree
    if(showingAnswer!==back){
      showingAnswer=back
      label.textContent=back?turn.dataset.front:turn.dataset.back
      turn.setAttribute('aria-describedby',back?'answer-word':'example-word')
    }
    if(announce)answer.replaceChildren(...[...query(back?'#answer-word':'#example-word').childNodes].map(n=>n.cloneNode(true)))
  }
  on(turn,'click',()=>{
    state.back=!showingAnswer
    setFace(state.back?180:0,true)
  })
  const clockString=value=>'00:'+String(Math.floor(value/1000)).padStart(2,'0')+'.'+String(Math.floor(value/10)%100).padStart(2,'0')
  function setCue(value){
    const ms=clamp(Math.round(value/40)*40,0,8000)
    const fraction=ms/8000
    const speaks=ms>=2800&&ms<6440
    const text=clockString(ms)
    const panel=stages[0]
    if(cue.dataset.last===text)return
    cue.dataset.last=text
    cue.value=String(ms)
    panel.querySelector('.readout').textContent=text
    const seconds=(ms/1000).toFixed(2)
    cue.setAttribute('aria-valuetext',seconds+(document.documentElement.dataset.lang==='zh'?' 秒':' seconds')+(speaks?' · '+play.textContent:''))
    part(panel,'time',fraction)
    part(panel,'pan',ease(fraction))
    meter.dataset.time=text
    play.classList.toggle('in-cue',speaks)
  }
  function setMask(value){
    const pct=clamp(Math.round(value),0,100)
    const panel=stages[1]
    if(mask.dataset.last===String(pct))return
    mask.dataset.last=String(pct)
    mask.value=String(pct)
    panel.querySelector('.readout').textContent=pct+'%'
    mask.setAttribute('aria-valuetext',pct+'%')
    part(panel,'mask',pct/100)
  }
  for(const [field,key,render] of [[cue,'cue',setCue],[mask,'mask',setMask]]){
    const manual=()=>{
      state[key]=Number(field.value)
      render(state[key])
    }
    on(field,'input',manual)
    on(field,'focus',manual)
    on(field,'pointerdown',manual,{passive:true})
  }
  function update(){
    frame=0
    const paused=off()
    const vh=innerHeight
    if(document.hidden||viewer.open)return
    // 布局读取和写入分开。进入视口的真实位置同时决定上下滚动时的画面。
    const sectionTop=observed.has(deck)?narrative.getBoundingClientRect().top:0
    const positions=[...(paused?nodes:observed)].map(node=>[node,node.getBoundingClientRect()])
    for(const [node,box] of positions){
      const center=box.top+box.height*.5
      const travel=(vh-center)/vh
      if(node===deck){
        const track=innerWidth>780?(vh-sectionTop)/vh:travel
        const progress=paused?0:innerWidth>780?ease(track,.44,.97):ease(track,.1,.7)
        part(node,'deal',paused?1:ease(travel,.03,.38))
        part(node,'spread',paused?.55:Math.sin(progress*Math.PI))
        if(state.back===undefined)setFace(round(180*ease(progress,.23,.73)))
      }else if(node===stages[0]&&state.cue===undefined){
        setCue(paused?4400:8000*ease(travel,.075,.89))
      }else if(node===stages[1]&&state.mask===undefined){
        setMask(paused?100:100*ease(travel,.12,.64))
      }else if(node.matches('.work-row')){
        if(!paused)revealShot(node)
        const entering=paused?1:ease(travel,-.04,.32)
        const front=paused?0:1-ease(Math.abs(center/vh-.46),narrow.matches?.061:.022,narrow.matches?.19:.112)
        part(node,'enter',entering)
        part(node,'front',front)
      }else if(node!==stages[0]&&node!==stages[1]){
        const offset=node.matches('.shelf article')?[...node.parentElement.children].indexOf(node)*.037:0
        const amount=paused?1:ease((vh-box.top)/vh,offset,.44+offset)
        part(node,'draw',amount)
      }
    }
  }
  function request(){
    if(!frame&&!signal.aborted)frame=requestAnimationFrame(update)
  }
  function scrolled(){
    if(!off())request()
  }
  const refresh=()=>{
    if(off())turnAnimation?.cancel()
    request()
  }
  enableCertificates(signal)
  setCue(state.cue??4400)
  setMask(state.mask??100)
  setFace(state.back?180:0)
  on(window,'scroll',scrolled,{passive:true})
  on(window,'resize',request,{passive:true})
  on(window,'pageshow',request)
  on(document,'visibilitychange',request)
  on(document,'rancho:motion',refresh)
  on(halt,'change',refresh)
  on(viewer,'close',request)
  on(signal,'abort',()=>{
    cancelAnimationFrame(frame)
    turnAnimation?.cancel()
    inRange.disconnect()
  })
  request()
  return {state:()=>({...state}),refresh}
}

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
