"""Check the optional investigation and the original Number Studies route."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = 'https://example.test/apps/number/number-studies/'


def check_exploration(page):
    page.goto(url+'?rectangles=12&explore=1')
    assert page.get_by_role('link', name='← Factors and divisibility').get_attribute('href')=='../../#explore-n13'
    assert page.input_value('#count')=='12'
    assert page.locator('#count option').all_inner_texts()==list(map(str, range(3,101)))
    assert not page.is_visible('#comparison')
    for label in ('A way in','Take it further'):
        summary=page.get_by_text(label,exact=True)
        summary.press('Enter')
        assert summary.evaluate('s=>s.parentElement.open')
        summary.tap()
    # Build lists independently, checking every allowed orientation in Python.
    completed={}
    for n in (12,3,6,36,60,97,100,12):
        page.select_option('#count',str(n))
        assert 'explore=1' in page.url and 'rectangles='+str(n) in page.url
        assert page.locator('#loose circle').count()==n
        page.fill('#guess','1')
        page.press('#guess','Enter')
        assert not page.is_visible('#reason')
        cases=sorted({tuple(sorted((k,n//k))) for k in range(2,n) if n%k==0})
        if cases:
            page.tap('#check')
            assert not page.is_visible('#reason')
            assert page.locator('#comparison tbody tr').count()==len(completed)
        for width,_ in cases:
            page.select_option('#width',str(width))
            page.press('#save','Enter')
        page.tap('#check')
        assert page.is_visible('#reason')
        completed[n]=len(cases)
        rows=page.locator('#comparison tbody tr')
        assert rows.evaluate_all('rs=>rs.map(r=>[+r.cells[0].textContent,+r.cells[1].textContent])')==[
            [key,completed[key]] for key in sorted(completed)]
        row=rows.nth(sorted(completed).index(n))
        assert row.locator('.dimensions span').all_inner_texts()==[f'{a} × {b}' for a,b in cases]
        assert bool(row.locator('.bar-length').evaluate('b=>b.offsetWidth'))==bool(cases)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.tap('#another')
        assert page.locator('#count').evaluate('s=>s===document.activeElement')
    page.reload()
    assert page.locator('#comparison tbody tr').count()==len(completed)
    page.goto(url+'?rectangles=30')
    assert page.locator('#count option').all_inner_texts()==['3','5','6','30','36']
    assert page.locator('#comparison').count()==0
    page.goto(url+'?rectangles=100&explore=1')
    page.tap('#clear-results')
    page.reload()
    assert not page.is_visible('#comparison')
    for invalid in ('12','2&explore=1','101&explore=1','3.5&explore=1'):
        page.goto(url+'?rectangles='+invalid)
        assert page.locator('#board .cell').count()==100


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
        check_exploration(page)
        print(size, 'OK')
        page.close()
    assert not errors,errors
    browser.close()
