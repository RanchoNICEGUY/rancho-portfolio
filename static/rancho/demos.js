// 两个记忆练习。虹膜纹理、光路和潮线均由示例自己绘制，不是产品截图。
const series = (length,draw) => Array.from({length},(_,i)=>draw(i)).join('')
const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 10h15m-6-6 6 6-6 6"/></svg>'
function specimen(index){
  const eye=index===0?`
    <circle r="66" fill="#1138a6"/>
    <circle r="64" fill="#3265ed"/>
    <g fill="none" stroke="#dceeff" stroke-width=".85">
      ${series(93,i=>`<path d="M0 ${-63 + i%6}q${i%3-1} 6 0 9t0 ${10+i%9}L1 -17" opacity="${(4+i%5)*.1}" transform="rotate(${i*360/93})"/>`)}
    </g>
    <circle class="iris" r="31" fill="#0b1535" stroke="#a3ddff" stroke-width="2"/>
    <circle cx="-15" cy="-19" r="6" fill="#fff"/>`:`
    <path fill="none" stroke="#264375" stroke-width="15" d="M43 31Q62 51 92 45"/>
    <path fill="#dbeaff" stroke="#24405a" stroke-width="2" d="M-50-31C-22-81 53-57 53 0S-22 81-50 31Q-71 0-50-31Z"/>
    <path fill="none" stroke="${index===1?'#1343f6':'#87aff1'}" stroke-width="6" d="M-7-53C23-53 50-32 50 0S23 53-7 53"/>
    <ellipse rx="10" ry="23" cx="-31" fill="white" stroke="#285ca4"/>
    <path d="M-97-15H-31L50 0-31 15H-97" stroke="#446aaf" stroke-width="1.5" fill="none"/>
    <path class="beam" d="${index===1?'M-97 0H50':'M39 30Q63 53 92 45'}" stroke="${index===1?'#e25323':'#ffb882'}" stroke-dasharray="7 3" stroke-width="3" fill="none"/>
    <circle r="5" cx="${index===1?50:39}" cy="${index===1?0:30}" fill="#f9642d" stroke="white" stroke-width="2"/>`
  return `<svg class="specimen" viewBox="-100 -100 200 200" aria-hidden="true">
    <circle r="81" fill="none" stroke="#8fa5c7" stroke-dasharray="1.4 3.9" stroke-width="4"/>
    <path stroke="#536eab" d="M0-91v16M0 91V75M91 0H75M-91 0H-75"/>${eye}</svg>`
}
function tide(){
  const waves=series(20,i=>`<path d="M-14 ${98+5*i}c148 ${45-i*2} 193 ${-42+i} 349 -16s259 ${-23+i*2} 402 ${-42+i*3}" stroke="${i%4?'#5482df':'#2149bc'}" stroke-width="${i%4?.75:1.3}"/>`)
  return `<svg class="tide" viewBox="0 0 690 168" preserveAspectRatio="none" aria-hidden="true" fill="none">${waves}</svg>
    <svg class="moon" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="39" fill="none" stroke="#7c95cf" stroke-dasharray="1.5 3"/>
    <circle cx="50" cy="50" r="24" fill="#ed602c"/>
    <path d="M45 26a24 24 0 1 1 0 48 28 28 0 0 0 0-48" fill="#cc4816"/></svg>`
}
function cards(root, lang, layouts) {
  const t = (en, zh) => lang==='zh' ? zh : en
  const deck=[
    [t('What does the iris control?', '虹膜有什么作用？'),t('How much light enters the eye.','控制进入眼睛的光量。')],
    [t('Where does the eye focus light?','眼睛把光线聚焦到哪里？'),t('On the retina.','视网膜上。')],
    [t('What carries visual signals to the brain?','什么把视觉信号传入大脑？'),t('The optic nerve.','视神经。')]
  ]
  root.innerHTML=`${layouts?`<div class="mode-switch">
    <button type="button" data-layout="qa">${t('Question','问答卡')}</button>
    <button type="button" data-layout="cloze">${t('Fill the gap','填空卡')}</button>
  </div>`:''}
  <button class="study-card" type="button">
    <span class="card-graphic" aria-hidden="true">${layouts?tide():''}</span>
    <small class="side"></small><strong aria-live="polite"></strong>
    <small class="action"><span></span><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5a7 7 0 1 1-2 7M5 1v5h5"/></svg></small>
  </button>
  ${!layouts?`<div class="study-toolbar"><button type="button" data-flash="prev">${arrow}${t('Previous','上一张')}</button><span></span><button type="button" data-flash="next">${t('Next','下一张')}${arrow}</button></div>`:''}`
  const find=s=>root.querySelector(s)
  const card=find('.study-card')
  let index=0, answer=false, cloze=false, shown=-1
  function render(){
    card.classList.toggle('is-answer',answer)
    card.classList.toggle('cloze',cloze)
    find('.side').textContent=answer?t('Answer','答案'):cloze?t('Fill the gap','填空卡'):t('Question','问题')
    find('.action span').textContent=answer?t('Show question','查看问题'):t('Reveal answer','查看答案')
    const text=find('.study-card strong')
    if(layouts) {
      const term=t('the Moon','月球')
      const question=t('What causes most ocean tides?','海洋潮汐的主要成因是什么？')
      const solution=t('The Moon’s gravity.','月球的引力。')
      const blank=`<span aria-hidden="true">____</span><span class="sr-only">${t('blank','空格')}</span>`
      text.innerHTML=cloze?t(`Most ocean tides are caused by the gravity of <mark>${answer?term:blank}</mark>.`,`海洋潮汐主要由<mark>${answer?term:blank}</mark>的引力引起。`):answer?solution:question
      for (const btn of root.querySelectorAll('[data-layout]')) btn.setAttribute('aria-pressed',String(btn.dataset.layout===(cloze?'cloze':'qa')))
    } else {
      text.textContent=deck[index][Number(answer)]
      if(shown!==index){
        find('.card-graphic').innerHTML=specimen(index)
        find('.study-toolbar span').textContent=`${index+1} / ${deck.length}`
        shown=index
      }
    }
  }
  const onClick=event=>{
    const btn=event.target.closest('button')
    if(!btn)return
    if(btn===card)answer=!answer
    else if(btn.hasAttribute('data-flash')){
      index=(index+(btn.dataset.flash==='next'?1:-1)+deck.length)%deck.length
      answer=false
    }else if(btn.hasAttribute('data-layout')){
      cloze=btn.dataset.layout==='cloze'
      answer=false
    }else return
    render()
  }
  const onKey=event=>{
    if(layouts||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
    event.preventDefault()
    find(event.key==='ArrowLeft'?'[data-flash=prev]':'[data-flash=next]').click()
  }
  root.addEventListener('click',onClick)
  root.addEventListener('keydown',onKey)
  render()
  return ()=>{root.removeEventListener('click',onClick);root.removeEventListener('keydown',onKey)}
}
const loaders={
  clock:()=>import('./demos/clock.js'),
  vocabulary:()=>import('./demos/vocabulary.js'),
  atlas:()=>import('./demos/atlas.js'),calc:()=>import('./demos/calc.js'),converter:()=>import('./demos/converter.js'),
  exam:()=>import('./demos/study.js'),widgets:()=>import('./demos/study.js')
}

// 打开作品时并行获取脚本和样式。两者就绪后一次挂载，避免未排版的中间态。
const styles=new Map()
const styleURLs={
  atlas:new URL('./demos/atlas.css',import.meta.url),
  study:new URL('./demos/study.css',import.meta.url),
  clock:new URL('./demos/clock.css',import.meta.url),
  vocabulary:new URL('./demos/vocabulary.css',import.meta.url),
  calc:new URL('./demos/calc.css',import.meta.url),
  converter:new URL('./demos/converter.css',import.meta.url),
}
function demoStyles(id){
  const name=id==='exam'||id==='widgets'?'study':id
  if(styles.has(name))return styles.get(name)
  const loaded=new Promise((resolve,reject)=>{
    const link=document.createElement('link')
    link.rel='stylesheet'
    link.href=styleURLs[name].href
    link.onload=()=>resolve()
    link.onerror=()=>{link.remove();styles.delete(name);reject(Error('Unavailable stylesheet'))}
    document.head.append(link)
  })
  styles.set(name,loaded)
  return loaded
}

export function showDemo(root, lang) {
  let active=true, unmount
  const id=root.dataset.demo
  if(id==='anki'||id==='templates')return cards(root,lang,id==='templates')
  root.textContent=lang==='zh'?'正在载入示例…':'Loading example…'
  Promise.all([loaders[id](),demoStyles(id)]).then(([module])=>{
    if(!active)return
    root.replaceChildren()
    unmount=module.mount(root,lang,id)
  }).catch(()=>{
    if(active)root.textContent=lang==='zh'?'暂时无法加载示例，请重新打开作品。':'The example couldn’t load. Reopen the project to retry.'
  })
  return ()=>{active=false;unmount?.()}
}
