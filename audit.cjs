// Contrôles locaux, navigation WhatsApp interceptée avant toute connexion.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const root='http://127.0.0.1:8095/'
const errors=[],messages=[],violations=new Set()
const sizes=[[320,568],[360,740],[375,667],[390,844],[412,915],[430,932],[768,1024],[844,390],[1366,768]]
async function audit(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({serviceWorkers:'block',hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  await p.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.origin+'/'===root)return route.continue()
   if(url.hostname==='wa.me'){
    messages.push(url)
    return route.fulfill({status:200,contentType:'text/html',body:'<title>Simulation</title>'})
   }
   else errors.push(url.href)
   return route.abort()
  })
  let layouts=0,scans=0
  const scan=async key=>{
   if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
   const failed=await p.evaluate(async()=>(await axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
   for(const failure of failed)violations.add(key+': '+failure.join(' '))
   scans++
  }
  for(const lang of ['fr','en','ar']){
   const base=root+lang+'/'
   for(const key of ['index','appartements','agence','confidentialite',...'123456M']){
    await p.goto(base+key+'.html?arrival=2032-02-28&departure=2032-03-02&guests=3')
    await p.evaluate(()=>document.fonts.ready)
    for(const [width,height] of sizes){
     await p.setViewportSize({width,height})
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang}/${key} ${width}`)
     layouts++
    }
    await p.setViewportSize({width:360,height:740})
    await scan(lang+'/'+key)
    if(key==='index'){
     await p.tap('.unit button[data-id="M"]')
     assert(await p.isVisible('#sheet .card[data-id="M"]'))
     await p.tap('#dismiss')
     await p.tap('#search .primary')
     await p.waitForURL('**/appartements.html?*')
     assert.equal(await p.inputValue('#guests'),'3')
    }else if(key==='appartements'){
     assert.equal(await p.locator('.grid .card:visible').count(),5)
     await p.click('#featureToggle')
     await p.check('#features input[value=oven]')
     assert.equal(await p.locator('.grid .card:visible').count(),2)
     await p.click('#resetTools')
     for(const id of ['1','2','3'])await p.check(`.pick input[value="${id}"]`)
     await p.click('#openCompare')
     assert.equal(await p.locator('#comparison th[data-col]:visible').count(),3)
     await scan(lang+'/comparison')
     await p.keyboard.press('Escape')
     await p.click('[data-fav="1"]')
     await p.click('#savedOnly')
     assert.equal(await p.locator('.grid .card:visible').count(),1)
     await p.click('[data-fav="1"]')
    }else if(key.length===1){
     assert.equal(await p.isDisabled('#wa'),'4M'.includes(key))
     if('4M'.includes(key))await p.click('#minus')
     await p.fill('#client','TEST CLIENT')
     await p.fill('#tel','123')
     assert(!await p.evaluate(()=>document.querySelector('#request').checkValidity()))
     await p.fill('#tel','')
     await p.click('#wa')
     assert.equal(await p.locator('#summaryRows dd').nth(2).innerText(),'3')
     if(key==='1')await scan(lang+'/review')
     assert(!await p.evaluate(()=>[location.href,...Array.from(document.links,a=>a.href)].some(s=>decodeURIComponent(s).includes('TEST CLIENT'))))
     await p.click('#continueWa')
     await p.waitForURL('https://wa.me/**')
     const url=messages.at(-1)
     assert.equal(url.pathname,'/212708048726')
     const text=url.searchParams.get('text')
     assert(text.includes('TEST CLIENT')&&text.split('\n')[1].endsWith(' '+key))
    }
   }
  }
  assert.equal(messages.length,21)
  await p.clock.setFixedTime(new Date('2032-08-10T16:00:00Z'))
  await p.goto(root+'fr/1.html?arrival=2032-08-10&departure=2032-08-13')
  await p.fill('#client','TEST')
  await p.click('#wa')
  await p.clock.setFixedTime(new Date('2032-08-11T06:00:00Z'))
  await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  assert(!await p.isVisible('#review'))
  assert(await p.evaluate(()=>document.querySelector('#arrival').validity.rangeUnderflow))
  console.log({layouts,scans,drafts:messages.length,errors,violations:[...violations]})
  assert.equal(errors.length+violations.size,0)
 }finally{await browser.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1})
