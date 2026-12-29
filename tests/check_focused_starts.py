"""Verify the focused counting and place value links and the earlier book routes."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'number'
BASE = 'https://example.test/apps/number/'


def serve(route):
    path = urlsplit(route.request.url).path.removeprefix('/apps/number/')
    file = (ROOT / path).resolve()
    if file.is_dir():
        file /= 'index.html'
    if file.is_relative_to(ROOT) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def count_back(page):
    url = BASE + 'count-them/'
    board = page.locator('#board')
    objects = page.locator('.target:visible')
    page.goto(url + '?start=backward')
    expect(board).to_have_attribute('data-phase', 'backward')
    expect(page.locator('#activity')).to_have_value('backward')
    expect(page.locator('#count-step')).to_have_text('Take one away')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert objects.count() == 5
    objects.first.tap()
    expect(objects).to_have_count(4)
    page.select_option('#number-language', 'ga')
    expect(page.locator('#question')).to_have_text('A ceathair')
    assert 'start=backward' in page.url
    page.reload()
    expect(page.locator('#question')).to_have_text('A cúig')
    for left in range(4, -1, -1):
        page.keyboard.press('ArrowLeft')
        expect(objects).to_have_count(left)
    expect(board).to_have_attribute('data-phase', 'zero')
    page.press('#restart', 'Enter')
    expect(objects).to_have_count(5)
    expect(board).to_have_attribute('data-phase', 'backward')
    page.click('#new-scene')
    count = objects.count()
    page.reload()
    expect(objects).to_have_count(count)
    expect(board).to_have_attribute('data-phase', 'backward')
    page.select_option('#activity', 'tap')
    page.reload()
    expect(board).to_have_attribute('data-phase', 'forward')
    page.keyboard.press('ArrowRight')
    expect(page.locator('#question')).to_have_text('A haon')
    page.select_option('#activity', 'backward')
    expect(objects).to_have_count(count)
    page.tap('#count-step')
    expect(objects).to_have_count(count - 1)
    page.goto(url + '?start=one&lang=en')
    expect(page.locator('#question')).to_have_text('One')
    page.goto(url)
    expect(board).to_have_attribute('data-phase', 'forward')


def exchange_ones(page):
    url = BASE + 'place-value/'
    blocks = page.locator('#picture svg > g')
    page.goto(url + '?value=10&exchange=ones')
    expect(page.locator('[data-mode="1"]')).to_have_attribute('aria-pressed', 'true')
    expect(blocks).to_have_count(10)
    expect(page.locator('#label')).to_have_text('10 units = 10')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.tap('#swap')
    expect(blocks).to_have_count(1)
    expect(page.locator('#label')).to_have_text('1 ten = 10')
    page.press('#swap', 'Space')
    expect(blocks).to_have_count(10)
    page.click('[data-mode="0"]')
    expect(page.locator('#entry')).to_have_value('10')
    assert page.locator('#mat strong').all_text_contents() == ['0', '0', '1', '0']
    page.reload()
    expect(blocks).to_have_count(10)
    for query, value in [('', '2345'), ('?value=2345', '2345'), ('?value=10', '10'),
                         ('?value=14&exchange=ones', '14')]:
        page.goto(url + query)
        expect(page.locator('#build')).to_be_visible()
        expect(page.locator('#entry')).to_have_value(value)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        errors = []
        for width in (360, 1200):
            page = browser.new_page(viewport={'width': width, 'height': 780}, has_touch=True)
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.route('**/*', serve)
            page.set_default_timeout(3000)
            count_back(page)
            exchange_ones(page)
            page.close()
        browser.close()
        assert not errors, errors
        print('Count back and Group ten ones passed at 360 and 1200 px.')
