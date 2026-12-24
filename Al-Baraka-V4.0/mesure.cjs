// Deux serveurs locaux, cache vide, profil 4G synthétique, aucun appel externe.
const {chromium}=require('playwright-core')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const key of ['index','2','3','appartements']){
   for(const port of [8094,8095]){
    const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2})
    const session=await p.context().newCDPSession(p)
    await session.send('Network.enable')
    await session.send('Network.setCacheDisabled',{cacheDisabled:true})
    await session.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:500000,uploadThroughput:125000,connectionType:'cellular4g'})
    p.on('pageerror',e=>{console.error(e);process.exitCode=1})
    await p.goto(`http://127.0.0.1:${port}/fr/${key}.html`,{waitUntil:'networkidle'})
    console.log(key,port,await p.evaluate(()=>{
     const entries=performance.getEntries().filter(e=>['navigation','resource'].includes(e.entryType))
     return {requests:entries.length,bytes:entries.reduce((n,e)=>n+e.encodedBodySize,0),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime)}
    }))
    await p.close()
   }
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
