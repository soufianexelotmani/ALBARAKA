const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
let disconnected=false
const server=http.createServer((req,res)=>{
 if(disconnected)return req.socket.destroy()
 const url=new URL(req.url,'http://localhost')
 if(url.pathname.endsWith('/index.html')){
  res.writeHead(301,{Location:(url.pathname.slice(0,-10)||'/')+url.search})
  return res.end()
 }
 const file=url.pathname.slice(1).replace(/\/$/,'/index.html')
 const mime={html:'text/html; charset=utf-8',png:'image/png',webmanifest:'application/manifest+json',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2',avif:'image/avif',jpeg:'image/jpeg'}
 const type=mime[file.split('.').pop()]
 if(!type||!fs.existsSync(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',type)
 fs.createReadStream(file).pipe(res)
})
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const root=`http://127.0.0.1:${server.address().port}/`
 const context=await chromium.launchPersistentContext('',{channel:'chrome',viewport:{width:360,height:740},isMobile:true})
 try{
  for(const lang of process.argv[2]?[process.argv[2]]:['fr','en','ar']){
   const p=await context.newPage()
   const base=root+lang+'/'
   p.setDefaultTimeout(6000)
   p.on('pageerror',e=>{console.error(e);process.exitCode=1})
   await p.goto(base)
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
   if(lang===(process.argv[2]||'fr'))await p.waitForSelector('body[data-cache-ready="true"]')
   const session=await context.newCDPSession(p)
   const manifest=await session.send('Page.getAppManifest')
   assert.equal(JSON.parse(manifest.data).start_url,`/${lang}/`)
   const {installabilityErrors}=await session.send('Page.getInstallabilityErrors')
   console.log(lang,installabilityErrors)
   const detail=await p.goto(base+'1.html?arrival=2032-03-01&departure=2032-03-04&guests=2')
   assert(detail.fromServiceWorker())
   await p.fill('#client','PRIVATE')
   await p.fill('#tel','123456789')
   await p.click('#wa')
   assert(await p.isVisible('#review'))
   const safe=await p.evaluate(async()=>{
    for(const key of await caches.keys()){
     const cache=await caches.open(key)
     for(const req of await cache.keys()){
      const res=await cache.match(req)
      if([req.url,res.url].some(url=>url.includes('?')||!url.startsWith(location.origin+'/')))return false
      if(req.url.endsWith('.html')&&/PRIVATE|123456789|2032-03-01/.test(await res.text()))return false
     }
    }
    return true
   })
   assert(safe)
   const documents=await p.evaluate(async()=>Promise.all(['index.html','1.html'].map(async path=>!!(await caches.match(path)))))
   assert.deepEqual(documents,[true,true])
   await p.goto(base+'index.html?guests=2')
   assert.equal(new URL(p.url()).pathname, `/${lang}/`)
   assert.equal(new URL(p.url()).search, '?guests=2')
   disconnected=true
   const offline=await p.goto(base)
   assert.equal(new URL(p.url()).pathname, `/${lang}/`)
   assert.equal(offline.status(),200)
   await p.waitForSelector('.connectionNotice')
   await p.goto(base+'1.html')
   assert.equal(await p.inputValue('#client'),'')
   assert.equal(await p.inputValue('#arrival'),'')
   const missing=await p.goto(base+'6.html')
   assert.equal(missing.status(),503)
   assert.equal(await p.locator('html').getAttribute('lang'),lang)
   disconnected=false
   await p.reload()
   assert(await p.locator('#request').count())
   assert.deepEqual(installabilityErrors,[])
   await p.close()
  }
 }finally{await context.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
