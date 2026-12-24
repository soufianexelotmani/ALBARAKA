// Contenus communs à l’accueil, au bureau et aux fiches : FR | EN | AR.
const profile='https://www.airbnb.fr/users/profile/1470432144263053225'
const questions=[
 ['Comment demander un séjour ?|How do I request a stay?|كيف أطلب إقامة؟',
  'Choisissez un appartement, indiquez vos dates, le nombre de voyageurs et votre nom. Vérifiez le message dans WhatsApp, puis envoyez-le. Le propriétaire vous répond pour confirmer le tarif et les dates.|Choose an apartment, enter your dates, guest count and name. Review the message in WhatsApp and send it. The owner will reply to confirm the price and dates.|اختر الشقة وحدد تاريخي الوصول والمغادرة وعدد المسافرين واسمك. راجع الرسالة في واتساب ثم أرسلها. سيردّ المالك لتأكيد السعر والتواريخ.'],
 ['Les dates du calendrier sont-elles libres ?|Are the dates on the calendar available?|هل التواريخ في التقويم متاحة؟',
  'Le calendrier sert à indiquer les nuits souhaitées. Les filtres comparent les capacités et les étages. Attendez la confirmation du propriétaire avant de faire vos plans.|Use the calendar to request dates. Filters compare capacity and floors. Please wait for confirmation from the owner before making plans.|التقويم مخصص لاختيار الليالي المطلوبة. تساعدك الفلاتر على مقارنة السعة والطوابق. يُرجى انتظار تأكيد المالك قبل ترتيب سفرك.'],
 ['Quel logement choisir pour quatre personnes ?|Which apartments sleep four?|أي الشقق تتسع لأربعة أشخاص؟',
  'Les appartements 1, 2, 3, 5 et 6 accueillent jusqu’à quatre personnes dans deux chambres. Le 4 et le M sont prévus pour deux personnes.|Apartments 1, 2, 3, 5 and 6 each sleep up to four in two bedrooms. Apartments 4 and M sleep two.|تتسع الشقق 1 و2 و3 و5 و6 لأربعة أشخاص في غرفتي نوم. الشقتان 4 وM مخصصتان لشخصين.'],
 ['Comment connaître le prix du séjour ?|How can I get a price for my stay?|كيف أعرف سعر الإقامة؟',
  'Envoyez vos dates et le nombre de voyageurs sur WhatsApp pour obtenir le tarif du séjour. Aucun paiement ne vous sera demandé sur ce site.|Send your dates and guest count via WhatsApp for a quote. No payment is taken on this site.|أرسل التواريخ وعدد المسافرين عبر واتساب للحصول على سعر الإقامة. لا يُطلب منك الدفع على هذا الموقع.'],
 ['Où se trouve le bureau ?|Where is the office?|أين يقع المكتب؟',
  'À Hay Al Matar, Nador, dans le même immeuble que les appartements. Face à la résidence, repérez l’enseigne Al Baraka à l’entresol, à droite des trois fenêtres de l’appartement M.|In Hay Al Matar, Nador, in the same building as the apartments. Facing the building, look for the Al Baraka sign on the mezzanine to the right of apartment M’s three windows.|في حي المطار بالناظور، في نفس مبنى الشقق. عند مواجهة المبنى، ابحث عن لافتة البركة بالطابق النصفي على يمين نوافذ الشقة M الثلاث.'],
 ['Comment se passe l’arrivée ?|How does check-in work?|كيف يتم تسجيل الوصول؟',
  'Les logements proposent l’arrivée autonome. Confirmez avec le propriétaire les horaires d’arrivée et de départ ainsi que les consignes d’accès avant votre venue.|The apartments offer self check-in. Confirm arrival and departure times and access instructions with the owner before travelling.|يتوفر الدخول الذاتي للشقق. اتفق مع المالك على وقت الوصول والمغادرة وتعليمات الدخول قبل السفر.'],
 ['Puis-je modifier ou annuler mon séjour ?|Can I change or cancel my stay?|هل يمكن تغيير الإقامة أو إلغاؤها؟',
  'Demandez les conditions au propriétaire avant de confirmer. Pour une modification, reprenez la conversation WhatsApp en précisant votre appartement et vos dates.|Ask the owner about the terms before confirming. To request a change, return to your WhatsApp conversation and include your apartment number and dates.|اسأل المالك عن الشروط قبل تأكيد الحجز. لطلب التغيير، ارجع إلى محادثة واتساب واذكر رقم الشقة والتواريخ.']
]

export function agencyContent({t,ic,phone,maps,location,facade,arrow}){
 const label=t('Notre agence|Our agency|وكالتنا')
 const faqTitle=t('Questions fréquentes|Frequently asked questions|الأسئلة الشائعة')
 const reviewLink=`<a class="reviewLink" href="${profile}" target="_blank" rel="noopener">${t('Lire les avis sur Airbnb|Read reviews on Airbnb|اقرأ التقييمات على Airbnb')} ↗</a>`
 const faq=`<section class="questions" id="faq"><div><small>${t('Avant votre séjour|Before your stay|قبل إقامتك')}</small><h2>${faqTitle}</h2>
 <a class="more" href="https://wa.me/${phone}">${ic('message-circle')} ${t('Poser une autre question|Ask another question|اطرح سؤالاً آخر')}</a></div>
 <div>${questions.map(([q,a])=>`<details><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('')}</div></section>`
 const reviews=`<section class="reviews"><div><small>${t('Profil de notre hôte|Our host profile|ملف المضيف')}</small>
 <h2>${t('Les séjours racontés par nos voyageurs|Hear from our guests|تجارب ضيوفنا')}</h2>
 <p>${t('Consultez les avis sur le profil Albaraka. Ils concernent plusieurs logements et destinations.|Visit the Albaraka profile to read guest reviews across several properties and destinations.|اطّلع على تقييمات ملف البركة التي تشمل عدة أماكن إقامة ووجهات.')}</p></div>${reviewLink}</section>`
 const benefits=[
  ['door-open','Sept appartements|Seven apartments|سبع شقق','Une seule résidence à Hay Al Matar, avec des logements pour deux ou quatre personnes.|One building in Hay Al Matar, with apartments for two or four guests.|إقامة واحدة بحي المطار تضم شققاً لشخصين أو أربعة.'],
  ['key-round','Arrivée autonome|Self check-in|دخول ذاتي','Convenez des horaires et des modalités d’accès directement avec le propriétaire.|Arrange your arrival time and access directly with the owner.|اتفق مباشرة مع المالك على موعد الوصول وطريقة الدخول.'],
  ['car','Sur place|At the residence|في الإقامة','Parking gratuit sur place, Wi-Fi et cuisine équipée dans chaque appartement.|Free on-site parking, with Wi-Fi and an equipped kitchen in each apartment.|موقف مجاني في الموقع، وواي فاي ومطبخ مجهز في كل شقة.'],
  ['message-circle','Contact direct|Direct contact|تواصل مباشر','Échangez sur WhatsApp avec le propriétaire. Le bureau est à l’entresol de la résidence.|Message the owner on WhatsApp. Our office is on the mezzanine in the same building.|تواصل مع المالك عبر واتساب. مكتبنا في الطابق النصفي من نفس المبنى.']
 ]
 const why=`<section class="why"><small>Immobilier Al Baraka</small><h2>${t('Pourquoi choisir Al Baraka ?|Why stay with Al Baraka?|لماذا تختار البركة؟')}</h2>
 <div>${benefits.map(([icon,title,body])=>`<div>${ic(icon)}<h3>${t(title)}</h3><p>${t(body)}</p></div>`).join('')}</div>
 <a class="more" href="agence.html">${t('Découvrir notre agence|Meet our agency|تعرّف على وكالتنا')} ${arrow}</a></section>`
 const description=t('Retrouvez le bureau Immobilier Al Baraka à l’entresol de notre résidence à Hay Al Matar, Nador. Contact, accès et questions fréquentes.|Find the Al Baraka office on the mezzanine of our residence in Hay Al Matar, Nador. Contact details, directions and frequently asked questions.|مكتب وكالة البركة للعقار في الطابق النصفي بإقامتنا في حي المطار بالناظور. معلومات الاتصال والوصول والأسئلة الشائعة.')
 const office=`<div class="wrap content agency"><section class="visit"><div>${location}
 <h1>${t('Notre agence à Nador|Our agency in Nador|وكالتنا في الناظور')}</h1>
 <p>${t('Immobilier Al Baraka vous accueille à Hay Al Matar. Nos sept appartements de courte durée et notre bureau se trouvent dans le même immeuble.|Welcome to Immobilier Al Baraka in Hay Al Matar. Our seven short-stay apartments and office share the same building.|مرحباً بكم في وكالة البركة للعقار بحي المطار. يضم المبنى مكتبنا وسبع شقق للإيجار القصير.')}</p>
 <h2>${t('Repérez l’enseigne Al Baraka|Look for the Al Baraka sign|ابحث عن لافتة البركة')}</h2>
 <p>${t('Depuis la rue, le bureau est à l’entresol, juste à droite de l’appartement M et au-dessus des commerces. Contactez-nous avant de passer pour convenir d’un horaire.|From the street, the office is on the mezzanine above the shops, just to the right of apartment M. Contact us before visiting to arrange a time.|من الشارع، يظهر المكتب بالطابق النصفي فوق المحلات، على يمين الشقة M مباشرة. تواصل معنا قبل الزيارة للاتفاق على موعد.')}</p>
 <div class="visitLinks"><a class="wa" href="https://wa.me/${phone}">${ic('message-circle')} WhatsApp</a>
 <a class="primary" href="${maps}" target="_blank" rel="noopener">${ic('map-pin')} ${t('Ouvrir Google Maps|Open Google Maps|افتح خرائط Google')}</a></div>
 <a class="call" href="tel:+${phone}">${t('Appeler|Call|اتصل بنا')} <bdi dir="ltr">+212 708 048 726</bdi></a></div>
 <div class="scene"><div id="house" dir="ltr">${facade}</div></div></section>
 ${reviews}${faq}<a class="primary browse" href="appartements.html">${t('Voir les appartements|View apartments|عرض الشقق')} ${arrow}</a></div>`
 return {label,faqTitle,office,description,home:why+reviews+faq,reviewLink}
}
