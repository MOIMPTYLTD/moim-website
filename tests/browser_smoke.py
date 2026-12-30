import http.server, threading, pathlib, os
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args, directory=str(pathlib.Path(__file__).resolve().parents[1]), **kwargs)
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
pathlib.Path('evidence').mkdir(exist_ok=True)
pages=['index.html','product.html','isat-prep.html','business.html','company.html','support.html','contact.html','privacy.html','terms.html','community-guidelines.html','delete-account.html','404.html']
errors=[]
with sync_playwright() as p:
    browser=p.chromium.launch(**({'executable_path':os.environ['BROWSER_EXECUTABLE']} if os.environ.get('BROWSER_EXECUTABLE') else {}),args=['--no-sandbox'])
    for width,height in [(1440,960),(768,1024),(390,844),(320,760)]:
      for lang in ('en','ko'):
        ctx=browser.new_context(viewport={'width':width,'height':height}, reduced_motion='reduce', locale='ko-KR' if lang=='ko' else 'en-AU')
        page=ctx.new_page()
        page.on('pageerror',lambda error: errors.append(str(error)))
        for slug in pages:
          response=page.goto(base+'/'+slug)
          assert response.status==200,(slug,response.status)
          assert page.locator('html').get_attribute('lang')==lang,(slug,lang)
          assert page.locator('main').is_visible(), slug
          size=page.evaluate('({width:document.documentElement.scrollWidth,viewport:innerWidth})')
          assert size['width'] <= size['viewport'] + 1, ('horizontal overflow',slug,lang,width,size)
          links = page.evaluate("""() => [...document.links].flatMap(a => {
            const url = new URL(a.href);
            if (url.protocol === 'mailto:') return [];
            if (url.origin !== location.origin) return [];
            if (url.pathname === location.pathname && url.hash &&
                !document.getElementById(decodeURIComponent(url.hash.slice(1)))) return [a.href];
            return [url.pathname.slice(1)];
          })""")
          assert set(links) <= set(pages), (slug, set(links)-set(pages))
          page.screenshot(path=f'evidence/{slug[:-5]}-{width}-{lang}.png',full_page=True)
          if slug == 'support.html':
            items = page.locator(f'.faq[data-lang-block="{lang}"] details')
            assert items.count() == 6
            for i, card in enumerate(page.locator('.support-card').all()):
              card.click()
              assert items.nth(i).evaluate('el => el.open')
            for item in items.all():
              before = item.evaluate('el => el.open')
              item.locator('summary').click()
              assert item.evaluate('el => el.open') != before
          if slug == 'index.html' and page.locator('.menu-btn').is_visible():
            page.locator('.menu-btn').click()
            assert page.locator('.mobile-menu a:visible').count() >= 5
            page.keyboard.press('Escape')
            assert page.locator('.mobile-menu').is_hidden()
        ctx.close()
    ctx=browser.new_context(viewport={'width':1440,'height':960},locale='en-AU',permissions=['clipboard-read','clipboard-write'])
    page=ctx.new_page()
    page.goto(base+'/index.html')
    page.screenshot(path='evidence/home-desktop-en.png')
    page.get_by_role('button',name='한국어로 보기').click()
    assert page.title()=='MOIM 모임 — 시드니 한인 커뮤니티'
    page.locator('.desktop-nav').get_by_role('link',name='비즈니스').click()
    assert page.locator('html').get_attribute('lang')=='ko'
    page.get_by_role('link',name='매장 등록 문의',exact=True).click()
    assert page.locator('#topic').input_value()=='business'
    assert page.locator('#draft-panel').is_hidden()
    page.get_by_role('button',name='이메일 초안 사용하기').click()
    assert page.locator('#draft-panel').is_hidden()
    page.locator('#name').fill('QA synthetic')
    page.locator('#email').fill('qa@example.invalid')
    page.locator('#message').fill('QA: 문의 & 특수문자 + 테스트')
    page.get_by_role('button',name='이메일 초안 사용하기').click()
    assert page.locator('#draft-panel').is_visible()
    uri=page.locator('#open-email').get_attribute('href')
    q=parse_qs(urlparse(uri).query)
    assert uri.startswith('mailto:office@moim.com.au?')
    assert q['subject']==['MOIM Business Listing Enquiry']
    assert 'QA: 문의 & 특수문자 + 테스트' in q['body'][0]
    assert 'qa@example.invalid' in q['body'][0]
    assert '이메일 초안 대체 방법' in page.locator('#draft-panel').inner_text()
    page.get_by_role('button',name='초안 복사').click()
    page.wait_for_function("document.querySelector('#copy-feedback').textContent.includes('복사되었습니다')")
    assert 'QA: 문의 & 특수문자 + 테스트' in page.evaluate('navigator.clipboard.readText()')
    page.screenshot(path='evidence/contact-draft-ko.png',full_page=True)
    page.locator('#message').fill('Changed')
    assert page.locator('#draft-panel').is_hidden()
    page.goto(base+'/support.html')
    page.locator('.support-card').nth(2).click()
    assert page.locator('.faq[data-lang-block="ko"] details').nth(2).get_attribute('open') is not None
    page.goto(base+'/privacy.html')
    assert page.locator('.legal-toc a').count()>0
    page.goto(base+'/delete-account.html')
    assert page.locator('main a[href^="mailto:"]').count()>0
    for cat in ('general','support','business','partnership','privacy','safety'):
        page.goto(base+'/contact.html?topic='+cat)
        assert page.locator('#topic').input_value()==cat
    ctx.close()
    ctx=browser.new_context(viewport={'width':390,'height':844},locale='ko-KR')
    page=ctx.new_page()
    page.goto(base+'/index.html')
    page.locator('.menu-btn').click()
    assert page.locator('.mobile-menu').is_visible()
    page.locator('.mobile-menu').get_by_role('link',name='문의',exact=True).click()
    assert page.url.endswith('/contact.html')
    assert page.locator('#contact-form').is_visible()
    ctx.close()
    browser.close()
assert not errors,errors
print('PASS: 96 page/locale/viewport loads; menu, language persistence, contacts, validation, draft, clipboard, FAQ, services and legal navigation.')
server.shutdown()
