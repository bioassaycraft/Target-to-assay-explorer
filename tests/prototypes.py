from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__("os").getenv("CHROME"))
 for m in ['A','B']:
  t=b.new_page(offline=True)
  t.on('pageerror',lambda e:print(e))
  t.goto(Path('Explorer'+('' if m=='A' else '-B')+'.html').resolve().as_uri())
  for w in [1366,1440,1920,390]:
   t.set_viewport_size({'width':w,'height':768})
   t.wait_for_timeout(100);assert t.locator("aside").is_visible()==(w>=930 and m=="B")
   assert t.evaluate("document.documentElement.scrollWidth")<=w;print(m,w,t.evaluate('document.documentElement.scrollWidth'),t.locator('aside').is_visible())
   if w==1366:t.screenshot(path='/tmp/'+m+'.png')
  t.wait_for_timeout(200);t.locator('.drug[data-row]').nth(1).click(timeout=2000)
  print(t.inner_text('aside')[:50])
  t.keyboard.press('Escape');t.click('form button')
  t.wait_for_function("!document.querySelector('#sources').innerText.includes('查询中')")
  print(t.inner_text('#sources'))
  assert t.inner_text("#sources").count("未取得数据")==3
