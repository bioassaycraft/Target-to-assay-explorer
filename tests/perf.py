from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'))
 for folder in ['../rc1','.']:
  if not Path(folder,'Explorer.html').exists():continue
  t=b.new_page(viewport={'width':1366,'height':768})
  t.add_init_script("new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})")
  samples=[]
  for i in range(5):
   t.goto(Path(folder,'Explorer.html').resolve().as_uri())
   t.wait_for_timeout(400)
   samples.append(t.evaluate('window.lcp'))
  t.fill('#q','CD20');t.click('form button')
  print(folder,samples,t.evaluate('[...document.querySelectorAll("article,.panel > button")].filter(x=>x.getBoundingClientRect().bottom<=innerHeight).length'))
  if folder=='.': print('filter ms',t.evaluate("""Array.from({length:10},(_,i)=>{let a=performance.now(),el=document.querySelector('#find');el.value=i%2?'':'mab';el.dispatchEvent(new Event('input'));document.body.offsetHeight;return Math.round(performance.now()-a)})"""))
