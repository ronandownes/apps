"""Optional browser regression check. Run with Python Playwright and Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://example.test/apps/'
GAME = 'number/dot-match/?set='


def serve(route):
    # Exercise browser history on a real origin without relying on Pages or a server.
    path = 'number/dot-match/index.html' if '/dot-match/' in route.request.url else 'index.html'
    route.fulfill(path=ROOT / path, content_type='text/html')


def check_index(page):
    page.goto(BASE)
    assert page.locator('#contents [aria-current]').get_attribute('data-key') == '2'
    assert page.locator('#contents .chapter').evaluate_all(
        'links => links.map(a => a.dataset.key)') == [str(i) for i in range(1, 11)]
    page.locator('[data-key="6"]').click()
    page.locator('[data-key="6.3"]').click()
    assert page.locator('a[href="lc_statistics_probability/normal_distribution/"]').is_visible()
    page.go_back()
    assert page.locator('#results .outcome').count() == 7
    page.goto(BASE + '#all')
    links = "aa => aa.map(a => a.getAttribute('href'))"
    all_apps = set(page.locator('#results .activity').evaluate_all(links))
    assert len(all_apps) == page.locator('#results .activity').count()
    reachable = set()
    for key in page.locator('#contents [data-key]').evaluate_all('aa => aa.map(a => a.dataset.key)'):
        if key == 'all':
            continue
        page.goto(BASE + '#' + key)
        assert page.locator('#contents [aria-current]').get_attribute('data-key') == key
        reachable.update(page.locator('#results .activity').evaluate_all(links))
        if key[0].isdigit():
            assert page.locator('#results .outcome a').count()
    assert reachable == all_apps, all_apps - reachable
    for term, suffix in [('3³', '3d'), ('1–50', '50'), ('35', 'semiprimes')]:
        page.locator('#search').fill(term)
        assert GAME + suffix in page.locator('#results .activity').evaluate_all(links)
    page.set_viewport_size({'width': 360, 'height': 780})
    page.locator('#toggle').tap()
    page.locator('[data-key="5"]').tap()
    page.locator('#toggle').tap()
    page.locator('[data-key="5.1"]').tap()
    assert page.locator('a.activity[href="statistics-probability/#spaces"]').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print(f'{len(all_apps)} app links reachable from the index. Search and navigation passed.')


def check_match(page):
    page.goto(BASE + GAME + '3d')
    for n, label in {8:'2³', 27:'3³', 64:'4³', 36:'2 × 3 × 6', 30:'2 × 3 × 5'}.items():
        assert page.locator(f'.match[value="{n}"]').text_content() == label
        assert page.locator(f'.dots .card[value="{n}"] circle').count() == n
    page.get_by_text('27', exact=True).tap()
    page.get_by_text('4³', exact=True).tap()
    assert page.locator('#score').text_content() == '0 of 5 matched'
    page.get_by_text('27', exact=True).tap()
    page.get_by_text('3³', exact=True).tap()
    assert '27 = 3 × 3 × 3 = 3³' in page.locator('#msg').text_content()
    page.get_by_text('36', exact=True).press('Space')
    page.get_by_text('2 × 3 × 6', exact=True).press('Enter')
    assert '2² × 3²' in page.locator('#msg').text_content()
    for triple in ['3 × 3 × 4', '2 × 2 × 9']:
        page.locator('.dots .card[value="36"]').tap()
        assert triple in page.locator('#msg').text_content()
    page.select_option('#format', 'from-factors')
    assert page.locator('.card[value="27"]').first.text_content() == '3³'
    assert page.locator('#score').text_content() == '2 of 5 matched'
    page.select_option('#format', 'dots')
    assert page.locator('.match[value="8"]').text_content() == 'Match'
    page.goto(BASE + GAME + 'semiprimes')
    seen = []
    for round_no in range(4):
        values = page.locator('.match').evaluate_all('aa => aa.map(a => Number(a.value))')
        if not round_no:
            assert 35 in values
            assert page.locator('.match[value="35"]').text_content() == '5 × 7'
        seen.extend(values)
        for n in values:
            page.locator(f'.card[data-kind="0"][value="{n}"]').tap()
            page.locator(f'.match[value="{n}"]').tap()
        if round_no < 3:
            page.locator('#next').tap()
    assert sorted(seen) == [4,6,9,10,14,15,21,22,25,26,33,34,35,38,39,46,49]
    print('Cube powers, cuboid dimensions and all 17 semiprimes passed.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        page = browser.new_page(has_touch=True)
        page.set_default_timeout(4000)
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        check_index(page)
        check_match(page)
        assert not errors, errors
        browser.close()
