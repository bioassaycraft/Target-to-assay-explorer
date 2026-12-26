from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 opts={'executable_path':os.getenv('CHROME')}
 if os.getenv('TEST_PROXY'):opts['proxy']={'server':os.environ['TEST_PROXY']}
 b=p.chromium.launch(**opts)
 t=b.new_page(ignore_https_errors=os.getenv('TEST_TLS_EXCEPTION')=='1')
 errors=[];requests=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('request',lambda r:requests.append(r.url))
 t.goto(Path('Explorer.html').resolve().as_uri())
 assert not any(x.startswith('http') for x in requests)
 def run(q):
  t.fill('#q',q);t.click('form button')
  t.wait_for_function("!document.querySelector('#sources').innerText.includes('查询中')",timeout=75000)
  print(q,t.inner_text('#sources'),t.locator('[data-row]').count(),flush=True)
 for w in [390,1366]:
  t.set_viewport_size({'width':w,'height':790})
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 t.context.set_offline(True);run('EGFR')
 assert t.locator('[data-row]').count()==0
 t.context.set_offline(False)
 t.route('**/europepmc/**',lambda route:route.abort())
 run('CD20')
 assert '未取得数据' in t.inner_text('#sources') and '1 个蛋白' in t.inner_text('#sources')
 t.unroute('**/europepmc/**')
 t.fill('#find','mosun');t.click('#reg')
 t.wait_for_selector('.us details',timeout=35000)
 assert '761263' in t.inner_text('.us')
 print('FDA BLA761263 OK',flush=True)
 run('EGFR')
 assert t.locator('[data-row]').count()>0
 assert '15 篇' in t.inner_text('#sources')
 assert not errors,errors
