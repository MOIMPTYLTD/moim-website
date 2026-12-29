(() => {
  // Public settings only. Missing configuration leaves local drafts fully functional.
  const { subdomain, sitekey } = document.currentScript.dataset;
  if (!sitekey || !/^[a-z0-9-]+$/.test(subdomain) || location.origin !== 'https://www.moim.com.au') return;
  const form = document.querySelector('#contact-form');
  const panel = document.querySelector('#delivery');
  const send = document.querySelector('#direct-send');
  const status = document.querySelector('#delivery-status');
  const help = document.querySelector('#draft-help');
  const copy = {
    pending: ['Verifying and submitting…', '인증 후 접수 중입니다…'],
    accepted: ['Accepted for delivery. Inbox receipt is unconfirmed. Please avoid sending twice.', '전송 요청이 접수되었습니다. 수신 여부는 아직 확인되지 않았으니 중복 전송을 피해주세요.'],
    uncertain: ['Submission could not be confirmed. Your draft is below. Use your email app if needed.', '접수 여부를 확인할 수 없습니다. 필요하면 아래 초안을 이메일 앱으로 보내세요.']
  };
  let state, widget, generation = 0, timer;
  function display(next) {
    state = next;
    status.textContent = next ? copy[next][document.documentElement.lang === 'ko' ? 1 : 0] : '';
    help.hidden = Boolean(next);
    send.disabled = next === 'pending' || next === 'accepted';
    form.querySelector('button[type=submit]').disabled = send.disabled;
    form.inert = next === 'pending';
    if (next !== 'pending') {
      clearTimeout(timer);
      if (widget !== undefined) window.turnstile.remove(widget);
      widget = undefined;
    }
  }
  form.addEventListener('input', () => { panel.hidden = true; display(null); });
  form.addEventListener('submit', () => {
    panel.hidden = document.querySelector('#draft-panel').hidden ||
      !['general', 'support', 'business', 'partnership'].includes(form.elements.topic.value);
  });
  document.addEventListener('moim:language', () => {
    if (state) status.textContent = copy[state][document.documentElement.lang === 'ko' ? 1 : 0];
  });
  send.addEventListener('click', () => {
    if (send.disabled || panel.hidden || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    const id = ++generation;
    let submitted = false;
    const active = () => generation === id && state === 'pending';
    const fail = () => { if (active() && !submitted) display('uncertain'); };
    display('pending');
    timer = setTimeout(fail, 120000);
    async function submit(token) {
      if (!active() || submitted) return;
      submitted = true;
      try {
        const response = await fetch('https://moim-website-contact.' + subdomain + '.workers.dev/contact', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
          credentials: 'omit', signal: AbortSignal.timeout(20000),
          body: JSON.stringify({ ...data, token })
        });
        const ok = response.status === 202 && (await response.json()).accepted === true;
        display(ok ? 'accepted' : 'uncertain');
      } catch { display('uncertain'); }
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
  });
})();
