"""Run with Playwright + Chromium: python3 tests/check_factorials.py."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = os.getenv("FACTORIALS_URL") or (root / "lc_statistics_probability/counting/factorials/index.html").as_uri()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 360, "height": 800}, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    q = page.locator
    assert q("#chart circle.point").count() == 10
    assert q("#chart path, #chart polyline, #chart polygon").count() == 0
    q("#n").press("End")
    assert q("#product").inner_text().endswith("362,880")
    q("#window").select_option("7")
    assert q("#product").inner_text() == "7! = 7 × 6 × 5 × 4 × 3 × 2 × 1 = 5,040"
    q("#scale").select_option("log")
    assert q("#selected").inner_text() == "Selected point: (7, 5,040)"
    q("#register").select_option("0")
    assert q("#selected").inner_text() == "Selected point: (7, 5,040)"
    q("#window").select_option("15")
    assert q("#chart circle.point").count() == 16
    q("#chart [data-pick='0']").tap()
    assert q("#product").inner_text() == "0! = 1"
    page.get_by_text("Table of exact values", exact=True).tap()
    q("#rows [data-pick='15']").press("Enter")
    assert q("#selected").inner_text() == "Selected point: (15, 1,307,674,368,000)"
    assert q("#rows [data-pick='15']").get_attribute("aria-pressed") == "true"
    page.get_by_text("Compare the full 7! with 7 × 6 × 5 × 4", exact=True).tap()
    assert q("#seven-part").inner_text() == "7 × 6 × 5 × 4 = 840"
    for guess in ["7", "8"]:
        q("#answer").fill(guess)
        q("#answer").press("Enter")
        assert ("Correct" in q("#number-reply").inner_text()) == (guess == "8")
    q("#point-answer").select_option("no")
    q("#point-check button").tap()
    assert "Correct" in q("#point-reply").inner_text()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for n, value in [(2,"2"),(3,"6"),(4,"24"),(5,"120"),(6,"720"),(7,"5,040"),(8,"40,320"),(9,"362,880")]:
        assert q("#mental-q").inner_text() == f"Work out {n}!"
        if n == 7:
            q("#mental-answer").fill("840")
            q("#mental-answer").press("Enter")
            assert "stops at 4" in q("#mental-reply").inner_text()
            assert q("#mental-next").is_disabled()
        q("#mental-answer").fill(value)
        q("#mental-answer").press("Enter")
        assert "Correct." in q("#mental-reply").inner_text()
        if n < 9:
            q("#mental-next").press("Enter")
    assert "You reached 9!" in q("#mental-reply").inner_text()
    q("#mental-restart").tap()
    assert q("#mental-q").inner_text() == "Work out 2!"
    # Reusable grid: choose a count without losing any typed or checked answers.
    drill=q("#factorial-drill")
    assert drill.locator(".wc-drill-cell:visible").count() == 6
    assert drill.locator(".wc-drill-feedback").all_text_contents() == [""] * 12
    a=drill.locator("[data-drill-question='two'] input")
    a.fill("2");a.press("Enter")
    assert a.get_attribute("aria-invalid") is None
    assert "Correct." in drill.locator("#factorial-drill-two-feedback").inner_text()
    b=drill.locator("[data-drill-question='three'] input")
    b.fill("4")
    drill.get_by_role("button", name="Check answers").tap()
    assert "Try again." in drill.locator("#factorial-drill-three-feedback").inner_text()
    assert "4 not yet checked" in drill.locator(".wc-drill-overall").inner_text()
    drill.get_by_label("Questions").select_option("9")
    assert drill.locator(".wc-drill-cell:visible").count() == 9
    drill.get_by_label("Questions").select_option("12")
    assert drill.locator(".wc-drill-cell:visible").count() == 12
    assert drill.locator(".wc-drill-grid").get_attribute("data-columns") == "2"
    extension=drill.locator("[data-drill-question='next-ratio'] input")
    extension.fill("7");extension.press("Enter")
    assert "Correct." in drill.locator("#factorial-drill-next-ratio-feedback").inner_text()
    drill.get_by_label("Questions").select_option("6")
    assert extension.is_hidden() and a.input_value() == "2"
    drill.get_by_label("Questions").select_option("12")
    assert extension.input_value() == "7"
    drill.get_by_role("button", name="Clear answers").tap()
    assert extension.input_value() == "" and a.input_value() == ""
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    print("Factorial browser checks passed: mobile layout, touch selection, keyboard, chart scales, register, exact table, comparison and checks.")
    browser.close()
