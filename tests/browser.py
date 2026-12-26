import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 for url in [Path('Explorer.html').resolve().as_uri(),'http://127.0.0.1:8787/']:
  t.goto(url)
  print(url,errors,t.locator('article').count(),t.evaluate('performance.now()'),flush=True)
  for w in [1440,390]:
   t.set_viewport_size({'width':w,'height':860})
   for i in range(4):
    t.locator('nav button').nth(i).click(timeout=2500)
    print(w,i,t.evaluate('document.documentElement.scrollWidth'),flush=True)
    if i==0:t.screenshot(path='/tmp/s%d.png'%w)
  t.fill('#q','CD20×CD3' if url.startswith('file') else 'CD20')
  t.click('form button')
  t.wait_for_selector('article',timeout=35000)
  print('rows',t.locator('article').count(),t.evaluate('performance.now()'),flush=True)
  if url.startswith('http'):
   for i,selector in [(1,'.sheet'),(2,'.sheet'),(3,'[data-i]')]:
    t.locator('nav button').nth(i).click()
    t.wait_for_selector(selector,timeout=25000)
   t.locator('article').filter(has_text='rituximab').first.locator('button').click(timeout=3000)
   t.wait_for_selector('details',timeout=20000)
   print('FDA',t.locator('details').count())
 assert not errors,errors
