const formats = {
  png: { name: 'PNG', mime: 'image/png', header: [137,80,78,71,13,10,26,10] },
  jpeg: { name: 'JPEG', mime: 'image/jpeg', header: [255,216,255] },
}
let instance = 0

// 某些引擎遇到不支持的编码会静默回退到 PNG。先检查返回格式与文件头，再提供下载。
async function encode(image, format) {
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  const file = await new Promise(resolve => canvas.toBlob(resolve, format.mime, .88))
  if (!file || file.type !== format.mime || file.size < format.header.length) throw Error()
  const bytes = new Uint8Array(await file.slice(0, format.header.length).arrayBuffer())
  if (!format.header.every((b,i) => b === bytes[i])) throw Error()
  return file
}

export function mount(root, lang) {
  const zh = lang === 'zh'
  const t = (en,cn) => zh ? cn : en
  const uid = 'cv-format-' + (++instance)
  const bytes = size => size.toLocaleString(zh?'zh-CN':'en-US') + t(' bytes',' 字节')
  const scope = document.createElement('div')
  const events = new AbortController()
  const { signal } = events
  scope.className = 'cv-scope'
  scope.innerHTML = `
    <div class="cv-layout">
      <div class="cv-source">
        <button class="cv-zoom" type="button" aria-pressed="false" aria-label="${t('Zoom image','放大图片')}">
          <img class="cv-preview" width="780" height="1020" alt="${t('File Converter finishing a sample queue','文件转换器完成一组示例任务')}">
          <img class="cv-proof" alt="${t('Converted image','转换后的结果')}" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="10" cy="10" r="6"/><path d="M14 14l6 6M7 10h6"/><path class="cv-plus" d="M10 7v6"/>
          </svg>
        </button>
        <div class="cv-caption"><span class="cv-pixels"></span>
          <button type="button" class="cv-compare" hidden></button>
        </div>
      </div>
      <div class="cv-target">
        <div class="cv-meta"><span>WebP</span><span class="cv-input-size"></span></div>
        <div class="cv-options" role="radiogroup" aria-label="${t('Output format','输出格式')}">
          ${Object.entries(formats).map(([id,f]) => `<label class="cv-option">
            <input type="radio" name="${uid}" value="${id}" ${id==='png'?'checked':''}>
            <span>${f.name}</span>
          </label>`).join('')}
        </div>
        <div class="cv-output" role="status" aria-atomic="true"></div>
        <button type="button" class="cv-convert"></button>
        <a class="cv-download" hidden></a>
      </div>
    </div>`
  root.append(scope)
  const find = cls => scope.querySelector('.cv-' + cls)
  const source = find('preview')
  const proof = find('proof')
  const zoom = find('zoom')
  const compare = find('compare')
  const download = find('download')
  const convert = find('convert')
  const output = find('output')
  let current = formats.png
  let originalURL, convertedURL
  let loaded = false
  let working = false

  function showResult(visible) {
    proof.hidden = !visible
    source.hidden = visible
    compare.textContent = visible ? t('View WebP','看原图 WebP') : t('View ','看结果 ') + current.name
  }
  zoom.addEventListener('click', () => {
    if (!loaded) return
    zoom.setAttribute('aria-pressed', String(zoom.getAttribute('aria-pressed') !== 'true'))
  },{ signal })
  compare.addEventListener('click',()=>showResult(proof.hidden),{ signal })

  function reset() {
    showResult(false)
    compare.hidden = true
    proof.removeAttribute('src')
    if (convertedURL) URL.revokeObjectURL(convertedURL)
    convertedURL = null
    download.hidden = true
    download.removeAttribute('href')
    download.removeAttribute('download')
    convert.hidden = false
    convert.removeAttribute('aria-disabled')
    convert.textContent = t('Convert to ','转换为 ') + current.name
    output.textContent = current === formats.png
      ? t('Lossless encoding','无损编码')
      : t('JPEG quality 88%','JPEG 质量 88%')
  }

  async function load() {
    working = true
    convert.setAttribute('aria-disabled','true')
    convert.textContent = t('Loading image…','正在加载图片…')
    try {
      const response = await fetch(new URL('../work/converter-queue.webp',import.meta.url), { signal, credentials:'omit' })
      if (!response.ok) throw Error()
      const input = await response.blob()
      if (signal.aborted) return
      if (input.type !== 'image/webp' || !input.size) throw Error()
      if (originalURL) URL.revokeObjectURL(originalURL)
      source.src = originalURL = URL.createObjectURL(input)
      await source.decode()
      if (signal.aborted) return
      find('input-size').textContent = bytes(input.size)
      find('pixels').textContent = source.naturalWidth + ' × ' + source.naturalHeight + ' px'
      loaded = true
      reset()
    } catch {
      if (signal.aborted) return
      convert.removeAttribute('aria-disabled')
      convert.textContent = t('Retry','重试')
      output.textContent = t('Couldn’t open the screenshot.','无法打开截图。')
    } finally {
      working = false
    }
  }

  scope.addEventListener('change', event => {
    if (event.target.name !== uid) return
    current = formats[event.target.value]
    if (loaded && !working) reset()
  }, { signal })

  convert.addEventListener('click', async () => {
    if (working) return
    if (!loaded) return load()
    const selected = current
    working = true
    convert.setAttribute('aria-disabled','true')
    convert.textContent = t('Converting…','正在转换…')
    try {
      const file = await encode(source, selected)
      if (signal.aborted) return
      if (current !== selected) return reset()
      proof.src = convertedURL = URL.createObjectURL(file)
      await proof.decode()
      if (signal.aborted) return
      if (current !== selected) return reset()
      showResult(true)
      compare.hidden = false
      download.href = convertedURL
      download.download = 'rancho-example.' + (current === formats.png ? 'png' : 'jpg')
      download.textContent = t('Download ','下载 ') + current.name
      output.textContent = current.name + ' · ' + bytes(file.size)
      const focused = document.activeElement === convert
      convert.hidden = true
      download.hidden = false
      if (focused) download.focus({ preventScroll:true })
    } catch {
      if (signal.aborted) return
      reset()
      output.textContent = t('Encoding failed. Try again.','编码失败，请重试。')
    } finally {
      working = false
    }
  }, { signal })

  load()
  return () => {
    events.abort()
    if (originalURL) URL.revokeObjectURL(originalURL)
    if (convertedURL) URL.revokeObjectURL(convertedURL)
    scope.remove()
  }
}
