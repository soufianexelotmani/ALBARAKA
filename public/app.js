'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const lang=document.documentElement.lang, ar=lang==='ar'
const t=s=>s.split('|')[['fr','en','ar'].indexOf(lang)]
const {page,phone}=document.body.dataset
const pageFile=page==='index'?'':page+'.html'
const start=$('#arrival'),end=$('#departure'),count=$('#guests'),form=$('#request'),level=$('#level')
const params=new URLSearchParams(location.search)
const savedKey='albaraka.favourites.v1'
if($('#installApp')&&window.top===window.self&&location.protocol!=='file:'&&window.isSecureContext&&'serviceWorker' in navigator){
 const install=$('#installApp'),help=$('#installHelp')
 let offer
 install.hidden=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault()
  offer=e
 })
 install.onclick=async()=>{
  if(!offer){help.showModal();return}
  const prompt=offer
  offer=null
  try{await prompt.prompt()}catch{help.showModal()}
 }
 $('#closeInstall').onclick=()=>help.close()
 window.addEventListener('appinstalled',()=>{install.hidden=true;offer=null})
 const notice=document.createElement('p')
 notice.className='connectionNotice'
 notice.setAttribute('role','status')
 notice.textContent=t('Hors connexion · WhatsApp et Maps nécessitent Internet.|Offline · WhatsApp and Maps require internet access.|أنت غير متصل · تحتاج واتساب والخرائط إلى الإنترنت.')
 document.body.prepend(notice)
 const connection=event=>{
  if(event?.type==='online')delete document.body.dataset.offline
  notice.hidden=navigator.onLine&&!document.body.dataset.offline
 }
 for(const type of ['online','offline','pageshow'])window.addEventListener(type,connection)
 connection()
 window.addEventListener('load',async()=>{
  try{
   const first=!navigator.serviceWorker.controller
   await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'})
   if(!first)return
   const registration=await navigator.serviceWorker.ready
   const paths=new Set([location.pathname.endsWith('/')?location.pathname+'index.html':location.pathname,`/${lang}/index.html`])
   for(const entry of performance.getEntriesByType('resource')){
    const asset=new URL(entry.name)
    if(asset.origin===location.origin)paths.add(asset.pathname)
   }
   const channel=new MessageChannel()
   channel.port1.onmessage=()=>{
    document.body.dataset.cacheReady='true'
    channel.port1.close()
   }
   registration.active.postMessage({type:'remember',paths:[...paths]},[channel.port2])
  }catch{install.hidden=true}
 })
}
const validId=id=>typeof id==='string'&&/^[123456M]$/.test(id)
function readSaved(){
 try{
  const data=JSON.parse(localStorage.getItem(savedKey)||'[]')
  return new Set(Array.isArray(data)?data.filter(validId):[])
 }catch{return new Set()}
}
let saved=readSaved(),temporary=false
function paintHearts(){
 for(const button of all('[data-fav]')){
  const active=saved.has(button.dataset.fav)
  button.setAttribute('aria-pressed',String(active))
  button.title=active?t('Retirer des favoris|Remove from favourites|إزالة من المفضلة'):t('Ajouter aux favoris|Save to favourites|أضف إلى المفضلة')
 }
 if(level)$('#favCount').textContent=`(${saved.size})`
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-fav]')
 if(!btn)return
 const id=btn.dataset.fav
 if(saved.has(id))saved.delete(id);else saved.add(id)
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}
 catch{
  temporary=true
  if(!$('#storageWarning')){
   const msg=document.createElement('p')
   msg.id='storageWarning'
   msg.setAttribute('role','status')
   msg.textContent=t('Stockage indisponible : favoris limités à cette page.|Storage unavailable: favourites only last on this page.|التخزين غير متاح، المفضلة مؤقتة في هذه الصفحة.')
   $('main').prepend(msg)
  }
 }
 paintHearts()
 document.dispatchEvent(new Event('savedchange'))
})
function refreshSaved(){
 if(!temporary)saved=readSaved()
 paintHearts()
 document.dispatchEvent(new Event('savedchange'))
}
window.addEventListener('storage',refreshSaved)
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSaved()})
paintHearts()
const quick=$('#quickWa')
if(quick&&'IntersectionObserver' in window){
 const visible=new Set()
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)visible.add(entry.target)
   else visible.delete(entry.target)
  }
  quick.hidden=visible.size>0
 },{rootMargin:'0px 0px -4px 0px'})
 for(const el of all('header .contact,#search,.scene,.routeActions'))observer.observe(el)
}
if($('#mapLink')){
 const url=$('#mapLink').href
 const copy=async()=>{
  const status=$('#mapStatus')
  try{
   await navigator.clipboard.writeText(url)
   status.textContent=t('Lien Google Maps copié.|Google Maps link copied.|تم نسخ رابط خرائط Google.')
  }catch{
   status.textContent=t('Copiez ce lien : |Copy this link: |انسخ هذا الرابط: ')+url
  }
 }
 $('#copyMap').onclick=copy
 $('#sendMap').onclick=async()=>{
  if(!navigator.share)return copy()
  try{await navigator.share({title:'Immobilier Al Baraka',text:'Immobilier Al Baraka · Hay Al Matar, Nador',url})}
  catch(e){if(e.name!=='AbortError')await copy()}
 }
}
function syncLinks(query){
 all('a[href*=".html"]').forEach(a=>{
  const [path,hash]=a.getAttribute('href').split('#')
  a.href=path.split('?')[0]+query(a.id!=='alternatives')+(hash?'#'+hash:'')
 })
}
$('.skip').onclick=e=>{
 e.preventDefault()
 $('#main').focus({preventScroll:true})
 $('#main').scrollIntoView()
}
function switchLanguage(code,suffix){
 try{localStorage.setItem('albaraka.language',code)}catch{}
 location.assign(new URL('../'+code+'/'+pageFile+suffix+location.hash,document.baseURI))
}
if(page==='agence'||page==='confidentialite'){
 const stay=new URLSearchParams()
 for(const key of ['arrival','departure','guests','floor','features','saved','compare']){
  if(params.has(key))stay.set(key,params.get(key))
 }
 const suffix=stay.size?'?'+stay:''
 syncLinks(()=>suffix)
 $('#lang').onchange=e=>switchLanguage(e.target.value,suffix)
 if($('#clearSaved'))$('#clearSaved').onclick=()=>{
  try{
   localStorage.removeItem(savedKey)
   saved.clear()
   $('#clearStatus').textContent=t('Favoris effacés sur cet appareil.|Favourites cleared on this device.|تم مسح المفضلة على هذا الجهاز.')
  }catch{
   $('#clearStatus').textContent=t('Stockage inaccessible. Vérifiez les réglages de votre navigateur.|Storage unavailable. Check your browser settings.|التخزين غير متاح. تحقّق من إعدادات المتصفح.')
  }
 }
 for(const button of all('.unit button')){
  button.onclick=()=>location.assign(new URL(button.dataset.id+'.html'+suffix,document.baseURI))
 }
}else initStay()

function initStay(){
const featureKeys=new Set((params.get('features')||'').split(',').filter(k=>/^[a-zA-Z]+$/.test(k)))
const picked=new Set((params.get('compare')||'').split(',').filter(validId).slice(0,3))
let savedOnly=params.get('saved')==='1'
const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Casablanca'})
let today=localDay.format(new Date())
const iso=d=>new Date(d).toISOString().slice(0,10)
const tomorrow=day=>iso(Date.parse(day)+86400000)
start.min=today
start.max='9999-12-30'
end.max='9999-12-31'
start.value=params.get('arrival')||''
if(!start.validity.valid||start.value.length!==10)start.value=''
end.value=params.get('departure')||''
if(end.value<=start.value||end.value.length!==10||end.value<today)end.value=''
const requested=params.get('guests')??'1'
count.value=/^[1-4]$/.test(requested)?requested:''
const initialFloor=['1','2','3','M'].includes(params.get('floor'))?params.get('floor'):''
if(level)level.value=initialFloor
const cap=Number(form?.dataset.cap||4)
const validGroup=()=>/^[1-4]$/.test(count.value)
const fits=()=>validGroup()&&Number(count.value)<=cap
let fitSlides=()=>{}
const chosen=()=>start.value&&end.value&&start.validity.valid&&end.validity.valid&&end.valueAsNumber>start.valueAsNumber
let month=(start.value||today).slice(0,7),active='1'
function refreshDay(){
 const current=localDay.format(new Date())
 if(current===today)return
 today=current
 start.min=today
 if(month<today.slice(0,7))month=today.slice(0,7)
 if($('#review')?.open&&!start.validity.valid)$('#review').close()
 update()
}
window.addEventListener('pageshow',refreshDay)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()})
document.addEventListener('submit',refreshDay,true)
const file=location.protocol==='file:'
function query(includeFloor=true){
 const p=new URLSearchParams()
 if(start.value)p.set('arrival',start.value)
 if(end.value)p.set('departure',end.value)
 if(!validGroup()||count.value>1)p.set('guests',count.value||'invalid')
 const floor=level?level.value:initialFloor
 if(includeFloor&&floor)p.set('floor',floor)
 if(includeFloor&&featureKeys.size)p.set('features',[...featureKeys].join(','))
 if(includeFloor&&savedOnly)p.set('saved','1')
 if(picked.size)p.set('compare',[...picked].join(','))
 return p.size?'?'+p:''
}
function sync(){
 const q=query()
 if(!file)history.replaceState(null,'',location.pathname+q+location.hash)
 syncLinks(query)
}
$('#lang').onchange=e=>{
 if(form&&($('#client').value||$('#tel').value)&&!confirm(t('Changer de langue effacera le nom et le téléphone saisis. Continuer ?|Changing language will clear the name and phone number you entered. Continue?|سيؤدي تغيير اللغة إلى مسح الاسم ورقم الهاتف. هل تريد المتابعة؟'))){
  e.target.value=lang
  return
 }
 switchLanguage(e.target.value,query())
}
for(const a of all('a[href^="#"]:not(.skip)'))a.onclick=e=>{
 e.preventDefault()
 const target=$(a.hash)
 target.tabIndex=-1
 target.focus({preventScroll:true})
 target.scrollIntoView()
}
function calendar(focusDate){
 const first=new Date(month+'-01T00:00:00Z')
 $('#hint').textContent=start.value&&!end.value?t('Choisissez le départ.|Select check-out.|اختر تاريخ المغادرة.'):t('Sélectionnez l’arrivée puis le départ.|Select check-in, then check-out.|اختر تاريخ الوصول ثم المغادرة.')
 $('#month').textContent=first.toLocaleDateString(ar?'ar-MA':lang,{month:'long',year:'numeric',timeZone:'UTC'})
 $('#earlier').disabled=month<=today.slice(0,7)
 $('#later').disabled=month==='9999-12'
 for(const [id,d] of [['earlier',-1],['later',1]])$('#'+id).onclick=()=>{first.setUTCMonth(first.getUTCMonth()+d);month=iso(first).slice(0,7);calendar()}
 const grid=$('#days')
 grid.innerHTML=t('Lu Ma Me Je Ve Sa Di|Mo Tu We Th Fr Sa Su|ن ث ر خ ج س ح').split(' ').map(v=>'<span>'+v+'</span>').join('')+'<span></span>'.repeat((first.getUTCDay()+6)%7)
 for(let day=iso(first);day.startsWith(month);day=tomorrow(day)){
  const b=document.createElement('button')
  b.textContent=Number(day.slice(-2))
  b.disabled=day<today
  b.dataset.date=day
  b.tabIndex=-1
  b.setAttribute('aria-label',new Date(day).toLocaleDateString(ar?'ar-MA':lang,{dateStyle:'full',timeZone:'UTC'}))
  b.setAttribute('aria-pressed',String(day===start.value||day===end.value))
  if(start.value&&day>start.value&&day<end.value)b.className='range'
  b.onclick=()=>{
   if(!start.value||end.value||day<=start.value){start.value=day;end.value=''}
   else end.value=day
   update()
   grid.querySelector('[data-date="'+day+'"]').focus({preventScroll:true})
  }
  b.onkeydown=e=>{
   const step={ArrowLeft:ar?1:-1,ArrowRight:ar?-1:1,ArrowUp:-7,ArrowDown:7}[e.key]
   if(!step||e.altKey||e.ctrlKey||e.metaKey)return
   e.preventDefault()
   const next=iso(Date.parse(day)+step*86400000)
   if(next<today||next.length!==10)return
   if(!next.startsWith(month)){
    month=next.slice(0,7)
    calendar(next)
   }
   grid.querySelector('[data-date="'+next+'"]').focus()
  }
  b.onfocus=()=>{
   const prev=grid.querySelector('button[tabindex="0"]')
   if(prev)prev.tabIndex=-1
   b.tabIndex=0
  }
  grid.append(b)
 }
 const target=grid.querySelector('[data-date="'+(focusDate||end.value||start.value)+'"]:enabled')||grid.querySelector('button:enabled')
 if(target)target.tabIndex=0
}
function update(){
 end.min=start.value&&start.validity.valid?tomorrow(start.value):tomorrow(today)
 if(end.value&&end.value<end.min)end.value=''
 const n=Number(count.value)
 $('#groupError').hidden=validGroup()
 $('#minus').disabled=!validGroup()||n<=1
 $('#plus').disabled=!validGroup()||n>=4
 if(form){
  calendar()
  const nights=(Date.parse(end.value)-Date.parse(start.value))/86400000
  $('#stay').textContent=chosen()?t('Nuits demandées|Nights requested|عدد الليالي')+' · '+nights:''
  $('#warning').textContent=n>cap?t('Capacité maximale|Maximum guests|السعة القصوى')+' · '+cap:''
  $('#wa').disabled=!fits()
  $('#alternatives').hidden=n<=cap
  $('#recap').textContent=validGroup()?t('Appartement|Apartment|الشقة')+' '+page+' · '+t('Voyageurs|Guests|المسافرون')+' : '+n:''
  const others=all('.others .card')
  others.forEach(a=>a.hidden=Number(a.dataset.cap)<n)
  $('.others h2').hidden=others.every(a=>a.hidden)
 }else if(level){
  $('#clearDates').hidden=!start.value&&!end.value
  $('#clearFloor').hidden=!level.value
  $('#dateHelp').textContent=start.value&&!end.value?t('Ajoutez le départ ou effacez les dates.|Add check-out or clear the dates.|أضف تاريخ المغادرة أو امسح التواريخ.'):end.value&&!start.value?t('Ajoutez l’arrivée ou effacez les dates.|Add check-in or clear the dates.|أضف تاريخ الوصول أو امسح التواريخ.'):''
  const cards=all('.grid .card')
  cards.forEach(a=>{
   const features=a.dataset.features.split(' ')
   a.hidden=Number(a.dataset.cap)<n||Boolean(level.value&&a.dataset.floor!==level.value)||
    (savedOnly&&!saved.has(a.dataset.id))||[...featureKeys].some(k=>!features.includes(k))
  })
  $('#savedOnly').setAttribute('aria-pressed',String(savedOnly))
  $('#featureCount').textContent=featureKeys.size?`(${featureKeys.size})`:''
  $('#resetTools').hidden=!savedOnly&&!featureKeys.size&&!level.value
  const total=cards.filter(a=>!a.hidden).length
  $('#results').textContent=total?t('Logements adaptés|Matching apartments|الشقق المناسبة')+' · '+total+' / 7':
   savedOnly&&!saved.size?t('Aucun favori. Utilisez le cœur sur une fiche pour la retrouver ici.|No favourites yet. Use the heart on an apartment to save it here.|لا توجد مفضلات. استخدم رمز القلب لحفظ الشقق هنا.'):
   t('Aucun logement ne correspond. Modifiez vos filtres.|No matches. Adjust your filters.|لا توجد نتائج. عدّل الفلاتر.')
  if(!validGroup())$('#results').textContent=''
 }else{
  fitSlides()
  for(const row of all('#rows a'))row.querySelector('small').hidden=Number(row.dataset.cap)>=n
  const windows=all('.unit button')
  windows.forEach(b=>b.classList.toggle('limited',Number(b.dataset.cap)<n))
  if(windows.find(b=>b.dataset.id===active)?.classList.contains('limited'))active='1'
  preview(active)
 }
 sync()
}
for(const [id,d] of [['minus',-1],['plus',1]])$('#'+id).onclick=()=>{
 if(!validGroup())return
 count.value=Math.max(1,Math.min(4,Number(count.value)+d))
 update()
}
count.onchange=update
start.onchange=()=>{month=(start.value&&start.validity.valid?start.value:today).slice(0,7);update()}
end.onchange=update
if(level){
 const controls=all('#features input')
 for(const k of featureKeys)if(!controls.some(el=>el.value===k))featureKeys.delete(k)
 for(const el of controls){
  el.checked=featureKeys.has(el.value)
  el.onchange=()=>{
   if(el.checked)featureKeys.add(el.value);else featureKeys.delete(el.value)
   update()
  }
 }
 $('#featureToggle').onclick=()=>{
  $('#features').hidden=!$('#features').hidden
  $('#featureToggle').setAttribute('aria-expanded',String(!$('#features').hidden))
 }
 if(featureKeys.size)$('#featureToggle').click()
 $('#savedOnly').onclick=()=>{savedOnly=!savedOnly;update()}
 document.addEventListener('savedchange',update)
 $('#resetTools').onclick=()=>{
  featureKeys.clear()
  controls.forEach(el=>el.checked=false)
  savedOnly=false
  level.value=''
  update()
  $('#savedOnly').focus()
 }
 function paintSelection(){
  $('#compareBar').hidden=!picked.size
  $('#openCompare').disabled=picked.size<2
  $('#pickedCount').textContent=`${picked.size}/3`
  for(const el of all('.pick input')){
   el.checked=picked.has(el.value)
   el.disabled=!el.checked&&picked.size>=3
  }
  $('#chosen').replaceChildren()
  for(const id of picked){
   const button=document.createElement('button')
   button.textContent=id+' ×'
   button.setAttribute('aria-label',t('Retirer le logement |Remove apartment |إزالة الشقة ')+id)
   button.onclick=()=>{
    picked.delete(id)
    paintSelection()
    $('#chosen button')?.focus()
   }
   $('#chosen').append(button)
  }
  sync()
 }
 for(const el of all('.pick input'))el.onchange=()=>{
  if(!el.checked)picked.delete(el.value)
  else if(picked.size<3)picked.add(el.value)
  paintSelection()
 }
 paintSelection()
 $('#openCompare').onclick=()=>{
  for(const cell of all('[data-col]'))cell.hidden=!picked.has(cell.dataset.col)
  $('#comparison').showModal()
  $('.tableScroll').scrollTop=0
 }
 $('#closeCompare').onclick=()=>$('#comparison').close()
 level.onchange=update
 $('#clearFloor').onclick=()=>{level.value='';update();level.focus()}
 $('#clearDates').onclick=()=>{start.value=end.value='';update();start.focus()}
}
function swipe(el,move){
 let x,y
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-x
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))move(dx<0?1:-1)
 })
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.cycle')
 if(!b)return
 const imgs=[...b.parentElement.querySelectorAll('img')]
 const i=imgs.findIndex(img=>!img.hidden)
 const next=imgs[(i+1)%imgs.length]
 if(!next.hasAttribute('src'))next.src=next.dataset.src
 imgs[i].hidden=true;next.hidden=false
})
function preview(id,open=false){
 active=id
 all('.unit button').forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.id)))
 const source=$('#previews').content.querySelector('[data-id="'+id+'"]')
 const panel=$('#sheet')
 const mobile=matchMedia('(max-width:800px)').matches
 const card=source.cloneNode(true)
 if(Number(card.dataset.cap)<Number(count.value)){
  const info=document.createElement('p')
  info.textContent=t('Capacité insuffisante|Too few places|السعة غير كافية')
  card.append(info)
 }
 $(mobile?'#sheet div':'#preview').replaceChildren(card)
 paintHearts()
 if(mobile&&open){
  panel.showModal()
  panel.scrollTop=0
 }
 sync()
}
if($('#house')){
 $('#dismiss').onclick=()=>$('#sheet').close()
 $('#sheet').addEventListener('click',event=>{
  if(event.target===$('#sheet')&&event.clientY<$('#sheet').getBoundingClientRect().top)$('#sheet').close()
 })
  for(const b of all('.unit button')){
  b.onmouseenter=b.onfocus=()=>{if(innerWidth>800)preview(b.dataset.id)}
  b.onclick=()=>preview(b.dataset.id,true)
 }
  const mobileView=matchMedia('(max-width:800px)')
  function syncFacade(){
   for(const b of all('.unit button')){
    b.setAttribute('aria-haspopup',mobileView.matches?'dialog':'false')
    b.setAttribute('aria-controls',mobileView.matches?'sheet':'preview')
   }
  }
  syncFacade()
  mobileView.onchange=()=>{$('#sheet').close();syncFacade();preview(active)}
  const handle=document.createElement('button')
  handle.className='sheetHandle'
  handle.setAttribute('aria-label',$('#dismiss').getAttribute('aria-label'))
  $('#sheet').prepend(handle)
  handle.onclick=()=>$('#sheet').close()
  let originY
  handle.onpointerdown=e=>{originY=e.clientY;handle.setPointerCapture(e.pointerId)}
  handle.onpointerup=e=>{if(e.clientY-originY>40)$('#sheet').close()}
 for(const id of ['list','front'])$('#'+id).onclick=()=>{
  $('#house').hidden=id==='list';$('#rows').hidden=id==='front'
  for(const k of ['front','list'])$('#'+k).setAttribute('aria-pressed',String(k===id))
 }
 $('#search').onsubmit=e=>{
  e.preventDefault()
  if(start.value&&!end.value){end.required=true;end.reportValidity();end.required=false;return}
  if(end.value&&!start.value){start.required=true;start.reportValidity();start.required=false;return}
   update()
   if(validGroup()&&$('#search').reportValidity())location.assign(new URL('appartements.html'+query(),document.baseURI))
 }
 const slides=all('.hero>img')
  let index=0,timer,visible=true,paused=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType)
 function slide(d){
  index=(index+d+slides.length)%slides.length
  if(Number(slides[index].dataset.cap)<Number(count.value)){
   const step=d<0?-1:1
   for(let i=0;i<slides.length;i++){
    index=(index+step+slides.length)%slides.length
    if(Number(slides[index].dataset.cap)>=Number(count.value))break
   }
  }
  const target=slides[index]
  const reveal=()=>{
   if(slides[index]!==target)return
   for(const img of slides){
    img.classList.toggle('active',img===target)
    img.setAttribute('aria-hidden',String(img!==target))
   }
  }
  if(!target.hasAttribute('src'))target.src=target.dataset.src
  if(target.complete)reveal()
  else target.onload=reveal
  const a=$('#caption')
  a.href=slides[index].dataset.id+'.html'+query()
  a.textContent=slides[index].dataset.label
  all('#progress button').forEach((b,i)=>b.classList.toggle('on',i===index))
 }
 function autoplay(){
  clearInterval(timer)
  $('#auto').classList.toggle('paused',paused)
  $('#auto').setAttribute('aria-label',paused?t('Lecture|Play|تشغيل'):t('Pause|Pause|إيقاف'))
  if(!paused&&visible&&!document.hidden)timer=setInterval(()=>slide(1),6500)
 }
 function move(d){paused=true;autoplay();slide(d)}
 slides.forEach((img,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',img.dataset.label);b.onclick=()=>move(i-index);$('#progress').append(b)})
 fitSlides=()=>{
  all('#progress button').forEach((b,i)=>b.hidden=Number(slides[i].dataset.cap)<Number(count.value))
  slide(0)
 }
 $('#prev').onclick=()=>move(-1);$('#next').onclick=()=>move(1)
 $('#auto').onclick=()=>{paused=!paused;autoplay()}
  document.onvisibilitychange=autoplay
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   autoplay()
  }).observe($('.hero'))
 swipe($('.hero'),move);slide(0);autoplay()
}
if(form){
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   $('.sticky').hidden=entries[0].isIntersecting
  })
  observer.observe(form)
 }
 start.required=end.required=true
 const tel=$('#tel')
 tel.oninput=()=>tel.setCustomValidity(!tel.value||(/^\+?[0-9 ()-]+$/.test(tel.value)&&/^\d{8,15}$/.test(tel.value.replace(/\D/g,'')))?'':t('Saisissez 8 à 15 chiffres.|Enter 8 to 15 digits.|أدخل من 8 إلى 15 رقماً.'))
 const review=$('#review')
 const formatDate=new Intl.DateTimeFormat(ar?'ar-MA':lang,{dateStyle:'medium',timeZone:'UTC',calendar:'gregory'})
 function details(){
  return [
   [t('Arrivée|Check-in|الوصول'),formatDate.format(start.valueAsNumber)],
   [t('Départ|Check-out|المغادرة'),formatDate.format(end.valueAsNumber)],
   [t('Nuits|Nights|الليالي'),(end.valueAsNumber-start.valueAsNumber)/86400000],
   [t('Voyageurs|Guests|المسافرون'),count.value],
   [t('Nom|Name|الاسم'),$('#client').value.trim()],
   [t('Téléphone|Phone|الهاتف'),tel.value.trim()]
  ].filter(row=>row[1]!=='')
 }
 $('#closeReview').onclick=()=>review.close()
 $('#editStay').onclick=()=>{review.close();start.focus()}
 review.onclose=()=>{
  if(review.open)return
  $('#summaryRows').replaceChildren()
  $('#continueWa').onclick=null
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(!chosen()||!fits()||!form.reportValidity())return
   const rows=details()
   $('#summaryRows').replaceChildren(...rows.flatMap(([label,value])=>{
    const dt=document.createElement('dt'),dd=document.createElement('dd')
    dt.textContent=label;dd.textContent=value;dd.dir='auto'
    return [dt,dd]
   }))
    $('#continueWa').onclick=()=>{
     refreshDay()
    if(!chosen()||!fits()||!form.checkValidity()||JSON.stringify(rows)!==JSON.stringify(details())){
     review.close();form.requestSubmit();return
    }
    const msg=[t('Bonjour Al Baraka, pouvez-vous confirmer la disponibilité et le tarif total de ce séjour à Nador ?|Hello Al Baraka, could you confirm availability and the total price for this stay in Nador?|مرحباً وكالة البركة، هل يمكنكم تأكيد التوفر والسعر الإجمالي لهذه الإقامة بالناظور؟'),
     t('Appartement|Apartment|الشقة')+' · '+page,...rows.map(row=>row.join(' : '))].join('\n')
    if(window.self!==window.top){alert(msg);return}
    location.href='https://wa.me/'+phone+'?text='+encodeURIComponent(msg)
   }
   review.showModal()
   review.scrollTop=0
 }
 const menu=$('#shareMenu'),status=$('#shareStatus')
 const local=file||['localhost','127.0.0.1','[::1]'].includes(location.hostname)||window.self!==window.top
 const url=file?'':new URL(pageFile||'./',document.baseURI).href
 const text=[document.title,all('.content>.facts span').slice(0,2).map(s=>s.textContent.trim()).join(' · ')].join('\n')
 $('#share').onclick=()=>{
  const image=$('#shareMenu img')
  if(!image.hasAttribute('src'))image.src=image.dataset.src
  status.textContent=''
  $('#localShare').hidden=!local
  $('#nativeShare').hidden=local||!navigator.share
  $('#copyUnit').hidden=file
  menu.showModal()
  menu.scrollTop=0
 }
 $('#endShare').onclick=()=>menu.close()
 $('#shareWa').onclick=()=>{
  const message=text+'\n'+url
  if(local){status.textContent=message;return}
  location.assign('https://wa.me/?text='+encodeURIComponent(message))
 }
 $('#copyUnit').onclick=async()=>{
  try{
   await navigator.clipboard.writeText(url)
   status.textContent=t('Lien copié|Link copied|تم نسخ الرابط')
  }catch{status.textContent=url}
 }
 $('#nativeShare').onclick=async()=>{
  try{await navigator.share({title:document.title,text,url})}
  catch(e){if(e.name!=='AbortError')status.textContent=url}
 }
 const modal=$('#viewer')
 if(modal){
  let i=0
  const photos=all('.gallery img')
  const pending=photos.filter(img=>img.dataset.src)
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
     entry.target.src=entry.target.dataset.src
     observer.unobserve(entry.target)
    }
   },{rootMargin:'100px'})
   pending.forEach(img=>observer.observe(img))
  }else pending.forEach(img=>img.src=img.dataset.src)
  $('.photoCount').onclick=()=>photos[0].parentElement.click()
  const area=$('#zoomArea'),image=$('#viewer img')
  const pointers=new Map()
  let scale=1,x=0,y=0,origin=null,distance=0
  function zoom(value){
   scale=Math.min(4,Math.max(1,value))
   const w=area.clientWidth,h=area.clientHeight
   const ratio=image.naturalWidth?Math.min(w/image.naturalWidth,h/image.naturalHeight):0
   const bound=(pos,extent)=>{
    const limit=Math.max(0,extent/2)
    return Math.max(-limit,Math.min(limit,pos))
   }
   x=bound(x,image.naturalWidth*ratio*scale-w)
   y=bound(y,image.naturalHeight*ratio*scale-h)
   image.style.transform=`translate(${x}px,${y}px) scale(${scale})`
   $('#zoomReset').textContent=Math.round(scale*100)+'%'
   $('#zoomOut').disabled=scale===1
   $('#zoomIn').disabled=scale===4
   area.classList.toggle('magnified',scale>1)
  }
  $('#zoomIn').onclick=()=>zoom(scale+.5)
  $('#zoomOut').onclick=()=>zoom(scale-.5)
  $('#zoomReset').onclick=()=>zoom(1)
  window.addEventListener('resize',()=>{if(modal.open)zoom(scale)})
  area.ondblclick=()=>zoom(scale>1?1:2)
  const gap=()=>{
   const [a,b]=pointers.values()
   return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  }
  area.onpointerdown=e=>{
   area.setPointerCapture(e.pointerId)
   pointers.set(e.pointerId,e)
   origin=pointers.size===1&&scale===1?e:null
   if(pointers.size===2)distance=gap()
  }
  area.onpointermove=e=>{
   const old=pointers.get(e.pointerId)
   if(!old)return
   pointers.set(e.pointerId,e)
   if(pointers.size===2){
    const next=gap()
    if(distance>0)zoom(scale*next/distance)
    distance=next
   }else if(scale>1){
    x+=e.clientX-old.clientX;y+=e.clientY-old.clientY
    zoom(scale)
   }
  }
  area.onpointercancel=area.onpointerup=e=>{
   pointers.delete(e.pointerId)
   if(origin&&e.type==='pointerup'&&scale===1){
    const dx=e.clientX-origin.clientX
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-origin.clientY))display(dx<0?1:-1)
   }
   origin=null
  }
  function display(d){
   pointers.clear();origin=null;zoom(1)
   i=(i+d+photos.length)%photos.length
   $('#viewer img').src=photos[i].dataset.full;$('#viewer img').alt=photos[i].alt
   $('#viewer output').textContent=(i+1)+' / '+photos.length
  }
  all('[data-photo]').forEach((b,j)=>b.onclick=()=>{i=j;display(0);modal.showModal()})
  $('#close').onclick=()=>modal.close()
  $('#left').onclick=()=>display(-1);$('#right').onclick=()=>display(1)
  modal.onkeydown=e=>{
   if(e.key==='ArrowLeft')display(-1)
   if(e.key==='ArrowRight')display(1)
   if(e.key==='+'||e.key==='=')zoom(scale+.5)
   if(e.key==='-')zoom(scale-.5)
   if(e.key==='0')zoom(1)
  }
 }
}
update()
}
