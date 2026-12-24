const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',avif:'image/avif',jpeg:'image/jpeg',woff2:'font/woff2'}
Object.assign(types,{webmanifest:'application/manifest+json',png:'image/png'})
const url='http://127.0.0.1:8095/simulateur.html'
http.createServer((req,res)=>{
 const route=req.url.split('?')[0]
 if(route.endsWith('/index.html')){
  const query=req.url.slice(req.url.indexOf('?'))
  res.writeHead(301,{Location:(route.slice(0,-10)||'/')+(query.startsWith('?')?query:'')})
  return res.end()
 }
 const file=route.endsWith('/')?route+'index.html':route
 const type=types[path.extname(file).slice(1)]
 if(!type||!/^\/(?:(?:fr|en|ar|fonts|[1-6M])\/)?[\w-]+\.[a-z0-9]+$/.test(file))return res.writeHead(404).end()
 const stream=fs.createReadStream(path.join(__dirname,file))
 stream.on('error',()=>res.headersSent?res.destroy():res.writeHead(404).end())
 res.setHeader('Content-Type',type)
 res.setHeader('Cache-Control','no-store')
 stream.pipe(res)
}).on('error',error=>console.error(error.code==='EADDRINUSE'?'Port 8095 occupe. Verifiez si le simulateur est deja ouvert.':error.message))
 .listen(8095,'127.0.0.1',()=>{
  console.log(url)
  if(process.argv.includes('--open')&&process.platform==='win32')require('node:child_process').spawn('explorer.exe',[url])
 })
