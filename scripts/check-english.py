from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json,re,xml.etree.ElementTree as ET
class Page(HTMLParser):
 def __init__(self,s):self.lang=None;self.links=[];self.ids=[];self.h1=0;self.raw=0;self.text=[];self.canonical=None;super().__init__();self.feed(s)
 def handle_starttag(self,t,attrs):
  d=dict(attrs)
  if t=='html':self.lang=d.get('lang')
  if t=='h1':self.h1+=1
  if t in ('script','style'):self.raw+=1
  if d.get('id'):self.ids.append(d['id'])
  if t=='a':self.links.append(d.get('href',''))
  if t=='link' and d.get('rel')=='canonical':self.canonical=d.get('href')
 def handle_endtag(self,t):
  if t in ('script','style'):self.raw=max(0,self.raw-1)
 def handle_data(self,d):
  if not self.raw:self.text.append(d)
root=Path(__file__).resolve().parents[1];ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[x.text for x in ET.parse(root/'public/sitemap.xml').findall('.//s:loc',ns)]
for url in urls:
 path=urlsplit(url).path;f=root/'dist'/('index.html' if path=='/' else path.strip('/')+'.html');s=f.read_text();p=Page(s)
 assert p.lang=='en',(f,'language')
 assert p.h1==1,(f,'h1 count',p.h1)
 assert p.canonical==url,(f,p.canonical,url)
 assert '€' not in s,(f,'EUR left over')
 assert not re.search(r'[áéíóúñ¿¡]|\b(?:creatividades|Preguntas|creadores|Privacidad|Términos)\b',' '.join(p.text)),(f,'Spanish visible text')
 assert len(p.ids)==len(set(p.ids)),(f,'duplicate IDs')
 for link in p.links:
  u=urlsplit(link)
  if u.scheme or u.netloc:continue
  target=u.path or path
  file=(root/'public'/target.lstrip('/')) if Path(target).suffix else root/('index.html' if target=='/' else target.strip('/')+'.html')
  assert file.exists(),(f,'broken link',link)
  if u.fragment:assert u.fragment in Page(file.read_text()).ids,(f,'broken anchor',link)
 for schema in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s,re.S):json.loads(schema)
assert 'currency: \'USD\'' in (root/'src/meta-pixel.js').read_text()
assert 'US$560.15' in (root/'dist/ugc-pricing.html').read_text()
redirects=json.loads((root/'vercel.json').read_text())['redirects']
assert all(x['permanent'] for x in redirects)
assert (root/'sitemap.xml').read_bytes()==(root/'public/sitemap.xml').read_bytes()
print(f'PASS: {len(urls)} canonical English/USD pages, internal links, anchors, metadata, schema and redirects.')
