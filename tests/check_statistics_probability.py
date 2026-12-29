"""Check the direct lesson links and the values used in the published book."""
from collections import Counter
import json
from pathlib import Path
import re
import statistics
import subprocess

from check_catalogue import Catalogue

ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "statistics-probability"
catalogue = Catalogue()
catalogue.feed((ROOT / 'index.html').read_text(encoding="utf-8"))
links = [href.split('#', 1)[1] for _, href in catalogue.links
         if href.startswith('statistics-probability/#')]
assert links == ['spaces', 'chance', 'survey', 'displays', 'summary', 'claims', 'sampling']
routes = (MODULE / 'strand.js').read_text(encoding="utf-8")
assert re.findall(r"^ \['(\w+)',", routes, re.M) == links
# Import the same data functions as the activities, without a browser.
school, times, modes, group_b = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e',
     "import {school} from './survey.js'; import {times,modes,groupB} from './data.js'; console.log(JSON.stringify([school,times,modes,groupB]));"],
    cwd=MODULE))
assert len(school) == len({p['id'] for p in school}) == 60
assert Counter(p['mode'] for p in school) == {'Walk':24,'Bus':18,'Car':12,'Cycle':6}
assert modes == {'Walk':5,'Bus':4,'Car':2,'Cycle':1}
assert len(times) == len(group_b) == 12
assert sum(t >= 20 for t in group_b) == 5
for values, mean, spread in [(times, 15, 23), (times[:-1]+[52], 17, 47)]:
    assert statistics.mean(values) == mean and max(values)-min(values) == spread
    assert statistics.median(values) == 15 and statistics.multimode(values) == [15]
for width, frequencies, total in [(10,[2,7,3],190),(5,[0,2,3,4,2,1],195)]:
    assert [sum(t//width == i for t in times) for i in range(30//width)] == frequencies
    assert sum((t//width+.5)*width for t in times) == total
print("Seven store routes and the school journey examples agree.")
