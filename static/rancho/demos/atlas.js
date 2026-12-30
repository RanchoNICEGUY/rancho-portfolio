// 四座岛屿及全部院校、数值均为这份作品演示虚构。
const campuses = [
  { en: ['Tidelit', 'College'], zh: ['潮光', '学院'], values: [6800, 15400, 18] },
  { en: ['Mossbay', 'University'], zh: ['苔湾', '大学'], values: [12400, 9600, 26] },
  { en: ['Dawncap', 'Institute'], zh: ['晨岬', '理工学院'], values: [4200, 19100, 14] },
  { en: ['Pinesail', 'University'], zh: ['松帆', '大学'], values: [9100, 12800, 22] },
]
let instance = 0

function islandMap(){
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
  const hills = [
    [19,84,1.2], [36,72,1.3], [57,86,.9], [34,120,.64],
    [187,210,.8],[214,192,1.15],[235,198,.94],[277,226,.8],
    [386,23,1.04], [407,33,.8], [453,35,1.1], [470,40,1],
    [586,164,.82],[610,151,1.2],[633,166,1],[647,132,.87],
  ].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-14 7 0 -12 16 7Z" fill="#629a81"/>
    <path d="M0 -12 16 7 3 5Z" fill="#3a786b"/>
    <path d="M-6 -4 0 -12 6 -4 1 -5 -2 -3Z" fill="#fff9db"/>
  </g>`).join('')
  const trees = [[67,76],[74,83],[80,75],[109,54],[130,64],[144,70],[17,134],[24,138],[166,202],[154,209],[199,175],[233,174],[248,194],[267,207],[257,204],[280,190],[295,184],[299,195],[363,22],[352,29],[439,64],[452,60],[464,64],[478,58],[488,42],[503,30],[524,28],[545,168],[558,183],[548,188],[555,202],[581,217],[599,209],[605,184],[620,185],[642,193],[647,185]].map(([x,y])=>
    `<path transform="translate(${x} ${y})" d="M0 -6 -4 3H4Z" fill="#418477"/>`).join('')
  return `<svg class="ua-sea" viewBox="0 0 660 238" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path fill="#a5d9e4" d="M0 0H660V238H0Z"/>
    <g stroke="#edffff" opacity=".48" stroke-linejoin="round" fill="none">
      <path d="M40 0V238M156 0V238M272 0V238M388 0V238M504 0V238M620 0V238M0 40H660M0 119H660M0 198H660" stroke-dasharray="3 4"/>
      <path d="${coast}" stroke-width="30" opacity=".66"/>
      <path d="${coast}" stroke-width="14"/>
    </g>
    <path d="${coast}" fill="#faf2d5" stroke-width="2.4" stroke="#fffff6" stroke-linejoin="round"/>
    <path fill="#c5dbaf" d="M0 42 33 62 67 53 76 63 104 53 136 56 152 75 137 80 107 76 94 97 77 105 74 120 50 129 29 142 0 158ZM114 238 159 198 180 188 212 159 243 168 278 185 295 180 294 207 323 238ZM315 0 345 28 382 40 403 54 435 56 460 77 488 62 504 38 555 22 569 0ZM507 238 538 202 557 165 590 128 621 120 660 93 660 238Z"/>
    <path fill="#8fc4a3" d="M0 62 37 51 63 72 59 103 30 129 0 130ZM165 238 188 192 205 189 215 171 256 204 244 222 281 238ZM346 0 396 40 445 33 471 61 494 27 531 0ZM542 238 581 202 593 143 629 119 660 113V187L610 175 583 227Z"/>
    <path d="M0 113 27 95 56 101 82 87 111 88 149 71 175 79M136 238 166 209 193 206 218 182 259 162 292 165 306 182 291 210 310 238M362 0 377 30 409 46 415 73 465 83 492 54 518 34 529 0M515 238 536 186 539 147 563 155 598 141 621 111 660 98" stroke="#fffef7" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="M0 113 27 95 56 101 82 87 111 88 149 71 175 79M136 238 166 209 193 206 218 182 259 162 292 165 306 182 291 210 310 238M362 0 377 30 409 46 415 73 465 83 492 54 518 34 529 0M515 238 536 186 539 147 563 155 598 141 621 111 660 98" stroke="#e6af71" stroke-width="1.7" fill="none" stroke-linejoin="round"/>
    ${hills}${trees}
    <path d="M122 106 Q157 134 234 131M285 140Q358 88 410 87M322 155Q439 196 529 149M471 101Q509 104 542 132" fill="none" stroke="#478b9b" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="5 6"/>
    <g fill="#ff7946"><path d="M154 102 160 112 149 112ZM359 99 367 112 351 112ZM416 154 426 168 413 168Z"/></g>
    <path d="M148 114H162L159 118H151ZM350 114H369L365 119H354ZM409 170H428L424 175H414Z" fill="#fffdf2"/>
    <g transform="translate(622 39)"><path d="M0 -16 7 7 0 4 -7 7Z" fill="#24555b"/><path d="M0 -16 0 4 -7 7Z" fill="#fbffff"/></g>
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
    ${islandMap()}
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
  function refresh(announce) {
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
