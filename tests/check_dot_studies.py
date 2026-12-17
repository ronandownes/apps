"""Run with Playwright and Chromium. Tests use the local pages only."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
DOTS = BASE + 'number/dot-studies/'
DIGITS = BASE + 'number/first-digits/'


def serve(route):
    path = urlsplit(route.request.url).path.removeprefix('/apps/')
    file = ROOT / (path + 'index.html' if not path or path.endswith('/') else path)
    if file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def check_links(page):
    for step in ('1.4', '2.1'):
        page.goto(BASE + '#' + step)
        paths = page.locator('#results .activity').evaluate_all('links => links.map(a=>a.href)')
        assert paths.index(DOTS) < paths.index(BASE + 'number/dot-match/')
        assert DIGITS in paths
    page.goto(BASE + 'number/count-them/?start=question')
    assert page.locator('a[href="../first-digits/"]').is_visible()
    page.locator('a[href="../dot-studies/"]').click()
    assert page.url == DOTS
    assert page.locator('a[href="/maths-book-pretext/looking-dot-studies.html"]').is_visible()
    assert page.locator('a[href="/learning-outcomes/?subject=jc-maths#U.4"]').is_visible()
    assert page.locator('a[href="../dot-match/"]').is_visible()


def check_four(page):
    page.goto(DOTS)
    assert page.text_content('#expression') == '4 = 3 + 1'
    assert 'prime' not in page.inner_text('body').lower()
    page.goto(DOTS + '?n=4')  # The book opens directly on the editable row.
    assert page.locator('#row .dot:visible').count() == 4
    cuts = page.locator('.cut')
    cuts.nth(0).tap()
    assert page.text_content('#expression') == '4 = 1 + 3'
    page.locator('#ways summary').click()
    choices = page.locator('#choices button')
    assert choices.all_text_contents() == ['4', '3 + 1', '2 + 2', '2 + 1 + 1', '1 + 1 + 1 + 1']
    assert choices.nth(1).get_attribute('aria-pressed') == 'true'
    cuts.nth(0).press('Enter')
    assert page.text_content('#expression') == '4'
    page.locator('#another').press('Space')
    assert page.text_content('#expression') == '4 = 3 + 1'
    page.locator('#another').tap()
    assert page.text_content('#expression') == '4 = 2 + 2'
    page.locator('#equal').tap()
    assert page.text_content('#expression') == '4 = 2 × 2'
    assert page.locator('#connection').is_hidden()
    page.locator('#bridge').tap()
    assert page.inner_text('#repeated') == '4 = 2 + 2'
    page.locator('#smaller').tap()
    assert page.text_content('#expression') == '4 = 4 × 1'
    assert page.text_content('#repeated') == '4 = 1 + 1 + 1 + 1'
    page.locator('#turn').tap()
    assert page.text_content('#expression') == '4 = 1 × 4'
    page.locator('#ways summary').click()
    assert choices.all_text_contents() == ['4 × 1', '2 × 2', '1 × 4']
    page.select_option('#size','2')
    page.locator('#more').tap()
    assert page.text_content('#expression') == '5 = (2 × 2) + 1'
    assert page.text_content('#repeated') == '5 = 2 + 2 + 1'
    assert page.locator('#array .remainder').count() == 1
    assert '5 is prime' in page.inner_text('#conclusion')
    page.locator('#split').tap()
    assert page.locator('#connection').is_hidden()
    assert page.text_content('#expression') == '5 = 2 + 2 + 1'
    page.locator('#compare summary').click()
    assert '2 + 2 + x = 5' in page.inner_text('#algebra')
    assert page.locator('#bar span').all_text_contents() == ['2', '2', '1']


def check_patterns(page):
    page.goto(DOTS + '?n=7')
    assert page.text_content('#expression') == '7 = 5 + 2'
    page.locator('#cover').tap()
    page.locator('#array').tap()
    assert page.locator('#sentence').is_hidden()
    page.locator('#reveal').press('Enter')
    assert page.locator('#sentence').is_visible()
    assert page.text_content('#expression') == '7 = 3 + 1 + 3'
    page.locator('#previous').press('Enter')
    assert page.text_content('#expression') == '7 = 5 + 2'
    page.locator('[data-view="blocks"]').tap()
    assert page.text_content('#expression') == '7 = 4 + 3'
    page.locator('[data-view="mirror"]').tap()
    page.locator('#equal').tap()
    assert page.text_content('#expression') == '7 = (2 × 3) + 1'
    page.locator('#array').press('Space')
    assert 'column' in page.inner_text('#words')
    assert page.text_content('#expression') == '7 = (2 × 3) + 1'
    page.locator('#split').tap()
    assert page.text_content('#expression') == '7 = 3 + 1 + 3'

    # Check every rotation, including long diagonals. The part indices
    # must account for the exact number of dots in each addend.
    for n in range(1, 21):
        pictures = page.evaluate('''n => arrangements(n).map(p =>
            ({list:p.list, ...fit(p.points, 210, 180)}))''', n)
        assert pictures
        for picture in pictures:
            points, diameter = picture['positions'], picture['d']
            assert len(points) == n and diameter > 0
            for index, count in enumerate(picture['list']):
                assert sum(p[2] == index for p in points) == count
            for i, (x, y, _) in enumerate(points):
                assert min(x, y, 210-x, 180-y) >= diameter/2
                assert all((x-u)**2 + (y-v)**2 >= diameter**2 for u, v, _ in points[:i]), (n, picture)


def check_investigation(page):
    page.goto(DOTS)
    page.locator('#explore summary').tap()
    page.locator('#try-seven').tap()
    assert page.text_content('#expression') == '7 = (2 × 3) + 1'
    page.goto(DOTS + '?n=7&size=3')
    page.locator('#bridge').tap()
    for n, product in [(7, '(2 × 3) + 1'), (8, '(2 × 3) + 2'), (9, '3 × 3')]:
        if n > 7:
            page.locator('#more').tap()
        assert page.text_content('#expression') == f'{n} = {product}'
        assert page.text_content('#repeated') == f'{n} = 3 + 3 + {n-6}'
        assert page.locator('#array .remainder').count() == n % 3
    page.locator('#bridge').tap()
    assert page.locator('#connection').is_hidden()
    page.locator('#investigate > summary').tap()
    assert '9 is composite' in page.inner_text('#finding')
    page.select_option('#number', '1')
    assert 'neither prime nor composite' in page.inner_text('#challenge')
    page.select_option('#number', '11')
    trials = page.locator('#trials button')
    trials.first.tap()
    assert '11 is prime' not in page.inner_text('#finding')
    trials.last.tap()
    assert '11 is prime' in page.inner_text('#finding')
    page.select_option('#size', '2')
    page.select_option('#number', '9')
    assert trials.count() == 2  # Include 3 itself, the square root.
    assert '9 is composite' not in page.inner_text('#finding')
    trials.last.tap()
    assert '9 is composite' in page.inner_text('#finding')


def check_range(page):
    page.goto(DOTS)
    # Verify all 2,713 partitions against known counts, also checking
    # positivity, order, uniqueness and the represented number.
    counts = [1,2,3,5,7,11,15,22,30,42,56,77,101,135,176,231,297,385,490,627]
    for n, count in enumerate(counts, 1):
        ps = page.evaluate('n => partitions(n)', n)
        assert len(ps) == len(set(map(tuple, ps))) == count
        assert all(min(p) >= 1 and sum(p) == n and p == sorted(p, reverse=True) for p in ps)
    page.select_option('#number','20')
    page.locator('#ways summary').click()
    page.locator('#forward').click()
    assert page.inner_text('#range') == '11–20 of 627'
    page.locator('#choices button').first.tap()
    assert page.text_content('#expression') == '20 = ' + page.locator('#choices button').first.text_content()
    page.select_option('#number','1')
    page.locator('#equal').click()
    page.locator('#ways summary').click()
    assert 'neither prime nor composite' in page.inner_text('#conclusion')
    for n in range(1,21):
        page.select_option('#number',str(n))
        expected = [f'{n//s} × {s}' for s in range(1,n+1) if n%s==0]
        assert page.locator('#choices button').all_text_contents() == expected
        for size in range(1,n+1):
            page.select_option('#size',str(size))
            assert page.locator('#array .dot').count() == n
            assert page.locator('#array .remainder').count() == n % size
            assert f'{n//size} × {size}' in page.text_content('#expression')


def check_digits(page):
    page.goto(DIGITS)
    for count in (99,100,1000):
        page.locator(f'[data-size="{count}"]').tap()
        for col, values in enumerate((range(1,count+1), (2**i for i in range(count))), 2):
            first = [str(x)[0] for x in values]
            assert page.locator(f'tbody td:nth-child({col}) span').all_text_contents() == [
                str(first.count(str(i))) for i in range(1,10)]
    page.locator('#law').check()
    assert page.locator('tbody .prediction').first.inner_text() == '30.1%'
    assert page.locator('tbody .prediction').last.inner_text() == '4.6%'


def check_layout(page):
    for width in [320,390,768,1280]:
        page.set_viewport_size(dict(width=width,height=780))
        page.goto(DOTS+'?n=20')
        assert page.locator('#array .dot:visible').count() == 20
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('#edit').tap()
        page.locator('#reset').tap()
        page.locator('#compare summary').tap()
        for i in range(19):
            page.locator('.cut').nth(i).tap()
        assert page.locator('#bar span').count()==20
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('#equal').tap()
        page.locator('#bridge').tap()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.select_option('#size', '19')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.goto(DIGITS)
        page.locator('#law').check()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(has_touch=True)
        page.set_default_timeout(4000)
        page.route('**/*',serve)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for check in (check_links, check_four, check_patterns, check_investigation,
                      check_range, check_digits, check_layout):
            check(page)
            assert not errors, errors
            print(check.__name__, 'passed')
        browser.close()
