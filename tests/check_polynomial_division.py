from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox','--disable-gpu'])
 page=br.new_page(viewport={'width':1100,'height':745},has_touch=True);page.set_default_timeout(3900)
 errors=[];page.on("pageerror",lambda e: errors.append(str(e)))
 path=(Path(__file__).resolve().parents[1]/'apps/algebra/polynomial-division/index.html').resolve().as_uri()
 page.goto(path)
 print(page.title(),errors,flush=True)
 page.click('#worked')
 page.tap('[data-set="1"]');page.click('#steps');page.keyboard.press('ArrowRight');page.select_option('#register','0')
 assert page.inner_text('#status').startswith('2 / ')
 page.tap('#worked')
 page.click('#resource');assert page.locator('#reference').is_visible(); page.keyboard.press('Escape')
 page.select_option('#method',label='Synthetic division')
 page.tap('#next');page.tap('#worked');assert page.locator('#feedback').is_visible()
 assert page.locator('#board').is_hidden()
 for i,box in enumerate(page.locator('#fields input').all()):box.fill(['1','-5','4'][i])
 page.tap('#check');assert page.locator('#fields input[aria-invalid=true]').count()==1
 page.locator('#fields input').nth(1).fill('5');page.tap('#check')
 assert page.inner_text('#feedback').startswith('Correct')
 page.tap('#steps');page.tap('#reveal');page.tap('#undo');page.tap('#blank')
 assert page.locator('#fields input').nth(1).input_value()=='5'
 page.set_viewport_size(dict(width=375,height=750))
 page.tap('[data-set="2"]');page.select_option('#q','4');page.evaluate("record().attempted=true")
 page.select_option('#method',label='Synthetic division');page.tap('#worked')
 for width,height,register in [(1100,745,0),(375,750,1),(840,690,2),(1440,810,1)]:
  page.select_option("#register",str(register))
  page.set_viewport_size(dict(width=width,height=height))
  result=page.evaluate('''() => {let bad=[],count=0,steps=0;for(let i=0;i<tasks.length;i++){for(let j=0;j<tasks[i].length;j++){go(i,j);record().attempted=true;for(let k=0;k<here().methods.length;k++){choice=k;make();for(let z=0;z<=current().steps.length;z++){action("steps",z);steps++;if(!z&&$('board').querySelector('.line:not(.hide)'))throw Error("blank")}const L=$('lines'),W=$('work'),B=$('board'),D=document.documentElement;
 const ov=Math.max(W.scrollWidth-W.clientWidth,W.scrollHeight-W.clientHeight,L.scrollWidth-L.clientWidth,D.scrollWidth-innerWidth,D.scrollHeight-innerHeight,$('source').scrollWidth-$('source').clientWidth);
 if(ov>1||$('board').querySelector('.line.hide:not([data-until])'))bad.push([i,j,k,ov,B.style.fontSize]);count++;action('blank',0)}}}return [count,steps,bad.slice(0,8)]}''')
  print(width,result,errors,flush=True)
  assert not result[2] and not errors
 page.goto(path+'#quadratic-0');page.reload();assert page.evaluate("group===1&&pos===0")
 assert not errors
 print('Verified the polynomial division lesson.')
 br.close()
