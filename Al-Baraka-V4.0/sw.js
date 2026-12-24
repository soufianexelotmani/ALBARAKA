// La compilation injecte la version et les seuls chemins publics autorisés.
const version='albaraka-'+"e0a5cc6cbd4fc750"
const pages=version+'-pages'
const allowed=new Set(["/logo.svg","/style.css","/building.css","/scene.svg","/app.js","/ab-180.png","/ab-192.png","/ab-512.png","/fr.webmanifest","/en.webmanifest","/ar.webmanifest","/fr/index.html","/fr/appartements.html","/fr/agence.html","/fr/confidentialite.html","/fr/1.html","/fr/2.html","/fr/3.html","/fr/4.html","/fr/5.html","/fr/6.html","/fr/M.html","/en/index.html","/en/appartements.html","/en/agence.html","/en/confidentialite.html","/en/1.html","/en/2.html","/en/3.html","/en/4.html","/en/5.html","/en/6.html","/en/M.html","/ar/index.html","/ar/appartements.html","/ar/agence.html","/ar/confidentialite.html","/ar/1.html","/ar/2.html","/ar/3.html","/ar/4.html","/ar/5.html","/ar/6.html","/ar/M.html","/1/a9d6e79b-cdbf-4c56-8f98-c076f1003069.avif","/1/2c5fc7d4-f724-4f65-9fb4-1593c6c0e51a.avif","/1/63dc989f-484a-41c3-88d1-2c553f605dff.avif","/1/8b07467d-90f8-4abb-902a-264db86cbb1c.avif","/1/9aebcdc4-6edf-447e-9428-b1c562587a17.avif","/1/d82b7a65-465d-4126-9889-4e9791d90848.avif","/2/93fb8a09-7b39-4b74-90d4-8a147a58e87a.avif","/2/2e8c431a-a00d-469f-a442-29492cbea8af.jpeg","/2/424053ba-318a-4d0f-ab3b-9dd61bed0f1a.avif","/2/7f32ca67-1c66-4a3f-82f7-e460e91f66a2.jpeg","/2/e1cebf74-1132-4da4-a9a3-19816b3f2a7a.avif","/3/d0d86be0-1cb6-42e7-a15d-a388ca83354b.avif","/3/28da3b37-e873-492f-ada8-0d7947eca7f8.avif","/3/37319537-c679-466e-80b6-9c1420e7ba2a.avif","/3/389f5c91-5a05-460b-9cc3-c5e0c59dc761.jpeg","/3/65560688-babd-4267-93ae-bef23eb3359f.avif","/3/913e6b91-24f2-42f7-9d1d-4c415c753e1f.avif","/3/cfef24de-7e3c-44c2-9595-760f04612326.avif","/4/17931e4b-ddc5-4bea-b1df-70d79fd4098f.avif","/4/711ec17a-4e0c-4d5c-a850-3886022efa29.avif","/4/8400a8a4-791d-4322-86d1-7938daa02918.avif","/4/951bc450-df73-4636-ba1e-641a4a3c1b24.avif","/4/95d37cdc-1cd6-4c90-a918-326b8db006b2.avif","/4/b7202e53-9ce6-4b59-91b2-e78fcf2867ee.avif","/4/f9510826-1201-4f22-8681-2039d2679da7.avif","/2/2e8c431a-a00d-469f-a442-29492cbea8af-mobile.avif","/2/7f32ca67-1c66-4a3f-82f7-e460e91f66a2-mobile.avif","/3/389f5c91-5a05-460b-9cc3-c5e0c59dc761-mobile.avif","/fonts/inter-latin-wght-normal.woff2","/fonts/noto-kufi-arabic-arabic-wght-normal.woff2","/fonts/playfair-display-latin-wght-italic.woff2","/fonts/playfair-display-latin-wght-normal.woff2","/fonts/tajawal-arabic-400-normal.woff2","/fonts/tajawal-arabic-700-normal.woff2"])
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(['/logo.svg','/style.css','/app.js','/building.css','/scene.svg'])))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith('albaraka-')&&k!==version&&k!==pages).map(k=>caches.delete(k)))
  await self.clients.claim()
 })())
})
function fallback(path){
 const lang=path.split('/')[1]
 const [title,body,home]=({
  fr:['Hors connexion','Cette page n’est pas enregistrée. Reconnectez-vous pour la consulter.','Accueil'],
  en:['Offline','This page is not saved. Reconnect to view it.','Home'],
  ar:['أنت غير متصل','هذه الصفحة غير محفوظة. اتصل بالإنترنت لعرضها.','الرئيسية']
 })[lang]
 return new Response(`<!doctype html><html lang="${lang}" dir="${lang==='ar'?'rtl':'ltr'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="stylesheet" href="/style.css"><main class="wrap content"><img src="/logo.svg" alt="Al Baraka"><h1>${title}</h1><p>${body}</p><a class="more" href="/${lang}/">${home}</a><a dir="ltr" href="tel:+212708048726">+212 708 048 726</a></main>`,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==self.location.origin||req.headers.has('range'))return
 // Laisser Netlify rediriger les navigations .../index.html vers le dossier propre.
 if(u.pathname.endsWith('/index.html')&&req.mode==='navigate')return
 const path=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname
 if(!allowed.has(path))return
 const html=path.endsWith('.html')
 const source=path.endsWith('/index.html')?path.slice(0,-10):path
 event.respondWith((async()=>{
  const cache=await caches.open(html?pages:version)
  const saved=await cache.match(path)
  if(saved&&!html)return saved
  try{
   // Les pages HTML statiques ne dépendent jamais de la chaîne de requête.
   const response=await fetch(source,{cache:html?'no-cache':'default'})
   if(!saved&&response.ok&&!response.redirected&&response.type==='basic'){
    try{await cache.put(path,response.clone())}catch{}
   }
   return response
  }catch{
   const stored=saved
   if(!stored)return html?fallback(path):Response.error()
   if(!html)return stored
   const headers=new Headers(stored.headers)
   for(const key of ['content-length','content-encoding','etag'])headers.delete(key)
   const body=(await stored.text()).replace('<body ','<body data-offline="true" ')
   return new Response(body,{headers})
  }
 })())
})
// Première visite : après activation, enregistrer uniquement la page et ses ressources déjà chargées.
self.addEventListener('message',event=>{
 if(event.data?.type!=='remember'||!Array.isArray(event.data.paths))return
 event.waitUntil((async()=>{
  const assets=await caches.open(version),documents=await caches.open(pages)
  await Promise.allSettled(event.data.paths.filter(p=>allowed.has(p)).map(async path=>{
   const cache=path.endsWith('.html')?documents:assets
   if(await cache.match(path))return
   const source=path.endsWith('/index.html')?path.slice(0,-10):path
   const response=await fetch(source,{cache:'force-cache'})
    if(response.ok&&!response.redirected&&response.type==='basic')await cache.put(path,response)
  }))
  event.ports[0]?.postMessage('ready')
 })())
})
