// Anciennes adresses à la racine : conserver la langue et les paramètres du séjour.
const supported=['fr','en','ar']
const explicit=new URLSearchParams(location.search).get('lang')
const key=document.currentScript.dataset.key
let preferred
try{preferred=localStorage.getItem('albaraka.language')}catch{}
const detected=(navigator.languages||[navigator.language]).map(s=>s.toLowerCase().split('-')[0])
const language=[explicit,preferred,...detected].find(s=>supported.includes(s))||'fr'
location.replace(new URL(`../${language}/${key==='index'?'':key+'.html'}${location.search}${location.hash}`,document.baseURI))
