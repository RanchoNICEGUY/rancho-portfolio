// 演示代码与内容由本站独立编写。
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
  <button class="study-card" type="button"><small class="side"></small><strong aria-live="polite"></strong><small class="action"></small></button>
  ${!layouts?`<div class="study-toolbar"><button type="button" data-flash="prev">${t('Previous','上一张')}</button><span></span><button type="button" data-flash="next">${t('Next','下一张')}</button></div>`:''}`
  const find=s=>root.querySelector(s)
  const card=find('.study-card')
  let index=0, answer=false, cloze=false
  function render(){
    card.classList.toggle('is-answer',answer)
    card.classList.toggle('cloze',cloze)
    find('.side').textContent=cloze?t('Fill the gap','填空卡'):answer?t('Answer','答案'):t('Question','问题')
    find('.action').textContent=answer?t('Show question','查看问题'):t('Reveal answer','查看答案')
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
      find('.study-toolbar span').textContent=`${index+1} / ${deck.length}`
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
    if (btn===card&&event.detail>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      card.animate([{transform:'perspective(780px) rotateX(-14deg)'},{transform:'perspective(780px) rotateX(0deg)'}],{duration:210,easing:'cubic-bezier(.23,1,.32,1)'})
    }
  }
  root.addEventListener('click',onClick)
  render()
  return ()=>root.removeEventListener('click',onClick)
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
