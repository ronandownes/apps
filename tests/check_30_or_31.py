"""Exercise the focused counters lesson and its timed self-test in Chromium."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
LESSON = 'number/number-studies/30-or-31.html'
URL = BASE + LESSON


def serve(route):
    path = urlsplit(route.request.url).path.removeprefix('/apps/')
    file = (ROOT / (path or 'index.html')).resolve()
    if file.is_relative_to(ROOT) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def check_size(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.evaluate("""() => {
        const ids=Array.from(document.querySelectorAll('[id]'),n=>n.id);
        return new Set(ids).size===ids.length;
    }""")


def stage(page, key):
    link = page.locator('.journey a[href="#'+key+'"]')
    link.press('Enter')
    expect(link).to_have_attribute('aria-current', 'step')
    check_size(page)


def lesson(page):
    for section in ['n14', 'n13']:
        page.goto(BASE + '#' + section)
        entry = page.locator('#results .activity[href="'+LESSON+'"]')
        expect(entry).to_be_visible()
    entry.tap()
    expect(page.locator('#question')).to_contain_text('30 counters or 31')
    assert page.locator('.dot:visible').count() == 30
    stage(page, 'show')
    for i, count in enumerate([12, 12, 13, 15]):
        expect(page.locator('.dot:visible')).to_have_count(count)
        if i < 3:
            page.tap('#next-example')
    page.tap('#prev-example')
    assert page.locator('.dot.loose:visible').count() == 1
    stage(page, 'read')
    assert page.locator('.example circle').count() == 40
    assert 'counterexample' in page.inner_text('#examples')
    for key, totals in [('try', [30, 31]), ('teach', [31, 35])]:
        stage(page, key)
        for total in totals:
            page.locator(f'#totals button[value="{total}"]').tap()
            valid = page.evaluate("""n=>{
                const found=new Set();
                for(let r=2;r<=Math.floor(n/2);r++) {
                    const el=document.querySelector('#rows');
                    el.value=String(r);
                    el.dispatchEvent(new Event('change'));
                    const dots=document.querySelectorAll('.dot:not([hidden])');
                    const rem=document.querySelectorAll('.dot.loose:not([hidden])').length;
                    if(dots.length!==n || rem!==n%r) throw Error('Wrong count or remainder');
                    const xy=new Set([...dots].map(d=>d.style.left+' '+d.style.top));
                    if(xy.size!==n) throw Error('Overlapping counters');
                    if(!rem) found.add(Math.min(r,n/r));
                }
                return [...found];
            }""", total)
            assert valid == {30:[2,3,5], 31:[], 35:[5]}[total]
        page.select_option('#rows','5')
        page.press('#more','Space')
        assert page.input_value('#rows')=='6'
        page.tap('#less')
        page.locator('summary').first.press('Enter')
        for wording in ('0','2','3','1'):
            page.select_option('#wording',wording)
            assert page.input_value('#rows')=='5'
            assert page.locator('.dot:visible').count()==totals[-1]
            assert page.locator('#help').evaluate('d=>d.open')
        check_size(page)
    expect(page.locator('#count')).to_have_text('5 rows of 7 · none left over')
    stage(page,'try')
    assert page.locator('.dot:visible').count()==31
    assert page.locator('.dot.loose:visible').count()==1
    stage(page,'quiz')
    page.tap('#check')
    assert 'whole number' in page.inner_text('#feedback')
    assert not page.is_visible('#reason')
    page.fill('#practice input','3')
    page.press('#practice input','Enter')
    assert 'Try again' in page.inner_text('#feedback')
    page.tap('#reason summary')
    assert '3 × 4' in page.inner_text('#reason')
    page.select_option('#wording','0')
    assert page.input_value('#practice input')=='3'
    for i,a in enumerate(['4','1','1','3','35','If both sides']):
        if i < 4:
            page.fill('#practice input',a)
        else:
            page.locator('#practice label',has_text=a).tap()
        page.tap('#check')
        expect(page.locator('#feedback')).to_contain_text('Correct')
        page.press('#check','Enter')
    assert '5 of 6' in page.inner_text('#practice')
    page.tap('#restart')
    page.select_option('#wording','1')
    stage(page,'test')


def clock_and_reload(page):
    assert page.is_visible('.ghost')
    assert page.locator('#exam input,#exam #item-title,#exam #time').count()==0
    assert page.locator('.ghost').get_attribute('aria-hidden')=='true'
    page.select_option('#minutes','10')
    page.clock.fast_forward(65000)
    assert page.is_visible('#start')
    assert page.locator('#time').count()==0
    page.press('#start','Enter')
    expect(page.locator('#time')).to_have_text('10:00')
    assert not page.is_visible('#help')
    assert page.locator('header a:not([inert])').count()==0
    page.fill('#exam input','-9')
    assert page.inner_text('#answered')=='0 of 5 answered'
    assert page.is_visible('#invalid')
    page.fill('#exam input','9')
    assert not page.is_visible('#invalid')
    page.tap('#next')
    page.select_option('#wording','3')
    assert page.inner_text('#answered')=='1 of 5 answered'
    page.clock.fast_forward(65000)
    assert page.inner_text('#time').startswith('08:5')
    page.reload()
    expect(page.locator('#next')).to_be_visible()
    assert page.inner_text('#time').startswith('08:5')
    page.evaluate("location.hash='read'")
    expect(page.locator('.journey [aria-current]')).to_have_attribute('href','#test')
    expect(page.locator('#exam')).to_be_visible()
    page.tap('#previous')
    assert page.input_value('#exam input')=='9'
    page.tap('#finish')
    assert '4 questions' in page.inner_text('#item')
    page.tap('#return')
    check_size(page)
    page.clock.fast_forward(540000)
    expect(page.locator('#exam')).to_contain_text('Time is up')
    assert page.locator('#exam input,#time').count()==0
    assert page.locator('.review').count()==5
    page.reload()
    expect(page.locator('#new-test')).to_be_visible()
    page.tap('#new-test')
    assert page.is_visible('.ghost') and page.locator('#review').count()==0
    stage(page,'quiz')
    assert page.input_value('#practice input')==''


def marking(page, variant):
    # Independent answers for each form. The last choice always needs the area bound.
    answers=[['6','1','2','21','36'],['7','4','4','25','49'],
             ['8','2','3','27','49'],['9','3','2','33','49']][variant]
    page.goto('about:blank')  # full visit, independent of any previous time choice
    page.goto(URL+'#test')
    page.evaluate('v=>{Math.random=()=>v}',(variant+.5)/4)
    page.tap('#start')
    expect(page.locator('#time')).to_have_text('05:00')
    for i, answer in enumerate(answers):
        if i < 3:
            page.fill('#exam input',answer)
        else:
            page.locator('#exam label',has_text=answer).tap()
        page.select_option('#wording',str((variant+i)%4))
        assert not page.locator('#exam .working').count()
        assert 'answered' in page.inner_text('#answered')
        check_size(page)
        if i < 4:
            page.tap('#next')
    assert page.inner_text('#answered')=='5 of 5 answered'
    page.tap('#finish')
    page.tap('#submit')
    expect(page.locator('#exam h1')).to_contain_text('5 out of 5')
    assert page.locator('.review').count()==5
    assert not page.is_visible('#time')
    assert page.locator('header [inert]').count()==0
    page.tap('#new-test')
    page.tap('#start')
    assert not page.locator('#review').count()
    page.tap('#finish')
    page.tap('#submit')
    expect(page.locator('#exam h1')).to_contain_text('0 out of 5')


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        for i,width in enumerate([360,1203,320,768]):
            errors=[]
            p=browser.new_page(viewport={'width':width,'height':700},has_touch=True,reduced_motion='reduce')
            p.route('**/*',serve)
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.set_default_timeout(4500)
            if i<2:
                p.clock.install()
                lesson(p)
                clock_and_reload(p)
                p.evaluate('sessionStorage.clear()')
            marking(p,i)
            assert not errors,errors
            print(f'Passed {width}px and form {i+1}',flush=True)
            p.close()
        browser.close()
