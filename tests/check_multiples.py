"""Run locally with Python Playwright. Set CHROMIUM to override the browser."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
STEPS = BASE + 'apps/number/skip-counting-lcm/'
GROUPS = STEPS + 'groups.html'
BOOK = '/maths-book-pretext/number-multiples-foundations.html'


def serve(route):
    url = urlsplit(route.request.url)
    if url.hostname == 'example.test' and url.path.startswith('/apps/'):
        path = ROOT / url.path.removeprefix('/apps/')
        if path.is_dir():
            path /= 'index.html'
        if path.is_file():
            route.fulfill(path=path)
            return
    route.abort()


def check_links(page):
    for step, expected in [('1.4', GROUPS), ('2.1', GROUPS), ('2.1', STEPS), ('2.4', STEPS)]:
        page.goto(BASE + '#' + step)
        links = page.locator('#results .activity').evaluate_all('links => links.map(a => a.href)')
        assert links.count(expected) == 1, (step, expected)
    # The book uses year and strand numbering. Keep previous references searchable.
    for term in ('N21.1', 'N20.1', 'recognising multiples'):
        page.fill('#search', term)
        page.wait_for_selector('#results a[href$="skip-counting-lcm/groups.html"]')
    page.goto(GROUPS)
    assert page.locator(f'a[href="{BOOK}"]').is_visible()
    page.locator('footer a').tap()
    page.wait_for_url(STEPS + '?mode=skip&step=3&steps=4')
    assert page.locator(f'a[href="{BOOK}"]').is_visible()
    page.locator('a[href="groups.html"]').click()
    page.wait_for_url(GROUPS)


def check_explore(page):
    page.goto(GROUPS)
    assert page.inner_text('#sum') == '4 × 3 = 12'
    assert page.locator('#picture .label').all_inner_texts() == ['3', '6', '9', '12']
    page.locator('#more').tap()
    assert page.inner_text('#sum') == '4 × 3 + 1 = 13'
    assert '13 is not a multiple of 3' in page.inner_text('#explanation')
    assert page.locator('.partial .gap').count() == 2
    page.locator('#less').press('Enter')
    page.select_option('#size', '4')
    assert page.inner_text('#sum') == '3 × 4 = 12'
    page.locator('#empty').press('Space')
    assert page.inner_text('#sum') == '0 × 4 = 0'
    assert '0 is a multiple of 4' in page.inner_text('#explanation')
    assert page.locator('#less').is_disabled()
    page.locator('#add').tap()
    assert page.inner_text('#sum') == '1 × 4 = 4'
    page.locator('#reset').click()
    assert page.inner_text('#sum') == '4 × 3 = 12'

    # Compare every picture and running total with independent integer division.
    page.click('#empty')
    for n in range(25):
        if n:
            page.locator('#more').press('Enter')
        for size in range(2, 7):
            page.select_option('#size', str(size))
            groups, left = divmod(n, size)
            labels = [str(size * i) for i in range(1, groups + 1)]
            if left:
                labels.append(f'+{left}')
            assert page.locator('#picture .label').all_text_contents() == labels
            assert page.locator('#picture .dot:not(.gap)').count() == n
            assert page.locator('.partial .dot:not(.gap)').count() == left
            assert page.locator('#add').is_disabled() == (n + size > 24)
            assert page.get_attribute('#picture', 'aria-label')
    assert page.locator('#more').is_disabled()


def check_model_and_quiz(page):
    page.goto(GROUPS)
    page.locator('#model').tap()
    assert page.locator('#back').is_disabled()
    page.locator('#forward').press('Enter')
    page.locator('#back').press('Space')
    for n, word in [(3, 'equal groups'), (9, 'nine'), (12, 'product'),
                    (12, 'factor'), (13, 'left over'), (15, 'multiple')]:
        assert page.locator('#picture .dot:not(.gap)').count() == n
        assert word in page.inner_text('#explanation').lower()
        page.locator('#forward').press('Enter')
    assert page.get_attribute('#quiz', 'aria-pressed') == 'true'
    for answer, after in [('16', 16), ('12 is a multiple of 4.', 12), ('4', 20),
                          ('0 is a multiple of 4 because 0 × 4 = 0.', 0)]:
        # Options are shuffled. Both distractors must allow a retry in place.
        options = page.locator('#answers button')
        question = page.inner_text('#question')
        hints = set()
        for option in options.all():
            if option.inner_text() != answer:
                option.tap()
                hints.add(page.inner_text('#feedback'))
                assert page.inner_text('#question') == question
                assert page.locator('#next').is_hidden()
        assert len(hints) == 2 and all(len(hint) > 20 for hint in hints)
        page.locator('#answers').get_by_role('button', name=answer, exact=True).press('Enter')
        assert page.inner_text('#feedback').startswith('Yes.')
        assert page.locator('#picture .dot:not(.gap)').count() == after
        assert page.locator('#answers button:disabled').count() == 3
        page.locator('#next').tap()
    assert '18' in page.inner_text('#question')
    page.locator('#next').tap()
    assert page.locator('#picture .dot:not(.gap)').count() == 20
    assert '25' in page.locator('#answers button').all_inner_texts()
    assert not page.inner_text('#feedback')
    page.locator('#explore').click()
    assert page.inner_text('#sum') == '4 × 3 = 12'


def check_practice(page):
    def answer(value):
        page.fill('#answer', str(value))
        page.press('#answer', 'Enter')
        return page.inner_text('#feedback')

    page.goto(STEPS + '?mode=skip&step=3&steps=4')
    assert page.locator('.number').all_inner_texts() == ['3', '6', '9', '12']
    assert page.locator('.dot').count() == 12
    page.locator('#dots').tap()
    assert page.locator('.dot').count() == 0
    assert 'positive' in answer(0)
    assert '12 + 3' in answer(12)
    assert '12 + 3 = 15' in answer(15)
    page.locator('#next').press('Enter')
    assert page.input_value('#step') == '4'
    assert not page.inner_text('#feedback')

    page.goto(STEPS + '?mode=common&a=2&b=3&steps=6')
    rows = page.locator('.row')
    for i, size in enumerate([2, 3]):
        row = rows.nth(i).locator('.number')
        assert row.all_inner_texts() == [str(size * x) for x in range(1, 7)]
        row.nth(6 // size - 1).tap()
    assert page.input_value('#answer') == '6'
    page.click('#quiz button.primary')
    assert '6' in page.inner_text('#found')
    assert 'already' in answer(6)
    assert 'leaves 2' in answer(8)
    assert '6 × 2 = 4 × 3 = 12' in answer(12)

    page.goto(STEPS + '?mode=lcm&a=4&b=6&steps=2')
    assert page.input_value('#steps') == '2'
    assert 'earlier' in answer(24)
    assert '3 × 4 = 2 × 6 = 12' in answer(12)
    assert page.locator('.number.lowest').all_inner_texts() == ['12', '12']
    page.select_option('#compare', '3')
    page.select_option('#c', '5')
    assert 'leaves 2' in answer(12)
    assert '15 × 4 = 10 × 6 = 12 × 5 = 60' in answer(60)
    assert page.locator('.number.lowest').count() == 3


def check_layout(page):
    for width in (320, 390, 768, 1280):
        page.set_viewport_size(dict(width=width, height=800))
        page.goto(GROUPS)
        page.select_option('#size', '2')
        for _ in range(6):
            page.locator('#add').tap()
        assert page.locator('.stack').count() == 12
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#picture').evaluate('el => el.scrollWidth <= el.clientWidth')
        page.goto(STEPS + '?mode=common&a=2&b=3&steps=6')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(has_touch=True)
        page.set_default_timeout(4000)
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for check in (check_links, check_explore, check_model_and_quiz, check_practice, check_layout):
            check(page)
            assert not errors, errors
            print(check.__name__, 'passed')
        browser.close()
