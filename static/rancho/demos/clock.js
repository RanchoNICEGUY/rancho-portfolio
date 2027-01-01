// 独立网页示例。每个字形是 3 × 5 的小方格，四边相接处消去公共边。
// 剩余轮廓经过 4 × 6 个格点，每个格点的两段轮廓对应两根指针。
const masks = [
  ['111','101','101','101','111'],
  ['010','110','010','010','111'],
  ['111','001','111','100','111'],
  ['111','001','111','001','111'],
  ['101','101','111','001','001'],
  ['111','100','111','001','111'],
  ['111','100','111','101','111'],
  ['111','001','001','001','001'],
  ['111','101','111','101','111'],
  ['111','101','111','001','111'],
]
const glyphs = masks.map(mask => {
  const filled = (x,y) => mask[y]?.[x] === '1'
  return Array.from({length:24}, (_, index) => {
    const x = index % 4, y = Math.floor(index / 4)
    const nw = filled(x-1,y-1), ne = filled(x,y-1)
    const sw = filled(x-1,y), se = filled(x,y)
    const arms = []
    if (ne !== se) arms.push(0)
    if (se !== sw) arms.push(1)
    if (sw !== nw) arms.push(2)
    if (nw !== ne) arms.push(3)
    if (arms.length === 0) return { a:1.5, b:1.5, opacity:.21 }
    if (arms.length !== 2) throw Error('Ambiguous clock outline')
    return { a:arms[0], b:arms[1], opacity:1 }
  })
})

const point = (x,y,angle) => {
  const rad = angle * Math.PI / 2
  return `${(x + Math.cos(rad)*10.4).toFixed(2)} ${(y + Math.sin(rad)*10.4).toFixed(2)}`
}

// 以四分之一圈为角度单位。两根针可交换位置，选总转角较小的配对。
const turn = (from,to) => (to-from+6)%4-2
function movement(from,to) {
  const a = turn(from.a,to.a), b = turn(from.b,to.b)
  const swappedA = turn(from.a,to.b), swappedB = turn(from.b,to.a)
  return Math.abs(a)+Math.abs(b) <= Math.abs(swappedA)+Math.abs(swappedB)
    ? [a,b] : [swappedA,swappedB]
}

function draw(dial, a, b, opacity) {
  const { x, y, path } = dial
  path.setAttribute('d',`M${point(x,y,a)}L${x} ${y}L${point(x,y,b)}`)
  path.setAttribute('stroke-opacity',opacity.toFixed(3))
}

function digitsAt(epoch,utc) {
  const time = new Date(epoch)
  const parts = utc
    ? [time.getUTCHours(),time.getUTCMinutes(),time.getUTCSeconds()]
    : [time.getHours(),time.getMinutes(),time.getSeconds()]
  return parts.map(v=>String(v).padStart(2,'0')).join('')
}

export function mount(root, lang) {
  const t = (en,zh) => lang === 'zh' ? zh : en
  const scope = document.createElement('section')
  scope.className = 'nc-scope'
  scope.setAttribute('aria-label',t('Clock with 144 dials','144 个表盘组成的时钟'))
  const dials = Array.from({length:144},(_,index)=>{
    const digit = Math.floor(index / 24)
    const col = index%4, row = Math.floor(index%24/4)
    return {
      digit, index:index%24,
      x:24+digit*106+Math.floor(digit/2)*20+col*24,
      y:24+row*24, delay:col*17+row*9,
    }
  })
  scope.innerHTML = `
    <svg class="nc-face" aria-hidden="true" viewBox="0 0 690 168" xmlns="http://www.w3.org/2000/svg">
      <g class="nc-rims">${dials.map(d=>`<circle class="nc-dial" cx="${d.x}" cy="${d.y}" r="11"/>`).join('')}</g>
      <g class="nc-needles">${dials.map(()=>'<path class="nc-hands"/>').join('')}</g>
      <g class="nc-divider">
        <circle cx="229" cy="66" r="4.5"/><circle cx="229" cy="102" r="4.5"/>
        <circle cx="461" cy="66" r="4.5"/><circle cx="461" cy="102" r="4.5"/>
      </g>
    </svg>
    <div aria-hidden="true" class="nc-seconds">${Array.from({length:60},()=>'<i></i>').join('')}</div>
    <div class="nc-controls">
      <div class="nc-reading" aria-live="off">
        <span class="nc-name"></span><time class="nc-time"></time>
      </div>
      <button type="button" class="nc-zone"></button>
      <button type="button" class="nc-toggle"></button>
    </div>
    <span class="sr-only nc-state" role="status" aria-atomic="true"></span>`
  const seconds = scope.querySelectorAll('.nc-seconds i')
  const paths = scope.querySelectorAll('.nc-hands')
  dials.forEach((dial,i)=>{dial.path=paths[i]})
  const face = scope.querySelector('.nc-face')
  const name = scope.querySelector('.nc-name')
  const time = scope.querySelector('.nc-time')
  const zone = scope.querySelector('.nc-zone')
  const toggle = scope.querySelector('.nc-toggle')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events
  let utc = false, paused = reduced.matches || document.documentElement.classList.contains('motion-off'), visible = false
  let instant = Date.now(), digits = '', timer, frame

  function stop() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame=undefined
  }
  function show(next,animate) {
    time.textContent = next.match(/../g).join(':')
    time.dateTime = time.textContent
    const current = Number(next.slice(-2))
    if(digits) seconds[Number(digits.slice(-2))].classList.remove('active')
    seconds[current].classList.add('active')
    const moves = []
    for (const dial of dials) {
      const index = dial.digit
      if (animate && next[index] === digits[index]) continue
      const to = glyphs[next[index]][dial.index]
      if (!animate) {
        draw(dial,to.a,to.b,to.opacity)
        continue
      }
      const from = glyphs[digits[index]][dial.index]
      const [da,db] = movement(from,to)
      if (da || db || to.opacity!==from.opacity) moves.push({dial,from,to,da,db})
    }
    digits = next
    if (!moves.length) return
    const start = performance.now()
    function advance(now) {
      let moving = false
      for (const {dial,from,to,da,db} of moves) {
        const progress = Math.min(1,Math.max(0,(now-start-dial.delay)/590))
        const p = progress*progress*(3-2*progress)
        draw(dial,from.a+da*p,from.b+db*p,from.opacity+(to.opacity-from.opacity)*p)
        if (progress<1) moving = true
      }
      frame = moving ? requestAnimationFrame(advance) : undefined
    }
    frame = requestAnimationFrame(advance)
  }
  function sync(tick=false) {
    // 休眠或主线程停顿可能打断上一秒的补间。下一次直接重绘六位，避免旧指针残留。
    const interrupted = frame!==undefined
    stop()
    if (!paused) instant=Date.now()
    const next = digitsAt(instant,utc)
    const running = visible && !document.hidden && !paused
    show(next,tick && running && !interrupted && !reduced.matches)
    // 每次对齐系统时钟。没有正在运动的指针时，不保留逐帧任务。
    if (running) timer=setTimeout(()=>sync(true),1000-instant%1000+2)
  }
  function update() {
    name.textContent = utc?'UTC':t('Local time','本地时间')
    zone.textContent = utc?t('Show local','切回本地'):t('Show UTC','切换到 UTC')
    toggle.classList.toggle('stopped',paused)
    toggle.textContent = paused?t('Resume','继续'):t('Pause','暂停')
    // 两个按钮的名称描述下一步动作。只在模式变化时播报状态，避免每秒报时。
    scope.querySelector('.nc-state').textContent = name.textContent + t('. ', '，') +
      (paused?t('Clock paused.','时钟已暂停。'):t('Clock running.','时钟运行中。'))
    sync()
  }

  zone.addEventListener('click',()=>{utc=!utc;update()},{signal})
  toggle.addEventListener('click',()=>{paused=!paused;update()},{signal})
  reduced.addEventListener('change',()=>{
    if (reduced.matches) paused=true
    update()
  },{signal})
  document.addEventListener('visibilitychange',()=>sync(),{signal})
  const viewport = new IntersectionObserver(entries=>{
    if (signal.aborted) return
    visible=entries.at(-1).isIntersecting
    sync()
  })
  root.append(scope)
  update()
  viewport.observe(face)
  return ()=>{
    events.abort()
    stop()
    viewport.disconnect()
    scope.remove()
  }
}
