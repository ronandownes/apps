"""Junior Cycle course order, direct links and mobile navigation."""
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'


def serve(route):
    path = urlsplit(route.request.url).path.removeprefix('/apps/')
    file = ROOT / (path + 'index.html' if not path or path.endswith('/') else path)
    if file.is_file() and ROOT in file.resolve().parents:
        route.fulfill(path=file)
    else:
        route.abort()


def check(page):
    page.goto(BASE + '#jc-sections')
    keys = page.locator('.course-row').evaluate_all('rows => rows.map(a => a.dataset.key)')
    assert len(set(keys)) == len(keys) >= 80
    assert keys[12] == 'n13' and keys[31] == 'n32'
    seen = []
    for step in (2, 3, 4, 5):
        page.goto(BASE + '#' + str(step))
        sections = page.locator('.section-block')
        ids = sections.evaluate_all('ss => ss.map(s => s.dataset.section)')
        seen.extend(ids)
        assert [k for k in keys if k in ids] == ids
        assert sections.evaluate_all("""ss => ss.every(s =>
            s.querySelector('h3 a').hash === '#' + s.dataset.section &&
            (s.querySelector('.activity') || s.querySelector('.think')))""")
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert sorted(seen) == sorted(keys)
    page.goto(BASE + '#all')
    app_keys = page.locator('.activity[data-section]').evaluate_all(
        'links => links.flatMap(a=>a.dataset.section.split(" "))')
    assert set(app_keys) <= set(keys)
    print(f'{len(keys)} sections, {len(set(app_keys))} with activity links.')
    page.goto(BASE + '#2')
    page.locator('.jumpbar select').select_option('n13')
    assert page.url.endswith('#n13')
    assert page.locator('.references a').first.get_attribute('href').endswith('/looking-factors.html')
    assert page.locator('.references a').last.get_attribute('href').endswith('Maths-JC-O-2025.pdf#page=10')
    page.locator('a.activity[href*="rectangles=30"]').press('Enter')
    assert page.input_value('#count') == '30'
    page.locator('a[href="../../#n13"]').tap()
    assert page.locator('#heading').inner_text() == 'Factors, multiples and divisibility'
    page.locator('.switcher a').last.tap()
    assert page.locator('.outcome h3').count() == 5
    page.go_back()
    assert page.url.endswith('#n13')
    page.fill('#search','section 32')
    assert 'subtracting fractions' in page.inner_text('#heading')
    page.fill('#search','n3')
    assert page.locator('.section-block').count() == 1
    page.fill('#search','section 35')
    assert page.locator('[data-section="n35"]').count()
    page.goto(BASE+'#n32')
    page.get_by_text('Compare fractions',exact=True).tap()
    assert page.locator('#topic option:checked').inner_text().startswith('Compare')
    for key, title in [('equivalent','Equivalent'), ('add','Addition'), ('multiply','Products'),
                       ('divide','Division'), ('unknown','Time in words')]:
        page.goto(BASE+'number/fractions/practice/?start='+key)
        assert page.locator('#topic option:checked').inner_text().startswith(title)
    for key, part in [('circle','diameter'), ('triangle','triangle'), ('garden','grass'),
                      ('discount','coat'), ('markup','markup'), ('interest','100'), ('ratio','Find x')]:
        page.goto(BASE+'algebra/second-year-practice/?start='+key)
        assert part in page.inner_text('#problem'), (key,page.inner_text('#problem'))
    page.goto(BASE+'#2')
    if page.is_visible('#toggle'):
        page.tap('#toggle')
        page.locator('#contents a[data-key="jc-sections"]').tap()
        page.locator('a[data-key="af29"]').tap()
        assert 'equations' in page.inner_text('#heading')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


def check_questions(page):
    page.goto(BASE + '#jc-sections')
    keys = page.locator('.course-row').evaluate_all('rows => rows.map(a => a.dataset.key)')
    page.get_by_role('link', name='Focused', exact=True).press('Enter')
    assert page.url.endswith('#focused')
    assert page.locator('.section-block').evaluate_all(
        'rows => rows.map(row => row.dataset.section)') == keys
    questions = page.locator('.section-block .activity small')
    assert questions.first.is_visible()
    assert all(q.endswith('?') for q in questions.all_text_contents())
    assert page.locator('.section-block').evaluate_all("""rows => rows.every(row => {
        const links = Array.from(row.querySelectorAll('a.activity'));
        return links.length ? links.every(a => a.dataset.section.split(' ').includes(row.dataset.section))
          && new Set(links.map(a => a.href)).size === links.length : Boolean(row.querySelector('.think'));
    })""")
    page.locator('#descriptions').uncheck()
    assert not questions.first.is_visible()
    page.locator('.switcher a', has_text='Open-ended').tap()
    assert page.url.endswith('#explore')
    open_rows = page.locator('.section-block')
    opened = open_rows.evaluate_all('rows => rows.map(row => row.dataset.section)')
    assert [key for key in keys if key in opened] == opened
    assert {key.rstrip('0123456789') for key in opened} == {'n', 'gt', 'af', 'sp'}
    assert open_rows.evaluate_all("""rows => rows.every(row =>
        row.querySelector('.activity small').textContent.endsWith('?') &&
        row.querySelectorAll('details:not([open])').length === 2)""")
    assert questions.first.is_visible()
    page.locator('.jumpbar select').select_option('explore-n13')
    assert page.url.endswith('#explore-n13')
    page.locator('summary', has_text='A way in').press('Enter')
    assert page.locator('.supports details p').first.is_visible()
    assert not page.locator('.supports details p').last.is_visible()
    page.locator('summary', has_text='Take it further').tap()
    assert page.locator('.supports details p').last.is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#results .activity').tap()
    assert page.input_value('#count') == '12'
    assert page.locator('#count option').count() == 98
    page.locator('a[href="../../#explore-n13"]').tap()
    page.locator('.switcher a', has_text='Focused').tap()
    assert page.url.endswith('#n13')
    assert not questions.first.is_visible()
    page.locator('#descriptions').check()
    assert questions.first.is_visible()
    assert '30 counters' in questions.first.inner_text()
    print(f'{len(opened)} investigations, support, extension and focused questions passed.')


def check_starts(page):
    for start, label in [('shaded', 'Shaded'), ('line', 'Number line'), ('subtract', 'Subtraction'),
                         ('units', 'Compare quantities'), ('brackets', 'Brackets first')]:
        page.goto(BASE + 'number/fractions/practice/?start=' + start)
        assert page.locator('#topic option:checked').inner_text().startswith(label)
    page.goto(BASE + 'number/predecessor-successor/?domain=integers')
    assert page.is_checked('#integers') and page.inner_text('#current') == '0'
    page.locator('#left').press('Enter')
    assert page.inner_text('#current') == '−1'
    page.goto(BASE + 'number/predecessor-successor/')
    assert page.is_checked('#natural') and page.inner_text('#current') == '8'
    for mode in ('watch', 'read', 'mark', 'tree', 'choices'):
        page.goto(BASE + 'number/keeping-track/#' + mode)
        page.wait_for_function('m => document.querySelector("#level").value === m', arg=mode)
    for start, button in [('quantity', 'sq'), ('dots', 's1'), ('pairs', 's2'), ('three', 's3')]:
        page.goto(BASE + 'number/stick-tally/?stage=' + start)
        assert page.locator('#'+button).get_attribute('aria-current') == 'step'
        assert page.inner_text('.intro').endswith('?')
    for n, size in [(12, 4), (13, 3), (12, 3)]:
        page.goto(BASE + f'number/dot-studies/?n={n}&size={size}&predict=1')
        assert page.input_value('#number') == str(n) and page.input_value('#size') == str(size)
        assert not page.is_visible('#sentence')
        page.locator('#reveal').tap()
        assert page.is_visible('#sentence')
    page.goto(BASE + 'apps/number/skip-counting-lcm/?mode=lcm')
    assert page.locator('#lcm').get_attribute('aria-pressed') == 'true'
    for task, title in [('coordinates', 'Reading coordinates'), ('brackets', 'Linear equations with brackets'),
                        ('sim-easy', 'Simultaneous equations'), ('quadratic-factor', 'Quadratics')]:
        # A fresh visit, as if opened from the catalogue.
        page.goto(BASE + '#focused')
        page.locator('.activity[href="maths-revision-foundations/#'+task+'"]').tap()
        assert page.inner_text('#title').startswith(title)
    print('Focused entry points passed.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        for width in [1280,360]:
            page = browser.new_page(has_touch=True,viewport=dict(width=width,height=800))
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.route('**/*',serve)
            page.set_default_timeout(3000)
            check(page)
            check_questions(page)
            check_starts(page)
            assert not errors, errors
            print(f'Passed at {width}px.')
            page.close()
        browser.close()
