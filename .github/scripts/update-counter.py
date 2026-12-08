import json
import os
from pathlib import Path
import re
from urllib.request import Request, urlopen


repository = os.environ['GITHUB_REPOSITORY']
request = Request(
    f'https://api.github.com/repos/{repository}/issues/1',
    headers={
        'Accept': 'application/vnd.github+json',
        'Authorization': f'Bearer {os.environ["GH_TOKEN"]}',
    },
)
with urlopen(request, timeout=20) as response:
    count = json.load(response)['reactions']['+1']

if not isinstance(count, int) or count < 0:
    raise ValueError('GitHub did not return a valid count')

asset = Path('docs/counter.svg')
svg = asset.read_text(encoding='utf-8')
digits = str(min(count, 999999)).zfill(6)


def render_digit(match):
    return f'{match[1]}{digits[int(match[2])]}{match[3]}'


rendered, replaced = re.subn(r'(<text id="digit-([0-5])"[^>]*>)\d(</text>)', render_digit, svg)
if replaced != len(digits):
    raise ValueError('The expected counter digits were not found')
if rendered != svg:
    asset.write_text(rendered, encoding='utf-8')
