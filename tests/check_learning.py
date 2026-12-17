"""Run with Playwright and (optionally) CHROMIUM_PATH set to a local Chromium."""
import os
import re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
LESSON = BASE + 'apps/retrieval-practice/'


def serve(route):
    path = urlparse(route.request.url).path
    if not path.startswith('/apps/'):
        return route.abort()
    file = ROOT / path.removeprefix('/apps/')
    if file.is_dir():
        file = file / 'index.html'
    route.fulfill(path=file)


def fits(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.url


def check_lesson(page):
    page.goto(BASE)
    for query in ('metacognition', 'Polya', 'recall and defend', 'Terence Tao'):
        page.fill('#search', query)
        assert page.locator('#results a[href="apps/retrieval-practice/"]').count() == 1
    page.locator('a.learn').tap()
    page.wait_for_url(LESSON)
    fits(page)
    for guess, style in [('21', 'hint'), ('20', 'right')]:
        page.fill('#guess', guess)
        page.press('#guess', 'Enter')
        assert page.is_visible('#guess-reply.' + style)
    page.tap('#ends button:first-child')
    assert page.is_visible('#ends-reply.hint')
    page.tap('#ends button:nth-child(2)')
    assert page.is_visible('#ends-reply.right')
    page.tap('#next')
    for n in range(1, 4):
        page.tap(f'#cases button:nth-child({n})')
        term = ('x' if n == 1 else f'{n}x')
        assert page.locator('#simple .cross').all_text_contents() == [term, term]
        assert f'{2*n}x' in page.inner_text('#simple')
        fits(page)
    page.tap('#next')
    for value, expected in [('10', 'hint'), ('20', 'right')]:
        page.fill('#coefficient', value)
        page.press('#coefficient', 'Enter')
        assert page.is_visible('#middle-reply.' + expected)
    page.tap('#change-sign')
    assert page.input_value('#coefficient') == ''
    page.fill('#coefficient', '20')
    page.tap('#middle button')
    assert '−20x' in page.inner_text('#middle-reply.right')
    page.tap('#products summary')
    assert page.locator('#working .cross').all_text_contents() == ['−10x', '−10x']
    fits(page)
    page.tap('#next')
    page.tap('#near button:first-child')
    assert page.is_visible('#near-reply.hint')
    page.tap('#near button:last-child')
    assert page.is_visible('#near-reply.right')
    fits(page)
    page.tap('#next')
    assert '− 2ab' in page.locator('.proof').last.inner_text()
    fits(page)
    page.tap('#next')
    assert page.inner_text('#target') == '9x² − 42x + 49'
    for _ in range(12):
        # Check the displayed trinomial independently of the exercise generator.
        a, sign, b, c = re.fullmatch(r'(\d+)x² ([+−]) (\d+)x \+ (\d+)', page.inner_text('#target')).groups()
        square = int(b)**2 == 4*int(a)*int(c)
        correct = int(sign == '−') if square else 2
        for i in range(3):
            page.locator('#practice button').nth(i).tap()
            assert page.is_visible('#practice-reply.right') == (i == correct)
        fits(page)
        page.click('#another')
    page.tap('#back')
    page.tap('[data-step="0"]')
    assert page.input_value('#guess') == '20'


def check_recall(page):
    for deck in ('tao', 'polya', 'squares', 'signed', 'descartes'):
        page.goto(LESSON + '?deck=' + deck)
        assert page.input_value('#deck') == deck
        assert not page.locator('.answer:visible').count()
        page.locator('.eye').first.tap()
        page.locator('[data-rating="secure"]').first.tap()
        page.reload()
        assert page.inner_text('#status').startswith('1 of')
        page.tap('#toggle')
        assert page.locator('.answer:visible').count() == (4 if deck == 'polya' else 5)
        page.tap('#cues')
        assert 'Recall the idea' in page.locator('.cue').first.inner_text()
        fits(page)
        page.tap('#reset')
        assert page.inner_text('#status').startswith('0 of')
    page.select_option('#deck', 'signed')
    assert page.url.endswith('?deck=signed')


def check_own(page):
    page.goto(LESSON + '?mode=own')
    assert page.locator('textarea').count() == 8
    page.fill('#question', 'A new question')
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert page.locator('.paper').first.text_content() == 'A new question'
    fits(page)
    page.reload()
    assert page.input_value('#question') == ''


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(has_touch=True)
        page.set_default_timeout(4000)
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for width in (320, 1280):
            page.set_viewport_size(dict(width=width, height=800))
            check_lesson(page)
            check_recall(page)
            check_own(page)
            print(f'Learning modes, square checks and ratings passed at {width}px.')
        browser.close()
        assert not errors, errors
