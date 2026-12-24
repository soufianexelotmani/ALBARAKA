import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {amenities} from './amenities.js'
import {agencyContent} from './agence.mjs'
import {privacyPage} from './confidentialite.mjs'
import assert from 'node:assert/strict'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
const floors=read('data.json'), icons=read('icons.json')
const instagram='https://www.instagram.com/immobilier_albaraka/'
const languages=['fr','en','ar'], phone='212708048726', maps='https://maps.app.goo.gl/y8PEFWi6kotELi8u5'
const url=(process.env.URL||'').replace(/\/+$/,'')
const preview=['deploy-preview','branch-deploy'].includes(process.env.CONTEXT)
if(url)assert(new URL(url).protocol==='https:' && new URL(url).origin===url,'URL doit être une origine HTTPS sans chemin')
const units=floors.flatMap(f=>f.appartements.map(a=>({...a,level:f.etage}))).sort((a,b)=>a.numero.localeCompare(b.numero))
const previews=new Map()
for(const photo of units.flatMap(a=>a.photos)){
 const small=photo.replace(/\.jpeg$/,'-mobile.avif')
 if(small!==photo&&fs.existsSync(small))previews.set(photo,small)
}
const thumbnail=src=>previews.get(src)||src
assert.deepEqual(floors.map(f=>[f.etage,...f.appartements.map(a=>a.numero)]),[[3,'5','6'],[2,'3','4'],[1,'1','2'],['M','M']])
const rooms=['Salon|Living room|الصالون','Salle de bain|Bathroom|الحمام','Chambre|Bedroom|غرفة النوم','Cuisine|Kitchen|المطبخ']
const captions={1:'012302',2:'03122',3:'0133022',4:'0201313'}
for(const a of units){
 for(const k of ['chambres','lits','capacite','sallesDeBain'])assert(Number.isInteger(a[k])&&a[k]>0)
 for(const l of languages)assert(a.description[l]?.trim())
 assert(a.equipements.every(k=>amenities[k]?.length===3))
 assert(a.prix===null&&a.reservations===null&&!a.fermetures.length,'V3 sans gestion des tarifs ou agendas')
 for(const f of a.photos)assert(f.startsWith(a.numero+'/')&&/^[1-6M]\/[-\w]+\.(avif|jpe?g|png|webp)$/i.test(f)&&fs.existsSync(f))
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ic=k=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[k].map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const paths=['index','appartements','agence','confidentialite',...units.map(a=>a.numero)]
const loc=(lang,key)=>'/'+lang+'/'+(key==='index'?'':key+'.html')
const alternates=key=>[...languages,'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${url+loc(l==='x-default'?'fr':l,key)}">`).join('')
for(const lang of languages){
 fs.mkdirSync(lang,{recursive:true})
 const t=s=>s.split('|')[languages.indexOf(lang)]??s
 const privacy=privacyPage(t,phone)
 const privacyLink=`<a href="confidentialite.html">${privacy.title}</a>`
 const ar=lang==='ar',apt=t('Appartement|Apartment|شقة'),city=t('Hay Al Matar, Nador|Hay Al Matar, Nador|حي المطار، الناظور')
 const floor=a=>t({1:'1er étage|1st floor|الطابق الأول',2:'2e étage|2nd floor|الطابق الثاني',3:'3e étage|3rd floor|الطابق الثالث',M:'Entresol|Mezzanine|الطابق النصفي'}[a.level])
 const text=(a,i)=>t(rooms[captions[a.numero]?.[i]]||'Photo|Photo|صورة')+' · '+apt+' '+a.numero+' · '+city
 const guests=t('Voyageurs|Guests|المسافرون'),ask=t('Tarif sur demande|Price on request|السعر عند الطلب')
 const confirm=t('Le propriétaire confirme le tarif et les dates sur WhatsApp. Aucun paiement en ligne.|The owner confirms dates and price on WhatsApp. No online payment.|يؤكد المالك التواريخ والسعر عبر واتساب. لا يوجد دفع إلكتروني.')
 const see=t('Voir le logement|View apartment|عرض الشقة'),gallery=t('Toutes les photos|All photos|كل الصور')
 const close=t('Fermer|Close|إغلاق'),prev=t('Précédente|Previous|السابقة'),next=t('Suivante|Next|التالية')
 const compare=t('Tous les appartements|All apartments|كل الشقق')
 const btn=(id,k,label)=>`<button type="button" id="${id}" aria-label="${label}">${ic(k)}</button>`
 const counter=`<div class="counter"><label for="guests">${guests}</label><div>${btn('minus','minus',t('Retirer un voyageur|Remove a guest|إنقاص مسافر'))}<select id="guests" required aria-describedby="groupError"><option disabled value="">—</option>${[1,2,3,4].map(n=>`<option value="${n}">${n}</option>`).join('')}</select>${btn('plus','plus',t('Ajouter un voyageur|Add a guest|إضافة مسافر'))}</div></div>`
 const groupError=`<p hidden id="groupError" role="alert">${t('Nombre de voyageurs invalide. Choisissez de 1 à 4 personnes par logement.|Invalid guest count. Select 1 to 4 guests per apartment.|عدد المسافرين غير صالح. اختر من شخص واحد إلى 4 أشخاص لكل شقة.')}</p>`
 const dates=`<label>${t('Arrivée|Check-in|الوصول')}<input id="arrival" type="date"></label><label>${t('Départ|Check-out|المغادرة')}<input id="departure" type="date"></label>`
 const arrow=ic(ar?'arrow-left':'arrow-right')
 const facts=a=>`<div class="facts">${[['users',a.capacite,guests],['door-open',a.chambres,a.chambres===1?t('chambre|bedroom|غرفة'):t('chambres|bedrooms|غرف')],['bed-double',a.lits,a.lits===1?t('lit|bed|سرير'):t('lits|beds|أسرّة')],['bath',a.sallesDeBain,t('salle de bain|bathroom|حمام')]].map(([k,n,v])=>`<span>${ic(k)} ${n} ${v}</span>`).join('')}</div>`
 const blank=a=>`<div class="blank"><b>${a.numero}</b>${t('Photos sur demande|Photos on request|الصور عند الطلب')}</div>`
 const heart='<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21 3.6 12.5C-2 6.6 6.4-.7 12 5.6 17.6-.7 26 6.6 20.4 12.5Z"/></svg>'
 const favLabel=t('Favoris|Favourites|المفضلة')
 const favorite=a=>`<button type="button" class="favorite" data-fav="${a.numero}" aria-label="${favLabel} · ${apt} ${a.numero}" aria-pressed="false">${heart}</button>`
 const compareLabel=t('Comparer|Compare|قارن')
 const card=(a,selectable=false)=>`<article class="card" data-cap="${a.capacite}" data-floor="${a.level}" data-id="${a.numero}" data-features="${a.equipements.join(' ')}">
 <div class="cover">${a.photos.length?a.photos.map((src,i)=>`<img ${i?'hidden data-src':'src'}="../${thumbnail(src)}" loading="lazy" decoding="async" alt="${text(a,i)}">`).join('')+`<button type="button" class="cycle" aria-label="${next}">${ic('chevron-right')}</button>`:blank(a)}${favorite(a)}</div>
 <a href="${a.numero}.html"><small>${floor(a)}</small>${selectable===true?`<h2 class="cardTitle">${apt} ${a.numero}</h2>`:`<h3>${apt} ${a.numero}</h3>`}${facts(a)}<span class="more">${see} ${arrow}</span></a>
 ${selectable===true?`<label class="pick"><input type="checkbox" value="${a.numero}" aria-label="${compareLabel} · ${apt} ${a.numero}">${compareLabel}</label>`:''}</article>`
 const facade=(onAgency=false)=>floors.map(f=>`<div class="floor ${f.etage==='M'?'mezzanine':''}">${f.etage==='M'?'':'<div class="balcony"></div>'}${f.appartements.map(a=>`<div class="unit"><button data-id="${a.numero}" data-cap="${a.capacite}" aria-label="${apt} ${a.numero}, ${floor({level:f.etage})}">${a.numero==='M'?'<span class="windows"><i></i><i></i><i></i></span>':''}<strong>${a.numero}</strong></button></div>`).join('')}${f.etage==='M'?`<a class="office" ${onAgency?`target="_blank" rel="noopener" href="${maps}"`:'href="agence.html"'}>${t('Bureau|Office|مكتب')}<strong>Al Baraka</strong></a>`:'<div class="balcony"></div>'}</div>`).join('')+'<div class="base"><div class="door"></div></div>'
 const slides=['4','1','2','3'].map(n=>units.find(a=>a.numero===n)).map((a,i)=>`<img class="${i?'':'active'}" data-cap="${a.capacite}" data-label="${apt} ${a.numero}" data-id="${a.numero}" alt="${text(a,i?0:2)}" ${i?'data-src':'src'}="../${a.photos[i?0:2]}" fetchpriority="${i?'auto':'high'}">`).join('')
 const location=`<a class="place" href="${maps}" target="_blank" rel="noopener">${ic('map-pin')} ${city}</a>`
 const agency=agencyContent({t,ic,phone,maps,location,facade:facade(true),arrow})
 const access=`<section class="wrap access" id="access" aria-labelledby="accessTitle">
 <div><small>${ic('map-pin')} ${city}</small>
 <h2 id="accessTitle">${t('Comment venir au bureau ?|How to reach the office|كيف تصل إلى المكتب؟')}</h2>
 <p>${t('Dans Google Maps, choisissez « Itinéraire » puis votre point de départ. Une fois devant la résidence, repérez le bureau à l’entresol, à droite des trois fenêtres de l’appartement M.|In Google Maps, select “Directions” and enter your starting point. Facing the building, look for the office on the mezzanine, to the right of apartment M’s three windows.|في خرائط Google، اختر «الاتجاهات» وحدد نقطة الانطلاق. عند مواجهة المبنى، ستجد المكتب في الطابق النصفي على يمين النوافذ الثلاث للشقة M.')}</p></div>
 <div class="routeActions"><a id="mapLink" class="primary" href="${maps}" target="_blank" rel="noopener noreferrer">${ic('map-pin')} ${t('Itinéraire sur Google Maps|Directions on Google Maps|الاتجاهات على خرائط Google')} ↗</a>
 <button id="copyMap">${t('Copier le lien|Copy link|نسخ الرابط')}</button><button id="sendMap">${ic('share-2')} ${t('Partager|Share|مشاركة')}</button>
 <a class="askMap" href="https://wa.me/${phone}?text=${encodeURIComponent(t('Bonjour, pouvez-vous me préciser comment rejoindre le bureau Al Baraka à Hay Al Matar, Nador ?|Hello, how can I reach the Al Baraka office in Hay Al Matar, Nador?|مرحباً، كيف يمكنني الوصول إلى مكتب البركة بحي المطار، الناظور؟'))}">${ic('message-circle')} ${t('Demander le chemin sur WhatsApp|Ask for directions on WhatsApp|استفسر عن الطريق عبر واتساب')}</a>
 <output id="mapStatus" role="status"></output></div></section>`
 const search=`<form id="search">${dates}${counter}<button class="primary">${t('Voir les appartements|View apartments|عرض الشقق')} ${arrow}</button>${groupError}</form>`
 const home=`<div class="hero">${slides}<div class="intro">${location}<h1>${t('Votre séjour<br>à <em>Nador</em>|Your stay<br>in <em>Nador</em>|إقامتك في<br><em>الناظور</em>')}</h1><a href="#choose">${t('Découvrir la résidence|Explore the residence|اكتشف الإقامة')} ↓</a></div>
 <div class="slides" dir="ltr">${btn('prev','arrow-left',prev)}<a id="caption" href="4.html"></a>${btn('next','arrow-right',next)}<button id="auto" aria-label="Pause">${ic('pause')}${ic('play')}</button></div><div id="progress" dir="ltr"></div></div>
 <div class="wrap">${search}<section id="choose"><div><small>${t('Résidence Al Baraka|Al Baraka Residence|إقامة البركة')}</small><h2>${t('Choisissez votre appartement|Choose your apartment|اختر شقتك')}</h2>
 <p>${t('Sélectionnez un numéro sur la façade pour découvrir le logement.|Select a number on the building to preview an apartment.|اختر رقماً على الواجهة لمعاينة الشقة.')}</p>
 <div id="preview"></div><a class="more" href="appartements.html">${compare} ${arrow}</a><p class="note">${confirm}</p></div>
 <div class="scene"><nav aria-label="${t('Affichage des logements|Apartment view|طريقة عرض الشقق')}"><button id="front" aria-pressed="true">${t('Façade|Building|الواجهة')}</button><button id="list" aria-pressed="false">${ic('list')} ${t('Liste|List|قائمة')}</button></nav>
 <div id="house" dir="ltr">${facade()}</div><div id="rows" hidden>${units.map(a=>`<a href="${a.numero}.html" data-cap="${a.capacite}"><div>${apt} ${a.numero} · ${floor(a)}<small hidden>${t('Capacité insuffisante|Too few places|السعة غير كافية')}</small></div><span>${ic('users')} ${a.capacite} ${arrow}</span></a>`).join('')}</div></div></section>
 <dialog id="sheet" aria-label="${see}">${btn('dismiss','x',close)}<div></div></dialog>
 <template id="previews">${units.map(card).join('')}</template>${agency.home}</div>${access}`
 const features=[...new Set(units.flatMap(a=>a.equipements))]
 const featureName=k=>amenities[k][languages.indexOf(lang)]
 const matrixRow=(label,cell)=>`<tr><th scope="row">${label}</th>${units.map(a=>`<td data-col="${a.numero}">${cell(a)}</td>`).join('')}</tr>`
 const unknown=t('Non précisé|Not listed|غير مذكور')
 const compareTitle=t('Comparer les appartements|Compare apartments|مقارنة الشقق')
 const matrix=`<dialog id="comparison" aria-labelledby="matrixTitle"><div class="line"><h2 id="matrixTitle">${compareTitle}</h2>${btn('closeCompare','x',close)}</div>
 <p class="note">${t('Le tiret indique un équipement non précisé. Cliquez sur un numéro pour ouvrir la fiche.|A dash means the amenity is not listed. Select a number to view the apartment.|تشير الشرطة إلى تجهيز غير مذكور. اختر رقم الشقة لعرض تفاصيلها.')}</p>
 <div class="tableScroll" tabindex="0" role="region" aria-label="${compareTitle}"><table><thead><tr><th scope="col">${apt}</th>${units.map(a=>`<th scope="col" data-col="${a.numero}"><a href="${a.numero}.html" aria-label="${apt} ${a.numero}">${a.numero} ${arrow}</a></th>`).join('')}</tr></thead>
 <tbody>${matrixRow(t('Étage|Floor|الطابق'),floor)}${matrixRow(guests,a=>a.capacite)}${matrixRow(t('Chambres|Bedrooms|غرف النوم'),a=>a.chambres)}${matrixRow(t('Lits|Beds|الأسرّة'),a=>a.lits)}${matrixRow(t('Salles de bain|Bathrooms|الحمّامات'),a=>a.sallesDeBain)}
 ${features.map(k=>matrixRow(featureName(k),a=>a.equipements.includes(k)?`<span role="img" aria-label="${t('Oui|Yes|نعم')}">✓</span>`:`<span role="img" aria-label="${unknown}">—</span>`)).join('')}</tbody></table></div></dialog>`
 const catalog=`<div class="wrap content">${location}<h1>${compare}</h1><div class="filters">${dates}${counter}<label>${t('Étage|Floor|الطابق')}<select id="level"><option value="">${t('Tous|All|الكل')}</option>${[1,2,3,'M'].map(level=>`<option value="${level}">${floor({level})}</option>`).join('')}</select></label></div>
 <div class="tools"><button id="savedOnly" aria-pressed="false">${heart}${favLabel} <span id="favCount"></span></button>
 <button id="featureToggle" aria-expanded="false" aria-controls="features">${ic('list')}${t('Équipements|Amenities|التجهيزات')} <span id="featureCount"></span></button>
 <button id="resetTools" hidden>${t('Réinitialiser les filtres|Reset filters|إعادة ضبط الفلاتر')}</button></div>
 <div id="features" hidden>${features.map(k=>`<label><input type="checkbox" value="${k}">${featureName(k)}</label>`).join('')}</div>
 ${groupError}<div class="filterActions"><p id="dateHelp" role="status"></p>
 <button type="button" hidden id="clearDates">${t('Effacer les dates|Clear dates|مسح التواريخ')}</button>
 <button type="button" hidden id="clearFloor">${t('Tous les étages|All floors|كل الطوابق')}</button></div>
 <p id="results" role="status"></p><p class="note">${confirm}</p>
 <p class="compareHint">${t('Cochez « Comparer » sur deux ou trois logements pour voir leurs différences.|Select “Compare” on two or three apartments to see their differences.|اختر «قارن» في شقتين أو ثلاث لعرض الفروق بينها.')}</p>
 <div class="grid">${units.map(a=>card(a,true)).join('')}</div>
 <div id="compareBar" hidden><div id="chosen" aria-live="polite"></div><button id="openCompare" class="primary">${compareLabel} <span id="pickedCount"></span></button></div>${matrix}</div>`
 function detail(a){
 const n=a.numero
 const request=t('Préparer ma demande|Plan my stay|إعداد الطلب')
 const photos=a.photos.length?`<div class="gallery">${a.photos.map((src,i)=>`<button data-photo="${i}"><img data-full="../${src}" ${i?'data-src':'src'}="../${thumbnail(src)}" ${i?'decoding="async"':'fetchpriority="high"'} alt="${text(a,i)}">${i===4?'<span>'+gallery+' ('+a.photos.length+')</span>':''}</button>`).join('')}</div>
 <dialog id="viewer" dir="ltr" aria-label="${gallery}">${btn('close','x',close)}<div id="zoomArea"><img alt="" draggable="false"></div><div class="photoControls">${btn('left','arrow-left',prev)}<output></output>${btn('right','arrow-right',next)}${btn('zoomOut','minus',t('Réduire|Zoom out|تصغير'))}<button id="zoomReset" aria-label="${t('Réinitialiser le zoom|Reset zoom|إعادة ضبط التكبير')}">100%</button>${btn('zoomIn','plus',t('Agrandir|Zoom in|تكبير'))}</div></dialog>`:blank(a)+`<a class="more" href="https://wa.me/${phone}?text=${encodeURIComponent(t('Bonjour, puis-je voir les photos du logement |Hello, could I see photos of apartment |مرحباً، هل يمكنني رؤية صور الشقة ')+n+' ?')}">${ic('images')} ${t('Demander les photos sur WhatsApp|Request photos on WhatsApp|اطلب الصور عبر واتساب')}</a>`
 const items=a.equipements.map(k=>`<li>${ic(({wifi:'wifi',ac:'snowflake',tv:'tv',washer:'washing-machine',parking:'car',selfCheckIn:'key-round',kitchen:'utensils',coffee:'coffee',fridge:'refrigerator'})[k]||'check')} ${amenities[k][languages.indexOf(lang)]}</li>`)
 return `<div class="wrap content"><div class="line"><a href="appartements.html">${compare}</a><div class="saveShare">${favorite(a)}<button id="share">${ic('share-2')} ${t('Partager|Share|مشاركة')}</button></div></div>
 <dialog id="shareMenu" aria-labelledby="shareTitle">
 <div class="line"><h2 id="shareTitle">${t('Partager|Share|مشاركة')} · ${apt} ${n}</h2>${btn('endShare','x',close)}</div>
 <img width="1200" height="630" alt="${apt} ${n}" data-src="../share-${lang}-${n}.jpeg">
 <p id="localShare" class="note" hidden>${t('Aperçu local : ce lien fonctionne uniquement sur ce PC.|Local preview: this link works only on this PC.|معاينة محلية: يعمل الرابط على هذا الحاسوب فقط.')}</p>
 <button class="wa" id="shareWa">${ic('message-circle')} WhatsApp</button>
 <button id="copyUnit">${t('Copier le lien|Copy link|نسخ الرابط')}</button>
 <button id="nativeShare">${ic('share-2')} ${t('Autres applications|Other apps|تطبيقات أخرى')}</button>
 <output role="status" id="shareStatus"></output></dialog>
 <h1>${apt} ${n}</h1><div class="line">${location}<span>${floor(a)} · ${ask}</span></div>${facts(a)}${photos}
 ${a.photos.length?`<button class="photoCount" type="button">${ic('images')} ${gallery} (${a.photos.length})</button>`:''}
 <div class="split"><div><h2>${t('Le logement|About this apartment|عن الشقة')}</h2><p>${esc(a.description[lang])}</p>
 ${['1','2','3','4'].includes(n)?`<p class="note">${t('Non-fumeur · Animaux et fêtes non autorisés · Caméras de surveillance à l’extérieur|No smoking, pets or parties · Outdoor security cameras|يمنع التدخين والحيوانات الأليفة والحفلات · كاميرات مراقبة خارجية')}</p>`:''}
 <h2>${t('Équipements|Amenities|التجهيزات')}</h2><ul>${items.slice(0,4).join('')}</ul><details><summary>${t('Autres équipements|More amenities|تجهيزات أخرى')} (+${items.length-4})</summary><ul>${items.slice(4).join('')}</ul></details>
 <div class="stayLinks"><a href="agence.html#faq">${agency.faqTitle} ${arrow}</a>${agency.reviewLink}</div>
 <h2>${t('Dates du séjour|Stay dates|تواريخ الإقامة')}</h2><p id="hint"></p><div class="line">${btn('earlier',ar?'chevron-right':'chevron-left',t('Mois précédent|Previous month|الشهر السابق'))}<strong aria-live="polite" id="month"></strong>${btn('later',ar?'chevron-left':'chevron-right',t('Mois suivant|Next month|الشهر التالي'))}</div><div id="days"></div></div>
 <form id="request" data-id="${n}" data-cap="${a.capacite}"><h2>${request}</h2><div class="dates">${dates}</div><output id="stay"></output>
 ${counter}${groupError}<p id="warning" role="alert"></p>
 <a id="alternatives" class="more" hidden href="appartements.html">${t('Voir les logements adaptés à mon groupe|See apartments for my group|عرض الشقق المناسبة لمجموعتي')} ${arrow}</a>
 <label>${t('Nom complet|Full name|الاسم الكامل')}<input id="client" autocomplete="name" required maxlength="80" pattern=".*\\S.*"></label>
 <label>${t('Téléphone (facultatif)|Phone (optional)|الهاتف (اختياري)')}<input id="tel" type="tel" dir="ltr" autocomplete="tel" maxlength="24"></label>
 <output id="recap" aria-live="polite"></output>
 <button class="primary" id="wa" disabled>${t('Vérifier ma demande|Review my request|مراجعة طلبي')} ${arrow}</button><p class="note">${confirm}</p></form></div>
 <dialog id="review" aria-labelledby="reviewTitle">
 <div class="line"><h2 id="reviewTitle">${t('Votre demande|Your request|طلب الإقامة')}</h2>${btn('closeReview','x',close)}</div>
 <div class="stayCard">${a.photos.length?`<img loading="lazy" src="../${a.photos[0]}" alt="">`:`<b>${n}</b>`}<div><strong>${apt} ${n} · ${floor(a)}</strong><br>${city}<br>${ask}</div></div>
 <dl id="summaryRows"></dl>
 <p class="note">${confirm}</p>
 <p class="note" id="dataNotice">${t('En continuant, vous transmettez les champs saisis à WhatsApp dans le lien du brouillon. Le propriétaire reçoit votre message après envoi.|Continuing passes your details to WhatsApp in the draft link. The owner receives your message once you send it.|عند المتابعة تنتقل بياناتك إلى واتساب ضمن رابط المسودة. يتلقى المالك رسالتك بعد إرسالها.')} <a href="confidentialite.html" target="_blank" rel="noopener">${privacy.title} ↗</a></p>
 <button id="editStay">${t('Modifier mon séjour|Edit my stay|تعديل الإقامة')}</button>
 <button class="wa" id="continueWa" aria-describedby="dataNotice">${ic('message-circle')} ${t('Continuer sur WhatsApp|Continue on WhatsApp|المتابعة عبر واتساب')}</button></dialog>
 ${access}<section class="others"><h2>${t('Autres appartements|Other apartments|شقق أخرى')}</h2><div class="grid">${units.filter(b=>b.numero!==n).map(card).join('')}</div><a class="more" href="appartements.html">${compare} ${arrow}</a></section>
 <div class="sticky"><span>${apt} ${n}<br>${ask}</span><a class="wa" href="#request">${ic('message-circle')} ${request}</a></div></div>`
 }
 for(const key of paths){
 const a=units.find(a=>a.numero===key)
 const office=key==='agence'
 const legal=key==='confidentialite'
 const title=(legal?privacy.title:a?apt+' '+key+' · '+city:key==='index'?t('Location courte durée à Hay Al Matar, Nador|Short stays in Hay Al Matar, Nador|كراء قصير الأمد بحي المطار، الناظور'):(office?agency.label:compare)+' · '+city)+' | Immobilier Al Baraka'
 const desc=legal?privacy.description:office?agency.description:a?`${apt} ${key} · ${city} · ${floor(a)} · ${a.capacite} ${guests.toLowerCase()}. ${confirm}`:(key==='index'?t('Découvrez la résidence Al Baraka à Hay Al Matar, Nador. |Explore Al Baraka in Hay Al Matar, Nador. |اكتشف إقامة البركة في حي المطار بالناظور. '):t('Comparez sept appartements par étage et capacité à Nador. |Compare seven apartments by floor and capacity in Nador. |قارن سبع شقق بالناظور حسب الطابق والسعة. '))+confirm
 const schema={'@context':'https://schema.org','@type':a?'Apartment':key==='index'?'Organization':'CollectionPage',name:a?apt+' '+key:key==='index'?'Immobilier Al Baraka':compare,description:desc}
 if(office)Object.assign(schema,{'@type':'RealEstateAgent',name:'Immobilier Al Baraka',telephone:'+'+phone,hasMap:maps,sameAs:[instagram]})
 const advice=key==='appartements'
 const label=advice?t('Demander conseil|Ask for advice|طلب المساعدة'):t('Contacter l’agence|Contact the agency|تواصل مع الوكالة')
 const greeting=advice?t('Bonjour, pouvez-vous m’aider à choisir un appartement à Nador ?|Hello, could you help me choose an apartment in Nador?|مرحباً، هل يمكنكم مساعدتي في اختيار شقة بالناظور؟'):office?t('Bonjour, je souhaite contacter le bureau Al Baraka à Nador.|Hello, I would like to contact the Al Baraka office in Nador.|مرحباً، أود التواصل مع مكتب البركة بالناظور.'):t('Bonjour, je souhaite des renseignements sur vos locations à Nador.|Hello, I would like information about your rentals in Nador.|مرحباً، أود الاستفسار عن شققكم للكراء بالناظور.')
 const floating=a||legal?'':`<a id="quickWa" class="wa" aria-label="${label} · WhatsApp" title="${label}" href="https://wa.me/${phone}?text=${encodeURIComponent(greeting)}"><svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 23a13 13 0 1 1 5 4L3 29Z"/><path fill="currentColor" stroke="none" d="M10 9q2-1 3 1l1 3-2 2q2 4 6 5l2-2 4 2q0 5-5 4-8-2-11-10 0-4 2-5"/></svg><span>${label}</span></a>`
 if(legal)Object.assign(schema,{'@type':'WebPage',name:privacy.title})
 if(a||office||key==='index')schema.address={'@type':'PostalAddress',addressLocality:'Nador',addressCountry:'MA'}
 if(a)Object.assign(schema,{numberOfBedrooms:a.chambres,numberOfBathroomsTotal:a.sallesDeBain,occupancy:{'@type':'QuantitativeValue',maxValue:a.capacite}})
 if(key==='index')schema.telephone='+'+phone
 if(url){
  schema.url=url+loc(lang,key)
  if(a?.photos.length)schema.image=a.photos.map(photo=>`${url}/${photo}`)
  if(key==='appartements')schema.mainEntity={'@type':'ItemList',itemListElement:units.map((unit,i)=>({'@type':'ListItem',position:i+1,url:url+loc(lang,unit.numero)}))}
 }
 const cover=`share-${lang}-${a?.numero||'ab'}.jpeg`
 const crumbs=[['index',t('Accueil|Home|الرئيسية')],...(a?[['appartements',compare]]:[]),[key,schema.name]]
 const trail=url&&key!=='index'?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:crumbs.map(([id,name],i)=>({'@type':'ListItem',position:i+1,name,item:url+loc(lang,id)}))})}</script>`:''
 const html=`<!doctype html><html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#7a1040"><meta property="og:site_name" content="Immobilier Al Baraka"><meta property="og:locale" content="${({fr:'fr_FR',en:'en_GB',ar:'ar_MA'})[lang]}"><meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website"><meta property="og:description" content="${esc(desc)}">
 ${url?`<link rel="canonical" href="${schema.url}"><meta property="og:url" content="${schema.url}"><meta property="og:image" content="${url}/${cover}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${url}/${cover}">${alternates(key)}`:''}
 <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
 ${trail}<link rel="icon" href="../logo.svg"><link rel="apple-touch-icon" href="../ab-180.png"><link rel="manifest" href="../${lang}.webmanifest"><link rel="preload" href="../fonts/${ar?'noto-kufi-arabic-arabic':'playfair-display-latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
 ${office||key==='index'?'<link rel="stylesheet" href="../building.css">':''}<link rel="stylesheet" href="../style.css"><script defer src="../app.js"></script></head>
 <body data-phone="${phone}" data-page="${key}"><a class="skip" href="#main">${t('Aller au contenu|Skip to content|الانتقال إلى المحتوى')}</a><header><a class="brand" href="./" dir="ltr"><img src="../logo.svg" width="54" height="54" alt=""><span>IMMOBILIER<b>AL BARAKA</b></span></a>
 <nav><a href="./">${t('Accueil|Home|الرئيسية')}</a><a href="appartements.html">${t('Appartements|Apartments|الشقق')}</a><a href="agence.html">${agency.label}</a></nav>
 <select id="lang" dir="ltr" aria-label="${t('Langue|Language|اللغة')}">${languages.map((l,i)=>`<option value="${l}" ${lang===l?'selected':''}>${['Français','English','العربية'][i]}</option>`).join('')}</select><a class="contact" href="https://wa.me/${phone}">${ic('message-circle')} WhatsApp</a></header>
 <main id="main" tabindex="-1">${legal?privacy.html:office?agency.office+access:a?detail(a):key==='index'?home:catalog}</main>${floating}<footer><a href="./">Immobilier Al Baraka</a><a href="agence.html#faq">${agency.faqTitle}</a>${privacyLink}${location}<a href="${instagram}" target="_blank" rel="noopener noreferrer" dir="ltr">Instagram · @immobilier_albaraka ↗</a><a dir="ltr" href="tel:+${phone}">+212 708 048 726</a></footer></body></html>`
 const install=`<button id="installApp" hidden>${t('Installer Al Baraka|Install Al Baraka|تثبيت البركة')}</button>
 <dialog id="installHelp" aria-labelledby="installTitle"><h2 id="installTitle">${t('Installer Al Baraka|Install Al Baraka|تثبيت البركة')}</h2>
 <p>${t('Sur iPhone ou iPad, ouvrez cette page dans Safari, touchez Partager puis « Sur l’écran d’accueil ».|On iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen.|على iPhone أو iPad افتح الصفحة في Safari واضغط على مشاركة ثم إضافة إلى الشاشة الرئيسية.')}</p>
 <p>${t('Sur Android, ouvrez le menu de Chrome puis « Ajouter à l’écran d’accueil » ou « Installer l’application », si disponible.|On Android, open the Chrome menu and choose Add to Home screen or Install app, if available.|على أندرويد افتح قائمة Chrome واختر إضافة إلى الشاشة الرئيسية أو تثبيت التطبيق إن توفر الخيار.')}</p>
 <button class="primary" id="closeInstall">${close}</button></dialog>`
 const ready=html.replace('<footer>',`<footer>${install}`)
 fs.writeFileSync(lang+'/'+key+'.html',ready)
 if(lang==='fr')fs.writeFileSync(key+'.html',html.replace('<head>',`<head><base href="fr/"><script src="../compat.js" data-key="${key}"></script>`))
 }
}
const pwa=['ab-180.png','ab-192.png','ab-512.png']
for(const lang of languages){
 const name=lang+'.webmanifest'
 fs.writeFileSync(name,JSON.stringify({id:'/',name:'Immobilier Al Baraka',short_name:'Al Baraka',lang,dir:lang==='ar'?'rtl':'ltr',start_url:`/${lang}/`,scope:'/',display:'standalone',theme_color:'#7a1040',background_color:'#fefdf9',icons:[192,512].map(size=>({src:`/ab-${size}.png`,sizes:`${size}x${size}`,type:'image/png',purpose:'any maskable'}))},null,2))
 pwa.push(name)
}
const cached=['logo.svg','style.css','building.css','scene.svg','app.js',...pwa,...languages.flatMap(l=>paths.map(p=>l+'/'+p+'.html')),...units.flatMap(a=>a.photos),...previews.values(),...fs.readdirSync('fonts').filter(f=>f.endsWith('.woff2')).map(f=>'fonts/'+f)]
const template=fs.readFileSync('worker-template.js','utf8')
const hash=createHash('sha256').update(template)
for(const f of cached)hash.update(f).update(fs.readFileSync(f))
fs.writeFileSync('sw.js',template.replace('BUILD_ID',JSON.stringify(hash.digest('hex').slice(0,16))).replace('PUBLIC_PATHS',JSON.stringify(cached.map(f=>'/'+f))))
if(url){
 const out='public/'
 fs.mkdirSync(out,{recursive:true})
 const files=['_headers','logo.svg','style.css','building.css','scene.svg','app.js','compat.js',...paths.map(p=>p+'.html'),...languages.flatMap(l=>paths.map(p=>l+'/'+p+'.html')),...units.flatMap(a=>a.photos),...fs.readdirSync('fonts').filter(f=>/\.(woff2|txt)$/.test(f)).map(f=>'fonts/'+f)]
 files.push(...previews.values(),...languages.flatMap(l=>['ab',...units.map(a=>a.numero)].map(n=>`share-${l}-${n}.jpeg`)))
 files.push(...pwa,'sw.js')
 const allowed=new Set([...files,'_redirects','robots.txt','sitemap.xml'])
 for(const name of fs.readdirSync(out,{recursive:true})){
  if(!fs.statSync(out+name).isDirectory())assert(allowed.has(name.replaceAll('\\','/')),`Ancien fichier dans public/ : ${name}. Construire dans un dossier propre.`)
 }
 for(const f of files)fs.cpSync(f,out+f)
 if(preview)fs.appendFileSync(out+'_headers','\n/*\n  X-Robots-Tag: noindex, nofollow\n')
 fs.writeFileSync(out+'robots.txt','User-agent: *\nAllow: /\n'+(preview?'':'Sitemap: '+url+'/sitemap.xml\n'))
 fs.writeFileSync(out+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+languages.flatMap(l=>paths.map(k=>'<url><loc>'+url+loc(l,k)+'</loc></url>')).join('\n')+'</urlset>')
 fs.writeFileSync(out+'_redirects',['/index.html / 301!','/fr/index.html /fr/ 301!','/en/index.html /en/ 301!','/ar/index.html /ar/ 301!',...['A1','A2','B1','B2','C1','C2'].map((old,i)=>'/'+old+'.html /'+(i+1)+'.html 301')].join('\n'))
}
