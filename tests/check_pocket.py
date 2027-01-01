"""Run the pocket lesson with Python Playwright, optionally against POCKET_URL."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
url=os.getenv("POCKET_URL",(ROOT/"algebra/equation-gestures/pocket.html").as_uri())

def check(browser,width,mode):
    p=browser.new_page(viewport={"width":width,"height":832},has_touch=True,reduced_motion="reduce")
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.set_default_timeout(3900)
    p.goto(url,wait_until="domcontentloaded")
    def fit():
        overflow=p.evaluate("document.documentElement.scrollWidth - innerWidth")
        assert overflow<=1,(width,overflow,p.locator('#work').inner_text()[:100])
        assert not errors,errors
    def press(key):
        b=p.locator('[data-do="'+key+'"]').last
        if mode=='keyboard':
            b.focus()
            b.press('Enter')
        elif mode=='touch': b.tap()
        else:b.click()
        fit()
    def enter(key,v):
        el=p.locator('#n'+str(key))
        el.fill(str(v))
        el.press("Enter")
        fit()
    def language(index):
        p.select_option('#lang',index=index)
        fit()
    def hint():assert p.locator('#work .hint').first.is_visible()
    p.wait_for_selector('[data-do=mix]')
    assert 'seven' not in p.inner_text('#work').lower()
    assert p.locator('.scene svg use').count()>=3
    press('mix')
    assert 'seven' not in p.inner_text('#work').lower()
    press('need0')
    hint()
    press('need1')
    press('empty')
    assert p.locator('.scene svg use').count()>=7
    enter('count',6)
    hint()
    language(0)
    assert p.input_value('#ncount')=='6'
    enter('count',7)
    press('question')
    p.click('#screen summary')
    if url.startswith('file:'):
        p.wait_for_function("document.querySelector('#film').readyState >= 2")
    assert 'Seven counters' in p.inner_text('#transcript')
    assert p.locator('#film').get_attribute('src').endswith('question.mp4')
    p.keyboard.press('Escape')
    press('page1')
    assert 'expression' not in p.inner_text('#work').lower()
    press('eq0')
    hint()
    press('eq2')
    assert 'expression' not in p.inner_text('#work').lower()
    press('made')
    assert 'expression' in p.inner_text('#work').lower()
    press('swap')
    language(2)
    assert p.locator('.side button').first.inner_text()=='7'
    press('total')
    press('page2')
    press('move2')
    hint()
    press('move0')
    hint()
    press('model1')
    press('move1')
    assert p.locator('.box').count()==0
    enter('initial',7)
    hint()
    press('reveal')
    assert '4' in p.inner_text('.box')
    press('undo')
    press('move1')
    press('model0')
    language(1)
    enter('initial',4)
    press('explanation')
    p.click('#screen summary')
    if url.startswith('file:'):
        p.wait_for_function("document.querySelector('#film').readyState >= 2")
    assert 'Four are left' in p.inner_text('#transcript')
    p.click('#screen button')
    enter('check',4)
    hint()
    enter('check',7)
    press('rule0')
    hint()
    press('rule2')
    assert 'b − a' in p.inner_text('#work')
    press('page3')
    assert p.locator('.card').count()==6
    assert not p.locator('.card .box').count()
    enter(0,11)
    press('show0')
    language(0)
    assert p.locator('#task0 .box').inner_text()=='x = 5'
    press('show0')
    for i,(add,total) in enumerate([(3,8),(4,11),(6,15),(7,17),(8,14),(9,13)]):
        assert p.locator(f'#task{i} .math').first.inner_text()==f'x + {add} = {total}'
        enter(i,total-add)
        press('show'+str(i))
        assert p.locator(f'#task{i} .box').inner_text()==f'x = {total-add}'
        language(i%3)
    assert p.locator('.tick').count()==6
    press('page4')
    press('why2')
    hint()
    press('why1')
    enter('temp',3)
    hint()
    enter('temp','−3')
    assert '−3 °C' in p.inner_text('#work')
    press('page3')
    assert p.locator('.tick').count()==6
    p.click('#restart')
    p.keyboard.press('Escape')
    assert p.locator('.tick').count()==6
    p.click('#restart')
    p.click('[value="reset"]')
    p.wait_for_selector('[data-do=mix]')
    assert 'seven' not in p.inner_text('#work').lower()
    fit()
    p.close()
    print(mode, width, 'passed')

if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for size,mode in [(1280,"mouse"),(375,"touch"),(320,"keyboard"),(768,"keyboard")]:
            check(browser,size,mode)
        browser.close()
