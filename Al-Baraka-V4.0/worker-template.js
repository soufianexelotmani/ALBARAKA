// La compilation injecte la version et les seuls chemins publics autorisés.
const version='albaraka-'+BUILD_ID
const pages=version+'-pages'
const allowed=new Set(PUBLIC_PATHS)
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
