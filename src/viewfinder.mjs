// 以同一片海岬串起制卡和剪辑。SVG 坐标独立于屏幕尺寸，动的物体各有独立图层。
const layer=(name,content)=>`<g class="${name}">${content}</g>`
const sequence=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function trees(n,x,step,y,size){
  return sequence(n,i=>{
    const scale=(.53+Math.sin(i*27+3)*.23+Math.sin(i*37)*.18)*size
    return `<path transform="translate(${x+i*step} ${Math.round(y+Math.sin(i*3)*9)}) scale(${scale.toFixed(2)})" d="M-2 3v-17h-18l9-14h-6l11-20h-6L0-82l13 34H7l10 20h-7l11 14H2V3z"/>`
  })
}
function gull(x,y,k){
  return `<g transform="translate(${x} ${y}) scale(${k})"><path class="wing" d="M-18-7Q-5-8 0 0Q7-11 21-9Q8-6 2 4H-2Q-8-3-18-7" fill="#10364b"/></g>`
}
function glitter(row){
  return sequence(16,i=>{
    const y=269+i*6+row*3
    const length=8+(i*39%27)
    const x=221+Math.round((50+i*3)*Math.cos(i*347+row*56))
    return `M${x} ${y}h${length}`
  })
}
export function horizon(key){
  const id=name=>key+'-'+name
  const paint=name=>'url(#'+id(name)+')'
  return `<svg class="seascape" aria-hidden="true" viewBox="0 0 840 490" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="${id('sky')}" x2="0" y2="1"><stop stop-color="#2a85ad"/><stop offset=".43" stop-color="#97d1d2"/><stop offset=".79" stop-color="#ffda9f"/><stop offset="1" stop-color="#ff9356"/></linearGradient>
    <linearGradient id="${id('tide')}" x2=".07" y2="1"><stop stop-color="#6ac5be"/><stop offset=".31" stop-color="#21899a"/><stop offset="1" stop-color="#073750"/></linearGradient>
    <linearGradient id="${id('light')}"><stop stop-color="#fff097" stop-opacity="0"/><stop offset="1" stop-color="#fff8d3" stop-opacity=".95"/></linearGradient>
    <radialGradient id="${id('glow')}"><stop stop-color="#fff5bc"/><stop offset="1" stop-color="#ffdc97" stop-opacity="0"/></radialGradient>
    <pattern id="${id('grain')}" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="2" r=".65" fill="#493e30" opacity=".16"/></pattern>
   </defs>
   <path fill="${paint('sky')}" d="M0 0H840V275H0z"/>
   <circle cx="227" cy="169" r="171" fill="${paint('glow')}"/><circle cx="227" cy="169" r="74" fill="#fff4c7"/>
   <g fill="#fff8d9" class="mist">
     <path d="M-70 137h235l-57-6q-15-24-35-14-25-46-59-25-23-17-65 4zM122 156h84l-105-5zM236 184l149 1-40-6q-9-13-28-7-12-17-38 5z" opacity=".8"/>
     <path d="M648 68h265l-12-36q-34-25-76 0-23-8-31 10-41-19-61 14l-10-1-7 5zM555 81h237l-58 6zM374 70h100l-20-3q-11-5-15-1-16-16-30 0z" opacity=".77"/>
   </g>
   <path fill="#8faaaa" d="m0 245 60-29 46 7 20-9 59 15 22-12 20 6 74-34 42 11 24-10 58-24 25 7 17-2 41 20 36 4 23-10 37 11 28-3 62 63H0Z"/>
   <path fill="#598d98" d="m0 216 86-4 42 9 38 21 73-5 35 5 70-25 27 4 85-28 59 22 17-10 24 5 52-20 77 77H0z"/>
   <path fill="#22627a" d="m0 218 44 5 45 10 44 20 76 5 20 10H0ZM314 267l43-18 28-2 32-17 15 1 20-6 50 2 57-14 67-1 51 56z"/>
   <path fill="${paint('tide')}" d="M0 259H840V490H0z"/>
   <path fill="#fdd693" d="m32 260 351-1-83 6zM80 276l215-3 39 3-175 2zM100 300h68v3h-49z"/>
   <g class="water" stroke-linecap="round" fill="none">
    <path d="${glitter(1)}" stroke="#ffecab" stroke-width="4"/>
    <path d="${glitter(2)}" stroke="#fff8d0" stroke-width="3"/>
    <path stroke="#9bdbd7" opacity=".65" stroke-width="3.5" d="M59 352h53m13 0h6m87 36h28m67-92h62m35 63h26m-37 9h22m28-36h41m60 36h35m-93 25h25m-62 23h51m-188-4h69m-43 15h36m22 0h16m54-57h65m12 0h8m83 30h62"/>
   </g>
   <g fill="#144150">${trees(12,710,14,249,1.6)}</g>
   <path fill="#123e50" d="m407 304 63-16 17-1 40-27 63-8 78-25 31 4 47-22 57 10 37-7v122l-231-9-85-24-24 6z"/>
   <path fill="#082c40" d="m547 295 54-36 110-13 66-22 63 9v130l-127-2-76-15-16-16-28-3-26-11z"/>
   <path fill="#f09a4c" d="m473 287 56-30 62-12 40-5 47 1 43 13-89-1-55 16-36-1-29 17z"/>
   <path fill="#91613f" d="m534 270 105-19 53 1-40 15-14-7-15 15-22-1-33 15-25-8z"/>
   <g transform="translate(610 100)">
    <path fill="#f34721" d="M-36 153-19 14H19l15 135z"/>
    <path fill="#fff6d2" d="M-22 41h44l5 37h-54zM-31 111h62l4 34h-70z"/>
    <path fill="#12384a" opacity=".26" d="M3 14h16l15 136H7z"/>
    <path fill="#0c3044" d="M-26 19v-7h5v-24h42v24h6v7zM-25-12 0-31l25 19zM-8 151v-14q0-12 11-9 6 1 6 9v14zM-4 93h7v10h-7zm0-38h7v12h-7z"/>
    <path fill="#ff682f" d="M-25-13 0-31l15 18z"/>
    <path d="M0-30v-13M-32 13h64M-31 1v12M31 1v12M-31 2h62" stroke="#0b3445" fill="none" stroke-width="3"/>
    <path fill="#ffea83" d="M-15-8H-4v15h-11zM1-8h11V7H1z"/>
    <path class="sweep" fill="${paint('light')}" d="m-6-6-405-50v94L-6 6z"/>
    <circle class="lamp" cx="-7" r="25" fill="${paint('glow')}"/>
    <path fill="#ffe8b6" d="M31 148v-29l29-24 24 21v31z"/><path fill="#a4af9e" d="M72 114h47v34H72z"/>
    <path fill="#ef4e25" d="m25 121 31-28h47l25 27H75L56 101l-24 20z"/>
    <path fill="#102d38" d="M46 148v-20h12v20zM82 126h10v10H82zm16 0h10v10H98z"/>
   </g>
   <g class="cruise">${layer('skiff',`<path d="M324 337h109l-27 7h-58z" fill="#c6eee6"/><path d="M348 323h75l-13 13h-50zM384 244h2v82h-2z" fill="#102b3d"/><path d="M390 248q17 24 32 69h-32z" fill="#fff6db"/><path d="m379 261-30 57h30z" fill="#ff692f"/><path d="M386 245v-10l21 5z" fill="#fe501f"/>`)}</g>
   <g class="flight">${gull(360,111,1.04)}${gull(400,91,.7)}${gull(444,97,.83)}${gull(475,69,.66)}${gull(413,130,.57)}</g>
   <g fill="#092e40">${trees(12,684,17,333,1.7)}${trees(7,-6,18,364,1.75)}</g>
   <path d="M0 323l74 8 63 25 56 35 86 17 95 41 127 18 56 23H0zM840 290l-82 29-56 42-62 6-59 22-81 15-46 49-58 37h444z" fill="#092c40"/>
   <g fill="#062437">${trees(12,622,20,432,2.15)}${trees(8,-10,19,420,1.42)}</g>
   <path fill="${paint('grain')}" d="M0 0H840V490H0z"/>
  </svg>`
}

// 真正的翻面使用两个背面不可见的平面。读屏由旁边可操作的示例承担。
export function miniature(t){
  return `<span class="wordprint"><span class="word-leaf">
     <span class="frontleaf" lang="ja">灯台</span>
     <span class="backleaf"><span lang="ja">とうだい</span>${t('Lighthouse','灯塔')}</span>
   </span></span>`
}

export function rig(){
  // 编织挂绳穿过机身背面的固定孔。后面的两张相纸使用本项目自行绘制的作品封面。
  return `<div class="rig" aria-hidden="true">
    <svg class="cord" viewBox="0 0 630 580" fill="none" stroke-linecap="round">
     <defs><linearGradient id="thread"><stop stop-color="#bc3f17"/><stop offset=".34" stop-color="#f27131"/><stop offset=".83" stop-color="#ef5821"/><stop offset="1" stop-color="#ab3817"/></linearGradient></defs>
     <path id="cord-line" d="M490 180C570 59 585 27 540 23C470 14 464 165 574 183S613 414 535 420" stroke="url(#thread)" stroke-width="12"/>
     <use href="#cord-line" stroke="#6e2a10" stroke-width="10" stroke-dasharray=".6 3.7" opacity=".34"/>
     <use href="#cord-line" stroke="#ffde86" stroke-width="2" opacity=".54"/>
    </svg>
    <span class="contact-print far-print"><span></span></span>
    <span class="contact-print near-print"><span></span></span>
   </div>`
}
