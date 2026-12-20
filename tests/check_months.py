from playwright.sync_api import sync_playwright
from pathlib import Path
import calendar, os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [360,1100]:
        p=browser.new_page(viewport=dict(width=width,height=820),has_touch=True)
        p.set_default_timeout(2500)
        p.goto((Path(__file__).resolve().parents[1]/'number/months/index.html').as_uri())
        p.keyboard.press('ArrowLeft')
        assert 'December' in p.inner_text('h2')
        p.keyboard.press('ArrowRight')
        for mode in range(3):
            p.locator('nav button').nth(mode).tap()
            for i in range(12):
                assert (str(i+1) if mode==1 else calendar.month_name[i+1]) in p.inner_text('h2')
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if mode:
                    p.click('#hint')
                    p.locator('#grid button').nth((i+1)%12).click()
                    assert 'Try' in p.inner_text('#feedback')
                    p.locator('#grid button').nth(i).press('Enter')
                    assert 'Yes!' in p.inner_text('#feedback')
                p.click('#next')
        print(width,'passed')
    browser.close()