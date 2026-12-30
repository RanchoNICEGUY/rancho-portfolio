import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { routes } from './src/manifest.mjs'
import { prefix } from './src/profile.mjs'

const root=fileURLToPath(new URL('./publication/',import.meta.url))
const types={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8',
  '.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp'
}
export const security={
  'Content-Security-Policy':"default-src 'none'; base-uri 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
  'Referrer-Policy':'no-referrer',
  'X-Content-Type-Options':'nosniff',
  'X-Frame-Options':'DENY',
  'Permissions-Policy':'geolocation=(), microphone=(), camera=(), payment=()',
  'Cache-Control':'no-cache'
}
// 仅本机复现子路径。没有代理、表单处理器、目录索引或任意文件读取。
export function previewServer(){
  return createServer(async(req,res)=>{
    const respond=(status,headers={},body='')=>{
      res.writeHead(status,{...security,...headers})
      res.end(req.method==='HEAD'?undefined:body)
    }
    if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host??''))return respond(421)
    if(!['GET','HEAD'].includes(req.method))return respond(405,{Allow:'GET, HEAD'})
    const path=req.url.split('?')[0]
    if([prefix+'/',prefix+'/zh/',prefix+'/en/'].includes(path))return respond(301,{Location:path.slice(0,-1)})
    const name=routes.get(path)
    if(!name)return respond(404)
    try{
      const file=join(root,name)
      if(await realpath(file)!==file)return respond(404)
      const body=await readFile(file)
      respond(200,{'Content-Type':types[extname(name)],'Content-Length':body.length},body)
    }catch{respond(404)}
  })
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const port=Number(process.env.PORT||43172)
  if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid preview port')
  previewServer().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+prefix))
}
