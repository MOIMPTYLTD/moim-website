# MOIM-WEB-002 release review

The website matches 87ce211 on qa/moim-web-001. Draft PR #1 targets main. GitHub Pages publishes the root of main at www.moim.com.au. The production baseline is 036337278268d61c71bba12cceb68df0a45a27dc.

## Review and reproduce

Serve the extracted preview or the repository root with `python3 -m http.server 3000 --bind 127.0.0.1`. Open `http://127.0.0.1:3000/` and switch between English and Korean. The contact buttons prepare local drafts. Avoid opening a real mail client during testing.

The PR workflow uses standard public GitHub runners, read-only repository access and no deployment credentials. For the same browser setup use Python 3.12.14, Node 24.22.3 and a clean virtual environment on Ubuntu 24.04. Run `python -m pip install -r tests/requirements.txt` and `python -m playwright install --with-deps chromium`, then run the three README checks with BROWSER_EXECUTABLE unset. The website-preview artifact expires after three days. Production checks make read-only DNS and HTTP requests separately from local tests. Manual dispatch becomes available once the workflow exists on the default branch.

## App images

The homepage illustration in index.html uses .app-showcase. Supply owner-approved portrait PNGs from the same app build in assets/app/en/ and assets/app/ko/. Use feed.png for .phone-main and places.png for .phone-secondary. The latter is hidden on smaller screens. Provide the original full-resolution images, locale and build identifier. Use demo accounts and remove personal details, location history and notifications. No real captures were supplied. Keep the illustration label until replacement. Replace the illustrated markup with responsive images and localised descriptions, then recheck narrow layouts and the related feature cards on product.html.

## Optional direct delivery

Cloudflare documents a beta option with no additional charge. A Workers Free endpoint can send from a workers.dev address to a verified destination without moving MOIM DNS or MX records. Use the free plan only and confirm availability before onboarding. The free request allowance is shared across the account (100,000 requests/day, 10 ms CPU per invocation). Do not upgrade on exhaustion. Keep the draft fallback. Destination verification itself sends email and requires owner approval.

Use a single destination_address binding for office@moim.com.au and a fixed sender. Accept only HTTPS POST from the approved origin. Apply server-side Turnstile Siteverify validation including hostname and action, short-lived duplicate suppression, per-source throttling and a global cap. Reject invalid categories, oversized fields, header injection and attachments. Generate the subject from an allowlist, send plain text and use a validated Reply-To. Never expose secrets in page code. Keep deletion, safety and privacy requests on direct channels.

Before collecting data, review Cloudflare processing locations, cross-border disclosure, retention, access and deletion obligations. Explain processing of IP/device information and enquiry fields in both languages before submission. Avoid body logs, analytics capture and persistent form storage. Restrict mailbox access and set a retention period. Add a separate explicit send action. Report provider acceptance only, preserve drafts on failure and confirm mailbox receipt before claiming delivery.

Sources checked in [Cloudflare documentation](https://github.com/cloudflare/cloudflare-docs/tree/e2d5f6ce237f3e89c06d3bf93b4a8620d82577f0/src/content/docs) include [sending prerequisites](https://developers.cloudflare.com/email-service/get-started/send-emails/), [email pricing](https://developers.cloudflare.com/email-service/platform/pricing/), [binding restrictions](https://developers.cloudflare.com/email-service/configuration/send-bindings/), [Workers limits](https://developers.cloudflare.com/workers/platform/pricing/), [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) and [server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## Consolidated deployment checklist

- [ ] Confirm the reviewed PR head, green static, browser and interaction checks, and no unexpected production changes. Compare CNAME, privacy.html, terms.html, community-guidelines.html and delete-account.html byte for byte against the baseline.
- [ ] Approve bilingual text, launch claims, screenshots or labelled illustrations, navigation, FAQs and mobile layouts at 320, 390, 768 and 1440 px.
- [ ] Approve draft-only contact for release or separately approve the provider, privacy review, mailbox verification and an end-to-end test. Do not advertise automated delivery before verified receipt.
- [ ] Recheck Pages source, DNS and both TLS endpoints. GitHub reported an approved certificate for both names expiring 2027-02-13 and HTTPS enforcement off. Check for mixed content and confirm the Pages enforcement control is available. Obtain separate approval before enabling it, then verify redirects and certificate renewal.
- [ ] Record the current production commit and obtain explicit release approval before marking ready or merging. A merge to main publishes the site.
- [ ] After authorised deployment, verify Pages build SHA, canonical domain, redirects, assets, language switching, contact and protected links. On regression seek approval to revert the release on main and verify the rebuilt site. Preserve DNS and mailbox settings.
