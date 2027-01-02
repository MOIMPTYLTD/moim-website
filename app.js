(function () {
  const copy = {
    en: {
      navProduct: 'Explore the app', navBusiness: 'For business', navCompany: 'Company', navSupport: 'Support', navEducation: 'Education', navContact: 'Contact',
      footerTag: 'A local Korean community platform for life abroad.',
      footerExplore: 'Explore', footerCompany: 'Company', footerHelp: 'Help & legal',
      footerProduct: 'Product', footerBusiness: 'For business', footerAbout: 'About MOIM', footerContact: 'Contact',
      footerSupport: 'Support', footerPrivacy: 'Privacy Policy', footerTerms: 'Terms of Service', footerGuidelines: 'Community Guidelines', footerDelete: 'Delete account',
      backHome: 'Back to MOIM', language: 'Language', skipLink: 'Skip to content',
      isatStatusPending: 'ISAT Prep destination is being verified.', isatStatusReady: 'ISAT Prep is ready to open.',
      companyLine: 'MOIM PTY LTD · ABN 16 700 316 490 · Australia',
      rightsLine: 'MOIM™ © 2026 MOIM PTY LTD. All rights reserved.'
    },
    ko: {
      navProduct: '모임 앱', navBusiness: '비즈니스', navCompany: '회사 소개', navSupport: '고객지원', navEducation: 'Education', navContact: '문의',
      footerTag: '해외 생활을 위한 지역 기반 한인 커뮤니티 플랫폼.',
      footerExplore: '둘러보기', footerCompany: '회사', footerHelp: '고객지원 및 법률',
      footerProduct: '제품', footerBusiness: '비즈니스', footerAbout: 'MOIM 소개', footerContact: '문의',
      footerSupport: '고객지원', footerPrivacy: '개인정보처리방침', footerTerms: '이용약관', footerGuidelines: '커뮤니티 가이드라인', footerDelete: '계정 삭제',
      backHome: 'MOIM으로 돌아가기', language: '언어', skipLink: '본문 바로가기',
      isatStatusPending: 'ISAT Prep 연결을 확인하고 있습니다.', isatStatusReady: 'ISAT Prep을 열 수 있습니다.',
      companyLine: 'MOIM PTY LTD · ABN 16 700 316 490 · Australia',
      rightsLine: 'MOIM™ © 2026 MOIM PTY LTD. All rights reserved.'
    }
  };

  const pageNames = {
    'product.html': { en: 'Product', ko: '제품' },
    'business.html': { en: 'For business', ko: '비즈니스' },
    'company.html': { en: 'Company', ko: '회사' },
    'support.html': { en: 'Support', ko: '고객지원' },
    'isat-prep.html': { en: 'ISAT Prep', ko: 'ISAT Prep' },
    'contact.html': { en: 'Contact', ko: '문의하기' },
    'privacy.html': { en: 'Privacy Policy', ko: '개인정보처리방침' },
    'terms.html': { en: 'Terms of Service', ko: '이용약관' },
    'community-guidelines.html': { en: 'Community Guidelines', ko: '커뮤니티 가이드라인' },
    'delete-account.html': { en: 'Delete account', ko: '계정 삭제' }
  };

  const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function brandMarkup(extraClass = '') {
    return `<span class="brand-lockup ${extraClass}"><span class="brand-word">MOIM</span><img src="moim-mark.png" alt="" class="brand-mark"></span>`;
  }

  function headerMarkup() {
    return `
      <header class="site-header">
        <div class="wrap navbar">
          <a class="brand" href="index.html" aria-label="MOIM home">${brandMarkup()}</a>
          <nav class="desktop-nav" aria-label="Primary navigation">
            <a href="product.html" data-nav="product.html" data-i18n="navProduct">Product</a>
            <a href="business.html" data-nav="business.html" data-i18n="navBusiness">For business</a>
            <a href="company.html" data-nav="company.html" data-i18n="navCompany">Company</a>
            <a href="support.html" data-nav="support.html" data-i18n="navSupport">Support</a>
            <a href="education.html" data-education data-nav="education.html" data-i18n="navEducation">Education</a>
          </nav>
          <div class="nav-tools">
            <div class="lang-switch" aria-label="Language selector">
              <button type="button" data-lang-btn="en" aria-label="View in English">EN</button>
              <button type="button" data-lang-btn="ko" aria-label="한국어로 보기">한국어</button>
            </div>
            <a class="header-cta" href="contact.html" data-nav="contact.html" data-i18n="navContact">Contact</a>
          </div>
          <button class="menu-btn" aria-controls="mobile-menu" type="button" aria-label="Open menu" aria-expanded="false"><span></span><span></span></button>
        </div>
        <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
          <div class="wrap mobile-menu-inner">
            <a href="product.html" data-i18n="navProduct">Product</a>
            <a href="business.html" data-i18n="navBusiness">For business</a>
            <a href="company.html" data-i18n="navCompany">Company</a>
            <a href="support.html" data-i18n="navSupport">Support</a>
            <a href="education.html" data-education data-nav="education.html" data-i18n="navEducation">Education</a>
            <a href="contact.html" data-nav="contact.html" data-i18n="navContact">Contact</a>
            <div class="mobile-menu-footer">
              <div class="lang-switch"><button type="button" data-lang-btn="en">EN</button><button type="button" data-lang-btn="ko">한국어</button></div>
              <a href="mailto:office@moim.com.au">office@moim.com.au</a>
            </div>
          </div>
        </div>
      </header>`;
  }

  function footerMarkup() {
    return `
      <footer class="site-footer">
        <div class="wrap footer-grid">
          <div class="footer-brand-block">
            <a class="footer-logo" href="index.html" aria-label="MOIM home">${brandMarkup('footer-lockup')}</a>
            <p data-i18n="footerTag">A local Korean community platform for life abroad.</p>
            <div class="footer-entity" data-i18n="companyLine">MOIM PTY LTD · ABN 16 700 316 490 · Australia</div>
            <a class="footer-email" href="mailto:office@moim.com.au">office@moim.com.au</a>
          </div>
          <div class="footer-col">
            <h4 data-i18n="footerExplore">Explore</h4>
            <a href="product.html" data-i18n="footerProduct">Product</a>
            <a href="education.html" data-education data-nav="education.html" data-i18n="navEducation">Education</a>
            <a href="business.html" data-i18n="footerBusiness">For business</a>
          </div>
          <div class="footer-col">
            <h4 data-i18n="footerCompany">Company</h4>
            <a href="company.html" data-i18n="footerAbout">About MOIM</a>
            <a href="contact.html" data-i18n="footerContact">Contact</a>
          </div>
          <div class="footer-col">
            <h4 data-i18n="footerHelp">Help & legal</h4>
            <a href="support.html" data-i18n="footerSupport">Support</a>
            <a href="privacy.html" data-i18n="footerPrivacy">Privacy Policy</a>
            <a href="terms.html" data-i18n="footerTerms">Terms of Service</a>
            <a href="community-guidelines.html" data-i18n="footerGuidelines">Community Guidelines</a>
            <a href="delete-account.html" data-i18n="footerDelete">Delete account</a>
          </div>
        </div>
        <div class="wrap footer-bottom">
          <span data-i18n="rightsLine">MOIM™ © 2026 MOIM PTY LTD. All rights reserved.</span>
          <span>moim.com.au</span>
        </div>
      </footer>`;
  }

  document.querySelectorAll('[data-site-header]').forEach(el => el.innerHTML = headerMarkup());
  document.querySelectorAll('[data-site-footer]').forEach(el => el.innerHTML = footerMarkup());

  const menuBtn = document.querySelector('.menu-btn');
  const mobileMenu = document.querySelector('.mobile-menu');
  function closeMenu() {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.remove('open');
    menuBtn.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', document.documentElement.lang === 'ko' ? '메뉴 열기' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    document.querySelectorAll('main, .site-footer').forEach(el => el.inert = false);
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const open = !mobileMenu.classList.contains('open');
      if (open) {
        mobileMenu.classList.add('open');
        menuBtn.classList.add('open');
        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', document.documentElement.lang === 'ko' ? '메뉴 닫기' : 'Close menu');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.classList.add('menu-open');
        document.querySelectorAll('main, .site-footer').forEach(el => el.inert = true);
      } else closeMenu();
    });
    mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && mobileMenu.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
    window.addEventListener('resize', () => { if (window.innerWidth > 980) closeMenu(); });
  }

  document.querySelectorAll(`[data-nav="${currentFile}"], .mobile-menu a[href="${currentFile}"]`).forEach(a => a.setAttribute('aria-current', 'page'));

  function rebuildLegalToc(lang) {
    const toc = document.querySelector('.legal-toc');
    if (!toc) return;
    const visibleBlock = document.querySelector(`.legal-doc [data-lang-block="${lang}"]`);
    if (!visibleBlock) return;
    const sections = Array.from(visibleBlock.querySelectorAll(':scope > section'));
    if (!sections.length) return;
    const heading = lang === 'ko' ? '목차' : (pageNames[currentFile]?.en || 'Contents');
    toc.innerHTML = `<h3>${heading}</h3>`;
    sections.forEach((section, index) => {
      const h2 = section.querySelector('h2');
      if (!h2) return;
      const id = `${lang}-section-${index + 1}`;
      section.id = id;
      const a = document.createElement('a');
      a.href = `#${id}`;
      a.textContent = h2.textContent.replace(/^\d+\.\s*/, `${index + 1}. `);
      toc.appendChild(a);
    });
  }

  const originalTitle = document.title;
  const originalDescription = document.querySelector('meta[name="description"]')?.content || '';

  function setLang(lang) {
    const selected = lang === 'ko' ? 'ko' : 'en';
    try { localStorage.setItem('moim-lang', selected); } catch (_) {}
    document.documentElement.lang = selected;
    document.body.dataset.lang = selected;
    document.querySelectorAll('.brand, .footer-logo').forEach(link => {
      link.setAttribute('aria-label', selected === 'ko' ? '모임 홈' : 'MOIM home');
    });
    document.querySelector('.desktop-nav')?.setAttribute('aria-label', selected === 'ko' ? '주 메뉴' : 'Primary navigation');
    document.querySelectorAll('[data-lang-btn]').forEach(btn => {
      const active = btn.dataset.langBtn === selected;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    const title = document.querySelector('meta[name="moim-title-ko"]');
    const description = document.querySelector('meta[name="description"]');
    const descKo = document.querySelector('meta[name="moim-description-ko"]');
    if (title) document.title = selected === 'ko' ? title.content : originalTitle;
    else if (pageNames[currentFile] && selected === 'ko') document.title = 'MOIM — ' + pageNames[currentFile].ko;
    else document.title = originalTitle;
    if (description && descKo) description.content = selected === 'ko' ? descKo.content : originalDescription;
    if (menuBtn) menuBtn.setAttribute('aria-label', selected === 'ko' ? (menuBtn.getAttribute('aria-expanded') === 'true' ? '메뉴 닫기' : '메뉴 열기') : (menuBtn.getAttribute('aria-expanded') === 'true' ? 'Close menu' : 'Open menu'));
    document.querySelectorAll('.skip-link').forEach(el => el.textContent = copy[selected].skipLink);
    document.querySelectorAll('#topic option[data-ko]').forEach(option => option.textContent = selected === 'ko' ? option.dataset.ko : option.dataset.en);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (copy[selected][key]) el.textContent = copy[selected][key];
    });
    document.querySelectorAll('[data-lang-block]').forEach(el => { el.hidden = el.dataset.langBlock !== selected; });
    document.querySelectorAll('[data-lang-inline]').forEach(el => { el.hidden = el.dataset.langInline !== selected; });
    document.querySelectorAll('[data-doc-title]').forEach(el => {
      const key = pageNames[currentFile];
      if (key) el.textContent = key[selected];
    });
    rebuildLegalToc(selected);
    document.dispatchEvent(new CustomEvent('moim:language', {detail:selected}));
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-lang-btn]');
    if (btn) {
      setLang(btn.dataset.langBtn);
      if (mobileMenu?.contains(btn)) { closeMenu(); menuBtn.focus(); }
    }
  });

  let initialLang = navigator.language?.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  try { initialLang = localStorage.getItem('moim-lang') || initialLang; } catch (_) {}
  if (!['en','ko'].includes(initialLang)) initialLang = navigator.language && navigator.language.toLowerCase().startsWith('ko') ? 'ko' : 'en';
  setLang(initialLang);

  function verifyIsatDestination() {
    const ctas = Array.from(document.querySelectorAll('[data-isat-cta]'));
    if (!ctas.length) return;
    const statuses = Array.from(document.querySelectorAll('[data-isat-status]'));
    const setState = ready => {
      ctas.forEach(cta => {
        cta.setAttribute('aria-disabled', String(!ready));
        cta.dataset.isatVerified = String(ready);
        cta.classList.toggle('is-disabled', !ready);
      });
      statuses.forEach(status => {
        status.dataset.i18n = ready ? 'isatStatusReady' : 'isatStatusPending';
        status.textContent = copy[document.documentElement.lang === 'ko' ? 'ko' : 'en'][status.dataset.i18n];
      });
    };
    setState(false);
    fetch('https://isat.moim.com.au/', { mode: 'no-cors', cache: 'no-store' })
      .then(() => setState(true))
      .catch(() => setState(false));
  }
  document.addEventListener('click', event => {
    const cta = event.target.closest('[data-isat-cta]');
    if (cta?.getAttribute('aria-disabled') === 'true') event.preventDefault();
  });
  verifyIsatDestination();

  // Contact delivery is primary; the generated email draft remains the fallback.
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    const topics = {
      general: 'General Enquiry', support: 'App Support', business: 'Business Listing Enquiry',
      partnership: 'Association and Partnership Enquiry', privacy: 'Privacy Request', safety: 'Safety Report'
    };
    const lang = () => document.documentElement.lang === 'ko' ? 'ko' : 'en';
    const topic = document.querySelector('#topic');
    const draftPanel = document.querySelector('#draft-panel');
    const deliveryPanel = document.querySelector('#delivery');
    const draftSubmit = document.querySelector('#draft-submit');
    const preview = document.querySelector('#draft-preview');
    const openEmail = document.querySelector('#open-email');
    const feedback = document.querySelector('#copy-feedback');
    const addressFeedback = document.querySelector('#address-feedback');
    const incoming = new URLSearchParams(location.search).get('topic');
    if (Object.prototype.hasOwnProperty.call(topics, incoming)) topic.value = incoming;
    const address = 'office@moim.com.au';
    let draftText = '';
    function prepareDraft() {
      const data = new FormData(contactForm);
      const category = String(data.get('topic'));
      if (!Object.prototype.hasOwnProperty.call(topics, category)) return;
      const subject = 'MOIM ' + topics[category];
      const sender = String(data.get('name') || '').trim();
      const email = String(data.get('email') || '').trim();
      const message = String(data.get('message') || '').trim();
      const ko = lang() === 'ko';
      const body = [
        ko ? 'MOIM 팀께,' : 'Hello MOIM team,', '',
        message, '', (ko ? '이름: ' : 'Name: ') + (sender || (ko ? '(미입력)' : '(not supplied)')),
        (ko ? '회신 이메일: ' : 'Reply email: ') + email
      ].join('\n');
      draftText = (ko ? '받는 사람: ' : 'To: ') + address + '\n' + (ko ? '제목: ' : 'Subject: ') + subject + '\n\n' + body;
      preview.textContent = draftText;
      openEmail.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      draftPanel.hidden = false;
      feedback.textContent = '';
    }
    function validContactForm() {
      const message = contactForm.elements.message;
      message.setCustomValidity(message.value.trim() ? '' : (lang() === 'ko' ? '문의 내용을 입력해 주세요.' : 'Please enter your enquiry.'));
      return contactForm.reportValidity();
    }
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!validContactForm()) return;
      prepareDraft();
      draftPanel.focus({preventScroll:true});
      draftPanel.scrollIntoView({block:'start'});
    });
    draftSubmit.addEventListener('click', () => {
      if (!validContactForm()) return;
      prepareDraft();
      deliveryPanel.hidden = true;
      draftPanel.focus({preventScroll:true});
      draftPanel.scrollIntoView({block:'start'});
    });
    contactForm.addEventListener('input', () => {
      contactForm.elements.message.setCustomValidity('');
      draftPanel.hidden = true;
      deliveryPanel.hidden = true;
      preview.textContent = '';
      draftText = '';
      feedback.textContent = '';
      openEmail.href = 'mailto:' + address;
    });
    document.addEventListener('moim:language', () => {
      if (!draftPanel.hidden && draftText) prepareDraft();
      addressFeedback.textContent = '';
    });
    async function copyText(text, status, kind) {
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = lang() === 'ko' ? '복사되었습니다.' : 'Copied.';
      } catch (_) {
        status.textContent = lang() === 'ko' ? '자동 복사할 수 없습니다. 표시된 ' + (kind === 'draft' ? '초안을' : '이메일 주소를') + ' 직접 선택해 복사해 주세요.' : 'Copy unavailable. Select and copy the displayed ' + (kind === 'draft' ? 'draft' : 'email address') + '.';
      }
    }
    document.querySelector('#copy-draft').addEventListener('click', () => {
      if (draftText) copyText(draftText, feedback, 'draft');
    });
    document.querySelector('#copy-address').addEventListener('click', () => copyText(address, addressFeedback, 'address'));
    contactForm.hidden = false;
  }

  // Support cards open the matching answer in the currently selected language.
  document.querySelectorAll('[data-faq-index]').forEach(card => {
    card.addEventListener('click', e => {
      e.preventDefault();
      const lang = document.body.dataset.lang || 'en';
      const index = Number(card.dataset.faqIndex || 0);
      const faq = document.querySelector(`.faq[data-lang-block="${lang}"]`);
      const item = faq ? faq.querySelectorAll('details')[index] : null;
      if (!item) return;
      item.open = true;
      item.querySelector('summary').focus({preventScroll:true});
      item.scrollIntoView({ block: 'center' });
    });
  });

})();

/* Keep the local education page usable while the custom domain is provisioning. */
if (document.querySelector('[data-education]')) {
  fetch('https://edu.moim.com.au/health', { credentials:'omit', referrerPolicy:'no-referrer', redirect:'error' })
    .then(response => response.ok ? response.text() : '')
    .then(status => {
      if (status === 'moim-education-v1') document.querySelectorAll('[data-education]').forEach(link => {
        link.href = 'https://edu.moim.com.au/?lang=' + (document.documentElement.lang === 'ko' ? 'ko' : 'en');
        link.addEventListener('click', () => { link.search = '?lang=' + (document.documentElement.lang === 'ko' ? 'ko' : 'en') });
      });
    }).catch(() => {});
}
