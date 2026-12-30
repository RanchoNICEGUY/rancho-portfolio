// 作品封面由同一片海岸在不同时刻组成。所有坐标基于 840 × 490 的取景框。
const palettes = {
  anki: ['#1976c6','#82d3ff','#ffefbb','#90bfc9','#5e9caf','#246289','#103e59','#06293e','#fb7031'],
  atlas: ['#097b88','#68cebc','#fff4c1','#8ccdc2','#5fb4a6','#218079','#105466','#093344','#ffc038'],
  calc: ['#0b2549','#276599','#ffa26a','#8ca3bd','#48769d','#2a466a','#173353','#0b2039','#fdcf60'],
  converter: ['#d76043','#ff9c56','#ffe4ac','#e5a27f','#c96955','#a94437','#79373a','#432434','#f6c23c'],
  exam: ['#244393','#568dc7','#ffd4a1','#ababbc','#707fa5','#465483','#273c5c','#132743','#fc7c4d'],
  widgets: ['#427c9b','#9ed7dd','#fff4c8','#96c6b6','#5d9a8b','#357272','#184c52','#0d3542','#ff863e'],
  templates: ['#33789a','#8ed8e9','#feefca','#99baa9','#608f96','#375f75','#274659','#143544','#ff844f'],
  clock: ['#eb8134','#ffc162','#ffe7bf','#d09b68','#af7454','#8a5145','#684339','#362d2d','#cb4928'],
  vocabulary: ['#6ba5ae','#ffd5bb','#fff3d5','#b5a896','#788e8b','#466f7b','#3b545f','#233c49','#ec5635']
}
const ids = Object.keys(palettes)
export { ids }

const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const shape = (d,fill,other='') => `<path d="${d}" fill="${fill}" ${other}/>`
const stroke = (d,color,w=2,other='')=>shape(d,'none',`stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${other}`)
const group = (transform,content,extra='') => `<g transform="${transform}" ${extra}>${content}</g>`
function repeat(n,f){return Array.from({length:n},(_,i)=>f(i)).join('')}
function grad(id,colors) {
  return `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${colors.map(([pos,color])=>`<stop offset="${pos}" stop-color="${color}"/>`).join('')}</linearGradient>`
}

const ivory = '#fff8de'
const dark = '#1e3947'
const hot = '#f35028'
function lighthouse(accent) {
  return group('translate(564 136)',[
    shape('M-26 121 -14 14 14 14 25 121Z',ivory),
    shape('M-18 57 -15 32 15 32 18 57ZM-23 105 -20 78 20 78 23 105Z',accent),
    shape('M1 12 14 14 25 121 7 121Z','#073452','opacity=".23"'),
    shape('M-17 17 -17 10 -13 10 -13 -13 13 -13 13 10 17 10 17 17Z',dark),
    shape('M-19 -13 0 -27 19 -13Z',accent),
    shape('M-9 -9H1V7H-9ZM4 -9H9V7H4Z','#ffd466'),
    stroke('M0 -26V-38M-23 12H23M-23 2V12M23 2V12M-23 3H23',dark,2),
    shape('M-4 121V105Q0 99 5 105V121ZM-4 64H4V73H-4ZM-4 36H4V46H-4Z',dark),
    shape('M21 122V98L45 83 65 98V122Z',ivory),
    shape('M42 94H85V121H42Z','#c9c8ac'),
    shape('M16 100 40 81H65L90 100H46L36 89 19 101Z',accent),
    shape('M25 106H32V114H25ZM48 105H60V121H48ZM68 105H77V114H68Z',dark),
    shape('M-10 -8 -183 -31 -183 8 -10 5Z',ivory,'opacity=".15"')
  ].join(''))
}
function balloon(x,y,s,accent) {
  return group(`translate(${x} ${y}) scale(${s})`,[
    shape('M-8 39Q-59 -10 -34 -37C-18 -58 18 -58 34 -37Q59 -10 8 39Z',ivory),
    shape('M-8 39Q-59 -10 -34 -37Q-24 -50 -8 -51C-39 -31 -31 3 -6 39ZM6 39C31 3 39 -31 8 -51Q24 -50 34 -37Q59 -10 8 39Z',accent),
    shape('M-3 39C-12 -4 -20 -35 0 -52C20 -35 12 -4 3 39Z',accent),
    shape('M0 -52Q77 -34 8 39H-5Q36 -15 0 -52Z',dark,'opacity=".15"'),
    stroke('M-7 38 -5 51H5L7 38M-9 39H9',dark,2),shape('M-6 49H6L5 57H-5Z',dark)
  ].join(''))
}
function observatory(accent) {
 return group('translate(566 207)',[
   shape('M-87 50V16H-46V-6H45V15H70V58Z','#f9eac8'),
   shape('M-44 -6A44 44 0 0 1 44 -6Z','#dfeaed'),
   shape('M-11 -48Q30 -45 42 -5H-15Q-43 -21 -11 -48Z','#96acbd'),
   shape('M-40 -21 -59 -46 -47 -54 -26 -30Z',dark),
   stroke('M-44 -4H44M-83 17H-46M45 18H70',accent,6),
   shape('M-33 7H-21V24H-33ZM-9 7H3V24H-9ZM15 7H27V24H15ZM-74 25H-64V35H-74Z',dark)
 ].join(''))
}
function cabin(x,y,accent) {
  return group(`translate(${x} ${y})`,shape('M-57 0V-39L-25 -70 12 -40H55V0Z',ivory)+
    shape('M-25 -70H27L64 -36H10Z',accent)+stroke('M-63 -35 -25 -70 11 -34',dark,5)+
    shape('M-43 -32H-8V-11H-43ZM8 -34H54V0H8ZM29 -61V-82H38V-54Z',dark)+
    shape('M18 -29H39V-14H18ZM-36 -28H-17V-14H-36Z','#ffd064')+stroke('M-28 -30V-12M29 -30V-12',dark))
}
function tower(accent) {
  const iron='#263943'
  return group('translate(562 159)',[
    shape('M-57 98V78H-42V-25H43V78H56V98Z','#ffedbc'),
    shape('M22 -24H61V78H75V98H22Z','#d79d60'),
    shape('M-51 -21 -36 -36 -21 -41 -10 -72 0 -110 12 -72 24 -41 40 -36 49 -21Z',iron),
    shape('M0 -110 12 -72 24 -41 40 -36 49 -21H20L10 -36Z',accent),
    stroke('M-48 -20H49M-42 40H60M-45 74H65',iron,4),
    shape('M-33 67V54Q-27 41 -21 54V67ZM-12 67V54Q-6 41 0 54V67ZM8 67V54Q14 41 20 54V67ZM33 67V54Q39 41 45 54V67Z',iron),
    circle(0,-110,4,ivory),circle(-6,8,25,iron),circle(-6,8,21,ivory),
    repeat(12,i=>group(`translate(-6 8) rotate(${i*30})`,stroke('M0 -17V-18',iron,2))),
    stroke('M-17 0 -6 8 7 -3',iron,3),circle(-6,8,3,accent)
  ].join(''))
}
function paperPlane(accent) {
 return stroke('M25 161C152 64 330 219 218 220C145 218 175 64 419 124',ivory,3,'stroke-dasharray="9 12"')+
   group('translate(451 127) rotate(-24)',shape('M-40 -35 113 0 -40 32 -18 0Z',ivory)+shape('M-18 0H113L-27 10 -37 32Z',accent)+shape('M-18 0H113L-33 -13Z','#e7c2aa'))
}

// 海面上的朱色鸟居。柱子的倒影随波纹截断。
function torii(accent,ink) {
  const pillars = repeat(2,i=>{
    const x=i?110:0
    return group(`translate(${x} 0)`,
      shape('M-6 0H6L10 150H-10Z',accent)+
      shape('M3 0H6L10 150H5Z','#ab3e2d')+
      shape('M-10 126H10V150H-10Z',ink)+
      repeat(7,k=>stroke(`M${-12+(k%3)*4} ${154+6*k}h${22-2*k}`,k<2?ink:accent,4,'opacity=".57"'))
    )
  })
  return group('translate(299 177)',pillars+
    shape('M-34 -9 Q55 1 144 -9L141 3Q55 12 -31 3Z',accent)+
    shape('M-41 -20 Q55 -6 151 -20L145 -8Q55 2 -35 -8Z',ink)+
    shape('M-25 23H135V32H-25ZM50 2H60V24H50Z',accent)+
    shape('M47 7H63V26H47Z',ink)+
    stroke('M53 12h4m-2 0v9','#efd8a2',1.8))
}

export function scene(id) {
 const i=ids.indexOf(id)
 const [sky,haze,light,far,near,sea,rock,ink,accent]=palettes[id]
 let seed=181+i*187
 function rand(){ seed=(seed*16807)%2147483647;return seed/2147483647 }
 const r=(min,max)=>Math.round(min+rand()*(max-min))
 const sun=[206,600,204,216,295,531,615,216,217][i]
 function ridge(base,height,fill,width,phase){
   let d=`M-20 490V${base}`
   for(let x=-20;x<=890;x+=width) {
     let y=base+height*(Math.sin(x*.009+phase)+Math.sin(x*.037+phase)*.24+Math.sin(x*.017+phase)*.5+rand()*.34)
     d+=`L${x} ${Math.round(y)}`
   }
   return shape(d+'V490Z',fill)
 }
 function fir(x,y,s,fill){
   return group(`translate(${x} ${y}) scale(${s/100})`,shape('M-2 0V-19L-24 -13 -13 -29 -22 -26 -12 -39 -18 -37 -8 -55 -14 -51 -5 -73 -9 -71 0 -100 8 -72 5 -74 13 -53 8 -57 17 -37 11 -42 21 -24 12 -29 25 -14 2 -20V0Z',fill))
 }
 function cloud(x,y,s){
  return group(`translate(${x} ${y}) scale(${s})`,shape('M0 0Q5 -8 28 -8Q34 -23 61 -20Q73 -41 102 -36C110 -59 153 -68 174 -31Q201 -38 211 -16Q247 -16 259 -5H289V0Z',ivory)+
   shape('M75 9H294L333 12H49Z',ivory),'opacity=".74"')
 }
 const night = ['calc','exam'].includes(id)
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 490" width="840" height="490"><defs>${grad('s',[[0,sky],[.53,haze],[.83,light],[1,light]])}${grad('w',[[0,far],[1,sea]])}${grad('g',[[0,rock],[1,ink]])}</defs>
  <rect width="840" height="330" fill="url(#s)"/>
  ${circle(sun,140,night?35:55,ivory)}${night?repeat(65,()=>circle(r(0,840),r(0,150),r(5,17)/10,ivory)):''}
  ${cloud(-115,146,.79)}${cloud(142,181,.5)}${cloud(682,96,.89)}${cloud(437,91,.24)}
  ${ridge(214,37,far,12,1.2+i)}${ridge(248,26,near,8,2.3+i)}
  <rect width="840" height="225" y="265" fill="url(#w)"/>
  ${repeat(115,()=>{const x=r(-50,820);const y=r(267,440);return stroke(`M${x} ${y}h${r(6,83)}`,y%2?sea:ivory,r(1,3),'opacity=".3"')})}
  ${repeat(24,j=>stroke(`M${sun+r(-35,15)-j} ${267+j*3}h${r(18,80)}`,ivory,r(1,4),'opacity=".7"'))}
  ${shape('M840 196 731 217 673 241 570 245 540 241 493 267 454 276 433 289 368 300 345 313 300 320H840Z',rock)}
  ${repeat(57,()=>{let x=r(655,868);return fir(x,Math.round(251-(x-655)*.24),r(25,105),rock)})}
  ${repeat(15,()=>{let x=r(462,530);return fir(x,Math.round(285-(x-462)*.4),r(14,45),rock)})}
  ${id==='vocabulary'?torii(accent,ink):id==='anki'?lighthouse(accent):id==='atlas'?balloon(343,120,1.23,'#ed6b30')+balloon(463,170,.49,'#ed6b30'):id==='calc'?observatory(accent):id==='clock'?tower(accent):id==='converter'?paperPlane(accent):id==='exam'?cabin(583,252,accent)+cabin(661,257,ivory):cabin(573,254,hot)+balloon(346,124,.72,hot)}
  ${shape('M840 252 761 243 692 268 657 269 599 257 545 265 498 293 460 300 428 316 408 325 518 322 547 313 567 317 603 302 678 302 705 330 840 347Z',ink)}
  ${shape('M528 271 544 266 602 257 655 269 592 265 558 275 571 269Z',accent)}
  ${repeat(7,j=>{const x=268+j*20+r(-5,5);const y=100+Math.round(20*Math.sin(j*.7))+r(-8,8);return group(`translate(${x} ${y}) scale(${r(45,100)/100})`,stroke('M-8 -3 Q-2 -3 0 2 Q3 -4 9 -5',rock,2.5))})}
  ${shape('M0 275 51 310 93 318 150 357 207 372 230 394 368 426 640 371 667 366 688 347 748 315 774 300 840 297V490H0Z','url(#g)')}
  ${repeat(20,()=>{let x=r(0,170);return fir(x,Math.round(307+x*.51),r(28,111),rock)})}
  ${repeat(20,()=>{let x=r(682,876);return fir(x,Math.round(397-(x-682)*.45),r(50,173),ink)})}
  ${shape('M0 323 39 350 123 357 232 399 399 410 687 377 785 346 840 343V490H0Z',ink)}
  ${repeat(12,()=>{let x=r(0,115);return fir(x,Math.round(361+x*.35),r(48,154),ink)})}
 </svg>`
}
