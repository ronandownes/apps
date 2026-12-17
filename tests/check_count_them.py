"""Offline regression checks for Count them. Run with Python Playwright and Chromium."""
from pathlib import Path
from urllib.parse import urlsplit
import os
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1] / 'number' / 'count-them'
URL = 'https://example.test/number/count-them/'


def serve(route):
    path = urlsplit(route.request.url).path.removeprefix('/number/count-them/')
    file = (ROOT / (path or 'index.html')).resolve()
    if file.is_relative_to(ROOT) and file.is_file():
        route.fulfill(path=file)
    else:
        route.abort()


def check_round(page):
    page.goto(URL + '?start=question&lang=en')
    question = page.locator('#question')
    targets = page.locator('.target:visible')
    expect(question).to_have_text('How many presents?')
    assert targets.count() == 5
    assert page.locator('#board').bounding_box()['y'] < 310
    assert page.locator('#backwards').bounding_box()['y'] + 48 <= page.viewport_size['height']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    targets.first.tap()
    expect(question).to_have_text('One')
    # Repeat the same physical tap, even though the accessible button is now disabled.
    box = targets.first.bounding_box()
    page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    expect(question).to_have_text('One')
    for count in ['Two', 'Three', 'Four', 'Five']:
        page.locator('.target[data-counted=false]').first.tap()
        expect(question).to_have_text(count)
    expect(page.locator('#instruction')).to_have_text('There are five presents.')
    page.keyboard.press('ArrowRight')
    page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    expect(question).to_have_text('Five')
    assert targets.count() == 5
    page.locator('#backwards').tap()
    expect(question).to_have_text('Five')
    for n, count in zip(range(4, -1, -1), ['Four', 'Three', 'Two', 'One', 'Nought']):
        targets.first.tap()
        expect(question).to_have_text(count)
        assert targets.count() == n
    page.keyboard.press('ArrowLeft')
    expect(page.locator('#whole-numbers')).to_contain_text('0, 1, 2, 3, 4')
    assert not page.locator('.object:visible').count()
    page.locator('#restart').click()
    expect(question).to_have_text('How many presents?')
    expect(targets).to_have_count(5)
    assert targets.first.bounding_box()['width'] >= 44


def check_other_modes(page):
    page.goto(URL + '?mode=look&lang=ga&count=3')
    expect(page.locator('#question')).to_have_text('Cé mhéad atá ann?')
    page.locator('#answer-input').fill('2')
    page.locator('#check').click()
    expect(page.locator('#answer-feedback')).not_to_be_empty()
    for answer in ['3', 'A trí', 'three presents']:
        page.locator('#answer-input').fill(answer)
        page.locator('#check').click()
        expect(page.locator('#question')).to_have_text('A trí')
        page.locator('#restart').click()
    page.locator('#backwards').click()
    for word in ('A dó', 'A haon', 'A náid'):
        page.locator('#count-step').click()
        expect(page.locator('#question')).to_have_text(word)
    page.select_option('#number-language', 'en')
    page.select_option('#number-language', 'ga')
    assert 'lang=ga' in page.url
    page.reload()
    expect(page.locator('#number-language')).to_have_value('ga')
    page.goto(URL + '?mode=warm&count=2&lang=en')
    page.locator('#play').click()
    expect(page.locator('#play')).to_have_text('Play')
    page.locator('#play').click()
    expect(page.locator('#board')).to_have_attribute('data-phase', 'total')
    expect(page.locator('#play')).to_be_hidden()
    page.locator('#backwards').click()
    expect(page.locator('#board')).to_have_attribute('data-phase', 'zero')
    expect(page.locator('#question')).to_have_text('Nought')


def check_variations(page):
    for notation in ['tally', 'roman']:
        page.goto(URL + '?mix=1&count=2&lang=en&notation=' + notation)
        expect(page.locator('#notation-output')).to_be_hidden()
        page.keyboard.press('ArrowRight')
        page.keyboard.press('ArrowRight')
        expect(page.locator('#notation-output')).to_be_visible()
        page.keyboard.press('ArrowLeft')
        page.keyboard.press('ArrowLeft')
        expect(page.locator('#question')).to_be_visible()
        expect(page.locator('#question')).to_have_text('Nought')
        assert page.locator('.object:visible').count() == 0
    page.goto(URL + '?lang=en&count=1&scene=apple&embed=1')
    page.locator('#count-step').click()
    expect(page.locator('#instruction')).to_have_text('There is one apple.')
    page.locator('#backwards').click()
    page.locator('#count-step').click()
    expect(page.locator('#whole-numbers')).to_be_visible()
    page.locator('#restart').click()
    expect(page.locator('#setting')).to_be_visible()
    page.goto(URL + '?lang=en&count=11&scene=mackerel')
    page.locator('#options summary').click()
    page.locator('#dots').click()
    page.locator('#rearrange').click()
    page.locator('#backwards').click()
    for n in range(11, 0, -1):
        assert page.locator('.target[data-dot]:visible').count() == n
        page.locator('#count-step').click()
    expect(page.locator('#whole-numbers')).to_be_visible()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(has_touch=True)
        page.route('**/*', serve)
        page.set_default_timeout(4000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        for width, height in [(1366, 768), (390, 844), (360, 740)]:
            page.set_viewport_size(dict(width=width, height=height))
            check_round(page)
        check_other_modes(page)
        check_variations(page)
        assert not errors, errors
        browser.close()
        print('Count them passed forward and backward counts, all three activities, Gaeilge and display options.')
