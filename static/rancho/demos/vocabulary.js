// 本模块仅写入无宏、无外部关系的 PresentationML。以磅为单位共享预览与 PPTX 的布局。
const sizes = [64, 80, 96, 112]
const paper = 'FBF7EB', ink = '142F43', secondary = '3C5569', sun = 'C94126'
const pad = n => String(n).padStart(2, '0')
const samples = {
  en: '朝焼け | あさやけ | sunrise glow\n木漏れ日 | こもれび | sunlight through leaves\n潮風 | しおかぜ | sea breeze\n月明かり | つきあかり | moonlight',
  zh: '朝焼け | あさやけ | 朝霞\n木漏れ日 | こもれび | 从树叶间洒下的阳光\n潮風 | しおかぜ | 海风\n月明かり | つきあかり | 月光'
}
const errors = {
  empty: ['Add a word to preview a slide.', '输入一个词语即可预览。'],
  large: ['Use up to 24 lines and 3,072 characters.', '最多输入 24 行词汇，共 3,072 个字符。'],
  lesson: ['Use a lesson number from 1 to 999.', '课次请输入 1 到 999 的整数。'],
  size: ['Choose a word size from the list.', '请从菜单中选择字号。'],
  word: ['Start with a word.', '请先填入词语。'],
  fields: ['Keep at most three fields per line.', '每行最多填写词语、读音和释义三项。'],
  length: ['Use up to 20, 32 and 48 characters for the word, reading and meaning.', '词语、读音和释义请分别限制在 20、32、48 个字符内。'],
  control: ['Remove hidden control characters or unsupported symbols.', '请移除隐藏的控制字符或无效符号。']
}
function invalid(code, line = 0) {
  throw Object.assign(new RangeError(code), { code, line })
}
function parse(text, lesson, size) {
  if (typeof text !== 'string' || text.length > 3072) invalid('large')
  if (!/^[0-9]{1,3}$/.test(String(lesson)) || Number(lesson) < 1) invalid('lesson')
  if (!sizes.includes(Number(size))) invalid('size')
  const rows = []
  for (const [i, raw] of text.split(/\r\n?|\n/).entries()) {
    if (/[\0-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\u200B\u202A-\u202E\u2066-\u2069\uD800-\uDFFF\uFFFE\uFFFF]/u.test(raw)) invalid('control', i + 1)
    if (!raw.trim()) continue
    if (rows.length >= 24) invalid('large')
    const values = raw.split(/[|｜\t]/).map(s => s.trim())
    if (!values[0]) invalid('word', i + 1)
    if (values.length > 3) invalid('fields', i + 1)
    if (values.some((s, j) => [...s].length > [20, 32, 48][j])) invalid('length', i + 1)
    rows.push(values)
  }
  if (!rows.length) invalid('empty')
  return { rows, lesson: Number(lesson), size: Number(size) }
}

// 单个拉丁小写字母和宽字符分开估算，长行自动收缩，避免不同系统的日文字体溢出。
function fit(value, points) {
  const units = [...value].reduce((width, c) => width + (/[a-z0-9 .,']/i.test(c) && !/[WMwm]/.test(c) ? .78 : 1.08), 0)
  return Math.min(points, Math.floor(795 / Math.max(1, units)))
}
function page(deck, index, lang) {
  const zh = lang === 'zh'
  const [word, reading, meaning] = deck.rows[index]
  const count = deck.rows.length
  const label = zh ? '第 ' + pad(deck.lesson) + ' 课' : 'Lesson ' + pad(deck.lesson)
  const local = zh ? 'zh-CN' : 'en-US'
  // 页面底部的海浪与页码线都直接写入课件，预览与导出共用同一组可编辑形状。
  const waves = []
  for (let i=0; i<6; i++) {
    for (const [radius,fill] of [[117,'D4DFDC'],[113,paper],[96,'BDCFCC'],[92,paper],[75,'A4BBB9'],[71,paper]]) {
      waves.push({ kind:'ellipse', x:80+i*160-radius, y:565-radius, w:radius*2, h:radius*2, fill })
    }
  }
  const shapes = [
    ...waves,
    { kind: 'ellipse', x: 60, y: 45, w: 26, h: 26, fill: sun },
    { kind: 'rect', x: 0, y: 528, w: 960, h: 12, fill: 'D2CFBF' },
    { kind: 'rect', x: 0, y: 528, w: 960 * (index + 1) / count, h: 12, fill: sun }
  ]
  function text(value, points, centerY, color, locale, align = 'ctr', bold = false) {
    if (!value) return
    const font = fit(value, points)
    const h = Math.ceil(font * 1.48)
    const x = align === 'l' ? 104 : 60
    shapes.push({ kind: 'text', value, font, fill: color, locale, align, bold, x, y: centerY - h / 2, w: 900 - x, h })
  }
  text(label, 30, 58, ink, local, 'l', true)
  text(pad(index+1) + ' / ' + pad(count), 26, 58, secondary, local, 'r')
  const center = !reading && !meaning ? 270 : !reading ? 222 : !meaning ? 314 : 270
  text(reading, 37, center - 108, secondary, 'ja-JP')
  text(word, deck.size, center, ink, 'ja-JP', 'ctr', true)
  text(meaning, 39, center + 118, ink, local)
  return shapes
}

const encoding = new TextEncoder()
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let bit = 0; bit < 8; bit++) n = (n >>> 1) ^ (n & 1 ? 0xEDB88320 : 0)
  return n >>> 0
})
function crc32(bytes) {
  let sum = 0xFFFFFFFF
  for (const byte of bytes) sum = crcTable[(sum ^ byte) & 255] ^ (sum >>> 8)
  return (~sum) >>> 0
}

// 纯文本小文件使用 ZIP 的 STORE 模式，文件名只来自下方固定清单。
function pack(parts) {
  const local = [], directory = []
  let offset = 0, directoryLength = 0
  function header(length, signature) {
    const bytes = new Uint8Array(length)
    const view = new DataView(bytes.buffer)
    const u16 = (pos, n) => view.setUint16(pos, n, true)
    const u32 = (pos, n) => view.setUint32(pos, n, true)
    u32(0, signature)
    return { bytes, u16, u32 }
  }
  for (const [path, content] of parts) {
    const name = encoding.encode(path)
    const data = encoding.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + content)
    const meta = header(30 + name.length, 0x04034B50)
    meta.u16(4, 20)
    meta.u16(6, 0x800)
    meta.u16(12, 33) // 固定为 DOS 时间可表示的最早日期。
    meta.u32(14, crc32(data))
    meta.u32(18, data.length)
    meta.u32(22, data.length)
    meta.u16(26, name.length)
    meta.bytes.set(name, 30)
    local.push(meta.bytes, data)
    const index = header(46 + name.length, 0x02014B50)
    index.u16(4, 20)
    index.bytes.set(meta.bytes.subarray(4, 30), 6)
    index.u32(42, offset)
    index.bytes.set(name, 46)
    directory.push(index.bytes)
    directoryLength += index.bytes.length
    offset += meta.bytes.length + data.length
  }
  const end = header(22, 0x06054B50)
  end.u16(8, parts.length)
  end.u16(10, parts.length)
  end.u32(12, directoryLength)
  end.u32(16, offset)
  if (offset + directoryLength + 22 > 1024 * 1024) invalid('large')
  const result = new Uint8Array(offset + directoryLength + 22)
  let cursor = 0
  for (const bytes of [...local, ...directory, end.bytes]) {
    result.set(bytes, cursor)
    cursor += bytes.length
  }
  return result
}

const encodeText = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const openxml = 'http://schemas.openxmlformats.org/'
const office = openxml + 'officeDocument/2006/relationships'
const pkg = openxml + 'package/2006/'
const xmlns = `xmlns:p="${openxml}presentationml/2006/main" xmlns:a="${openxml}drawingml/2006/main" xmlns:r="${office}"`
const rgb = color => `<a:srgbClr val="${color}"/>`
const fill = color => `<a:solidFill>${rgb(color)}</a:solidFill>`
const group = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'
const colorMap = '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>'
const emu = value => Math.round(value * 12700)
const listing = (rows, render) => rows.map(render).join('')
function relationships(items) {
  return `<Relationships xmlns="${pkg}relationships">${listing(items, ([kind,path], i) =>
    `<Relationship Id="rId${i+1}" Type="${office}/${kind}" Target="${path}"/>`)}</Relationships>`
}
function theme() {
  const palette = {
    dk1:ink, lt1:paper, dk2:secondary, lt2:'DBD7CB', accent1:sun, accent2:'174DDD',
    accent3:'206557', accent4:'A77013', accent5:'744536', accent6:'33789B', hlink:'1543AB', folHlink:'7A4314'
  }
  const colors = listing(Object.entries(palette), ([key, color]) => `<a:${key}>${rgb(color)}</a:${key}>`)
  const fonts = '<a:latin typeface="Arial"/><a:ea typeface="Yu Gothic"/><a:cs typeface="Arial"/>'
  const placeholder = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
  const lines = listing([12700,25400,38100], n => `<a:ln w="${n}">${placeholder}<a:prstDash val="solid"/></a:ln>`)
  return `<a:theme ${xmlns} name="Paper"><a:themeElements>
    <a:clrScheme name="Paper">${colors}</a:clrScheme>
    <a:fontScheme name="Study"><a:majorFont>${fonts}</a:majorFont><a:minorFont>${fonts}</a:minorFont></a:fontScheme>
    <a:fmtScheme name="Simple"><a:fillStyleLst>${placeholder.repeat(3)}</a:fillStyleLst>
    <a:lnStyleLst>${lines}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst>
    <a:bgFillStyleLst>${placeholder.repeat(3)}</a:bgFillStyleLst></a:fmtScheme>
  </a:themeElements></a:theme>`
}
function shape(item, i) {
  const isText = item.kind === 'text'
  const eastAsian = item.locale === 'zh-CN' ? 'Microsoft YaHei' : 'Yu Gothic'
  const tx = isText ? `<p:txBody><a:bodyPr wrap="none" lIns="0" rIns="0" tIns="0" bIns="0" anchor="ctr"><a:noAutofit/></a:bodyPr>
    <a:lstStyle/><a:p><a:pPr algn="${item.align}"/><a:r><a:rPr lang="${item.locale}" sz="${item.font*100}" b="${item.bold?1:0}">
    ${fill(item.fill)}<a:latin typeface="Arial"/><a:ea typeface="${eastAsian}"/></a:rPr>
    <a:t>${encodeText(item.value)}</a:t></a:r></a:p></p:txBody>` : ''
  return `<p:sp><p:nvSpPr><p:cNvPr id="${i+2}" name="${isText?'Text':'Shape'} ${i+1}"/><p:cNvSpPr${isText?' txBox="1"':''}/><p:nvPr/></p:nvSpPr>
    <p:spPr><a:xfrm><a:off x="${emu(item.x)}" y="${emu(item.y)}"/><a:ext cx="${emu(item.w)}" cy="${emu(item.h)}"/></a:xfrm>
    <a:prstGeom prst="${isText?'rect':item.kind}"><a:avLst/></a:prstGeom>${isText?'<a:noFill/>':fill(item.fill)}
    <a:ln><a:noFill/></a:ln></p:spPr>${tx}</p:sp>`
}

function presentation(deck, lang) {
  const rows = deck.rows
  const types = [
    ['ppt/presentation.xml','presentation'],['ppt/slideMasters/slideMaster1.xml','slideMaster'],
    ['ppt/slideLayouts/slideLayout1.xml','slideLayout'],...rows.map((_,i)=>['ppt/slides/slide'+(i+1)+'.xml','slide'])
  ]
  const overrides = listing(types, ([path, kind]) =>
    `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.${kind==='presentation'?'presentation.main':kind}+xml"/>`)
  const empty = `<p:cSld><p:spTree>${group}</p:spTree></p:cSld>`
  const parts = [
    ['[Content_Types].xml', `<Types xmlns="${pkg}content-types">
       <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
       <Default Extension="xml" ContentType="application/xml"/>${overrides}
       <Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>`],
    ['_rels/.rels', relationships([['officeDocument','ppt/presentation.xml']])],
    ['ppt/presentation.xml', `<p:presentation ${xmlns}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
       <p:sldIdLst>${listing(rows, (_,i)=>`<p:sldId id="${256+i}" r:id="rId${i+2}"/>`)}</p:sldIdLst>
       <p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`],
    ['ppt/_rels/presentation.xml.rels',relationships([['slideMaster','slideMasters/slideMaster1.xml'],...rows.map((_,i)=>['slide','slides/slide'+(i+1)+'.xml'])])],
    ['ppt/slideMasters/slideMaster1.xml',`<p:sldMaster ${xmlns}>${empty}
       <p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>
       <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`],
    ['ppt/slideMasters/_rels/slideMaster1.xml.rels',relationships([['slideLayout','../slideLayouts/slideLayout1.xml'],['theme','../theme/theme1.xml']])],
    ['ppt/slideLayouts/slideLayout1.xml',`<p:sldLayout ${xmlns} type="blank" preserve="1">${empty}${colorMap}</p:sldLayout>`],
    ['ppt/slideLayouts/_rels/slideLayout1.xml.rels',relationships([['slideMaster','../slideMasters/slideMaster1.xml']])],
    ['ppt/theme/theme1.xml',theme()]
  ]
  for (let i = 0; i < rows.length; i++) {
    parts.push([`ppt/slides/slide${i+1}.xml`, `<p:sld ${xmlns}><p:cSld><p:bg><p:bgPr>${fill(paper)}<a:effectLst/></p:bgPr></p:bg>
      <p:spTree>${group}${listing(page(deck,i,lang), shape)}</p:spTree></p:cSld>${colorMap}</p:sld>`])
    parts.push([`ppt/slides/_rels/slide${i+1}.xml.rels`,relationships([['slideLayout','../slideLayouts/slideLayout1.xml']])])
  }
  return pack(parts)
}

export function vocabularyPptx(text, lesson = 1, size = 96, lang = 'en') {
  return presentation(parse(text, lesson, size), lang)
}

const icon = path => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
function draw(svg, shapes) {
  function element(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    return el
  }
  svg.replaceChildren(element('rect', { width:960, height:540, fill:'#'+paper }))
  for (const item of shapes) {
    const { x, y, w, h, kind, align } = item
    const fill = '#' + item.fill
    if (kind === 'rect') svg.append(element('rect', { x, y, width:w, height:h, fill }))
    if (kind === 'ellipse') svg.append(element('ellipse', { cx:x+w/2, cy:y+h/2, rx:w/2, ry:h/2, fill }))
    if (kind !== 'text') continue
    const text = element('text', {
      x:align === 'ctr' ? x+w/2 : align === 'l' ? x : x+w, y:y+h/2,
      'text-anchor':align === 'ctr' ? 'middle' : align === 'l' ? 'start' : 'end',
      'dominant-baseline':'central', fill, lang:item.locale,
      'font-size':item.font, 'font-weight':item.bold ? 700 : 400
    })
    text.textContent = item.value
    svg.append(text)
  }
}

let instance = 0
export function mount(root, lang) {
  const zh = lang === 'zh'
  const t = (en, cn) => zh ? cn : en
  const id = 'jp-deck-' + (++instance)
  const scope = document.createElement('div')
  scope.className = 'jp-scope'
  scope.lang = t('en', 'zh-CN')
  scope.setAttribute('role', 'group')
  scope.setAttribute('aria-label', t('Japanese vocabulary slides', '日语词汇课件'))
  // 插值只使用内置文案和固定选项。用户输入只进入 textContent 和转义后的 XML。
  scope.innerHTML = `
    <div class="jp-inner"><div class="jp-stage">
      <div class="jp-frame">
        <svg class="jp-slide" viewBox="0 0 960 540" role="img"></svg>
        <span class="jp-empty" hidden>${t('Slide preview', '课件预览')}</span>
      </div>
      <div class="jp-nav">
        <button type="button" class="jp-prev" aria-label="${t('Previous slide','上一页')}">${icon('M20 12H4m7-7-7 7 7 7')}</button>
        <output class="jp-count" aria-live="polite" aria-atomic="true"></output>
        <button type="button" class="jp-next" aria-label="${t('Next slide','下一页')}">${icon('M4 12h16m-7-7 7 7-7 7')}</button>
      </div>
    </div>
    <div class="jp-copy">
      <label for="${id}-words">${t('Vocabulary','词汇表')}</label>
      <div id="${id}-help" class="jp-hint">${t('Word | reading | meaning. Up to 24 lines.', '词语｜读音｜释义。每行一词，最多 24 行。')}</div>
      <textarea class="jp-words" id="${id}-words" aria-describedby="${id}-help ${id}-error" rows="6" maxlength="3073" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
    </div>
    <div class="jp-settings">
        <label>${t('Lesson','课次')}<input class="jp-lesson" type="number" inputmode="numeric" min="1" max="999" step="1" value="1" autocomplete="off" aria-describedby="${id}-error"></label>
        <label>${t('Word size','词语字号')}<select class="jp-size" aria-describedby="${id}-error">
          ${listing(sizes, n=>`<option value="${n}"${n===96?' selected':''}>${n} ${t('pt','磅')}</option>`)}
        </select></label>
    </div>
    <div class="jp-download">
      <div class="jp-alert" id="${id}-error" role="alert"></div>
      <button type="button" class="jp-export">${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}${t('Download PPTX','下载 PPTX')}</button>
      <div class="jp-hint jp-private">${t('Made in your browser. No uploads.', '在浏览器中生成，词汇不会上传。')}</div>
    </div></div>`
  const find = cls => scope.querySelector('.jp-' + cls)
  const words = find('words'), lesson = find('lesson'), size = find('size')
  const slide = find('slide'), count = find('count'), error = find('alert')
  const prev = find('prev'), next = find('next'), download = find('export')
  words.value = samples[zh ? 'zh' : 'en']
  let index = 0, objectURL = '', timer
  const controller = new AbortController()
  const on = (el, type, cb) => el.addEventListener(type, cb, { signal:controller.signal })

  function render(step = 0) {
    for (const el of [words, lesson, size]) el.removeAttribute('aria-invalid')
    let deck
    try {
      deck = parse(words.value, lesson.value, size.value)
    } catch (e) {
      if (!Object.hasOwn(errors, e.code)) throw e
      const target = e.code === 'lesson' ? lesson : e.code === 'size' ? size : words
      target.setAttribute('aria-invalid', 'true')
      const prefix = e.line ? t('Line '+e.line+'. ', '第 '+e.line+' 行，') : ''
      error.textContent = prefix + errors[e.code][zh ? 1 : 0]
      slide.replaceChildren()
      slide.setAttribute('aria-hidden', 'true')
      slide.removeAttribute('aria-label')
      find('empty').hidden = false
      count.textContent = '—'
      prev.disabled = next.disabled = download.disabled = true
      return
    }
    const total = deck.rows.length
    index = (Math.min(index, total - 1) + step + total) % total
    const shapes = page(deck, index, lang)
    draw(slide, shapes)
    slide.removeAttribute('aria-hidden')
    slide.setAttribute('aria-label', shapes.filter(s => s.kind === 'text').map(s => s.value).join(', '))
    find('empty').hidden = true
    error.textContent = ''
    prev.disabled = next.disabled = total < 2
    download.disabled = false
    const label = t('Slide '+(index+1)+' of '+total, '第 '+(index+1)+' 页，共 '+total+' 页')
    if (count.textContent !== label) count.textContent = label
    return deck
  }
  function release() {
    if (objectURL) URL.revokeObjectURL(objectURL)
    objectURL = ''
    clearTimeout(timer)
  }
  function followWord() {
    const rowStart = words.value.slice(0, words.selectionStart).lastIndexOf('\n') + 1
    index = words.value.slice(0, rowStart).split('\n').filter(line => line.trim()).length
    render()
  }
  on(words, 'input', followWord)
  on(words, 'click', followWord)
  on(words, 'keyup', e => {
    if (['ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key)) followWord()
  })
  on(lesson, 'input', () => render())
  on(size, 'change', () => render())
  on(prev, 'click', () => render(-1))
  on(next, 'click', () => render(1))
  on(find('nav'), 'keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    render(e.key === 'ArrowRight' ? 1 : -1)
  })
  on(download, 'click', () => {
    const deck = render()
    if (!deck) return
    release()
    const link = document.createElement('a')
    try {
      objectURL = URL.createObjectURL(new Blob([presentation(deck, lang)], {
        type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      }))
      link.href = objectURL
      link.download = 'japanese-lesson-' + pad(deck.lesson) + '.pptx'
      link.hidden = true
      scope.append(link)
      link.click()
      timer = setTimeout(release, 60000)
    } catch {
      release()
      error.textContent = t('Could not create the file. Please retry.', '无法生成课件，请重试。')
    } finally {
      link.remove()
    }
  })
  render()
  root.replaceChildren(scope)
  return () => {
    controller.abort()
    release()
    words.value = ''
    scope.remove()
  }
}
