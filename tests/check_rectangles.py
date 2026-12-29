"""Check the optional investigation and the original Number Studies route."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'https://example.test/apps/number/number-studies/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    errors = []
    for size in (360, 1200):
        page = browser.new_page(viewport={'width':size, 'height':780}, has_touch=True)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('**/*',lambda route:route.fulfill(path=root/'number/number-studies/index.html',content_type='text/html'))
        page.set_default_timeout(2000)
        page.goto(url)
        assert page.locator('#board .cell').count()==100
        page.locator('#dots-view').click()
        assert page.locator('.dot-tile').count()==100
        page.goto(url+'?rectangles=30')
        assert page.input_value('#count')=='30'
        assert not page.is_visible('#work')
        assert page.locator('#loose circle').count()==30
        page.fill('#guess','4')
        page.press('#guess','Enter')
        assert page.locator('#array circle.leftover').count()==2
        page.tap('#save')
        assert 'another number' in page.inner_text('#feedback')
        page.press('#minus','Enter')
        page.press('#save','Space')
        assert '3 × 10' in page.inner_text('#record')
        page.select_option('#width','10')
        page.tap('#save')
        assert 'already' in page.inner_text('#feedback')
        page.select_option('#wording',index=1)
        assert '3 × 10' in page.inner_text('#record')
        page.tap('#check')
        assert 'another rectangle' in page.inner_text('#feedback')
        page.tap('#undo')
        assert page.inner_text('#record')=='Saved (0)'
        for n,total in [(30,3),(36,4),(3,0),(5,0),(6,1)]:
            if n!=30:
                page.select_option('#count',str(n))
                page.fill('#guess',str(total))
                page.tap('#prediction button')
            for k in range(1,n+1):
                page.select_option('#width',str(k))
                assert page.locator('#array circle').count()==n
                assert page.locator('#array circle.leftover').count()==n%k
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                if n%k==0:
                    page.tap('#save')
            assert page.locator('#record span').count()==total
            page.tap('#check')
            assert page.is_visible('#reason')
            page.tap('#reason summary')
            if n==36:
                assert '6 × 6' in page.inner_text('#proof').replace(chr(160),' ')
            if n==30:
                assert '2 × 15, 3 × 10, 5 × 6' in page.inner_text('#proof').replace(chr(160),' ')
                assert 'predicted 4' in page.inner_text('#feedback')
            page.tap('#again')
            assert page.input_value('#guess')==''
            assert not page.is_visible('#work')
        print(size, 'OK')
        page.close()
    assert not errors,errors
    browser.close()
