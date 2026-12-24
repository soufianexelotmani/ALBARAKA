import threading,http.server,json,urllib.parse as u
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',8099),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
pw=sync_playwright().start()
b=pw.chromium.launch(headless=True)
p=b.new_page(viewport={'width':360,'height':800},reduced_motion='reduce')
p.set_default_timeout(2000)
msgs=[]
def route(r):
 url=u.urlparse(r.request.url)
 if url.scheme=='file' or url.hostname=='127.0.0.1':return r.continue_()
 if url.hostname=='wa.me':msgs.append((url.path,u.parse_qs(url.query)['text'][0]))
 r.abort()
p.route('**/*',route)
p.on('pageerror',lambda e:print('error',e))
from pathlib import Path
errors=[]
p.on('pageerror',lambda e:errors.append(str(e)))
p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
base='http://127.0.0.1:8099/'
p.set_default_timeout(3500)
def go(path,w=360):
 p.set_viewport_size(dict(width=w,height=800))
 p.goto(base+path)
for lang in ['fr','ar','en']:
 for key in ['index','appartements',*'123456M']:
  go(lang+'/'+key+'.html?arrival=2032-02-28&departure=2032-03-02&guests=3')
  assert p.evaluate('document.documentElement.lang')==lang
  for w in [320,390,820,1366]:
   p.set_viewport_size(dict(width=w,height=810))
   assert p.evaluate('document.documentElement.scrollWidth')<=w,(lang,key,w)
  p.set_viewport_size(dict(width=360,height=800))
  if key=='index':
   assert p.locator('.unit').count()==7
   assert p.locator('.office').bounding_box()['x']>p.locator('.mezzanine .unit').bounding_box()['x']
   p.click('#list');assert not p.is_visible('.office');p.click('#front')
   p.click('.unit [data-id="M"]')
   assert p.is_visible('#sheet') and 'M.html?' in p.get_attribute('#sheet a','href')
   p.click('#dismiss')
  elif key=='appartements':
   assert p.locator('.grid .card:visible').count()==5
   p.select_option('#level','3');assert p.locator('.grid .card:visible').count()==2
  else:
   assert '3' in p.inner_text('#stay')
   if key in '4M':
    assert p.is_disabled('#wa')
    p.click('#minus')
   assert p.is_enabled('#wa')
   p.fill('#client','TEST');p.fill('#tel','abcdefgh');assert not p.evaluate('document.querySelector("#request").checkValidity()') 
   p.fill('#tel','');p.fill('#client','TEST')
   assert p.evaluate('document.querySelector("#request").checkValidity()')
   if key in '1234':
    p.locator('.gallery img').first.scroll_into_view_if_needed()
    p.wait_for_function("document.querySelector('.gallery img').naturalWidth > 0")
    p.click('[data-photo="0"]');p.keyboard.press('ArrowRight');assert '2 /' in p.inner_text('#viewer output');p.keyboard.press('Escape')
   else:assert 'wa.me' in p.get_attribute('.content>.more','href')
   p.click('#wa')
   assert p.is_visible('#review') and 'TEST' in p.inner_text('#summaryRows')
   with p.expect_request(lambda req:u.urlparse(req.url).hostname=='wa.me'):
    p.click('#continueWa')
   assert msgs[-1][0]=='/212708048726' and msgs[-1][1].splitlines()[1].endswith(' '+key)
  print('OK',lang,len(msgs),errors,flush=True)
 # V3.4 : calendrier, navigation au clavier et effacement des favoris
 go(lang+'/1.html?arrival=2032-02-28&departure=2032-03-02')
 p.locator('[data-date="2032-02-29"]').focus()
 p.keyboard.press('ArrowLeft' if lang=='ar' else 'ArrowRight')
 assert p.evaluate("document.activeElement.dataset.date")=='2032-03-01'
 assert p.locator('#days button[tabindex="0"]').count()==1
 p.click('.saveShare .favorite')
 p.click('footer a[href*="confidentialite"]')
 p.click('#clearSaved')
 assert p.inner_text('#clearStatus')
 assert p.evaluate("localStorage.getItem('albaraka.favourites.v1')") is None
 # V3.3 : sélections, filtres et zoom
 go(lang+'/appartements.html')
 p.click('[data-fav="1"]')
 p.click('#savedOnly')
 assert p.locator('.grid .card:visible').count()==1
 p.reload()
 assert p.get_attribute('[data-fav="1"]','aria-pressed')=='true'
 p.click('[data-fav="1"]')
 assert p.locator('.grid .card:visible').count()==0
 p.click('#resetTools')
 p.click('#featureToggle')
 p.check('#features input[value="oven"]')
 assert p.locator('.grid .card:visible').count()==2
 p.check('#features input[value="ethernet"]')
 assert p.locator('.grid .card:visible').count()==1
 p.click('#resetTools')
 for key in ['1','4','M']:
  p.check('.pick input[value="'+key+'"]')
 assert p.is_disabled('.pick input[value="2"]')
 p.click('#openCompare')
 assert p.locator('#comparison th[data-col]:visible').count()==3
 p.keyboard.press('Escape')
 p.locator('#chosen button').first.click()
 assert p.is_enabled('.pick input[value="2"]')
 go(lang+'/1.html')
 p.click('[data-photo="0"]')
 p.click('#zoomIn')
 assert p.inner_text('#zoomReset')=='150%'
 p.click('#right')
 assert p.inner_text('#zoomReset')=='100%'
 p.keyboard.press('Escape')
 # V3.2 : vérifier les destinations sans contacter les services externes
 go(lang+'/index.html?guests=3&floor=3')
 assert p.locator('.why h3').count()==4
 p.click('.office')
 p.wait_for_url('**/agence.html?guests=3&floor=3')
 assert p.locator('#faq details').count()==7
 p.locator('#faq summary').first.click()
 assert p.locator('#faq details').first.evaluate('node=>node.open')
 assert p.get_attribute('.reviewLink','href').endswith('/1470432144263053225')
 assert p.get_attribute('.office','href').startswith('https://maps.app.goo.gl/')
 p.click('.unit [data-id="M"]')
 p.wait_for_url('**/M.html?guests=3&floor=3')
 assert p.is_disabled('#wa')
 # V3.1 : mêmes contrôles dans chaque langue
 stay='?arrival=2032-02-28&departure=2032-03-02&guests=4&floor=3'
 for key in ['4','M']:
  go(lang+'/'+key+'.html'+stay)
  assert p.is_disabled('#wa') and p.input_value('#guests')=='4'
  assert 'floor=' not in p.get_attribute('#alternatives','href')
  for n in [3,2]:
   p.click('#minus')
   assert p.input_value('#guests')==str(n) and p.is_disabled('#wa')==(n>2)
   assert str(n) in p.inner_text('#recap')
  p.fill('#client','TEST')
  p.once('dialog',lambda dialog:dialog.dismiss())
  p.select_option('#lang','ar' if lang!='ar' else 'fr')
  assert p.input_value('#lang')==lang and p.input_value('#client')=='TEST'
  assert 'TEST' not in p.url
  go(lang+'/'+key+'.html?guests=5')
  assert p.is_visible('#groupError') and p.is_disabled('#wa')
  p.select_option('#guests','2')
  assert p.is_hidden('#groupError') and p.is_enabled('#wa')
 go(lang+'/appartements.html'+stay)
 p.click('.grid [data-id="5"] a')
 p.click('.line a[href*="appartements.html"]')
 assert p.input_value('#level')=='3' and p.locator('.grid .card:visible').count()==2
 p.click('#clearFloor')
 assert p.locator('.grid .card:visible').count()==5
 p.fill('#arrival','')
 p.locator('#arrival').dispatch_event('change')
 assert p.inner_text('#dateHelp')
 p.click('#clearDates')
 assert not p.input_value('#departure') and p.input_value('#guests')=='4'
 go(lang+'/index.html'+stay)
 p.click('#list')
 assert p.locator('#rows small:visible').count()==2
 for _ in range(4):
  p.click('#next')
  assert '4.html' not in p.get_attribute('#caption','href')
go('index.html?lang=en')
p.wait_for_url('**/en/**')
p.select_option('#lang','ar');p.wait_for_url('**/ar/**')
p.goto(Path('index.html').resolve().as_uri())
p.click('.unit [data-id="1"]');p.click('#sheet a');p.wait_for_url('**/fr/1.html')
print('offline',p.title(),errors)

assert not errors and len(msgs)==21
b.close()
pw.stop()
s.shutdown()
