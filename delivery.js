(() => {
  // Public settings only. Missing configuration leaves local drafts fully functional.
  const { subdomain, sitekey } = document.currentScript.dataset;
  if (!sitekey || !/^[a-z0-9-]+$/.test(subdomain) || location.origin !== 'https://www.moim.com.au') return;
  const form = document.querySelector('#contact-form');
  const deliveryPanel = document.querySelector('#delivery');
  const primary = document.querySelector('#direct-submit');
  const send = document.querySelector('#direct-send');
  const status = document.querySelector('#delivery-status');
  const help = document.querySelector('#draft-help');
  const directTopics = new Set(['general', 'support', 'business', 'partnership']);
  const copy = {
    pending: ['Verifying and submitting…', '인증 후 접수 중입니다…'],
    accepted: ['Accepted for delivery. Inbox receipt is unconfirmed. Please avoid sending twice.', '전송 요청이 접수되었습니다. 수신 여부는 아직 확인되지 않았으니 중복 전송을 피해주세요.'],
    uncertain: ['Submission could not be confirmed. Your draft is below. Use your email app if needed.', '접수 여부를 확인할 수 없습니다. 필요하면 아래 초안을 이메일 앱으로 보내세요.']
  };
  let state, widget, generation = 0, timer, retryAllowed = false;
  const eligible = () => directTopics.has(form.elements.topic.value);
  function display(next) {
    state = next;
    status.textContent = next ? copy[next][document.documentElement.lang === 'ko' ? 1 : 0] : '';
    help.hidden = Boolean(next);
    send.disabled = next === 'pending' || next === 'accepted' || (next === 'uncertain' && !retryAllowed);
    primary.disabled = !eligible() || next === 'pending' || next === 'accepted' || (next === 'uncertain' && !retryAllowed);
    form.inert = next === 'pending';
    if (next !== 'pending') {
      clearTimeout(timer);
      if (widget !== undefined && window.turnstile) window.turnstile.remove(widget);
      widget = undefined;
    }
  }
  function resetForEdit() {
    generation++;
    deliveryPanel.hidden = true;
    display(null);
  }
  function syncPrimary() {
    primary.disabled = !eligible() || state === 'pending' || state === 'accepted' || (state === 'uncertain' && !retryAllowed);
  }
  form.addEventListener('input', resetForEdit);
  form.elements.topic.addEventListener('change', resetForEdit);
  document.addEventListener('moim:language', () => {
    syncPrimary();
    if (state) status.textContent = copy[state][document.documentElement.lang === 'ko' ? 1 : 0];
  });

  function start() {
    if (!eligible() || send.disabled || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const id = ++generation;
    let submitted = false;
    const active = () => generation === id && state === 'pending';
    const fail = () => {
      if (active() && !submitted) {
        retryAllowed = true;
        display('uncertain');
      }
    };
    deliveryPanel.hidden = false;
    retryAllowed = false;
    display('pending');
    timer = setTimeout(fail, 120000);

    async function submit(token) {
      if (!active() || submitted) return;
      submitted = true;
      try {
        let timeout;
        const timeoutResponse = new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('contact_timeout')), 20000);
        });
        let response;
        try {
          response = await Promise.race([fetch('https://moim-website-contact.' + subdomain + '.workers.dev/contact', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
            credentials: 'omit',
            body: JSON.stringify({ ...data, token })
          }), timeoutResponse]);
        } finally {
          clearTimeout(timeout);
        }
        const result = await response.json();
        retryAllowed = false;
        display(response.status === 202 && result.accepted === true ? 'accepted' : 'uncertain');
      } catch {
        retryAllowed = false;
        display('uncertain');
      }
    }
    function render() {
      if (!active()) return;
      try {
        widget = window.turnstile.render('#challenge', {
          sitekey, action: 'moim_contact', size: 'flexible', language: document.documentElement.lang,
          callback: submit, 'error-callback': fail, 'expired-callback': fail, retry: 'never'
        });
      } catch { fail(); }
    }
    if (window.turnstile) return render();
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = render;
    script.onerror = fail;
    document.head.append(script);
  }

  // app.js prepares the draft on submit; this listener then starts the direct primary action.
  form.addEventListener('submit', event => {
    if (event.submitter?.id === 'direct-submit') setTimeout(start, 0);
  });
  send.addEventListener('click', start);
  syncPrimary();
})();
