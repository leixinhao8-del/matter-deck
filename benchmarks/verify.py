"""Check the saved evidence offline. No upstream code, browser or network needed."""
import hashlib
import json
from pathlib import Path
from subprocess import check_output
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile
import re
from itertools import combinations
from render_probe import slide

base = Path(__file__).resolve().parent
def load(name):
    return json.loads((base / name).read_text(encoding='utf-8'))

def require(condition, reason):
    if not condition:
        raise ValueError(reason)

briefs = load('briefs.json')
records = load('probe/runs.json')
ids = [b['id'] for b in briefs]
require(ids == ['science', 'business', 'cinema', 'culture', 'product'], 'unexpected brief IDs')
for brief in briefs:
    src = base / 'probe' / 'inputs' / (brief['id'] + '.html')
    require(src.read_bytes() == slide(brief).encode('utf-8'), 'archived HTML differs from generator: ' + str(src))
checks = json.loads(check_output([sys.executable, str(base / 'pixel_probe.py')]))
require(checks == load('probe/crosscheck.json'), 'RGB or difference record mismatch')
outputs = {c['id']: c for c in checks}
tools = ('epic', 'guizang', 'infocard')
expected = {(i, t) for i in ids for t in tools}
require(len(records) == len(expected) and {(r['brief'], r['tool']) for r in records} == expected,
        'incomplete or duplicate renderer records')
for rec in records:
    i, tool = rec['brief'], rec['tool']
    src = base / 'probe' / 'inputs' / (i + '.html')
    require(hashlib.sha256(src.read_bytes()).hexdigest() == rec['input_sha256'], str(src))
    require(outputs[i]['hashes'][tool] == rec['rgb_sha256'], i + ' ' + tool)
    image = base / 'probe' / tool / (i + '.png')
    require(image.stat().st_size == rec['bytes'] and rec['size'] == [1920, 1080], str(image))
pairs = load('probe/pixel-checks.json')
expected_pairs = {(i, a, b) for i in ids for a, b in combinations(tools, 2)}
require(len(pairs) == len(expected_pairs) and
        {(p['brief'], p['a'], p['b']) for p in pairs} == expected_pairs, 'incomplete pair records')
for pair in pairs:
    delta = outputs[pair['brief']]['max_channel_difference'][pair['a'] + '-' + pair['b']]
    require(delta == pair['max_rgb_delta'], str(pair))
for v in ('v1', 'v2'):
    report = load('probe/accessibility/' + v + '.json')
    require(report['slide_count'] == len(ids) and report['strict'] is False and
            report['passed'] and not report['findings'], v + ' accessibility report')
    with ZipFile(base / 'matter' / (v + '.pptx')) as deck:
        require(deck.testzip() is None, v + ' PPTX CRC')
        slides = [k for k in deck.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml', k)]
        require(len(slides) == len(briefs), 'slide count')
        for n, brief in enumerate(briefs, 1):
            root = ET.fromstring(deck.read('ppt/slides/slide%d.xml' % n))
            shapes = root.findall('.//{*}sp')
            require(len(shapes) == 2 and not root.findall('.//{*}pic'), 'native shapes')
            copy = ['\n'.join(t.text for t in shape.findall('.//{*}t')) for shape in shapes]
            require(copy == [brief['title'], brief['body']], v + ' ' + brief['id'])
print('Verified 25 RGB frames, 15 inputs, and 10 PPTX pages.')
print('Nonzero runs retained:', [(r['tool'], r['brief'], r['status']) for r in records if r['status']])
