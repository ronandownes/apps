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


def settle(page):
    page.evaluate('Promise.all(document.getAnimations().map(a => a.finished))')


def divider(page):
    return page.locator('#board').evaluate("""board => {
        const line = getComputedStyle(board, '::before');
        return line.content === 'none' ? null : board.getBoundingClientRect().left + parseFloat(line.left);
    }""")


def check_round(page):
    page.goto(URL + '?start=question&lang=en')
    question = page.locator('#question')
    targets = page.locator('.target:visible')
    expect(question).to_have_text('How many presents?')
    assert targets.count() == 5
    assert page.locator('#board').bounding_box()['y'] < 310
    assert page.locator('#backwards').bounding_box()['y'] + 48 <= page.viewport_size['height']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    line = divider(page)
    original = [target.bounding_box() for target in targets.all()]
    assert all(rect['x'] > line for rect in original)
    targets.last.tap()
    expect(question).to_have_text('One')
    settle(page)
    box = targets.last.bounding_box()
    assert box['x'] + box['width'] < line
    board = page.locator('#board').bounding_box()
    assert 0 <= board['y'] + board['height'] - box['y'] - box['height'] < box['height']
    assert [target.bounding_box() for target in targets.all()[:-1]] == original[:-1]
    # Repeat the same physical tap, even though the accessible button is now disabled.
    page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    expect(question).to_have_text('One')
    for count in ['Two', 'Three', 'Four', 'Five']:
        page.locator('.target[data-counted=false]').first.tap()
        expect(question).to_have_text(count)
    expect(page.locator('#instruction')).to_have_text('There are five presents.')
    settle(page)
    for row, target in enumerate(targets.all()[:-1], 1):
        position = target.bounding_box()
        assert position['x'] == box['x']
        assert abs(box['y'] - position['y'] - row * box['height']) < 1
    page.keyboard.press('ArrowRight')
    page.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    expect(question).to_have_text('Five')
    assert targets.count() == 5
    page.locator('#backwards').tap()
    assert divider(page) is None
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
    assert all(target.bounding_box()['x'] > divider(page) for target in targets.all())
    assert targets.first.bounding_box()['width'] >= 44


def check_stacks(page):
    page.emulate_media(reduced_motion='reduce')
    page.goto(URL + '?theme=allotment&scene=potato&count=6&mode=tap&embed=1&lang=en')
    targets = page.locator('.target')
    targets.first.click()
    assert not page.evaluate('document.getAnimations().length')
    for _ in range(4):
        page.keyboard.press('ArrowRight')
    page.locator('#count-step').click()
    first, sixth = targets.first.bounding_box(), targets.last.bounding_box()
    assert first['y'] == sixth['y'] and first['x'] < sixth['x'] < divider(page)
    page.locator('#options summary').click()
    page.locator('#rearrange').click()
    assert divider(page) is None
    expect(page.locator('#question')).to_have_text('Six')
    page.set_viewport_size(dict(width=320, height=568))
    for scene in ['present', 'apple', 'mackerel']:
        page.goto(URL + '?mode=tap&mix=1&count=11&scene=' + scene)
        line = divider(page)
        assert all(t.bounding_box()['width'] >= 44 for t in targets.all())
        for target in targets.all():
            target.tap()
        expect(page.locator('#question')).to_have_text('Eleven')
        assert all(t.bounding_box()['x'] + t.bounding_box()['width'] < line for t in targets.all())
        assert all(t.bounding_box()['x'] > line for t in page.locator('.other').all())
        if scene == 'mackerel':
            expect(page.locator('#setting path')).to_have_count(1)
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size(dict(width=360, height=740))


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
        check_stacks(page)
        check_other_modes(page)
        check_variations(page)
        assert not errors, errors
        browser.close()
        print('Count them passed forward and backward counts, all three activities, Gaeilge and display options.')
