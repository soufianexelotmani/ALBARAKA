const {chromium}=require('playwright-core')
const fs=require('node:fs')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const logo=fs.readFileSync('logo.svg','utf8').replace('width="66" height="66"','width="100%" height="100%"')
  for(const size of [180,192,512]){
   await page.setViewportSize({width:size,height:size})
   await page.setContent(`<style>body{margin:0;background:#7a1040;display:grid;place-items:center}div{width:78vw;height:78vw;background:#fefdf9;border-radius:50%}</style><div>${logo}</div>`)
   await page.screenshot({path:`ab-${size}.png`})
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
