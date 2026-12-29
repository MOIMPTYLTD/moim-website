# MOIM Website — Final production candidate

Static, framework-free company website for MOIM PTY LTD, designed for company-owned GitHub hosting and `moim.com.au`.

## Site structure
- `index.html` — homepage
- `product.html` — product overview
- `business.html` — business and community-organisation offering
- `company.html` — company and launch story
- `contact.html` — bilingual email draft builder
- `support.html` — bilingual support hub and FAQ
- `privacy.html` — bilingual Privacy Policy
- `terms.html` — bilingual Terms of Service
- `community-guidelines.html` — bilingual Community Guidelines
- `delete-account.html` — public account-deletion resource
- `404.html` — fallback page
- `styles.css` — responsive design system
- `app.js` — shared header/footer, language switch, mobile menu, support/TOC interactions
- `moim-mark.png` — MOIM app mark used in the site identity
- `robots.txt`, `sitemap.xml` — search/discovery metadata

## Final polish included
- Stable global navigation on every page
- MOIM wordmark + app mark lockup
- Korean/English language switch with saved preference
- Korean word-breaking and typography tuned to avoid awkward single-word wraps
- Desktop sections sized as complete visual chapters when anchor navigation is used
- Fully responsive mobile navigation, typography, layout, cards, legal pages and hero treatment
- Mobile hero simplified to one strong product mockup instead of overlapping two phones
- Language-aware FAQ navigation and repaired Korean FAQ behaviour
- Language-aware legal document table of contents
- Footer company identity: MOIM PTY LTD, ABN, company email, site, copyright and MOIM™
- Consistent focus states and reduced-motion support

## Local preview
Open `index.html` directly, or run:

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`.

## Recommended deployment
- Repository owner: `MOIMPTYLTD` GitHub organisation
- Hosting: GitHub Pages
- Domain/DNS: keep `moim.com.au` under MOIM PTY LTD control at the registrar

## Legal / implementation alignment
The public legal documents are written as operating policies rather than placeholders. Before public launch, the production app and store declarations must match them in practice, particularly:
- Australian account eligibility / age handling
- account deletion and de-identification behaviour
- stated deletion and backup timeframes
- safety/moderation retention
- App Store Privacy and Google Play Data Safety answers
- any future analytics, advertising, payment or new third-party SDKs

The website wording is not a substitute for advice from an Australian lawyer. If MOIM's age model, monetisation, moderation, data retention or product scope changes, review the legal pages before launch.

## MOIM-WEB-001 preview (not deployed)
The new marketing pages retain the existing CSS system for the unchanged legal pages. They use a focused Sydney launch message; the illustrative app UI is clearly labelled until approved release screenshots are available. The legal text, account-deletion page and CNAME remain unchanged.

Contact routing uses `contact.html?topic=general|support|business|partnership|privacy|safety`.
The form produces an on-device email draft with fixed recipient `office@moim.com.au` and a category-specific subject. It does **not** automatically send an email or store submission data. The visitor chooses to open their email client or copy the draft. No-JavaScript users may email the address directly. A genuine server-side delivery service is a separate integration requiring owner approval, validated sender/domain configuration, anti-spam controls and a real test receipt. Do not represent draft creation as delivery.

Run local QA with Python, Node.js, Playwright and Chromium. Set `BROWSER_EXECUTABLE` to the Chromium path if using a system installation.

```sh
python tests/static_check.py
python tests/browser_smoke.py
python tests/interactions.py
```

The browser tests use a loopback server, synthetic contact details and an isolated browser. The smoke test saves screenshots in `evidence/` for both languages at 320, 390, 768 and 1440 CSS pixels. The interaction suite exercises navigation, legal destinations, every topic, draft contents and both clipboard controls. Neither test opens a mail client.

### Optional delivery after owner review

GitHub Pages only serves static files. The simplest candidate is a hosted form endpoint such as [Formspree](https://formspree.io/plans/) if its current free tier permits commercial use, adequate volume and a hard stop without billing. Confirm pricing, processing locations, retention and privacy disclosures first. Keep sensitive reports and deletion requests on the existing direct channels.

Configure a verified fixed recipient at the provider, never in a user-controlled routing field. Require spam filtering, rate limits, server-side validation and a provider-authenticated sender with validated Reply-To. Keep all private keys off the website. Use an explicit send action, keep the local draft on error or quota exhaustion, and distinguish provider acceptance from confirmed receipt. Obtain permission before any live test and verify receipt at office@moim.com.au.

Before release: review all marketing claims against the actual app launch scope; supply approved real app captures and a verified store link when available; review screenshots and tests, and validate the mailbox end-to-end. Keep existing domain and GitHub Pages settings untouched until explicit release approval.
