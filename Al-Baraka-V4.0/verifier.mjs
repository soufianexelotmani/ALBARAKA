// Contrôle local reproductible ; aucun accès réseau et aucune publication.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const source=fileURLToPath(new URL('.',import.meta.url))
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'albaraka-'))
const origin='https://example.invalid'
const root=path.join(dir,'public')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const build=context=>execFileSync(process.execPath,['build.mjs'],{
 cwd:dir,env:{...process.env,URL:origin,CONTEXT:context}
})
try{
 const data=JSON.parse(fs.readFileSync(path.join(source,'data.json'),'utf8'))
 const photos=data.flatMap(f=>f.appartements.flatMap(a=>a.photos))
 const variants=photos.filter(p=>p.endsWith('.jpeg')).map(p=>p.replace('.jpeg','-mobile.avif'))
 const inputs=['build.mjs','agence.mjs','confidentialite.mjs','amenities.js','package.json','worker-template.js','ab-180.png','ab-192.png','ab-512.png',
  'app.js','compat.js','data.json','icons.json','_headers','fonts','style.css','building.css','logo.svg','scene.svg',...photos]
 const cards=fs.readdirSync(source).filter(f=>/^share-\w+-\w+\.jpeg$/.test(f))
 assert.equal(cards.length,24)
 for(const input of [...inputs,...variants,...cards])fs.cpSync(path.join(source,input),path.join(dir,input),{recursive:true})
 build('production')
 const locs=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
 const urls=new Set(locs)
 assert.equal(urls.size,33)
 assert.equal(locs.length,33)
 const files=fs.readdirSync(root,{recursive:true}).map(p=>p.replaceAll('\\','/'))
 const pages=files.filter(f=>f.endsWith('.html'))
 assert.equal(pages.length,44)
 assert(!read('sw.js').includes('BUILD_ID'))
 for(const lang of ['fr','en','ar']){
  const manifest=JSON.parse(read(lang+'.webmanifest'))
  assert.equal(manifest.start_url,`/${lang}/`)
  for(const icon of manifest.icons)assert(files.includes(icon.src.slice(1)))
 }
 for(const file of files)assert(!/\.(?:json|md|py|mjs|cjs|cmd|zip|toml)$/.test(file),file)
 assert(!files.includes('simulateur.html')&&!files.includes('worker-template.js'))
 for(const photo of [...photos,...variants])assert(files.includes(photo),photo)
 assert(read('robots.txt').includes(`${origin}/sitemap.xml`))
 assert(!read('_headers').includes('noindex'))
 assert(read('_headers').includes('Referrer-Policy: no-referrer'))
 const redirects=read('_redirects')
 for(const rule of ['/index.html / 301!','/fr/index.html /fr/ 301!','/en/index.html /en/ 301!','/ar/index.html /ar/ 301!','/A1.html /1.html 301'])assert(redirects.includes(rule),rule)
 for(const rule of ["script-src 'self'","frame-ancestors 'none'","object-src 'none'","form-action 'self'",'X-Content-Type-Options: nosniff','geolocation=()'])assert(read('_headers').includes(rule),rule)
 const titles=new Set()
 for(const file of pages){
  const html=read(file)
  assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,file)
  assert(!html.includes('href="index.html"'),file)
  assert(!/data-netlify|netlify-honeypot|<form[^>]*action=/i.test(html),file)
  assert(!/<(?:script|img)\b[^>]*\bsrc="https?:/i.test(html),file)
  assert(!/<script(?![^>]*\bsrc=|[^>]*application\/ld\+json)[^>]*>/i.test(html),file)
  if(file.includes('/')){
   const title=html.match(/<title>([^<]+)<\/title>/)?.[1]
   assert(title&&!titles.has(title),file)
   titles.add(title)
   assert(html.includes(`lang="${file.slice(0,2)}"`),file)
   if(file.startsWith('ar/'))assert(html.includes('dir="rtl"'),file)
  }
  const image=html.match(/property="og:image" content="([^"]+)"/)?.[1]
  assert(image?.startsWith(origin+'/share-')&&files.includes(new URL(image).pathname.slice(1)),file)
  const base=new URL(file,origin)
  const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1]
  assert(urls.has(canonical),file)
  if(file.includes('/'))assert.equal(canonical,base.href.replace(/\/index.html$/,'/'),file)
  const alternates=[...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)]
  assert.equal(alternates.length,4,file)
  for(const [,language,href] of alternates){
   const code=language==='x-default'?'fr':language
   assert.equal(href,canonical.replace(/\/(fr|ar|en)\//,`/${code}/`),file)
   assert(urls.has(href),file)
  }
  const schemas=[...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)].map(m=>JSON.parse(m[1]))
  assert.equal(schemas[0].url,canonical,file)
  if(!file.endsWith('index.html'))assert.equal(schemas[1]['@type'],'BreadcrumbList',file)
  const documentBase=new URL(html.match(/<base href="([^"]+)"/)?.[1]||base.href,base)
  for(const [,raw] of html.replace(/<base [^>]+>/g,'').matchAll(/(?:href|src)="([^"]+)"/g)){
   const destination=new URL(raw,raw.startsWith('#')?base:documentBase)
   if(destination.origin!==origin){
    if(destination.hostname==='wa.me')assert.equal(destination.pathname,'/212708048726')
    if(destination.protocol==='tel:')assert.equal(destination.pathname,'+212708048726')
    assert(['https:','tel:'].includes(destination.protocol),raw)
    continue
   }
   const target=destination.pathname.slice(1).replace(/\/$/,'/index.html')
   assert(files.includes(target),`${file} → ${raw}`)
   if(destination.hash)assert(read(target).includes(`id="${destination.hash.slice(1)}"`),`${file} → ${raw}`)
  }
 }
 build('deploy-preview')
 assert(read('_headers').includes('noindex'))
 console.log(`OK : ${pages.length} HTML, ${urls.size} URL, ${photos.length} photos. Liens, SEO, en-têtes et aperçu vérifiés.`)
}finally{
 fs.rmSync(dir,{recursive:true,force:true})
}
