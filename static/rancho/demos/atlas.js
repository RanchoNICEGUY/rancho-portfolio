// 四座岛屿及全部院校、数值均为这份作品演示虚构。
const campuses = [
  { en: ['Tidelit', 'College'], zh: ['潮光', '学院'], values: [6800, 15400, 18] },
  { en: ['Mossbay', 'University'], zh: ['苔湾', '大学'], values: [12400, 9600, 26] },
  { en: ['Dawncap', 'Institute'], zh: ['晨岬', '理工学院'], values: [4200, 19100, 14] },
  { en: ['Pinesail', 'University'], zh: ['松帆', '大学'], values: [9100, 12800, 22] },
]
let instance = 0

// 坐标与可触摸的地图标签共用 660 × 238 画布。
const points = [[112,88],[260,157],[416,74],[546,143]]
function islandMap(group){
  const coast = [
    'M-10 30 10 26 20 37 45 39 60 25 67 29 72 41 89 48 114 34 131 39 145 56 166 57 191 73 187 85 169 83 151 93 129 96 118 111 98 114 88 130 70 133 57 150 42 149 30 163 11 164 -10 186Z',
    'M76 248 95 229 121 219 125 204 143 191 147 181 170 176 189 158 206 155 214 137 237 128 257 137 270 133 288 143 306 142 328 154 338 168 361 177 359 187 345 193 325 186 314 196 317 207 330 218 351 225 362 248Z',
    'M268 -10 289 14 305 12 321 20 327 38 349 48 368 47 380 60 386 76 403 80 415 94 439 89 466 101 484 95 480 84 501 75 510 57 532 47 547 48 557 37 583 34 593 15 611 -10Z',
    'M480 248 478 229 490 211 516 204 525 185 514 168 517 155 533 146 542 134 567 128 579 111 596 111 622 94 639 92 656 74 674 76 674 248Z',
    'M202 75 213 61 232 66 239 80 230 84 226 97 211 96 207 83Z',
    'M390 207 404 182 419 186 421 199 409 204 403 217Z',
    'M575 74 580 61 593 62 597 74 587 80Z',
    'M458 151 464 138 475 140 482 151 473 159Z',
    'M44 195 50 187 59 193 54 205Z',
  ].join(' ')
  const contours = [[34,83,14],[228,223,-9],[438,14,168],[644,196,-24]].map(([x,y,a])=>
    `<g transform="translate(${x} ${y}) rotate(${a})">
      ${Array.from({length:11},(_,i)=>{
        const k = (11-i)/11
        return `<path transform="scale(${k})" vector-effect="non-scaling-stroke"
          d="M-114 0C-134-60-53-74 4-70S88-61 93-38S141 4 89 23S43 68-8 62S-53 23-75 30S-112 42-114 0Z"
          fill="${i%4===0?'#c2d2ba':'none'}" fill-opacity=".4" stroke="#799780" stroke-width="${i%4===0?1:.6}"/>`
      }).join('')}
    </g>`).join('')
  return `<svg class="ua-sea" viewBox="0 0 660 238" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <path id="${group}-coast" d="${coast}"/>
      <clipPath id="${group}-land"><use href="#${group}-coast"/></clipPath>
      <pattern id="${group}-water" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M-1 1 1-1 M0 7 7 0 M6 8 8 6" fill="none" stroke="#88a5c6" stroke-width=".65"/>
      </pattern>
    </defs>
    <use href="#${group}-coast" stroke="url(#${group}-water)" stroke-width="44" stroke-linejoin="round"/>
    <use href="#${group}-coast" fill="#eef0da" stroke-width="2" stroke="#527661" stroke-linejoin="round"/>
    <g clip-path="url(#${group}-land)">${contours}</g>
    <path d="M40 0V238M156 0V238M272 0V238M388 0V238M504 0V238M620 0V238M0 40H660M0 119H660M0 198H660" stroke-dasharray="3 4" stroke="#546688" opacity=".36"/>
    <path class="ua-crossing" fill="none" stroke="#1c3885" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>
  </svg>
  <svg aria-hidden="true" class="ua-compass" viewBox="-21 -21 42 42"><circle r="20" fill="#f7f8fc" stroke="#7e93a4"/>
    <path d="M0 -16 7 10 0 6 -7 10Z" fill="#182f44"/><path d="M0 -16 0 6 -7 10Z" fill="#d45422"/>
  </svg>`
}

export function mount(root, lang) {
  const zh = lang === 'zh'
  const tr = (en, cn) => zh ? cn : en
  const names = campuses.map(c => zh ? c.zh.join('') : c.en.join(' '))
  const group = 'ua-campus-'+(++instance)
  const metrics = [tr('Students','在校人数'), tr('Tuition/yr','每年学费'), tr('Class size','班均人数')]
  const fmt = (n,i) => (i===1?'$':'')+n.toLocaleString('en-US')+(zh && i!==1?' 人':'')
  const maximum = metrics.map((_,i)=>Math.max(...campuses.map(c=>c.values[i])))
  const choice = [0,1]
  const section = document.createElement('div')
  section.className = 'ua-atlas'
  const opts = names.map((name,i)=>`<option value="${i}">${name}</option>`).join('')
  const headers = ['a','b'].map(slot=>`<th scope="col" class="ua-side ua-${slot}">
    <label class="ua-selector">
      <span class="ua-slot" aria-hidden="true">${slot.toUpperCase()}</span>
      <span class="ua-selected" aria-hidden="true"></span>
      <svg width="12" height="12" aria-hidden="true" viewBox="0 0 12 12"><path d="M2 4L6 8L10 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <select class="ua-choose" data-slot="${slot}" aria-label="${tr('Choose campus ', '选择院校 ')+slot.toUpperCase()}">${opts}</select>
    </label>
  </th>`).join('')
  const rows = metrics.map(metric=>`<tr>
    <th scope="row">${metric}</th>
    ${['a','b'].map(slot=>`<td class="ua-side ua-${slot}">
      <span class="ua-value"></span>
      <svg viewBox="0 0 100 3" preserveAspectRatio="none" class="ua-meter" aria-hidden="true">
        <rect width="100" height="3" fill="#e8eeec"/><rect class="ua-fill" height="3" fill="currentColor"/>
      </svg>
    </td>`).join('')}
  </tr>`).join('')
  section.innerHTML = `<div class="ua-map" role="radiogroup" aria-label="${tr('Select campus A on the map','在地图上选择院校 A')}">
    ${islandMap(group)}
    ${campuses.map((campus,i)=>`<label class="ua-pin ua-pin-${i}">
      <input type="radio" value="${i}" name="${group}" aria-label="${names[i]}">
      <span class="ua-badge" aria-hidden="true"></span>
      <span class="ua-place" aria-hidden="true">${zh ? campus.zh[0] : campus.en[0]}</span>
    </label>`).join('')}
  </div>
  <table class="ua-grid" aria-label="${tr('Campus comparison, annual tuition in US dollars', '院校对比，学费单位为美元')}">
    <thead><tr><th scope="col">${tr('Campus','院校')}</th>${headers}</tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <span class="ua-message" role="status" aria-atomic="true"></span>`
  const pins = [...section.querySelectorAll('.ua-pin')]
  const selectors = [...section.querySelectorAll('.ua-choose')]
  const cells = [...section.querySelectorAll('.ua-grid td')]
  const crossing=section.querySelector('.ua-crossing')
  pins.forEach((pin,i)=>{
    pin.style.left = points[i][0] / 660 * 100 + '%'
    pin.style.top = points[i][1] / 238 * 100 + '%'
  })
  function refresh(announce) {
    const [[x,y],[u,v]]=choice.map(i=>points[i])
    const controlY=(y+v)/2 + (y+v>238?-65:65)
    crossing.setAttribute('d',`M${x} ${y} Q${(x+u)/2} ${controlY} ${u} ${v}`)
    pins.forEach((pin,index)=>{
      const slot = choice.indexOf(index)
      pin.dataset.mark = ['a','b'][slot] || ''
      pin.querySelector('input').checked = slot === 0
      pin.querySelector('.ua-badge').textContent = ['A','B'][slot] || ''
    })
    selectors.forEach((selector,slot)=>{
      selector.value = String(choice[slot])
      selector.parentElement.querySelector('.ua-selected').textContent = names[choice[slot]]
    })
    cells.forEach((cell,idx)=>{
      const metric=Math.floor(idx/2)
      const value=campuses[choice[idx%2]].values[metric]
      cell.querySelector('.ua-value').textContent = fmt(value, metric)
      cell.querySelector('.ua-fill').setAttribute('width', String(value*100/maximum[metric]))
    })
    if (announce) {
      const phrase = choice.map(index=>names[index]).join(tr(' and ', '和'))
      section.querySelector('.ua-message').textContent = tr('Comparing '+phrase+'.', '正在比较'+phrase+'。')
    }
  }
  function change(event) {
    const target = event.target
    const slot = target.dataset.slot === 'b' ? 1 : 0
    const index = Number(target.value)
    if (!Number.isInteger(index) || !campuses[index]) return
    if (index === choice[1-slot]) choice[1-slot] = choice[slot]
    choice[slot] = index
    refresh(true)
  }
  section.addEventListener('change',change)
  refresh(false)
  root.append(section)
  return ()=>{
    section.removeEventListener('change',change)
    section.remove()
  }
}
