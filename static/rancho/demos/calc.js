// 独立函数绘图，不加载模拟器核心。曲线和取样点使用同一组坐标变换。
const functions = {
  sin: { fn: Math.sin, label: 'a sin x', scale: 1 },
  cos: { fn: Math.cos, label: 'a cos x', scale: 1 },
  square: { fn: x => x * x, label: 'a x²', scale: 10 },
}
const fmt = (value, decimals = 2) => (Math.abs(value) < .5 * 10 ** -decimals ? 0 : value)
  .toFixed(decimals).replace('-', '−')
let count = 0

export function mount(root, lang) {
  const zh = lang === 'zh'
  const uid = 'rc-function-' + (++count)
  const scope = document.createElement('div')
  const events = new AbortController()
  const on = (node, type, run) => node.addEventListener(type, run, { signal: events.signal })
  const find = name => scope.querySelector('.rc-' + name)
  scope.className = 'rc-scope'
  scope.innerHTML = `
    <div class="rc-equation">
      <span aria-hidden="true">y =</span>
      <div class="rc-options" role="radiogroup" aria-label="${zh?'函数':'Function'}">
        ${Object.entries(functions).map(([id, {label}]) => `
          <label class="rc-option">
            <input type="radio" name="${uid}" value="${id}" ${id==='sin'?'checked':''} aria-label="y = ${label}">
            <span><svg aria-hidden="true" viewBox="0 0 28 16" width="28" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${id==='sin'?'M1 8C5-2 10-2 14 8S23 18 27 8':id==='cos'?'M1 2C8 2 8 14 14 14S20 2 27 2':'M2 1Q14 28 26 1'}"/></svg>${label}</span>
          </label>`).join('')}
      </div>
    </div>
    <svg class="rc-plot" role="img" xmlns="http://www.w3.org/2000/svg">
      <path class="rc-grid"></path>
      <path class="rc-axes"></path>
      <g class="rc-ticks"></g>
      <defs>
        <pattern id="${uid}-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1-1M0 5L5 0M4 6L6 4" stroke="#628ce8"/>
        </pattern>
        <clipPath id="${uid}-window"><rect class="rc-window" y="0" height="100%"/></clipPath>
      </defs>
      <path class="rc-tint" fill="url(#${uid}-hatch)" clip-path="url(#${uid}-window)"/>
      <path class="rc-guide"></path>
      <path class="rc-curve"></path>
      <g class="rc-cursor">
        <circle r="12" class="rc-halo"/>
        <circle class="rc-point" r="5.5"></circle>
      </g>
    </svg>
    <div class="rc-controls">
      <label class="rc-slider">
        <span>a</span>
        <input class="rc-factor" type="range" aria-describedby="rc-result" min="-2" max="2" step="0.1" value="1.5" aria-label="${zh?'系数 a':'Coefficient a'}">
        <span class="rc-a" aria-hidden="true"></span>
      </label>
      <label class="rc-slider">
        <span>x</span>
        <input class="rc-probe" type="range" aria-describedby="rc-result" min="-3.5" max="3.5" step="0.01" value="1" aria-label="${zh?'取样位置 x':'Trace position x'}">
        <span class="rc-x" aria-hidden="true"></span>
      </label>
      <div class="rc-result" id="rc-result">y<span class="sr-only"> = </span><span class="rc-y"></span></div>
    </div>`
  root.append(scope)
  const plot = find('plot')
  const factor = find('factor')
  const probe = find('probe')
  const curve = find('curve')
  const cursor = find('cursor')
  const band = find('window')
  const tint = find('tint')
  const guide = find('guide')
  let selected = functions.sin
  let width, height

  // 刻度在绘图边缘，曲线和读数互不遮挡。
  const margin = 27
  const px = x => width / 2 + x * (width - 2 * margin) / 7
  const py = y => height / 2 - y * (height - 46) / (5 * selected.scale)
  const f = x => factor.valueAsNumber * selected.fn(x)

  function readPoint() {
    const x = probe.valueAsNumber
    const y = f(x)
    const coord = `x = ${fmt(x)}, y = ${fmt(y)}`
    cursor.setAttribute('transform', `translate(${px(x)} ${py(y)})`)
    band.setAttribute('x',px(Math.min(0,x)))
    band.setAttribute('width',Math.abs(px(x)-px(0)))
    guide.setAttribute('d', `M${px(x)} ${py(0)}V${py(y)}H${px(0)}`)
    find('x').textContent = fmt(x)
    find('y').textContent = fmt(y)
    factor.setAttribute('aria-valuetext', `${fmt(factor.valueAsNumber,1)}, y = ${fmt(y)}`)
    probe.setAttribute('aria-valuetext', coord)
    plot.setAttribute('aria-label', `y = ${selected.label}, a = ${fmt(factor.valueAsNumber, 1)}, ${coord}`)
  }

  function draw() {
    const samples = Math.ceil(width / 2)
    let path = ''
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples - .5) * 7
      path += `${i ? 'L' : 'M'}${px(x).toFixed(2)} ${py(f(x)).toFixed(2)}`
    }
    curve.setAttribute('d', path)
    tint.setAttribute('d', `${path}V${py(0)}H${px(-3.5)}Z`)
    find('a').textContent = fmt(factor.valueAsNumber, 1)
    readPoint()
  }

  function layout() {
    width = plot.clientWidth
    height = plot.clientHeight
    if (!width || !height) return
    plot.setAttribute('viewBox', `0 0 ${width} ${height}`)
    const lines = [], ticks = []
    const label = (x, y, text, anchor = 'middle') =>
      ticks.push(`<text x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`)
    for (let x = -3; x <= 3; x++) {
      if (x) lines.push(`M${px(x)} 17V${height-17}`)
      label(px(x), height-5, fmt(x,0))
    }
    for (let y = -2; y <= 2; y++) {
      const value = y * selected.scale
      if (y) lines.push(`M${margin-3} ${py(value)}H${width-margin+3}`)
      label(margin-5, py(value)+4, fmt(value,0),'end')
    }
    label(width-10, py(0)+4, 'x')
    label(px(0), 11, 'y')
    find('ticks').innerHTML = ticks.join('')
    find('axes').setAttribute('d', `M${px(0)} 17V${height-17}M${margin-3} ${py(0)}H${width-margin+3}`)
    find('grid').setAttribute('d', lines.join(''))
    draw()
  }

  on(find('options'), 'change', event => {
    selected = functions[event.target.value]
    layout()
  })
  on(factor, 'input', draw)
  on(probe, 'input', readPoint)
  function trace(event) {
    const rect = plot.getBoundingClientRect()
    if (!rect.width) return
    const cx = (event.clientX - rect.left) * width / rect.width
    probe.value = (7 * (cx - width / 2) / (width - 2 * margin)).toFixed(2)
    readPoint()
  }
  // 屏幕允许纵向滚动。轻点会取样，只有横向手势才持续拖动观察点。
  let drag
  on(plot, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || drag) return
    plot.setPointerCapture(event.pointerId)
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, value:probe.value, axis:event.pointerType==='touch'?'':'x' }
    if (drag.axis) trace(event)
  })
  on(plot, 'pointermove', event => {
    if (drag?.id!==event.pointerId) return
    if (!drag.axis) {
      const dx = Math.abs(event.clientX-drag.x), dy = Math.abs(event.clientY-drag.y)
      if (Math.max(dx,dy)<6) return
      drag.axis = dx>dy?'x':'y'
    }
    if (drag.axis==='x') trace(event)
  })
  on(plot, 'pointerup', event => {
    if (drag?.id!==event.pointerId) return
    if (drag.axis!=='y') trace(event)
    drag = null
  })
  const cancelTrace = event => {
    if (drag?.id!==event.pointerId) return
    probe.value = drag.value
    drag = null
    readPoint()
  }
  on(plot, 'pointercancel', cancelTrace)
  on(plot, 'lostpointercapture', cancelTrace)
  const observer = new ResizeObserver(layout)
  observer.observe(plot)
  layout()
  return () => {
    events.abort()
    observer.disconnect()
    scope.remove()
  }
}
