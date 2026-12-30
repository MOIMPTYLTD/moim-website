"""Local browser checks. Inspect mailto targets without opening a mail client."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import sync_playwright

TOPICS = {
    "general": "General Enquiry",
    "support": "App Support",
    "business": "Business Listing Enquiry",
    "partnership": "Association and Partnership Enquiry",
    "privacy": "Privacy Request",
    "safety": "Safety Report",
}
ADDRESS = "office@moim.com.au"
MESSAGE = "시드니 & Sydney + 100%? #1\n<example>"


def check_contact(page, base):
    for topic, subject in TOPICS.items():
        page.goto(base + "contact.html?topic=" + topic)
        assert page.input_value("#topic") == topic
        page.fill("#email", "qa@example.invalid")
        page.fill("#message", "   ")
        page.click("button[type=submit]")
        assert page.is_hidden("#draft-panel")
        page.fill("#message", MESSAGE)
        page.click("button[type=submit]")
        assert page.is_visible("#draft-panel")
        uri = urlsplit(page.get_attribute("#open-email", "href"))
        assert (uri.scheme, uri.path) == ("mailto", ADDRESS)
        query = parse_qs(uri.query)
        assert query["subject"] == ["MOIM " + subject]
        assert MESSAGE in query["body"][0]
        assert "qa@example.invalid" in query["body"][0]
        for button, expected in [
            ("#copy-draft", page.text_content("#draft-preview")),
            ("#copy-address", ADDRESS),
        ]:
            page.click(button)
            page.wait_for_function("async s => await navigator.clipboard.readText() === s", arg=expected)
        page.fill("#message", "Edited")
        assert page.is_hidden("#draft-panel")
        assert not page.text_content("#draft-preview")
        assert page.get_attribute("#open-email", "href") == "mailto:" + ADDRESS
    page.goto(base + "contact.html?topic=unknown")
    assert page.input_value("#topic") == "general"
    page.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
    page.click("#copy-address")
    assert page.inner_text("#address-feedback")


def check_navigation(page, base, lang):
    page.goto(base)
    mobile = page.is_visible(".menu-btn")
    for dest in ["product", "isat-prep", "business", "company", "support", "contact"]:
        if mobile:
            page.click(".menu-btn")
        area = ".mobile-menu" if mobile else ".navbar"
        page.click(f'{area} a[href="{dest}.html"]')
        page.wait_for_url(base + dest + ".html")
        assert page.get_attribute("html", "lang") == lang
        if dest == "product":
            for anchor in page.locator(".feature-nav a").all():
                anchor.click()
                assert page.url.endswith(anchor.get_attribute("href"))
                assert page.is_visible(".feature-card:target")
    for dest in ["privacy", "terms", "community-guidelines", "delete-account"]:
        page.click(f'footer a[href="{dest}.html"]')
        page.wait_for_url(base + dest + ".html")
        if dest == "delete-account":
            url = urlsplit(page.get_attribute('main a[href^="mailto:"]:visible', "href"))
            assert url.path == ADDRESS
            assert parse_qs(url.query)["subject"] == ["MOIM Account Deletion Request"]
        else:
            assert page.locator(".legal-toc a").count()
            assert page.locator(".legal-toc a").evaluate_all(
                "links => links.every(a => document.getElementById(a.hash.slice(1))?.getClientRects().length)"
            )


handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1]))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
    browser = pw.chromium.launch(executable_path=os.getenv("BROWSER_EXECUTABLE"))
    for width in (320, 390, 768, 1440):
        for lang in ("en", "ko"):
            page = browser.new_page(viewport={"width": width, "height": 844}, locale=lang,
                                    reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
            page.set_default_timeout(5000)
            check_navigation(page, base, lang)
            check_contact(page, base)
            if page.is_visible(".menu-btn"):
                page.click(".menu-btn")
                other = "en" if lang == "ko" else "ko"
                page.click(f'.mobile-menu [data-lang-btn="{other}"]')
                assert page.is_hidden(".mobile-menu")
                assert page.get_attribute("html", "lang") == other
                assert not page.evaluate("document.querySelector('main').inert")
            page.close()
            print("PASS", width, lang, flush=True)
    browser.close()
    server.shutdown()
