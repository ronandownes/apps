"""Browser regression checks for the maintained factor-tree activity.

Run: CHROMIUM_PATH=/usr/bin/chromium python3 tests/check_factor_trees.py
Requires Python Playwright and Chromium.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
APP=(ROOT/'number/factor-trees/index.html').as_uri()

def test(page):
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(APP)
    def split(d):
        if 2 <= d <= 10:
            page.locator(f'[data-divisor="{d}"]').click()
        else:
            page.locator('#divisor').fill(str(d))
            page.locator('#divisor-form button').click()
    def leaf_count(key):
        return page.locator(f'#tree-{key} button.node').count()
    def selected(v, key):
        assert page.locator('#selected-title').inner_text() == f'Selected: {v} · Tree {key}'
    def start(v):
        page.locator('#number').fill(str(v))
        page.locator('#number-form button').click()
    selected(360,'A')
    split(7)
    assert leaf_count('A')==leaf_count('B')==1
    assert 'Remainder 3' in page.locator('#feedback').inner_text()
    for d,v in [(2,180),(2,90),(2,45)]:
        split(d);selected(v,'A')
    split(2)
    assert leaf_count('A')==4 and 'Remainder 1' in page.locator('#feedback').inner_text()
    split(3);selected(15,'A')
    split(3);selected(360,'B')
    assert page.locator('#leaves-A strong').inner_text()=='360 = 2 × 2 × 2 × 3 × 3 × 5'
    split(10);selected(10,'B')
    split(2);selected(36,'B')
    split(4);selected(4,'B')
    split(2);selected(9,'B')
    split(3)
    assert page.locator('#leaves-A strong').inner_text()==page.locator('#leaves-B strong').inner_text()
    assert page.locator('#comparison-results').is_visible()
    page.locator('#different').click()
    assert 'Look again' in page.locator('#compare-feedback').inner_text()
    assert page.locator('#theorem').is_hidden()
    page.locator('#same').click()
    assert page.locator('#theorem').is_visible()
    assert page.locator('#power-form').inner_text()=='360 = 23 × 32 × 5'
    for r in ['0','1','3','2']:
        page.locator('#register').select_option(r)
        assert page.locator('#theorem').is_visible() and leaf_count('A')==leaf_count('B')==6
    page.locator('#undo').click()
    assert page.locator('#comparison-results').is_hidden() and leaf_count('B')==5
    split(3)
    assert page.locator('#comparison-results').is_visible()
    assert page.locator('#theorem').is_hidden()
    # Mobile, touch and keyboard use. The remainder is visibly above the rectangle.
    page.set_viewport_size({'width':360,'height':800})
    page.locator('[data-start="12"]').tap()
    page.locator('[data-divisor="5"]').press('Enter')
    assert leaf_count('A')==1 and 'Remainder 2' in page.locator('#feedback').inner_text()
    assert page.locator('.counter-grid.extra .dot').count()==2
    assert page.locator('.counter-grid:not(.extra) .dot').count()==10
    extra=page.locator('.counter-grid.extra').bounding_box()
    main=page.locator('.counter-grid:not(.extra)').bounding_box()
    assert extra['y']+extra['height'] < main['y']
    page.locator('[data-divisor="4"]').tap();selected(4,'A')
    page.locator('[data-divisor="2"]').press('Space');selected(12,'B')
    page.locator('[data-divisor="2"]').tap();selected(6,'B')
    page.locator('[data-divisor="2"]').tap()
    assert page.locator('#comparison-results').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    # Prime and unit: no invalid or trivial branches.
    page.locator('[data-start="11"]').tap();split(2);split(11)
    assert leaf_count('A')==1 and 'trivial factor pair' in page.locator('#feedback').inner_text()
    assert '11 is prime' in page.locator('#feedback').inner_text()
    page.locator('[data-start="1"]').tap();split(1);split(2)
    assert leaf_count('A')==1 and 'neither prime nor composite' in page.locator('#leaves-A').inner_text().lower()
    # Alternate manual divisor and boundary.
    start(9999);split(101);selected(99,'A')
    assert page.locator('#tree-A button.node[data-value="101"]').count()==1
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#exit-answer').fill('2 × 3 × 7');page.locator('#exit-form button').click()
    assert '42, not 84' in page.locator('#exit-feedback').inner_text()
    page.locator('#exit-answer').fill('4 × 3 × 7');page.locator('#exit-form button').click()
    assert 'composite' in page.locator('#exit-feedback').inner_text()
    page.locator('#exit-answer').fill('7 * 2 * 3 * 2');page.locator('#exit-form button').click()
    assert 'Correct!' in page.locator('#exit-feedback').inner_text()
    assert not errors,errors
    print('Factor tree browser checks passed: 360 alternate routes, rejection, undo, 4 registers, mobile, touch, keyboard, 1, 11, 9999, and exit check.')

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page=browser.new_page(viewport={'width':1200,'height':900},has_touch=True)
        test(page)
        browser.close()
