// 本模块仅使用自编练习和客户端时钟。每次挂载的状态及事件都彼此独立。
let instance = 0

const icon = (path, fill = 'none') =>
  `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`
const flag = icon('M5 21V4c5-4 9 3 15 0v10c-6 3-10-4-15 0')
const restart = icon('M4 10a8 8 0 1 1 2 8M4 5v5h5')
const play = icon('M6 4l13 8-13 8Z','currentColor')
const pause = icon('M7 5h3v14H7zM14 5h3v14h-3z','currentColor')
const check = icon('m4 12 5 5L20 6')

// 本站独立编写的九道双语练习。科目标识仅用于与站点已有入口兼容。
function lessons(t) {
  return {
    demo_calc_bc: {
      title: t('Calculus BC','微积分 BC'),
      questions: [
        {
          question: t(
            'A ball bounces 12 cm high. Each later bounce reaches a third of the previous height. What is the sum of all the bounce heights?',
            '小球第一次弹起 12 厘米，此后每次高度都是上一次的三分之一。若一直弹下去，所有弹起高度的总和是多少？'
          ),
          choices: ['16 cm','18 cm','24 cm','36 cm'],
          answer: 'B',
          explanation: t(
            'The heights form a geometric series with first term 12 and ratio 1/3. The sum is 12 ÷ (1 − 1/3) = 18 cm.',
            '各次高度构成首项为 12、公比为 1/3 的等比数列。无穷级数的和为 12 ÷ (1 − 1/3) = 18 cm。'
          )
        },
        {
          question: t(
            'The curve y = x² ln x passes through (1, 0). What is the slope of its tangent there?',
            '曲线 y = x² ln x 经过点 (1, 0)。它在这一点的切线斜率是多少？'
          ),
          choices: ['−1','0','1','2'],
          answer: 'C',
          explanation: t(
            'By the product rule, the derivative is 2x ln x + x. At x = 1, ln 1 = 0, so the slope is 1.',
            '乘积求导得到 2x ln x + x。代入 x = 1 时，ln 1 = 0，所以切线斜率为 1。'
          )
        },
        {
          question: t(
            'Rotate the region under y = √x and above the x-axis from x = 0 to x = 4 about the x-axis. What is the resulting volume?',
            '将 x 从 0 到 4 之间，曲线 y = √x 与 x 轴所夹的区域绕 x 轴旋转一周。所得立体的体积是多少？'
          ),
          choices: ['2π','4π','6π','8π'],
          answer: 'D',
          explanation: t(
            'A cross section perpendicular to the x-axis is a disk of area π(√x)² = πx. Integrating from 0 to 4 gives π × 4² / 2 = 8π.',
            '垂直于 x 轴的截面是圆盘，面积为 π(√x)² = πx。将截面积从 0 到 4 积分，得到 π × 4² / 2 = 8π。'
          )
        }
      ]
    },
    demo_stats: {
      title: t('Statistics','统计学'),
      questions: [
        {
          question: t(
            'A bag holds 20 blue beads and 10 red beads. Six of the blue beads are striped. Given that a bead drawn at random is blue, what is the chance it is striped?',
            '袋中有 20 颗蓝珠和 10 颗红珠，蓝珠中有 6 颗带条纹。随机抽出一颗，已知是蓝珠，它带条纹的概率是多少？'
          ),
          choices: ['6%','20%','24%','30%'],
          answer: 'D',
          explanation: t(
            'Once the color is known, only the 20 blue beads count. Six are striped, so the probability is 6 / 20 = 30%.',
            '已知颜色是蓝色，样本空间就缩小为 20 颗蓝珠。其中 6 颗带条纹，所以概率为 6 / 20 = 30%。'
          )
        },
        {
          question: t(
            'Two sensors detect a pulse independently, with probabilities 80% and 90%. What is the probability that at least one detects it?',
            '两个传感器相互独立，检测到同一脉冲的概率分别为 80% 和 90%。至少一个检测到脉冲的概率是多少？'
          ),
          choices: ['98%','90%','85%','72%'],
          answer: 'A',
          explanation: t(
            'Both miss the pulse with probability 0.2 × 0.1 = 0.02. The complementary event has probability 1 − 0.02 = 98%.',
            '两个传感器都漏检的概率为 0.2 × 0.1 = 0.02。取补集，至少一个检测到的概率为 1 − 0.02 = 98%。'
          )
        },
        {
          question: t(
            'A task takes an average of 70 seconds with a standard deviation of 18 seconds. What is the standard deviation of the mean time for 36 independent runs?',
            '某项任务的平均用时为 70 秒，标准差为 18 秒。独立重复 36 次，样本平均用时的标准差是多少？'
          ),
          choices: ['0.5 s','3 s','6 s','18 s'],
          answer: 'B',
          explanation: t(
            'For independent runs with the same distribution, divide the population standard deviation by the square root of the sample size. Here 18 / √36 = 3 seconds.',
            '各次用时独立且同分布，样本均值的标准差等于总体标准差除以样本量的平方根。代入得到 18 / √36 = 3 秒。'
          )
        }
      ]
    },
    demo_csa: {
      title: t('CS A (Java)','计算机科学 A'),
      questions: [
        {
          question: t('Which string does out contain?', '变量 out 中保存的是哪个字符串？'),
          code: 'String tag = "harbor";\nString out =\n    tag.substring(1, 4);',
          choices: ['har','arbo','arb','rbo'],
          answer: 'C',
          explanation: t(
            'String indices start at 0. The call includes index 1 and stops before index 4, taking the letters at 1, 2 and 3 to form “arb”.',
            '字符串下标从 0 开始。截取从下标 1 开始，到下标 4 之前结束，依次取下标 1、2、3 的字符，得到 “arb”。'
          )
        },
        {
          question: t('What is a[0] after these statements?', '执行以下语句后，a[0] 的值是多少？'),
          code: 'int[] a = {4, 2};\nint[] b = a;\nb[0] += b[1];',
          choices: ['6','4','2','0'],
          answer: 'A',
          explanation: t(
            'Assigning a to b copies the reference. Both variables point to the same array, so updating b[0] changes a[0] to 4 + 2 = 6.',
            '赋值时复制的是数组引用，a 和 b 指向同一数组。更新 b[0] 后，a[0] 也变为 4 + 2 = 6。'
          )
        },
        {
          question: t('What value is stored in n?', '变量 n 的值是多少？'),
          code: 'int v = 26;\nint n = v / 4 + v % 4;',
          choices: ['6','8','8.5','10'],
          answer: 'B',
          explanation: t(
            'Both operands of / are integers, so 26 / 4 gives 6. The remainder 26 % 4 is 2. Adding the two results gives 8.',
            '两个操作数都是整数，所以 26 / 4 得到整数商 6。26 % 4 得到余数 2，二者相加为 8。'
          )
        }
      ]
    }
  }
}

// 每题只记录本次会话的最新作答。回看标记题按科目、题号依次循环。
export function practiceSession(lang = 'en') {
  const courses = lessons((en,zh)=>lang === 'zh' ? zh : en)
  const subjects = Object.keys(courses)
  const positions = new Map(subjects.map(id=>[id,0]))
  const rows = subjects.flatMap(id=>courses[id].questions.map((item,index)=>({
    id, index, item, picked:'', checked:false, flagged:false
  })))
  let active = rows[0]
  const select = (id, index = positions.get(id)) => {
    const target = rows.find(row=>row.id === id && row.index === index)
    if (!target) throw new RangeError('Unknown practice question')
    positions.set(id,index)
    active = target
  }
  return {
    courses, select,
    get active(){return active},
    get summary(){
      const items = rows.filter(row=>row.id === active.id)
      const checked = items.filter(row=>row.checked)
      return {
        total:items.length,
        checked:checked.length,
        correct:checked.filter(row=>row.picked === row.item.answer).length,
        flags:rows.filter(row=>row.flagged).length
      }
    },
    move(delta){
      const n = courses[active.id].questions.length
      select(active.id,(active.index + delta + n)%n)
    },
    flag(){active.flagged = !active.flagged},
    review(){
      const start = rows.indexOf(active)
      for(let offset=1;offset<=rows.length;offset++){
        const row = rows[(start+offset)%rows.length]
        if(row.flagged){select(row.id,row.index);return true}
      }
      return false
    },
    pick(letter){
      if(active.checked || !['A','B','C','D'].includes(letter))return
      active.picked = letter
    },
    check(){
      if(!active.picked)return false
      active.checked=true
      return true
    },
    retry(){
      active.checked=false
      active.picked=''
    }
  }
}

function exam(view, t, name, events) {
  const session = practiceSession(t('en','zh'))
  const previous = icon('m15 5-7 7 7 7')
  const next = icon('m9 5 7 7-7 7')
  view.innerHTML = `
    <div class="sd-question-bar">
      <select class="sd-course" aria-label="${t('Subject','科目')}">
        ${Object.entries(session.courses).map(([id,course])=>`<option value="${id}">${course.title}</option>`).join('')}
      </select>
      <button type="button" class="sd-flag" aria-pressed="false" aria-label="${t('Flag this question','标记本题')}">${flag}<span>${t('Flag','标记')}</span></button>
    </div>
    <div class="sd-progress" aria-hidden="true"></div>
    <div class="sd-meta">
      <span class="sd-index"></span>
      <span class="sd-score"></span>
      <button type="button" class="sd-review"></button>
    </div>
    <fieldset class="sd-question">
      <legend tabindex="-1"><span class="sd-hidden"></span><span class="sd-stem"></span><code hidden></code></legend>
      <div class="sd-choices">${['A','B','C','D'].map(letter=>`
        <label class="sd-option">
          <input type="radio" name="${name}" value="${letter}">
          <span><b>${letter}</b> <small></small></span>
        </label>`).join('')}
      </div>
    </fieldset>
    <div class="sd-answer">
      <div class="sd-stepper">
        <button type="button" class="sd-prev" aria-label="${t('Previous question','上一题')}">${previous}</button>
        <button type="button" class="sd-button sd-check"></button>
        <button type="button" class="sd-next" aria-label="${t('Next question','下一题')}">${next}</button>
      </div>
      <p class="sd-feedback" role="status" aria-atomic="true"></p>
    </div>`
  const $ = s => view.querySelector(s)
  const course = $('.sd-course')
  const flagBtn = $('.sd-flag')
  const review = $('.sd-review')
  const field = $('.sd-question')
  const prompt = $('legend')
  const inputs = field.querySelectorAll('input')
  const feedback = $('.sd-feedback')
  const submit = $('.sd-check')
  const index = $('.sd-index')
  const score = $('.sd-score')
  function updateFlag() {
    const {flags} = session.summary
    flagBtn.setAttribute('aria-pressed', String(session.active.flagged))
    review.disabled = flags===0
    review.textContent = t(`Flags (${flags})`,`标记题 (${flags})`)
    review.setAttribute('aria-label', t(`Flags (${flags}). Review across subjects`,`标记题 (${flags})，跨科目回看`))
  }
  function display() {
    const state = session.active
    const {item,id} = state
    const result = session.summary
    const position = state.index+1
    const subject = session.courses[id].title
    course.value = id
    updateFlag()
    const bars = Array.from({length:result.total},(_,i)=>{
      const bar = document.createElement('i')
      if (i===state.index) bar.className = 'current'
      return bar
    })
    $('.sd-progress').replaceChildren(...bars)
    field.dataset.course = id
    field.dataset.index = position
    index.textContent = `${position} / ${result.total}`
    score.textContent = t(`Checked ${result.checked} · Correct ${result.correct}`,`已核对 ${result.checked} · 正确 ${result.correct}`)
    $('.sd-stem').textContent = item.question
    $('legend .sd-hidden').textContent = t(`${subject}, question ${position} of ${result.total}. `,`${subject}，第 ${position} 题，共 ${result.total} 题。`)
    $('legend code').hidden = !item.code
    $('legend code').textContent = item.code || ''
    inputs.forEach((input,i)=>{
      input.checked = input.value === state.picked
      input.toggleAttribute('data-correct', state.checked && input.value === item.answer)
      input.nextElementSibling.querySelector('small').textContent = item.choices[i]
    })
    field.disabled = state.checked
    submit.innerHTML = state.checked ? restart + t('Try again','重做') : t('Check answer','核对答案')
    const verdict = state.picked === item.answer ? t('Correct.', '答对了。') :
      t(`The answer is ${item.answer}.`,`正确答案为 ${item.answer}。`)
    feedback.textContent = state.checked ? verdict + t(' ','') + item.explanation : ''
  }
  function navigate() {
    display()
    prompt.focus()
  }
  course.addEventListener('change',()=>{session.select(course.value);display()}, events)
  flagBtn.addEventListener('click',()=>{session.flag();updateFlag()}, events)
  review.addEventListener('click',()=>{if(session.review())navigate()}, events)
  $('.sd-prev').addEventListener('click',()=>{session.move(-1);navigate()}, events)
  $('.sd-next').addEventListener('click',()=>{session.move(1);navigate()}, events)
  field.addEventListener('change',event=>{
    session.pick(event.target.value)
    feedback.textContent = ''
  }, events)
  submit.addEventListener('click',()=>{
    if (session.active.checked) {
      session.retry()
      display()
      inputs[0].focus()
      return
    }
    if (!session.check()) {
      feedback.textContent = t('Select an answer first.', '请先选择一个答案。')
      inputs[0].focus()
      return
    }
    display()
  }, events)
  display()
}

function clock(view, t, name, events) {
  let total = 25 * 60 * 1000
  let remaining = total
  let deadline = null
  let timeout
  const presets = [1,5,25]
  const minute = t(' min',' 分钟')
  view.innerHTML = `
    <div class="sd-widget-layout"><fieldset class="sd-presets">
      <legend class="sd-hidden">${t('Duration','计时时长')}</legend>
      ${presets.map(n=>`<label class="sd-preset">
        <input type="radio" name="${name}" value="${n * 60}" ${n===25?'checked':''}>
        <span>${n}${minute}</span></label>`).join('')}
    </fieldset>
    <div class="sd-dial">
      <svg aria-hidden="true" viewBox="0 0 208 208" fill="none">
        <circle cx="104" cy="104" r="99" class="sd-track" stroke-width="1"/>
        <circle cx="104" cy="104" r="99" class="sd-arc" stroke-width="2" stroke-linecap="round"
          pathLength="1000" stroke-dasharray="1000 1000" transform="rotate(-90 104 104)"/>
        <circle cx="104" cy="104" r="88" class="sd-ticks" stroke-width="7"
          pathLength="600" stroke-dasharray="1.5 8.5" transform="rotate(-90 104 104)"/>
        <circle cx="104" cy="104" r="85" class="sd-five" stroke-width="13"
          pathLength="600" stroke-dasharray="1.5 48.5" transform="rotate(-90 104 104)"/>
        <circle cx="104" cy="5" r="4.25" class="sd-hand"/>
      </svg>
      <div class="sd-time" role="timer" aria-label="${t('Time left','剩余时间')}">25:00</div>
      <div class="sd-state" role="status" aria-atomic="true"></div>
    </div>
    <div class="sd-commands">
      <button type="button" class="sd-button sd-toggle"></button>
      <button type="button" class="sd-reset">${restart}${t('Reset','重置')}</button>
    </div></div>`

  const $ = s=>view.querySelector(s)
  const field = $('.sd-presets')
  const toggle = $('.sd-toggle')
  const dial = $('.sd-time')
  const progress = $('.sd-arc')
  const hand = $('.sd-hand')
  const state = $('.sd-state')
  function updateTime() {
    const seconds = Math.ceil(remaining / 1000)
    const pad = n=>String(n).padStart(2,'0')
    dial.textContent = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60)
    const elapsed = 1 - remaining / total
    progress.setAttribute('stroke-dashoffset',String(1000 * elapsed))
    hand.setAttribute('transform',`rotate(${-360*elapsed} 104 104)`)
  }
  function updateState() {
    const running = deadline !== null
    field.disabled = running
    view.classList.toggle('is-focusing',running)
    const complete = remaining === 0
    const fresh = remaining === total
    state.textContent = running ? t('Focusing','专注中') : complete ? t('Time’s up','计时结束') :
      fresh ? t('Ready','准备就绪') : t('Paused','已暂停')
    toggle.innerHTML = running ? pause + t('Pause','暂停') :
      complete ? check + t('Again','再来一次') :
      play + (fresh ? t('Start','开始') : t('Resume','继续'))
  }

  // 用截止时刻恢复剩余时间。后台标签页无需依靠计时回调次数。
  function tick() {
    clearTimeout(timeout)
    if (deadline === null) return
    remaining = Math.min(total, Math.max(0, deadline - Date.now()))
    updateTime()
    if (!remaining) {
      deadline = null
      updateState()
    } else if (!document.hidden) {
      timeout = setTimeout(tick, remaining % 1000 || 1000)
    }
  }
  function reset() {
    clearTimeout(timeout)
    deadline = null
    remaining = total
    updateTime()
    updateState()
  }
  field.addEventListener('change',()=>{
    total = Number(field.querySelector('input:checked').value) * 1000
    reset()
  },events)
  toggle.addEventListener('click',()=>{
    if (deadline !== null) {
      clearTimeout(timeout)
      remaining = Math.min(total, Math.max(0, deadline - Date.now()))
      deadline = null
      updateTime()
    } else {
      if (!remaining) remaining = total
      deadline = Date.now() + remaining
      tick()
    }
    updateState()
  },events)
  $('.sd-reset').addEventListener('click',reset,events)
  document.addEventListener('visibilitychange',tick,events)
  window.addEventListener('pageshow',tick,events)
  reset()
  return ()=>{ deadline = null; clearTimeout(timeout) }
}

export function mount(root, lang, id) {
  if (!['exam','widgets'].includes(id)) throw new RangeError('Unknown study demo')
  const t = (en,zh)=>lang==='zh' ? zh : en
  const panel = document.createElement('div')
  panel.className = 'sd-panel sd-'+id
  const controller = new AbortController()
  const mountDemo = id === 'exam' ? exam : clock
  const dispose = mountDemo(panel, t, 'sd-choice-'+(++instance), { signal:controller.signal })
  root.append(panel)
  return ()=>{
    controller.abort()
    dispose?.()
    panel.remove()
  }
}
