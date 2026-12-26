import os,time
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 t=b.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 for url in [Path('Explorer.html').resolve().as_uri(),'http://127.0.0.1:8787/']:
  t.goto(url)
  print('initial',t.locator('.panel > button').count(),errors,flush=True)
  assert t.locator('.panel > button').count()==4
  for w,h in [(1366,768),(1920,1080),(390,844)]:
   t.set_viewport_size({'width':w,'height':h})
   t.fill('#q','CD20')
   t.click('form button')
   for i in range(4):
    t.locator('nav button').nth(i).click()
    assert t.evaluate('document.documentElement.scrollWidth')<=w
    if i==0:
     print(w,t.evaluate('[...document.querySelectorAll(".panel > button")].filter(x=>x.getBoundingClientRect().bottom<=innerHeight).length'),flush=True)
     t.screenshot(path='/tmp/window%d.png'%w)
   t.locator('nav button').first.click()
  if url.startswith('http'):
   t.set_viewport_size({'width':1366,'height':768})
   t.wait_for_selector('text=已合并数据库候选',timeout=35000)
   t.fill('#find','mosun')
   t.click('#reg')
   t.wait_for_selector('.eu .doc',timeout=30000)
   t.wait_for_selector('.us .doc .doc',timeout=30000)
   t.locator('.us .doc .doc button').first.click()
   t.wait_for_selector('.hits',timeout=40000)
   print(t.locator('.hits').first.inner_text()[:130])
 print(errors)
 assert not errors
