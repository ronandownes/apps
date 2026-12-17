"""Run with Python Playwright and CHROMIUM_PATH set to a Chromium executable."""
import os
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
APP = BASE + 'number/skip-counting/'
LEGACY = BASE + 'apps/number/number-investigations/'


def serve(route):
    path = urlparse(route.request.url).path.removeprefix('/apps/')
    file = ROOT / path
    if file.is_dir():
        file /= 'index.html'
    if file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def check(page):
    page.goto(APP)
    current = page.locator('.current')
    play = page.locator('#play')
    assert current.inner_text() == '12'
    assert page.locator('#groups li:not(.pending) i').count() == 12
    page.locator('#steps button[value="6"]').hover()
    page.clock.run_for(250)
    assert current.inner_text() == '6'
    page.clock.run_for(2150)
    assert current.inner_text() == '18'
    play.click()
    assert play.inner_text() == 'Resume'
    page.clock.run_for(3000)
    assert current.inner_text() == '18'
    play.click()
    assert current.inner_text() == '24'
    page.locator('#steps button[value="7"]').hover()
    page.clock.run_for(250)
    assert current.inner_text() == '7'
    page.clock.run_for(1100)
    assert current.inner_text() == '14'
    page.keyboard.press('Escape')
    assert play.inner_text() == 'Resume'
    for step in range(1, 13):
        page.locator(f'#steps button[value="{step}"]').press('Enter')
        page.clock.run_for(13000)
        assert page.locator('#groups li').all_inner_texts() == [str(step*k) for k in range(1, 13)]
        assert page.locator('#groups li:not(.pending) i').count() == step * 12
        assert play.inner_text() == 'Replay'
    play.press('Space')
    assert current.inner_text() == '12'
    page.locator('nav a').first.click()
    item = page.locator('#skip-counting')
    assert page.url == BASE + '#skip-counting'
    assert page.locator('#contents [aria-current]').get_attribute('data-key') == '2.1'
    assert item.is_visible() and item.evaluate('a => a.matches(":target")')
    item.click()
    assert page.url == APP
    assert page.locator('nav a').last.get_attribute('href') == '/maths-book-pretext/looking-multiples.html'
    page.goto(LEGACY + '?mode=skip-counting&embed=1', wait_until='commit')
    page.wait_for_url(APP + '?embed=1')
    for mode in ('subitising', 'place-value', 'multiples', 'operations'):
        page.goto(LEGACY + '?mode=' + mode)
        assert page.locator('[aria-pressed=true]').first.get_attribute('data-mode') == mode
        assert page.locator('#quiz').is_visible()


def check_touch(page):
    page.goto(APP)
    page.locator('#steps button[value="12"]').tap()
    page.clock.run_for(12500)
    assert page.locator('.current').inner_text() == '144'
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.locator('#groups li').evaluate_all('items => items.every(i => i.scrollWidth <= i.clientWidth)')
    page.locator('#play').tap()
    page.locator('#play').tap()
    assert page.locator('#play').inner_text() == 'Resume'


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        for test, width in [(check, 1000), (check_touch, 320)]:
            page = browser.new_page(viewport={'width': width, 'height': 720}, has_touch=test == check_touch)
            page.set_default_timeout(4000)
            page.route('**/*', serve)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.clock.install()
            test(page)
            assert not errors, errors
            page.close()
        browser.close()
        print('All twelve counts, pause, replay, touch, keyboard, catalogue and old routes passed.')
