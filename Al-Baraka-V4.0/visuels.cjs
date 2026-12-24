// Régénération facultative : Chrome, playwright-core et les fichiers locaux.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const units=require('./data.json').flatMap(f=>f.appartements)
const asset=f=>'data:'+({'svg':'image/svg+xml','woff2':'font/woff2','avif':'image/avif','jpeg':'image/jpeg'}[f.split('.').pop()])+';base64,'+fs.readFileSync(f).toString('base64')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:1200,height:630}})
  for(const [i,lang] of ['fr','en','ar'].entries()){
   const rtl=lang==='ar',t=s=>s.split('|')[i]
   for(const a of [...units,null]){
    const photo=a?.photos[0]
    const title=a?t('Appartement|Apartment|شقة')+' '+a.numero:t('Séjour à Nador|Stay in Nador|إقامة بالناظور')
    const facts=a?(a.capacite===2?t('2 voyageurs · 1 chambre|2 guests · 1 bedroom|مسافران · غرفة نوم واحدة'):t('4 voyageurs · 2 chambres|4 guests · 2 bedrooms|4 مسافرين · غرفتا نوم')):t('Location courte durée|Short stays|كراء قصير الأمد')
    await p.setContent(`<!doctype html><html lang="${lang}" dir="${rtl?'rtl':'ltr'}"><meta charset="utf-8"><style>
    @font-face{font-family:Title;src:url(${asset('fonts/'+(rtl?'noto-kufi-arabic-arabic':'playfair-display-latin')+'-wght-normal.woff2')})}
    body{margin:0;display:flex;background:#fefdf9;color:#7a1040;font:32px Arial}
    main{width:620px;box-sizing:border-box;padding:65px;display:flex;flex-direction:column;justify-content:center}
    header{display:flex;align-items:center;gap:18px;font:bold 24px Georgia;letter-spacing:2px}
    h1{font:600 62px/1.5 Title;white-space:nowrap;margin:46px 0 10px}
    small{color:#82601f;font-size:30px}p{border-top:2px solid #bc9751;padding-top:28px;color:#413139}
    aside{width:580px;height:630px;display:grid;place-items:center;background:radial-gradient(#922151,#600a31)}
    aside img{width:580px;height:630px;object-fit:cover}
    aside div{border:2px solid #e5c686;border-radius:50%;width:360px;height:360px;display:grid;place-items:center;color:#ffe6ad;font:150px Georgia}
    </style><main><header dir="ltr"><img width="98" src="${asset('logo.svg')}">IMMOBILIER<br>AL BARAKA</header>
    <h1>${title}</h1><small>${t('Hay Al Matar, Nador|Hay Al Matar, Nador|حي المطار، الناظور')}</small><p>${facts}</p></main>
    <aside>${photo?`<img src="${asset(photo)}">`:`<div>${a?.numero||'AB'}</div>`}</aside></html>`)
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))})
    await p.screenshot({path:`share-${lang}-${a?.numero||'ab'}.jpeg`,quality:88})
   }
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
