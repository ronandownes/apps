"""Verify the store links and flag new standalone maths pages without a listing."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
# The calculator wrapper and sets menu route visitors to existing activities.
# Old lesson pages with a site.js sidebar are checked separately from apps.
ROUTES = {"apps/calculator/index.html", "apps/sets/index.html",
          "algebra/expansions/index.html", "tools/assessment/index.html"}
NON_APP = {"blog", "content", "reference", "past-papers", "abelo-fleet"}
# Its APP_RECORD explicitly designates this as a preview. It must stay out of the store.
PREVIEWS = {"lc_statistics_probability/inference/atomic-preview/index.html"}


class Catalogue(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stages = []
        self.links = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate id {attrs['id']}"
            self.ids.add(attrs["id"])
        if tag == "section" and attrs.get("class") == "stage":
            self.stages.append(attrs["id"])
        if tag == "a" and attrs.get("class") == "activity":
            self.links.append((self.stages[-1], attrs["href"]))


def check():
    catalogue = Catalogue()
    catalogue.feed((ROOT / "index.html").read_text(encoding="utf-8"))
    assert catalogue.stages[:2] == ["junior-cycle", "leaving-cert"]
    listed, urls = set(), set()
    for stage, href in catalogue.links:
        url = urlsplit(href)
        assert not url.scheme and not url.netloc and url.path, href
        assert href not in urls, f"Duplicate link {href}"
        urls.add(href)
        if url.path.startswith("/") and not url.path.startswith("/apps/"):
            continue  # Another Pages project hosts this activity.
        path = unquote(url.path.removeprefix("/apps/"))
        if path.endswith("/"):
            path += "index.html"
        assert ".." not in Path(path).parts and (ROOT / path).is_file(), href
        assert stage != "science", f"Check subject for {href}"
        listed.add(path)
    assert not listed & PREVIEWS, f"Preview listed as live: {listed & PREVIEWS}"
    missing = []
    for page in ROOT.rglob("*.html"):
        rel = page.relative_to(ROOT)
        if rel.parts[0] in NON_APP or "versions" in rel.parts or rel.parts[0].startswith("."):
            continue
        if rel.as_posix() in listed | ROUTES | PREVIEWS | {"index.html"}:
            continue
        html = page.read_text(encoding="utf-8")
        if "assets/site.js" in html and not any(marker in html for marker in
                ("<canvas", "<input", "addEventListener(", "<select", "data-sets-quiz")):
            continue
        missing.append(rel.as_posix())
    assert not missing, "Add these activities to index.html or identify the non-app pages: " + ", ".join(sorted(missing))
    print(f"Checked {len(listed)} local targets and {len(urls)} distinct store links.")


if __name__ == "__main__":
    check()
