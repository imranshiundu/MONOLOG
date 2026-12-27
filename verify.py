"""Check the static Monolog release without browser or package dependencies."""
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import sys
from subprocess import check_output

root = Path(__file__).resolve().parent
config = json.loads((root / 'wrangler.jsonc').read_text())
site = root / config['assets']['directory']
base = 'https://' + config['routes'][0]['pattern'] + '/'
assert site.resolve() == root / 'site'

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links, self.assets, self.projects = set(), set(), set(), set()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        if tag == 'img':
            assert 'alt' in attrs, attrs
        if tag == 'a' and 'project' in attrs.get('class', '').split():
            assert attrs['href'] not in self.projects
            self.projects.add(attrs['href'])
        for key in ('href', 'src'):
            value = attrs.get(key, '')
            if value.startswith('#'):
                self.links.add(value)
            elif value and not value.startswith(('https://', 'mailto:')):
                self.assets.add("studio.html" if value == "/studio" else value)

html = (site / 'index.html').read_text()
page = Page()
page.feed(html)
assert len(page.projects) == 5
assert not (page.links - page.projects - {'#' + item for item in page.ids})
assert base in html
page.assets.update(re.findall(r'url\((assets/[^)]+)\)', (site / 'styles.css').read_text()))
page.assets.update(str(path.relative_to(site)) for path in (site / "brand").glob("*") if path.is_file())
for path in sorted(page.assets):
    assert (site / path).resolve().is_relative_to(site.resolve())
    assert (site / path).is_file(), path
print(f'{len(page.projects)} projects and {len(page.assets)} local assets verified.')

if '--live' in sys.argv:
    for path in ['', 'assets/OFL-Inter.txt', *sorted(page.assets)]:
        data = check_output([
            'curl', '--ipv4', '--silent', '--show-error', '--fail', '--retry', '2',
            '--retry-all-errors', '--max-time', '20', base + ("studio" if path == "studio.html" else path)
        ])
        assert data == (site / (path or 'index.html')).read_bytes(), path or 'index.html'
    print(f'{base} matches the local release.')
