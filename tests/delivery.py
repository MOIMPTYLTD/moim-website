"""Exercise the enabled client with all network requests intercepted locally."""
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
origin = 'https://www.moim.com.au'
endpoint = 'https://moim-website-contact.example.workers.dev/contact'


def intercept(route):
    url = route.request.url
    if url.startswith(origin + '/'):
        path = root / urlsplit(url).path.lstrip('/')
        if path.name == 'contact.html':
            html = re.sub(r'data-subdomain="[^"]*" data-sitekey="[^"]*"',
                          'data-subdomain="example" data-sitekey="fixture"', path.read_text())
            return route.fulfill(content_type='text/html', body=html)
        return route.fulfill(path=path)
    if url.startswith('https://challenges.cloudflare.com/turnstile/'):
        challenges.append(True)
        return route.fulfill(content_type='application/javascript', body="""
          window.turnstile = {render(el, opts) {
            setTimeout(() => { opts.callback('fixture'); opts.callback('fixture'); }, 0);
            return 'fixture';
          }, remove() {}};
        """)
    if url == endpoint:
        if route.request.method == 'POST':
            requests.append(route.request.post_data_json)
        return route.fulfill(status=code, json={'accepted': code == 202}, headers={
            'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Methods': 'POST'})
    return route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('BROWSER_EXECUTABLE'))
    for locale, width in [('en', 1440), ('ko', 320)]:
        page = browser.new_page(locale=locale, viewport={'width': width, 'height': 840},
                                reduced_motion='reduce', service_workers='block')
        page.route('**/*', intercept)
        page.set_default_timeout(5000)
        for topic, code in [('privacy', 403), ('safety', 403), ('general', 429),
                            ('support', 503), ('business', 202), ('partnership', 202)]:
            requests, challenges = [], []
            page.goto(origin + '/contact.html?topic=' + topic)
            page.fill('#email', 'qa@example.invalid')
            page.fill('#message', 'MOIM synthetic 문의')
            if topic in ('privacy', 'safety'):
                page.click('#draft-submit')
                expect(page.locator('#draft-panel')).to_be_visible()
                expect(page.locator('#delivery')).to_be_hidden()
                assert not requests and not challenges
                assert page.is_disabled('#direct-submit')
                continue
            page.click('button[type=submit]')
            expect(page.locator('#draft-panel')).to_be_visible()
            expected = ('Accepted for delivery' if locale == 'en' else '접수되었습니다') if code == 202 else (
                'could not be confirmed' if locale == 'en' else '확인할 수 없습니다')
            expect(page.locator('#delivery-status')).to_contain_text(expected)
            assert len(requests) == len(challenges) == 1
            assert requests[0]['topic'] == topic and requests[0]['token'] == 'fixture'
            assert page.is_disabled('#direct-send')
            assert page.is_disabled('#direct-submit')
            assert page.get_attribute('#open-email', 'href').startswith('mailto:office@moim.com.au?')
            expect(page.locator('#draft-preview')).to_contain_text('MOIM synthetic 문의')
            expect(page.locator('#copy-draft')).to_be_enabled()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.fill('#message', 'Edited')
            expect(page.locator('#draft-panel')).to_be_hidden()
            page.click('#draft-submit')
            expect(page.locator('#draft-panel')).to_be_visible()
            expect(page.locator('#delivery')).to_be_hidden()
            assert len(requests) == len(challenges) == 1
        page.close()
    browser.close()
print('PASS 12 bilingual contact scenarios, mocked delivery only')
