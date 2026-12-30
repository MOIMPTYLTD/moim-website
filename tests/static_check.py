from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import hashlib, subprocess
root=Path(__file__).resolve().parents[1]
class Links(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True); self.links=[];self.ids=set()
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs)
        if 'id' in attrs: self.ids.add(attrs['id'])
        if tag in ('a','link','script','img'):
            target=attrs.get('href') or attrs.get('src')
            if target:self.links.append(target)
pages=list(root.glob('*.html'))
assert len(pages)==12, len(pages)
checked=0
for path in pages:
    parser=Links();parser.feed(path.read_text())
    assert 'main' in parser.ids or path.name=='404.html',path
    for link in parser.links:
        u=urlsplit(link)
        if u.scheme or u.netloc or not u.path:continue
        assert (path.parent/u.path).exists(),(path.name,link)
        checked+=1
for name in ['privacy.html','terms.html','community-guidelines.html','delete-account.html']:
    # Canonical legal pages are untouched, not rewritten to fit marketing.
    sha={'privacy.html':'28102b9061c05df94dd7957240caf22d4571b3ca','terms.html':'61fc2c5f5b01f81c1e68062a1c3f3725ab8731c5','community-guidelines.html':'be856d522084d21844200fecb0779f68f20ea8a2','delete-account.html':'8d846615df907a7d4b52c01270987a1aee09aab5'}[name]
    data=(root/name).read_bytes(); actual=hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
    assert actual==sha, (name,'legal file changed')
assert (root/'CNAME').read_text().strip()=='www.moim.com.au'
assert '<form id="contact-form" hidden>' in (root/'contact.html').read_text()
assert 'contact.html' in (root/'sitemap.xml').read_text()
subprocess.run(['node','--check',str(root/'app.js')],check=True)
print(f'PASS: {len(pages)} HTML pages, {checked} local link references, 4 unchanged legal pages, domain, safe contact fallback, JS syntax.')
