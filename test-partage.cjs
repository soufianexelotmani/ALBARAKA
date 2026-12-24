const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const root='http://127.0.0.1:8095/'
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const lang of ['fr','en','ar','es']){
   const p=await browser.newPage({locale:lang,viewport:{width:320,height:568},isMobile:true})
   p.setDefaultTimeout(5000)
   await p.goto(root)
   await p.waitForURL(root+(lang==='es'?'fr':lang)+'/')
   if(lang==='es'){
    await p.selectOption('#lang','ar')
    await p.waitForURL('**/ar/')
    await p.goto(root)
    await p.waitForURL('**/ar/')
    await p.goto(root+'1.html?lang=en&guests=2')
    await p.waitForURL(u=>u.pathname==='/en/1.html'&&u.searchParams.get('guests')==='2')
    assert.equal(await p.inputValue('#lang'),'en')
    continue
   }
   for(const id of '123456M'){
    const url=root+lang+'/'+id+'.html'
    await p.goto(url+'?arrival=2032-02-01&guests=2&saved=1&compare=1,2#request')
    await p.fill('#client','PRIVATE')
    await p.click('#share')
    await p.click('#shareWa')
    const msg=await p.innerText('#shareStatus')
    assert(msg.endsWith(url)&&!msg.includes('PRIVATE')&&!msg.includes('?')&&msg.includes('·'),msg)
    assert(await p.evaluate(async()=>{
     const d=document.querySelector('#shareMenu')
     await d.querySelector('img').decode()
     return d.scrollWidth<=d.clientWidth
    }))
    await p.click('#endShare')
   }
  }
  const p=await browser.newPage()
  let draft
  await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   if(u.hostname==='wa.me'){draft=u;return r.abort()}
   if(u.hostname!=='example.invalid')return r.abort()
   return r.fulfill({response:await p.request.get(root+u.pathname.slice(1))})
  })
  await p.goto('https://example.invalid/fr/3.html?guests=3')
  await p.click('#share')
  await p.click('#shareWa')
  assert(draft.pathname==='/'&&draft.searchParams.get('text').endsWith('https://example.invalid/fr/3.html'))
  console.log('OK : langue, 21 fiches mobiles et brouillon WhatsApp intercepté.')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
