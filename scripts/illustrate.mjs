// 只在改动插图后运行。页面本身不加载绘图库，也不需要浏览器二进制。
import { writeFile, mkdir } from 'node:fs/promises'
import { scene, ids } from '../src/scenes.mjs'
import { openBrowser } from './browser.mjs'

const target = new URL('../static/rancho/media/', import.meta.url)
await mkdir(target,{ recursive:true })
const browser = await openBrowser()
try {
  const page = await browser.newPage()
  for (const id of ids) {
    if(process.argv.includes('--only')&&id!==process.argv[process.argv.indexOf('--only')+1])continue
    if(process.argv.includes('--clock')&&id!=='clock')continue
    const sizes=id==='anki'?[[1260,735]]:[[1260,735],[252,147]]
    for(const [width,height] of sizes){
    if(process.argv.includes('--small')&&width===1260)continue
    const image = await page.evaluate(async ({svg,width,height})=>{
      const img=new Image()
      img.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
      await img.decode()
      const canvas=document.createElement('canvas')
      canvas.width=width
      canvas.height=height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(img,0,0,canvas.width,canvas.height)
      URL.revokeObjectURL(img.src)
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
      let seed=5309
      for(let k=0; k<pixels.data.length; k+=4) {
        seed = (seed * 16807) % 2147483647
        const grain = (seed / 2147483647 - .5) * 10
        for(let c=0;c<3;c++) pixels.data[k+c]+=grain
      }
      ctx.putImageData(pixels,0,0)
      return canvas.toDataURL('image/webp',width<300 ? .76 : .86).split(',')[1]
    }, {svg:scene(id),width,height})
    const data = Buffer.from(image,'base64')
    const name=id+(width<300?'-small':'')+'.webp'
    await writeFile(new URL(name,target), data)
    console.log(name, data.length)
    }
  }
} finally {
  await browser.close()
}
