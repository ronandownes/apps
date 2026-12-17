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
    for term, suffix in [('3³', '3d'), ('1–50', '50'), ('35', 'semiprimes'), ('subitise', 'primes'),
                         ('sphenic', 'triprimes'), ('scoubes', 'scoubes'), ('fifth', 'climb')]:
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


def check_prime_patterns(page):
    page.goto(BASE + GAME + 'primes')
    modes = page.locator('#primeModes')
    card = page.locator('.dots .card[value="17"]')
    page.locator('.card[data-kind="0"][value="17"]').tap()
    modes.get_by_text('Lines', exact=True).tap()
    card.press('r')
    modes.get_by_text('Subitise', exact=True).tap()
    assert page.locator('.match[value="17"]').text_content() == 'Match'
    assert page.locator('.dots .card[value="37"] circle.extra').count() == 1
    page.locator('.match[value="17"]').tap()
    assert '17 = 4² + 1' in page.inner_text('#msg')
    assert '17 ≡ 1 (mod 4)' in page.inner_text('#msg')
    card.tap()
    assert page.locator('.match[value="17"]').text_content() == '8 + 1 + 8'
    modes.get_by_text('All patterns', exact=True).tap()
    assert page.inner_text('#score') == '1 of 15 matched'
    assert page.locator('.match[value="17"]').text_content() == '4² + 1'

    for turn in range(3):
        if turn:
            page.locator('#next').tap()
        # Inspect the rendered circles across the full tap cycle, including 2.
        page.locator('.dots .card').evaluate_all("""cards => {
            for (const card of cards) {
                const n = Number(card.value), first = card.innerHTML;
                const axes = new Set(), sides = new Set();
                let turns = 0;
                do {
                    const dots = [...card.querySelectorAll('circle')];
                    const xy = dots.map(c => [c.cx.baseVal.value, c.cy.baseVal.value]);
                    if (xy.length !== n || new Set(xy.map(String)).size !== n)
                        throw Error('Wrong dot count for ' + n);
                    const spare = dots.filter(c => c.classList.contains('extra'));
                    if (!spare.length) {
                        for (const [a,b] of [[0,1],[1,0],[1,1],[1,-1]]) {
                            const values = xy.map(([x,y]) => a*x + b*y);
                            if (new Set(values).size === 1) axes.add([a,b].join());
                        }
                    } else if (spare.length === 1) {
                        for (const axis of ['cx','cy']) {
                            const v = spare[0][axis].baseVal.value;
                            const rest = dots.filter(c => c !== spare[0]).map(c => c[axis].baseVal.value);
                            if (v < Math.min(...rest)) sides.add(axis + '-');
                            if (v > Math.max(...rest)) sides.add(axis + '+');
                        }
                    }
                    card.click();
                    if (++turns > 24) throw Error('Pattern cycle did not finish for ' + n);
                } while (card.innerHTML !== first);
                if (axes.size !== 4) throw Error('Missing line direction for ' + n);
                if (Number.isInteger(Math.sqrt(n-1)) && sides.size !== 4)
                    throw Error('Missing square + 1 direction for ' + n);
            }
        }""")
        for value in page.locator('.match:enabled').evaluate_all('buttons => buttons.map(b => b.value)'):
            page.locator(f'.card[data-kind="0"][value="{value}"]').tap()
            page.locator(f'.match[value="{value}"]').tap()
    assert page.inner_text('#score') == '15 of 15 matched'
    print('Prime lines, square remainders, regrouping and matching passed.')


def check_number_families(page):
    def values():
        return page.locator('.match').evaluate_all('aa => aa.map(a => Number(a.value))')

    def match(n):
        page.locator(f'.card[data-kind="0"][value="{n}"]').tap()
        page.locator(f'.match[value="{n}"]').tap()
        return page.locator('#msg').text_content()

    def finish_round():
        page.locator('.match:enabled').evaluate_all("""buttons => {
            for (const button of buttons) {
                document.querySelector('.card[data-kind="0"][value="' + button.value + '"]').click();
                button.click();
            }
        }""")
        assert page.locator('#next').is_visible()

    page.goto(BASE + GAME.split('?')[0])
    assert page.input_value('#range') == '30'
    assert page.locator('#format').is_hidden() and page.locator('#definition').is_hidden()
    page.select_option('#range', 'primes')
    seen = []
    for i in range(3):
        if i:
            page.locator('#next').tap()
        seen.extend(values())
        finish_round()
    assert sorted(seen) == [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47]
    page.locator('#advance').tap()
    assert page.input_value('#range') == 'semiprimes'

    page.select_option('#range', 'triprimes')
    assert '?set=triprimes' in page.url
    page.locator('#more summary').tap()
    assert 'sphenic' in page.inner_text('#answer')
    page.locator('#more summary').tap()
    seen = values()
    for n, label in {12:'2 × 2 × 3', 27:'3 × 3 × 3', 30:'2 × 3 × 5', 42:'2 × 3 × 7'}.items():
        assert n in seen
        assert page.locator(f'.match[value="{n}"]').text_content() == label
        assert page.locator(f'.dots .card[value="{n}"] circle').count() == n
    assert 'repeats' in match(12)
    assert 'different' in match(30)
    page.locator('.dots .card[value="30"]').press('r')
    assert '2 × 3 × 5' in page.inner_text('#msg')
    page.locator('#orders').check()
    page.select_option('#format', 'from-factors')
    assert page.locator('.card[value="42"]').first.text_content() == '2 × 3 × 7'
    finish_round()
    for _ in range(2):
        page.locator('#next').tap()
        seen.extend(values())
        finish_round()
    assert sorted(seen) == [8,12,18,20,27,28,30,42,44,45,50]
    page.locator('#advance').tap()
    assert sorted(values()) == [4,9,25,49]
    page.select_option('#range', 'squares')
    assert '6 is composite' in match(36)
    assert '7 is prime' in match(49)

    for exponent, key in enumerate(['squares','cubes','fourth','fifth','scoubes'], 2):
        page.goto(BASE + GAME + key)
        seen = []
        for i in range(2):
            if i:
                page.locator('#next').tap()
            seen.extend(values())
            for n in values():
                base = round(n ** (1 / exponent))
                label = str(base) + '⁰¹²³⁴⁵⁶'[exponent]
                assert page.locator(f'.match[value="{n}"]').text_content() == label
            if key == 'scoubes' and not i:
                assert '√64 = 8 · ∛64 = 4' in match(64)
                card = page.locator('.dots .card[value="64"]')
                assert '8 by 8' in card.get_attribute('aria-label')
                card.tap()
                assert '4 by 4 by 4' in card.get_attribute('aria-label')
                assert card.locator('circle').count() == 64
                assert '729 = 3⁶ = 27² = 9³' in match(729)
                page.locator('.dots .card[value="729"]').tap()
                assert page.locator('.card[value="729"] .dimension').text_content() == '9 × 9 × 9'
                page.select_option('#format', 'dots')
                assert page.locator('.match[value="1"]').text_content() == 'Match'
                page.select_option('#format', 'to-factors')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            finish_round()
        assert sorted(seen) == [b ** exponent for b in range(1,11)]

    page.locator('#advance').tap()
    assert page.input_value('#range') == 'climb'
    for b in range(2,11):
        if b > 2:
            page.locator('#next').tap()
        assert sorted(values()) == [b**e for e in range(2,7)]
        for e in range(2,7):
            assert page.locator(f'.match[value="{b**e}"]').text_content() == str(b) + '⁰¹²³⁴⁵⁶'[e]
        finish_round()
    assert page.inner_text('#score') == '45 of 45 matched'
    print('Prime families, prime squares, powers 2–6, scoube roots and all nine bases passed.')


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
        check_prime_patterns(page)
        check_number_families(page)
        assert not errors, errors
        browser.close()
