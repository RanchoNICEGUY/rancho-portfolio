import { readFile, writeFile, mkdir, readdir, lstat, rename, mkdtemp, rmdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { page } from '../src/page.mjs'
import { routes, expected, packages } from '../src/manifest.mjs'
import { createHash } from 'node:crypto'

const here=fileURLToPath(new URL('../',import.meta.url))
const output=join(here,'publication')
const assets=join(here,'static')
const published=new Set(routes.values())
// 拒绝符号链接、未声明的文件与设备文件。不要将源码目录直接作为 Web 根目录。
async function files(path,base=''){
  if(!(await lstat(path)).isDirectory())throw Error('不是普通目录 '+base)
  const entries=await readdir(path,{withFileTypes:true})
  const names=[]
  for(const entry of entries){
    const key=base+entry.name
    if(entry.isDirectory())names.push(...await files(join(path,entry.name),key+'/'))
    else if(entry.isFile())names.push(key)
    else throw Error('不支持的项目 '+key)
  }
  return names
}
const sources=new Set(await files(assets))
for(const name of sources)if(!expected.has(name))throw Error('源目录存在清单外的文件 '+name)
for(const name of expected)if(!sources.has(name))throw Error('缺少资源 '+name)
await mkdir(output,{recursive:true})
for(const name of await files(output)){
  if(!published.has(name))throw Error('构建目录存在清单外的文件，请先检查 '+name)
}
const block=/\/Users\/|\.env\b|[A-Za-z0-9]{32}:AA|(?:sk[-_]|ghp_)[a-zA-Z0-9_-]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----|\/api\/inquiries|inquiry-mode/i
// 相同的构建输入产生同一组 URL。HTML 入口不缓存，所有本地依赖及动态模块共享本次摘要。
const raw=new Map(),hash=createHash('sha256')
for(const file of [...published].sort()){
  const rel=file.slice(7)
  let body=file.startsWith('assets/')
    ? await readFile(packages.has(rel)?join(here,'node_modules',packages.get(rel)):join(assets,'rancho',rel))
    : Buffer.from(page(file==='en/index.html'?'en':'zh'))
  // 合并阻塞首帧的样式请求。旧页面仍可独立访问原来的样式路径。
  if(file==='assets/site.css'){
    const sections=await Promise.all(['story.css','details.css'].map(name=>readFile(join(assets,'rancho',name))))
    body=Buffer.concat([body,...sections])
  }
  hash.update(file+'\0'+body.length+'\0').update(body)
  raw.set(file,body)
}
const revision=hash.digest('hex').slice(0,16)
const localURL=/(?:\/rancho\/assets\/|\.{1,2}\/)(?:[a-z]+\/)?[\w-]+\.(?:css|js|png|svg|webp|woff2)(?=["')\x60])/g
const contents=new Map()
for(const [name,data] of raw){
  const body=/\.(html|js|css)$/.test(name)&&!name.startsWith('assets/vendor/')
    ? Buffer.from(data.toString().replace(localURL,file=>file+'?v='+revision).replaceAll('__SITE_BUILD__',revision))
    : data
  if(/\.(html|js|css|svg|txt)$/.test(name)&&block.test(body.toString()))throw Error('需复核文件 '+name)
  if(name.endsWith('.html')){
    const html=body.toString()
    if(html.includes('undefined')||!html.includes('lang="'))throw Error('内容错误 '+name)
    for(const match of html.matchAll(/(?:src|href|data-full|data-shot|data-plate|data-reel|data-cover)="(\/[^"#?]+)/g)){
      if(!routes.has(match[1]))throw Error('链接不在清单中 '+match[1])
    }
  }
  contents.set(name,body)
}
const staging=await mkdtemp(join(here,'.build-'))
for(const [name,body] of contents){
  const file=join(output,name)
  await mkdir(dirname(file),{recursive:true})
  const tmp=join(staging,'next')
  await writeFile(tmp,body,{flag:'wx'})
  await rename(tmp,file)
}
await rmdir(staging)
console.log('已构建正式入口及中英两页，'+(published.size-3)+' 个静态文件，共 '+[...contents.values()].reduce((n,b)=>n+b.length,0)+' 字节。')
