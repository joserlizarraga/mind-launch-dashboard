"""Validate public snapshot integrity and refresh the downloadable JSON."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[1]
data_file = root / 'docs' / 'dashboard-data.js'
source = data_file.read_text()
prefix = 'window.MIND_DATA = '
assert source.startswith(prefix), 'Expected window.MIND_DATA assignment'
data = json.loads(source[len(prefix):].strip().removesuffix(';'))
assert data['schemaVersion'] == 1
assert re.fullmatch(r'\d{4}-\d{2}-\d{2}', data['reviewedAt'])
sources = {s['id'] for s in data['sources']}
allowed_status = {'Confirmed','Underway','Pending approval','Proposed','To confirm','Conditional'}
for collection in ('tasks','milestones','sources','decisions'):
    ids = [x['id'] for x in data[collection]]
    assert len(ids) == len(set(ids)), f'Duplicate {collection} IDs'
for collection in ('tasks','milestones','decisions','approvals','workstreams','financialOverview'):
    for item in data[collection]:
        assert item['sourceIds'], f'Missing source in {collection}'
        assert set(item['sourceIds']) <= sources, f'Unknown source in {collection}'
for task in data['tasks']:
    assert task['status'] in allowed_status
    assert task['title'] and task['timing'] and task['next']
assert len([t for t in data['tasks'] if t['origin']=='Campus checklist']) == 36, 'Incomplete campus checklist'
assert set(data['focusIds']) <= {t['id'] for t in data['tasks']}
for item in data['financialOverview']:
    assert item['status'] in allowed_status
    assert item['taskId'] in {t['id'] for t in data['tasks']}
public_text = source + (root/'docs/app.js').read_text() + (root/'docs/index.html').read_text()
for forbidden in ('mail.google.com','docs.google.com','drive.google.com','@berkeley.edu','@gmail.com','attachment_id','BEGIN PRIVATE KEY'):
    assert forbidden not in public_text, f'Private content marker: {forbidden}'
html = (root/'docs/index.html').read_text()
for script in ('dashboard-data.js', 'app.js'):
    assert f'{script}?v={data["version"]}' in html, f'Stale script version: {script}'
for relative in re.findall(r'(?:src|href)="([^"#]+)"', html):
    if not re.match(r'\w+:', relative):
        assert (root/'docs'/urlsplit(relative).path).is_file(), f'Missing asset {relative}'
(root/'docs/snapshot.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print(f'Valid public snapshot: {len(data["tasks"])} tasks, {len(data["milestones"])} milestones, {len(sources)} source notes.')
